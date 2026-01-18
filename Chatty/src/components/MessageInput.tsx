import { useState, KeyboardEvent } from "react";

interface MessageInputProps {
    onSendMessage: (text: string) => void;
    disabled?: boolean;
}

export function MessageInput({ onSendMessage, disabled }: MessageInputProps) {
    const [text, setText] = useState("");

    const handleSend = () => {
        if (text.trim() && !disabled) {
            onSendMessage(text);
            setText("");
        }
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="p-4 border-t border-gray-800 bg-gray-900">
            <div className="flex items-center gap-2 bg-gray-800 rounded-lg border border-gray-700 px-4 py-2 focus-within:ring-2 focus-within:ring-blue-500/50 focus-within:border-blue-500 transition-all">
                <input
                    type="text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Type a message..."
                    className="flex-1 bg-transparent text-gray-100 placeholder-gray-500 outline-none text-sm py-1"
                    disabled={disabled}
                    autoFocus
                />
                <button
                    onClick={handleSend}
                    disabled={!text.trim() || disabled}
                    className={`p-1.5 rounded-md transition-colors 
                        ${text.trim() && !disabled
                            ? 'text-blue-400 hover:bg-blue-500/10 hover:text-blue-300'
                            : 'text-gray-600 cursor-not-allowed'}`}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                        <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
                    </svg>
                </button>
            </div>
            <div className="mt-2 text-[10px] text-gray-500 text-center">
                Press Enter to send
            </div>
        </div>
    );
}
