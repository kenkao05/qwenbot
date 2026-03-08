// src/components/TopBar.jsx
import { useState } from 'react';
import ModelSelector from './ModelSelector';

const TopBar = ({ selectedModel, onModelChange, activeChat, onAppStop }) => {
    const [showExport, setShowExport] = useState(false);
    const [isStopping, setIsStopping] = useState(false);
    const [isConfirmingStop, setIsConfirmingStop] = useState(false);

    const handleExport = (format) => {
        if (!activeChat) return;

        let content = '';
        let filename = `${activeChat.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}`;
        let type = 'text/plain';

        if (format === 'markdown') {
            content = `# ${activeChat.title}\n\n`;
            activeChat.messages.forEach(msg => {
                const role = msg.role === 'user' ? 'You' : 'Assistant';
                content += `### ${role}\n${msg.content}\n\n---\n\n`;
            });
            filename += '.md';
            type = 'text/markdown';
        } else {
            content = JSON.stringify(activeChat, null, 2);
            filename += '.json';
            type = 'application/json';
        }

        const blob = new Blob([content], { type });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
        setShowExport(false);
    };

    const handleStop = async () => {
        setIsStopping(true);
        try {
            const response = await fetch('http://localhost:3001/kill', { method: 'POST' });
            if (!response.ok) throw new Error('Server unreachable');
            // If fetch succeeds, even if server dies immediately, we trigger the UI state
            onAppStop?.();
        } catch (err) {
            console.error("Kill failed:", err);
            alert("Could not reach QwenBot server. It may already be stopped or crashed.\n\nTry running 'qwenbot-kill' in your terminal instead.");
            setIsStopping(false);
            setIsConfirmingStop(false);
        }
    };

    return (
        <header className="h-14 border-b border-gray-700 flex items-center justify-between px-4 bg-gray-800 shrink-0 z-30">
            <div className="flex items-center space-x-4">
                <span className="text-gray-400 font-medium">Model:</span>
                <ModelSelector selectedModel={selectedModel} onModelChange={onModelChange} />
                
                {activeChat && (
                    <div className="relative ml-4">
                        <button 
                            onClick={() => setShowExport(!showExport)}
                            className="text-xs font-bold text-gray-400 hover:text-white uppercase tracking-widest px-3 py-1.5 rounded border border-gray-700 hover:bg-gray-700 transition-all flex items-center"
                        >
                            Export
                            <svg className="w-3 h-3 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                            </svg>
                        </button>

                        {showExport && (
                            <div className="absolute top-full left-0 mt-1 w-32 bg-gray-800 border border-gray-700 rounded-md shadow-xl overflow-hidden py-1">
                                <button 
                                    onClick={() => handleExport('markdown')}
                                    className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white"
                                >
                                    Markdown (.md)
                                </button>
                                <button 
                                    onClick={() => handleExport('json')}
                                    className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white"
                                >
                                    JSON (.json)
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div className="flex items-center space-x-3">
                {isConfirmingStop ? (
                    <div className="flex items-center space-x-2 animate-in fade-in slide-in-from-right-2 duration-200">
                        <span className="text-[10px] text-gray-400 font-bold uppercase mr-1">Really Stop?</span>
                        <button 
                            disabled={isStopping}
                            onClick={handleStop}
                            className={`text-[10px] bg-red-600 text-white uppercase font-bold tracking-widest px-3 py-1 rounded hover:bg-red-500 transition-all shadow-lg shadow-red-900/40 ${isStopping ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            {isStopping ? 'Stopping...' : 'Yes, Stop'}
                        </button>
                        <button 
                            disabled={isStopping}
                            onClick={() => setIsConfirmingStop(false)}
                            className="text-[10px] text-gray-400 hover:text-white uppercase font-bold tracking-widest px-3 py-1 rounded border border-gray-700 hover:bg-gray-700 transition-all"
                        >
                            Cancel
                        </button>
                    </div>
                ) : (
                    <button 
                        onClick={() => setIsConfirmingStop(true)}
                        className="text-[10px] text-red-400 hover:text-white uppercase font-bold tracking-widest px-2 py-1 rounded border border-red-900/50 hover:bg-red-900/50 transition-all flex items-center shadow-lg shadow-red-900/10 active:scale-95 transition-active"
                    >
                        <span className="mr-1.5 focus:outline-none">⏹</span> Stop QwenBot
                    </button>
                )}
                
                <div className="text-[10px] text-gray-500 uppercase font-bold tracking-widest px-2 py-1 rounded border border-gray-700">
                    Ollama Local
                </div>
            </div>
        </header>
    );
};

export default TopBar;
