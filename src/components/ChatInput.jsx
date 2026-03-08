// src/components/ChatInput.jsx
import { useState, useRef, useEffect } from 'react';

const ChatInput = ({ onSend, disabled, textareaRef }) => {
    const [input, setInput] = useState('');

    // Auto-resize textarea
    useEffect(() => {
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = 'auto';
            const newHeight = Math.min(textarea.scrollHeight, 150); // Max ~6 lines
            textarea.style.height = `${newHeight}px`;
        }
    }, [input, textareaRef]);

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleSend = () => {
        if (input.trim() && !disabled) {
            onSend(input.trim());
            setInput('');
        }
    };

    return (
        <div className="p-4 bg-gray-800 border-t border-gray-700">
            <div className="max-w-4xl mx-auto relative flex items-end space-x-2 bg-gray-900 rounded-xl border border-gray-700 p-2 focus-within:border-blue-500 transition-colors">
                <textarea
                    ref={textareaRef}
                    rows="1"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={disabled}
                    placeholder={disabled ? "AI is thinking..." : "Type a message... (Shift+Enter for new line)"}
                    className="flex-1 bg-transparent text-gray-100 outline-none resize-none py-2 px-3 text-sm max-h-[150px] custom-scrollbar disabled:opacity-50"
                />
                
                <div className="flex flex-col items-center justify-end h-full pb-1 px-1">
                    <span className="text-[10px] text-gray-500 mb-1 font-mono">
                        {input.length}
                    </span>
                    <button
                        onClick={handleSend}
                        disabled={!input.trim() || disabled}
                        className={`p-2 rounded-lg transition-all ${
                            input.trim() && !disabled 
                                ? 'bg-blue-600 text-white hover:bg-blue-500' 
                                : 'bg-gray-800 text-gray-600 cursor-not-allowed'
                        }`}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                            <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
                        </svg>
                    </button>
                </div>
            </div>
            
            <p className="text-center text-[10px] text-gray-500 mt-2 uppercase tracking-widest font-bold">
                QwenBot Local AI • {disabled ? 'Responding...' : 'Ready'}
            </p>
        </div>
    );
};

export default ChatInput;
