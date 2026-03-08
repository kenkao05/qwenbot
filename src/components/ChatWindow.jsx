// src/components/ChatWindow.jsx
import { useEffect, useRef } from 'react';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';

const ChatWindow = ({ chat, onSendMessage, onRegenerate, isStreaming, textareaRef }) => {
    const scrollRef = useRef(null);

    // Auto-scroll to bottom
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTo({
                top: scrollRef.current.scrollHeight,
                behavior: 'auto' // Use auto for instant snap during stream
            });
        }
    }, [chat?.messages, isStreaming]);

    if (!chat) return null;

    const lastMessage = chat.messages[chat.messages.length - 1];
    const showTypingIndicator = isStreaming && (!lastMessage || lastMessage.role === 'user' || (lastMessage.role === 'assistant' && !lastMessage.content));

    return (
        <div className="flex flex-col h-full overflow-hidden bg-gray-800 w-full relative">
            {/* Messages Area */}
            <div 
                ref={scrollRef}
                className="flex-1 overflow-y-auto custom-scrollbar p-4 md:p-8 flex flex-col items-center"
            >
                <div className="w-full max-w-4xl space-y-6 pb-12">
                    {chat.messages.length === 0 ? (
                        <div className="flex-1 flex flex-col items-center justify-center text-center opacity-40 py-20">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-16 h-16 mb-4">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 01-.923 1.785 0.597 0.597 0 00.904.706 7.614 7.614 0 002.321-1.25c.343-.223.754-.33 1.157-.318 1.143.033 2.316.033 3.488.033z" />
                            </svg>
                            <h3 className="text-xl font-bold">New Conversation</h3>
                            <p className="text-sm">Type something below to start chatting with {chat.model}</p>
                        </div>
                    ) : (
                        chat.messages.map((msg, index) => (
                            <ChatMessage 
                                key={index} 
                                message={msg} 
                                isLast={index === chat.messages.length - 1}
                                onRegenerate={onRegenerate}
                            />
                        ))
                    )}
                    
                    {/* Typing Indicator */}
                    {showTypingIndicator && (
                        <div className="flex justify-start mb-6 w-full">
                            <div className="bg-gray-700 text-gray-400 rounded-2xl p-4 flex space-x-1.5 animate-pulse">
                                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Input Area */}
            <ChatInput onSend={onSendMessage} disabled={isStreaming} textareaRef={textareaRef} />
        </div>
    );
};

export default ChatWindow;
