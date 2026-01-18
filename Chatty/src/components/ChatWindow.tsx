import { useEffect, useRef } from "react";
import { ChatMessage, ServiceNowUser } from "../services/api";
import { MessageInput } from "./MessageInput";

interface ChatWindowProps {
    recipient: ServiceNowUser;
    currentUser: ServiceNowUser;
    messages: ChatMessage[];
    onSendMessage: (text: string) => void;
    isRecipientOnline: boolean;
}

export function ChatWindow({ recipient, currentUser, messages, onSendMessage, isRecipientOnline }: ChatWindowProps) {
    const bottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    return (
        <div className="flex-1 flex flex-col h-full bg-gray-950">
            {/* Header */}
            <div className="px-6 py-3 border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm shadow-sm flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-medium shadow-lg shadow-blue-500/20">
                        {recipient.name.charAt(0)}
                    </div>
                    <div>
                        <h3 className="font-semibold text-gray-100">{recipient.name}</h3>
                        {isRecipientOnline ? (
                            <div className="flex items-center gap-1.5">
                                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                                <p className="text-xs text-green-400 font-medium">Active now</p>
                            </div>
                        ) : (
                            <p className="text-xs text-gray-500">Offline</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                {messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-gray-500 opacity-60">
                        <div className="w-16 h-16 bg-gray-800 rounded-2xl flex items-center justify-center mb-4">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 0 1 .865-.501 48.172 48.172 0 0 0 3.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z" />
                            </svg>
                        </div>
                        <p>Start a conversation with {recipient.name}</p>
                    </div>
                ) : (
                    messages.map((msg) => {
                        const isMe = msg.sender.value === currentUser.sys_id;
                        return (
                            <div key={msg.sys_id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} group`}>
                                <div className={`flex flex-col max-w-[70%] ${isMe ? 'items-end' : 'items-start'}`}>
                                    <div className={`
                                    py-2 px-4 rounded-2xl shadow-sm text-sm leading-relaxed
                                    ${isMe
                                            ? 'bg-blue-600 text-white rounded-br-sm'
                                            : 'bg-gray-800 text-gray-200 rounded-bl-sm border border-gray-700'
                                        }
                                `}>
                                        {msg.message}
                                    </div>
                                    <span className={`text-[10px] text-gray-500 mt-1 px-1 opacity-0 group-hover:opacity-100 transition-opacity`}>
                                        {msg.sys_created_on}
                                    </span>
                                </div>
                            </div>
                        );
                    })
                )}
                <div ref={bottomRef} />
            </div>

            {/* Input Area */}
            <MessageInput onSendMessage={onSendMessage} />
        </div>
    );
}
