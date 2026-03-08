// src/components/ChatMessage.jsx
import ReactMarkdown from 'react-markdown';
import hljs from 'highlight.js/lib/core';
import javascript from 'highlight.js/lib/languages/javascript';
import typescript from 'highlight.js/lib/languages/typescript';
import python from 'highlight.js/lib/languages/python';
import bash from 'highlight.js/lib/languages/bash';
import json from 'highlight.js/lib/languages/json';
import html from 'highlight.js/lib/languages/xml';
import css from 'highlight.js/lib/languages/css';
import markdown from 'highlight.js/lib/languages/markdown';
import 'highlight.js/styles/github-dark.css';
import { useState, useEffect } from 'react';

// Register specific languages as requested in PRD
hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('typescript', typescript);
hljs.registerLanguage('python', python);
hljs.registerLanguage('bash', bash);
hljs.registerLanguage('json', json);
hljs.registerLanguage('html', html);
hljs.registerLanguage('css', css);
hljs.registerLanguage('markdown', markdown);

import { saveToLaptop } from '../utils/export';

const ChatMessage = ({ message, isLast, onRegenerate }) => {
    const isAssistant = message.role === 'assistant';
    const isUser = message.role === 'user';
    const isSystem = message.role === 'system';
    
    if (isSystem) return null;

    const [copyStatus, setCopyStatus] = useState(null);
    const [saveStatus, setSaveStatus] = useState(null); // { type: 'success' | 'error', message: string }

    const handleCopy = () => {
        navigator.clipboard.writeText(message.content);
        setCopyStatus('copied');
        setTimeout(() => setCopyStatus(null), 2000);
    };

    const handleSaveMessage = async () => {
        const today = new Date().toISOString().split('T')[0];
        const filename = `message-export-${Date.now()}.md`;
        
        setSaveStatus({ type: 'info', message: 'Saving...' });
        const result = await saveToLaptop(message.content, filename, today);
        
        if (result.success) {
            setSaveStatus({ 
                type: 'success', 
                message: `Saved → ${result.path}` 
            });
        } else {
            setSaveStatus({ 
                type: 'error', 
                message: `Save failed — ${result.error}` 
            });
        }
        setTimeout(() => setSaveStatus(null), 5000);
    };

    const formatTime = (timestamp) => {
        if (!timestamp) return '';
        return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className={`flex w-full mb-6 ${isAssistant ? 'justify-start' : 'justify-end'}`}>
            <div className={`max-w-[85%] group relative ${isAssistant ? 'mr-12' : 'ml-12'}`}>
                {/* Role Header & Timestamp */}
                <div className={`flex items-baseline mb-1 space-x-2 ${isAssistant ? 'flex-row' : 'flex-row-reverse space-x-reverse'}`}>
                    <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
                        {isAssistant ? 'Assistant' : 'You'}
                    </span>
                    <span className="text-[10px] text-gray-500 font-medium">
                        {formatTime(message.timestamp)}
                    </span>
                </div>

                {/* Message Bubble */}
                <div className={`rounded-2xl px-4 py-3 shadow-sm ${
                    isAssistant 
                        ? 'bg-gray-700 text-gray-100 rounded-tl-none' 
                        : 'bg-blue-600 text-white rounded-tr-none'
                }`}>
                    <div className="prose prose-invert prose-sm max-w-none break-words">
                        <ReactMarkdown
                            components={{
                                code({ node, inline, className, children, ...props }) {
                                    const match = /language-(\w+)/.exec(className || '');
                                    const lang = match ? match[1] : '';
                                    
                                    if (!inline && lang) {
                                        try {
                                            const codeStr = String(children).replace(/\n$/, '');
                                            // Check if language is supported, otherwise fallback
                                            const highlighted = hljs.getLanguage(lang) 
                                                ? hljs.highlight(codeStr, { language: lang }).value
                                                : hljs.highlightAuto(codeStr).value;

                                            const getFileDetails = () => {
                                                const extensionMap = {
                                                    'markdown': '.md', 'md': '.md',
                                                    'javascript': '.js', 'js': '.js',
                                                    'typescript': '.ts', 'ts': '.ts',
                                                    'python': '.py', 'py': '.py',
                                                    'bash': '.sh', 'shell': '.sh', 'sh': '.sh',
                                                    'json': '.json',
                                                    'html': '.html',
                                                    'css': '.css',
                                                    'jsx': '.jsx',
                                                    'tsx': '.tsx'
                                                };
                                                const ext = extensionMap[lang.toLowerCase()] || '.txt';
                                                const firstLine = codeStr.split('\n')[0].trim();
                                                let fileName = `qwenbot-export-${Date.now()}${ext}`;

                                                if (firstLine.startsWith('#')) {
                                                    fileName = firstLine.replace(/^#+\s*/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-') + ext;
                                                } else if (firstLine.startsWith('//') || firstLine.startsWith('#')) {
                                                    const match = firstLine.match(/(\/\/\s*|#\s*)([\w.-]+)/);
                                                    if (match && match[2]) fileName = match[2];
                                                }
                                                return { fileName, ext };
                                            };

                                            const handleDownload = () => {
                                                const { fileName } = getFileDetails();
                                                const blob = new Blob([codeStr], { type: 'text/plain' });
                                                const url = URL.createObjectURL(blob);
                                                const a = document.createElement('a');
                                                a.href = url;
                                                a.download = fileName;
                                                a.click();
                                                URL.revokeObjectURL(url);
                                            };

                                            const handleSaveToLaptop = async () => {
                                                const { fileName } = getFileDetails();
                                                const today = new Date().toISOString().split('T')[0];
                                                setSaveStatus({ type: 'info', message: 'Saving code block...' });
                                                const result = await saveToLaptop(codeStr, fileName, today);
                                                
                                                if (result.success) {
                                                    setSaveStatus({ 
                                                        type: 'success', 
                                                        message: `Saved Code Block → ${result.path}` 
                                                    });
                                                } else {
                                                    setSaveStatus({ type: 'error', message: `Save failed — ${result.error}` });
                                                }
                                                setTimeout(() => setSaveStatus(null), 5000);
                                            };

                                            return (
                                                <div className="relative my-4 rounded-lg overflow-hidden bg-gray-900 border border-gray-700">
                                                    <div className="flex items-center justify-between px-4 py-1.5 bg-gray-800 text-[10px] text-gray-400 font-mono uppercase border-b border-gray-700">
                                                        <span>{lang}</span>
                                                        <div className="flex items-center space-x-3">
                                                            <button 
                                                                onClick={handleSaveToLaptop}
                                                                className="hover:text-white transition-colors flex items-center"
                                                                title="Save directly to Documents/qwenbot-exports"
                                                            >
                                                                <span className="mr-1 text-blue-400">💾</span> Save
                                                            </button>
                                                            <button 
                                                                onClick={handleDownload}
                                                                className="hover:text-white transition-colors flex items-center"
                                                            >
                                                                <span className="mr-1">⬇</span> Download
                                                            </button>
                                                            <button 
                                                                onClick={() => {
                                                                    navigator.clipboard.writeText(codeStr);
                                                                }}
                                                                className="hover:text-white transition-colors"
                                                            >
                                                                Copy
                                                            </button>
                                                        </div>
                                                    </div>
                                                    <pre className="p-4 overflow-x-auto m-0">
                                                        <code 
                                                            className={className} 
                                                            dangerouslySetInnerHTML={{ __html: highlighted }} 
                                                        />
                                                    </pre>
                                                </div>
                                            );
                                        } catch (e) {
                                            console.warn('Highlight.js error:', e);
                                        }
                                    }
                                    return (
                                        <code className={`${className} bg-gray-800 px-1 rounded text-pink-400`} {...props}>
                                            {children}
                                        </code>
                                    );
                                }
                            }}
                        >
                            {message.content}
                        </ReactMarkdown>
                    </div>
                </div>

                {/* Save Feedback Toast (simplified implementation) */}
                {saveStatus && (
                    <div className={`mt-2 text-[10px] px-3 py-1.5 rounded border ${
                        saveStatus.type === 'error' ? 'bg-red-900/40 border-red-800 text-red-200' : 
                        saveStatus.type === 'info' ? 'bg-blue-900/40 border-blue-800 text-blue-200' :
                        'bg-green-900/40 border-green-800 text-green-200'
                    } flex items-center animate-in fade-in slide-in-from-top-2 duration-300`}>
                        {saveStatus.type === 'info' && <svg className="animate-spin -ml-1 mr-2 h-3 w-3 text-blue-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>}
                        {saveStatus.message}
                    </div>
                )}

                {/* Actions (Copy/Save/Regenerate) */}
                {isAssistant && (
                    <div className="mt-2 flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                            onClick={handleSaveMessage}
                            className="text-gray-400 hover:text-white p-1 hover:bg-gray-700 rounded transition-all"
                            title="Save to Laptop Documents"
                        >
                            <span className="text-sm">💾</span>
                        </button>
                        <button
                            onClick={handleCopy}
                            className="text-gray-400 hover:text-white p-1 hover:bg-gray-700 rounded transition-all"
                            title="Copy message"
                        >
                            {copyStatus === 'copied' ? (
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-green-400">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                </svg>
                            ) : (
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 00-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 01-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 00-3.375-3.375h-1.5a1.125 1.125 0 01-1.125-1.125v-1.5a3.375 3.375 0 00-3.375-3.375H9.75" />
                                </svg>
                            )}
                        </button>
                        
                        {isLast && (
                            <button
                                onClick={onRegenerate}
                                className="text-gray-400 hover:text-white p-1 hover:bg-gray-700 rounded transition-all"
                                title="Regenerate response"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
                                </svg>
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ChatMessage;
