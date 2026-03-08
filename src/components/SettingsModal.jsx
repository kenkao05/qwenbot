// src/components/SettingsModal.jsx
import { useState, useEffect } from 'react';

const SettingsModal = ({ isOpen, onClose, shortcuts, systemPrompt, onSave }) => {
    const [localShortcuts, setLocalShortcuts] = useState(shortcuts);
    const [localSystemPrompt, setLocalSystemPrompt] = useState(systemPrompt);

    // Sync local state when modal opens
    useEffect(() => {
        if (isOpen) {
            setLocalShortcuts(shortcuts);
            setLocalSystemPrompt(systemPrompt);
        }
    }, [isOpen, shortcuts, systemPrompt]);

    if (!isOpen) return null;

    const handleShortcutChange = (key, value) => {
        // Take only the last character for single key shortcuts
        const char = value.slice(-1).toLowerCase();
        if (char) {
            setLocalShortcuts(prev => ({ ...prev, [key]: char }));
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="px-6 py-4 border-b border-gray-700 flex justify-between items-center bg-gray-900/50">
                    <h2 className="text-xl font-bold text-white flex items-center">
                        <svg className="w-5 h-5 mr-3 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        Settings
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors p-1 hover:bg-gray-700 rounded-lg">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    <div>
                        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-4">Global Shortcuts</h3>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between group">
                                <span className="text-gray-200 text-sm">New Chat</span>
                                <div className="flex items-center space-x-2">
                                    <span className="text-[10px] text-gray-500 uppercase font-mono px-1.5 py-0.5 border border-gray-700 rounded">Ctrl</span>
                                    <span className="text-gray-500">+</span>
                                    <input 
                                        type="text" 
                                        value={localShortcuts.newChat}
                                        onChange={(e) => handleShortcutChange('newChat', e.target.value)}
                                        className="bg-gray-900 border border-gray-700 rounded px-2 py-1 w-12 text-center text-sm text-blue-400 font-bold outline-none focus:border-blue-500 transition-colors"
                                    />
                                </div>
                            </div>
                            
                            <div className="flex items-center justify-between group">
                                <span className="text-gray-200 text-sm">Focus Search</span>
                                <div className="flex items-center space-x-2">
                                    <span className="text-[10px] text-gray-500 uppercase font-mono px-1.5 py-0.5 border border-gray-700 rounded">Ctrl</span>
                                    <span className="text-gray-500">+</span>
                                    <input 
                                        type="text" 
                                        value={localShortcuts.search}
                                        onChange={(e) => handleShortcutChange('search', e.target.value)}
                                        className="bg-gray-900 border border-gray-700 rounded px-2 py-1 w-12 text-center text-sm text-blue-400 font-bold outline-none focus:border-blue-500 transition-colors"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-4">System Instructions (Environment Memory)</h3>
                        <p className="text-[10px] text-gray-400 mb-2 leading-relaxed">
                            Describe your hardware, software, or personal preferences. QwenBot will "remember" these details in every chat.
                        </p>
                        <textarea
                            value={localSystemPrompt}
                            onChange={(e) => setLocalSystemPrompt(e.target.value)}
                            className="w-full h-32 bg-gray-900 border border-gray-700 rounded-lg p-3 text-sm text-gray-200 outline-none focus:border-blue-500 transition-all resize-none custom-scrollbar"
                            placeholder="Example: I am running on Linux Mint 22. My hardware is a Ryzen 7. I use Antigravity tools..."
                        />
                    </div>

                    <div className="pt-2 border-t border-gray-700/50 flex justify-end space-x-3">
                        <button 
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-semibold text-gray-400 hover:text-white transition-colors"
                        >
                            Cancel
                        </button>
                        <button 
                            onClick={() => onSave(localShortcuts, localSystemPrompt)}
                            className="px-6 py-2 text-sm font-bold bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-all shadow-lg shadow-blue-900/20 active:scale-95"
                        >
                            Save Changes
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SettingsModal;
