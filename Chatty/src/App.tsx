import { useState, useEffect } from 'react'
import { api, ServiceNowUser, ChatMessage } from './services/api'
import { Sidebar } from './components/Sidebar'
import { ChatWindow } from './components/ChatWindow'

function App() {
  const [currentUser, setCurrentUser] = useState<ServiceNowUser | null>(null)
  const [users, setUsers] = useState<ServiceNowUser[]>([])
  const [selectedUser, setSelectedUser] = useState<ServiceNowUser | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Search & Tab State
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState<'online' | 'directory' | 'recent'>('recent')
  const [onlineUserIds, setOnlineUserIds] = useState<Set<string>>(new Set())

  // Fetch initial data (Current User Only)
  useEffect(() => {
    const init = async () => {
      const user = await api.getCurrentUser()
      setCurrentUser(user)
    }
    init()
  }, [])

  // Fetch Users when Search or Tab changes
  useEffect(() => {
    const fetchUsers = async () => {
      // Always fetch online users to keep status accurate
      const onlineUsers = await api.getOnlineUsers();
      setOnlineUserIds(new Set(onlineUsers.map(u => u.sys_id)));

      let allUsers: ServiceNowUser[] = [];

      if (activeTab === 'online') {
        const online = onlineUsers; // Optimization: we already fetched them
        if (searchQuery) {
          allUsers = online.filter(u => u.name.toLowerCase().includes(searchQuery.toLowerCase()));
        } else {
          allUsers = online;
        }
      } else if (activeTab === 'recent') {
        if (currentUser) {
          const recent = await api.getRecentConversations(currentUser.sys_id);
          if (searchQuery) {
            allUsers = recent.filter(u => u.name.toLowerCase().includes(searchQuery.toLowerCase()));
          } else {
            allUsers = recent;
          }
        }
      } else {
        // Directory search
        allUsers = await api.getUsers(searchQuery);
      }

      setUsers(allUsers)
      setIsLoading(false)
    }

    const timer = setTimeout(() => {
      fetchUsers()
    }, 300)

    return () => clearTimeout(timer)
  }, [searchQuery, activeTab, currentUser])

  // Poll for messages when a user is selected
  useEffect(() => {
    if (!currentUser || !selectedUser) return

    const fetchMsgs = async () => {
      const msgs = await api.getMessages(currentUser.sys_id, selectedUser.sys_id)
      // Only update if different to avoid unnecessary re-renders/scrolls if we were more complex, 
      // but for now simple set is fine as React handles diffing
      setMessages(msgs)
    }

    fetchMsgs() // Initial fetch
    const interval = setInterval(fetchMsgs, 3000) // Poll every 3 seconds

    return () => clearInterval(interval)
  }, [currentUser, selectedUser])

  // Global Notification Polling
  useEffect(() => {
    if (!currentUser) return;

    // Request permission on mount if not granted
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }

    let lastCheckTime = new Date().toISOString().replace('T', ' ').split('.')[0];

    const checkNewMessages = async () => {
      // Only notify if window is hidden OR if we are not chatting with the sender
      // But for simplicity, let's just fetch all new messages for me since last check

      const now = new Date().toISOString().replace('T', ' ').split('.')[0];
      const newMsgs = await api.getNewMessages(currentUser.sys_id, lastCheckTime);

      if (newMsgs && newMsgs.length > 0) {
        newMsgs.forEach(msg => {
          // Don't notify if I sent it (shouldn't happen with recipient=me query)
          // Don't notify if I am currently viewing this conversation?
          // For now, let's just notify. Browser handles de-duping usually or we see multiple.

          // Avoid notifying for messages we JUST mounted with by buffering a bit? 
          // Using lastCheckTime handles "since". 

          const senderName = msg.sender.value; // Ideally we'd map ID to name, but for notification, ID is fallback or we need to lookup

          if (Notification.permission === 'granted') {
            // Try to find sender name from our users list if possible, or just say "New Message"
            new Notification(`New Message from ${senderName}`, {
              body: msg.message,
              icon: '/vite.svg' // Placeholder
            });
          }
        });
        lastCheckTime = now;
      } else {
        // If no messages, still forward time so we don't re-fetch old ones if we restart?
        // Actually, keep lastCheckTime as is? No, set to row to avoid gap? 
        // ServiceNow "sys_created_on > time" ensures we only get new ones. 
        // We should update lastCheckTime to "now" regardless to keep moving window forward.
        lastCheckTime = now;
      }
    };

    const interval = setInterval(checkNewMessages, 5000); // Check every 5s
    return () => clearInterval(interval);
  }, [currentUser]);

  const handleSendMessage = async (text: string) => {
    if (!currentUser || !selectedUser) return

    // Optimistic update
    const tempMsg: ChatMessage = {
      sys_id: 'temp-' + Date.now(),
      sys_created_on: new Date().toISOString().replace('T', ' ').split('.')[0], // Approx ServiceNow format
      message: text,
      sender: { link: '', value: currentUser.sys_id },
      recipient: { link: '', value: selectedUser.sys_id }
    }
    setMessages(prev => [...prev, tempMsg])

    // Send to server
    await api.sendMessage(text, selectedUser.sys_id, currentUser.sys_id)

    // Refresh messages to get the real one from server (and any others)
    const msgs = await api.getMessages(currentUser.sys_id, selectedUser.sys_id)
    setMessages(msgs)
  }

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-950 text-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-400 font-medium">Loading Chatty...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-gray-950 text-white font-sans antialiased overflow-hidden">
      <Sidebar
        users={users}
        currentUser={currentUser}
        selectedUser={selectedUser}
        onSelectUser={setSelectedUser}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onlineUserIds={onlineUserIds}
      />

      {selectedUser && currentUser ? (
        <ChatWindow
          recipient={selectedUser}
          currentUser={currentUser}
          messages={messages}
          onSendMessage={handleSendMessage}
          isRecipientOnline={onlineUserIds.has(selectedUser.sys_id)}
        />
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center bg-gray-950 text-gray-500">
          <div className="max-w-md text-center">
            <div className="w-24 h-24 bg-gray-900 rounded-3xl mx-auto mb-6 flex items-center justify-center shadow-xl shadow-blue-500/5">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12 text-blue-500">
                <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 0 1-.825-.242m9.345-8.334a2.126 2.126 0 0 0-.476-.095 48.64 48.64 0 0 0-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.3-9.196a48.406 48.406 0 0 1-5.68-.49c-1.134-.14-1.996-1.121-1.996-2.27V4.28c0-1.137.846-2.11 1.976-2.204a48.441 48.441 0 0 1 11.36 0c1.09.091 1.904 1.01 1.904 2.103v3.86c0 1.08-.8 2.007-1.876 2.227" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-white mb-3">Welcome to Chatty</h1>
            <p className="text-gray-400 leading-relaxed">Select a colleague from the sidebar to start chatting comfortably inside ServiceNow.</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default App