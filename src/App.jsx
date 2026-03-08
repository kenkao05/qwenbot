import { useState, useEffect, useRef } from 'react';
import { useChats } from './hooks/useChats';
import { useFolders } from './hooks/useFolders';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import ChatWindow from './components/ChatWindow';
import SettingsModal from './components/SettingsModal';
import { streamChat } from './utils/ollama';

const StoppedScreen = () => (
  <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-gray-900 text-white p-8 text-center animate-in fade-in duration-500">
    <div className="w-20 h-20 bg-red-900/20 border border-red-500/30 rounded-full flex items-center justify-center mb-6 shadow-2xl shadow-red-900/20">
      <span className="text-4xl">⏹</span>
    </div>
    <h1 className="text-3xl font-bold mb-2">QwenBot Stopped</h1>
    <p className="text-gray-400 max-w-md mb-8 leading-relaxed">
      All background processes have been terminated through high-priority signals. You can safely close this browser tab now.
    </p>
    <div className="bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-xs text-gray-500 font-mono">
      To restart: <span className="text-blue-400 font-bold">qwenbot-run</span>
    </div>
  </div>
);

function App() {
  const [selectedModel, setSelectedModel] = useState('qwen2.5:3b');
  const [isStreaming, setIsStreaming] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAppStopped, setIsAppStopped] = useState(false);
  const [shortcuts, setShortcuts] = useState(() => {
     const saved = localStorage.getItem('qwenbot_shortcuts');
     return saved ? JSON.parse(saved) : { newChat: 'l', search: '/' };
  });
  const [systemPrompt, setSystemPrompt] = useState(() => {
     return localStorage.getItem('qwenbot_system_prompt') || "You are QwenBot, a specialized local AI assistant. I am running on Linux with Antigravity tools. Please remember my environment and project context.";
  });

  const {
    chats,
    activeChatId,
    activeChat,
    setActiveChatId,
    createChat,
    deleteChat,
    updateChat,
    addMessage, 
    updateMessage,
    setChats,
  } = useChats();

  const {
    folders,
    createFolder,
    deleteFolder,
    updateFolder,
    toggleFolderCollapse,
  } = useFolders();

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const searchInputRef = useRef(null);
  const chatInputRef = useRef(null);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't trigger shortcuts if user is typing in an input/textarea
      if (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA') {
          if (e.key === 'Escape') {
               document.activeElement.blur();
          }
          return;
      }

      // New Chat: Ctrl + [Shortcut]
      if (e.ctrlKey && e.key.toLowerCase() === shortcuts.newChat) {
        e.preventDefault();
        createChat();
        chatInputRef.current?.focus();
      }
      
      // Focus Search: Ctrl + [Shortcut]
      if (e.ctrlKey && e.key === shortcuts.search) {
        e.preventDefault();
        setIsSidebarOpen(true);
        setTimeout(() => searchInputRef.current?.focus(), 100);
      }

      // Focus Chat Input: Esc
      if (e.key === 'Escape') {
          chatInputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [createChat, shortcuts]);

  const handleSaveSettings = (newShortcuts, newSystemPrompt) => {
      setShortcuts(newShortcuts);
      localStorage.setItem('qwenbot_shortcuts', JSON.stringify(newShortcuts));
      setSystemPrompt(newSystemPrompt);
      localStorage.setItem('qwenbot_system_prompt', newSystemPrompt);
      setIsSettingsOpen(false);
  };

  // Function to move a chat to a folder
  const handleMoveChatToFolder = (chatId, folderId) => {
      updateChat(chatId, { folderId });
  };

  // Function to delete a folder without deleting its chats
  const handleFolderDelete = (folderId) => {
      // Move all chats in this folder back to root
      setChats((prev) =>
          prev.map((chat) =>
              chat.folderId === folderId ? { ...chat, folderId: null } : chat
          )
      );
      // Then delete the folder
      deleteFolder(folderId);
  };

  const handleSendMessage = async (content) => {
    if (!activeChatId || isStreaming) return;

    // 1. Add user message
    const userMessage = {
      role: 'user',
      content,
      timestamp: Date.now()
    };
    addMessage(activeChatId, userMessage);
    setIsStreaming(true);

    // 2. Prepare assistant message placeholder
    // Note: Since addMessage is async in state updates, we calculate the next index
    // based on current chats state.
    const currentChat = chats.find(c => c.id === activeChatId);
    if (!currentChat) {
        setIsStreaming(false);
        return;
    }
    
    const assistantMessageIndex = currentChat.messages.length + 1;
    const assistantMessage = {
      role: 'assistant',
      content: '',
      timestamp: Date.now()
    };
    addMessage(activeChatId, assistantMessage);

    // 3. Stream from Ollama
    const history = [
      { role: 'system', content: systemPrompt },
      ...currentChat.messages, 
      userMessage
    ].map(m => ({
      role: m.role,
      content: m.content
    }));

    await streamChat(
      selectedModel,
      history,
      (token) => {
        updateMessage(activeChatId, assistantMessageIndex, (prev) => prev + token);
      },
      (error) => {
        updateMessage(activeChatId, assistantMessageIndex, (prev) => 
          prev + `\n\n⚠️ **Error:** ${error}.`
        );
      }
    );

    setIsStreaming(false);
  };

  const handleRegenerate = async () => {
    if (!activeChat || activeChat.messages.length < 2 || isStreaming) return;

    const lastMessage = activeChat.messages[activeChat.messages.length - 1];
    if (lastMessage.role !== 'assistant') return;

    // Remove last assistant message
    setChats(prev => prev.map(c => {
      if (c.id === activeChatId) {
        return { ...c, messages: c.messages.slice(0, -1) };
      }
      return c;
    }));

    // Trigger same logic as sending but with existing history
    setIsStreaming(true);
    
    const assistantMessageIndex = activeChat.messages.length - 1;
    const assistantMessage = {
      role: 'assistant',
      content: '',
      timestamp: Date.now()
    };
    addMessage(activeChatId, assistantMessage);

    const history = [
      { role: 'system', content: systemPrompt },
      ...activeChat.messages.slice(0, -1)
    ].map(m => ({
      role: m.role,
      content: m.content
    }));

    await streamChat(
      selectedModel,
      history,
      (token) => {
        updateMessage(activeChatId, assistantMessageIndex, (prev) => prev + token);
      },
      (error) => {
        updateMessage(activeChatId, assistantMessageIndex, (prev) => 
          prev + `\n\n⚠️ **Error:** ${error}`
        );
      }
    );

    setIsStreaming(false);
  };

  if (isAppStopped) return <StoppedScreen />;

  return (
    <div className="flex h-screen w-screen bg-gray-800 text-white overflow-hidden">
        
      {/* Sidebar toggle button (visible when sidebar is closed) */}
      {!isSidebarOpen && (
        <button 
           onClick={() => setIsSidebarOpen(true)}
           className="absolute top-3 left-3 z-50 p-2 bg-gray-900 border border-gray-700 rounded-md text-gray-400 hover:text-white"
           title="Open sidebar"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
             <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12" />
          </svg>
        </button>
      )}

      {/* Sidebar Layout Area */}
      <div className={`relative h-full z-40 bg-gray-900 shadow-xl flex-shrink-0 transition-all duration-300 ease-in-out ${isSidebarOpen ? 'w-64' : 'w-0'}`}>
          <div className={`h-full w-64 transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
              <Sidebar 
                chats={chats}
                folders={folders}
                activeChatId={activeChatId}
                searchInputRef={searchInputRef}
                onChatSelect={setActiveChatId}
                onChatCreate={createChat}
                onChatDelete={deleteChat}
                onChatRename={(id, title) => updateChat(id, { title })}
                onFolderCreate={createFolder}
                onFolderDelete={handleFolderDelete}
                onFolderToggleCollapse={toggleFolderCollapse}
                onMoveChatToFolder={handleMoveChatToFolder}
                onSettingsOpen={() => setIsSettingsOpen(true)}
                shortcuts={shortcuts}
              />
              
               <button 
                 onClick={() => setIsSidebarOpen(false)}
                 className="absolute top-3 -right-10 p-2 bg-gray-900 border border-l-0 border-gray-700 rounded-r-md text-gray-400 hover:text-white transition-colors"
                 title="Close sidebar"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                   <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                </svg>
              </button>
          </div>
      </div>
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full bg-gray-800 overflow-hidden">
         <TopBar 
            selectedModel={selectedModel} 
            onModelChange={setSelectedModel} 
            activeChat={activeChat}
            onAppStop={() => setIsAppStopped(true)}
         />
         
         <div className="flex-1 overflow-hidden relative min-h-0">
             {activeChat ? (
                 <ChatWindow 
                    chat={activeChat}
                    textareaRef={chatInputRef}
                    onSendMessage={handleSendMessage}
                    onRegenerate={handleRegenerate}
                    isStreaming={isStreaming}
                 />
             ) : (
                 <div className="flex flex-col items-center justify-center h-full text-gray-500 p-8 text-center flex-1">
                    <div className="w-20 h-20 bg-gray-700 rounded-3xl flex items-center justify-center mb-6 shadow-2xl rotate-3">
                         <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10 text-gray-400">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 01-.923 1.785 0.597 0.597 0 00.904.706 7.614 7.614 0 002.321-1.25c.343-.223.754-.33 1.157-.318 1.143.033 2.316.033 3.488.033z" />
                         </svg>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-300 mb-2">Welcome to QwenBot</h2>
                    <p className="max-w-xs">Select a chat from the sidebar or click "New Chat" to begin your local AI session.</p>
                 </div>
             )}
         </div>
      </div>

      {/* Settings Modal */}
      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        shortcuts={shortcuts}
        systemPrompt={systemPrompt}
        onSave={handleSaveSettings}
      />
      
    </div>
  );
}

export default App;
