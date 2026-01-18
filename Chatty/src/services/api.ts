import axios from 'axios';

const TABLE_USERS = '/api/now/table/sys_user';
const TABLE_MESSAGES = '/api/now/table/x_1122545_chatty_chatty_messages';
const TABLE_PRESENCE = '/api/now/table/sys_user_presence';

export interface ServiceNowUser {
    sys_id: string;
    name: string;
    email: string;
    avatar: string;
    active: string;
}

export interface ChatMessage {
    sys_id: string;
    sys_created_on: string;
    message: string;
    sender: {
        link: string;
        value: string;
    };
    senderName?: string; // Added for notifications
    recipient: {
        link: string;
        value: string;
    };
}

export const api = {
    getOnlineUsers: async (): Promise<ServiceNowUser[]> => {
        try {
            // Query presence table for online users
            const response = await axios.get(TABLE_PRESENCE, {
                params: {
                    sysparm_query: 'status=online^user.active=true^user.nameISNOTEMPTY^ORDERBYuser.name',
                    sysparm_fields: 'user.sys_id,user.name,user.email,user.avatar,user.active',
                    sysparm_limit: 50
                }
            });

            return response.data.result.map((item: any) => ({
                sys_id: item['user.sys_id'],
                name: item['user.name'],
                email: item['user.email'],
                avatar: item['user.avatar'],
                active: item['user.active']
            }));
        } catch (error) {
            console.error('Error fetching online users:', error);
            return [];
        }
    },

    getUsers: async (search: string = ''): Promise<ServiceNowUser[]> => {
        try {
            let encodedQuery = 'active=true^nameISNOTEMPTY';
            if (search) {
                encodedQuery += `^nameLIKE${search}`;
            }

            encodedQuery += '^ORDERBYname';

            const response = await axios.get(TABLE_USERS, {
                params: {
                    sysparm_query: encodedQuery,
                    sysparm_fields: 'sys_id,name,email,avatar,active',
                    sysparm_limit: 50
                }
            });
            return response.data.result;
        } catch (error) {
            console.error('Error fetching users:', error);
            return [];
        }
    },

    getMessages: async (user1Id: string, user2Id: string): Promise<ChatMessage[]> => {
        const query = `sender=${user1Id}^recipient=${user2Id}^NQsender=${user2Id}^recipient=${user1Id}^ORDERBYsys_created_on`;

        try {
            const response = await axios.get(TABLE_MESSAGES, {
                params: {
                    sysparm_query: query,
                    sysparm_fields: 'sys_id,sys_created_on,message,sender,recipient'
                }
            });
            return response.data.result;
        } catch (error) {
            console.error('Error fetching messages:', error);
            return [];
        }
    },

    sendMessage: async (message: string, recipientId: string, senderId: string): Promise<ChatMessage | null> => {
        try {
            const response = await axios.post(TABLE_MESSAGES, {
                message: message,
                recipient: recipientId,
                sender: senderId
            });
            return response.data.result;
        } catch (error) {
            console.error('Error sending message:', error);
            return null;
        }
    },

    getCurrentUser: async (): Promise<ServiceNowUser | null> => {
        try {
            const response = await axios.get(TABLE_USERS, {
                params: {
                    sysparm_query: 'sys_id=javascript:gs.getUserID()',
                    sysparm_fields: 'sys_id,name,email,avatar'
                }
            });
            return response.data.result[0] || null;
        } catch (error) {
            console.error("Error fetching current user", error);
            return null;
        }
    },

    getRecentConversations: async (currentUserId: string): Promise<ServiceNowUser[]> => {
        try {
            // Get last 50 messages involving me
            const query = `sender=${currentUserId}^ORrecipient=${currentUserId}^ORDERBYDESCsys_created_on`;
            const response = await axios.get(TABLE_MESSAGES, {
                params: {
                    sysparm_query: query,
                    sysparm_fields: 'sender,recipient',
                    sysparm_limit: 50
                }
            });

            const messages = response.data.result;
            const uniqueUserIds = new Set<string>();

            messages.forEach((msg: any) => {
                // In ServiceNow REST, reference fields usually come as { link: "...", value: "..." }
                // or just "value" depending on config. "getMessages" assumes object with .value
                const senderId = msg.sender?.value || msg.sender;
                const recipientId = msg.recipient?.value || msg.recipient;

                const otherId = senderId === currentUserId ? recipientId : senderId;

                if (otherId && !uniqueUserIds.has(otherId)) {
                    uniqueUserIds.add(otherId);
                }
            });

            if (uniqueUserIds.size === 0) return [];

            // Fetch details for these users
            const userIdsStr = Array.from(uniqueUserIds).join(',');
            const usersResponse = await axios.get(TABLE_USERS, {
                params: {
                    sysparm_query: `sys_idIN${userIdsStr}`,
                    sysparm_fields: 'sys_id,name,email,avatar,active'
                }
            });

            return usersResponse.data.result;
        } catch (error) {
            console.error('Error fetching recent conversations:', error);
            return [];
        }
    },

    getNewMessages: async (userId: string, since: string): Promise<ChatMessage[]> => {
        try {
            const query = `recipient=${userId}^sys_created_on>${since}^ORDERBYDESCsys_created_on`;
            const response = await axios.get(TABLE_MESSAGES, {
                params: {
                    sysparm_query: query,
                    sysparm_fields: 'sys_id,sys_created_on,message,sender,recipient',
                    sysparm_limit: 10,
                    sysparm_display_value: 'all'
                }
            });

            // Map the 'all' format back to flat format used by app
            return response.data.result.map((item: any) => ({
                sys_id: item.sys_id.value,
                sys_created_on: item.sys_created_on.value,
                message: item.message.value,
                sender: {
                    link: item.sender.link,
                    value: item.sender.value
                },
                senderName: item.sender.display_value,
                recipient: {
                    link: item.recipient.link,
                    value: item.recipient.value
                }
            }));
        } catch (error) {
            console.error('Error checking new messages:', error);
            return [];
        }
    }
};
