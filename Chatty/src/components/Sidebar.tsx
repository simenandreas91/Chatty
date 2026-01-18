import { ServiceNowUser } from "../services/api";

interface SidebarProps {
    users: ServiceNowUser[];
    currentUser: ServiceNowUser | null;
    selectedUser: ServiceNowUser | null;
    onSelectUser: (user: ServiceNowUser) => void;
    searchQuery: string;
    onSearchChange: (query: string) => void;
    activeTab: 'online' | 'directory' | 'recent';
    onTabChange: (tab: 'online' | 'directory' | 'recent') => void;
    onlineUserIds: Set<string>;
}

export function Sidebar({
    users,
    currentUser,
    selectedUser,
    onSelectUser,
    searchQuery,
    onSearchChange,
    activeTab,
    onTabChange,
    onlineUserIds
}: SidebarProps) {
    const filteredUsers = users.filter(u => u.sys_id !== currentUser?.sys_id);

    return (
        <div className="w-80 bg-gray-900 border-r border-gray-800 flex flex-col h-full">
            <div className="p-4 border-b border-gray-800 bg-gray-900 shadow-sm z-10 space-y-3">
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-bold text-white tracking-tight">Chatty</h2>
                    <div className="text-xs text-gray-400">
                        {currentUser?.name || '...'}
                    </div>
                </div>

                {/* Search Bar */}
                <div className="relative">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 absolute left-3 top-2.5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input
                        type="text"
                        placeholder="Search users..."
                        value={searchQuery}
                        onChange={(e) => onSearchChange(e.target.value)}
                        className="w-full bg-gray-800 text-sm text-gray-200 rounded-md pl-9 pr-3 py-2 border border-gray-700 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 placeholder-gray-500"
                    />
                </div>

                {/* Tabs */}
                <div className="flex bg-gray-800/50 p-1 rounded-lg gap-1">
                    <button
                        onClick={() => onTabChange('recent')}
                        className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${activeTab === 'recent'
                            ? 'bg-blue-600 text-white shadow'
                            : 'text-gray-400 hover:text-gray-200'
                            }`}
                    >
                        Recent
                    </button>
                    <button
                        onClick={() => onTabChange('online')}
                        className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${activeTab === 'online'
                            ? 'bg-blue-600 text-white shadow'
                            : 'text-gray-400 hover:text-gray-200'
                            }`}
                    >
                        Online
                    </button>
                    <button
                        onClick={() => onTabChange('directory')}
                        className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${activeTab === 'directory'
                            ? 'bg-blue-600 text-white shadow'
                            : 'text-gray-400 hover:text-gray-200'
                            }`}
                    >
                        All users
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 px-2 mt-2">
                    {activeTab === 'recent' ? 'Recent Chats' : activeTab === 'online' ? 'Online Users' : 'All users'}
                </div>
                <div className="space-y-0.5">
                    {filteredUsers.map(user => (
                        <button
                            key={user.sys_id}
                            onClick={() => onSelectUser(user)}
                            className={`w-full text-left px-3 py-2 rounded-md flex items-center transition-all duration-200 group
                                ${selectedUser?.sys_id === user.sys_id
                                    ? 'bg-blue-600 text-white shadow-md'
                                    : 'text-gray-400 hover:bg-gray-800 hover:text-gray-100'
                                }`}
                        >
                            <div className="relative">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium mr-3
                                     ${selectedUser?.sys_id === user.sys_id ? 'bg-blue-500 text-white' : 'bg-gray-700 text-gray-300'}`}>
                                    {user.name.charAt(0)}
                                </div>
                                {/* Status dot */}
                                {onlineUserIds.has(user.sys_id) && (
                                    <div className="absolute bottom-0 right-3 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-gray-900"></div>
                                )}
                            </div>
                            <span className="font-medium truncate text-sm">{user.name}</span>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
