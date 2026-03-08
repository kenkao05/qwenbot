import { useState } from 'react';
import ChatListItem from './ChatListItem';
import ChatFolder from './ChatFolder';
import SearchBar from './SearchBar';

const Sidebar = ({
    chats,
    folders,
    activeChatId,
    onChatSelect,
    onChatCreate,
    onChatDelete,
    onChatRename,
    onFolderCreate,
    onFolderDelete,
    onFolderToggleCollapse,
    onMoveChatToFolder,
    searchInputRef,
    onSettingsOpen,
    shortcuts
}) => {
    const [searchQuery, setSearchQuery] = useState('');

    // Filter chats based on search query
    const filteredChats = chats.filter(chat => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        
        // Search in title
        if (chat.title && chat.title.toLowerCase().includes(query)) return true;
        
        // Search in messages
        if (chat.messages && chat.messages.some(msg => msg.content.toLowerCase().includes(query))) return true;
        
        return false;
    });

    // Handle drag and drop for folders (simplified - just styling setup for now)
    const handleDragStart = (e, chatId) => {
        e.dataTransfer.setData('chatId', chatId);
    };

    const handleDropOnFolder = (e, folderId) => {
        e.preventDefault();
        e.stopPropagation();
        const chatId = e.dataTransfer.getData('chatId');
        if (chatId) {
            onMoveChatToFolder(chatId, folderId);
        }
    };

    const handleDropOnRoot = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const chatId = e.dataTransfer.getData('chatId');
        if (chatId) {
            onMoveChatToFolder(chatId, null);
        }
    };

    return (
        <div className="flex flex-col h-full w-64 bg-gray-900 border-r border-gray-800 text-white select-none">
            {/* New Chat Button */}
            <div className="p-3">
                <button
                    onClick={onChatCreate}
                    className="flex items-center justify-center w-full bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700 py-2 px-4 rounded-md transition-colors"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mr-2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>
                    New Chat
                    <span className="ml-2 text-[10px] text-gray-500 font-mono border border-gray-600 rounded px-1 uppercase">Ctrl+{shortcuts.newChat}</span>
                </button>
            </div>

            <SearchBar 
                searchQuery={searchQuery} 
                setSearchQuery={setSearchQuery} 
                inputRef={searchInputRef} 
                shortcut={shortcuts.search}
            />

            {/* Folder creation button */}
            {!searchQuery && (
                <div className="px-4 pb-2 flex justify-between items-center group">
                     <span className="text-xs font-semibold text-gray-500 font-bold tracking-widest uppercase">Workspaces</span>
                     <button 
                        onClick={() => {
                            const name = window.prompt("Folder name:");
                            if (name) onFolderCreate(name);
                        }}
                        className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-white transition-opacity"
                        title="New Folder"
                    >
                         <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                           <path strokeLinecap="round" strokeLinejoin="round" d="M12 10.5v6m3-3H9m4.06-7.19l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z" />
                         </svg>
                     </button>
                </div>
            )}

            {/* Chat List Area */}
            <div 
                className="flex-1 overflow-y-auto pb-4 custom-scrollbar"
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDropOnRoot}
            >
                {/* When searching, show flat list. Otherwise, show folders then unassigned chats */}
                {searchQuery ? (
                    filteredChats.length > 0 ? (
                        filteredChats.map(chat => (
                            <ChatListItem
                                key={chat.id}
                                chat={chat}
                                isActive={chat.id === activeChatId}
                                onClick={() => onChatSelect(chat.id)}
                                onDelete={onChatDelete}
                                onRename={onChatRename}
                            />
                        ))
                    ) : (
                        <div className="text-center text-gray-500 text-sm mt-4">No results found</div>
                    )
                ) : (
                    <>
                        {/* Folders */}
                        {folders.map(folder => (
                            <div 
                                key={folder.id}
                                onDragOver={(e) => e.preventDefault()}
                                onDrop={(e) => handleDropOnFolder(e, folder.id)}
                            >
                                <ChatFolder
                                    folder={folder}
                                    onRename={() => {}} // TODO if needed
                                    onDelete={onFolderDelete}
                                    onToggleCollapse={onFolderToggleCollapse}
                                >
                                    {filteredChats
                                        .filter(chat => chat.folderId === folder.id)
                                        .map(chat => (
                                            <div 
                                                key={chat.id}
                                                draggable
                                                onDragStart={(e) => handleDragStart(e, chat.id)}
                                            >
                                                <ChatListItem
                                                    chat={chat}
                                                    isActive={chat.id === activeChatId}
                                                    onClick={() => onChatSelect(chat.id)}
                                                    onDelete={onChatDelete}
                                                    onRename={onChatRename}
                                                />
                                            </div>
                                        ))
                                    }
                                </ChatFolder>
                            </div>
                        ))}

                        {/* Unassigned Chats */}
                        <div className="mt-2">
                             {filteredChats
                                .filter(chat => !chat.folderId)
                                .map(chat => (
                                    <div 
                                        key={chat.id}
                                        draggable
                                        onDragStart={(e) => handleDragStart(e, chat.id)}
                                    >
                                        <ChatListItem
                                            chat={chat}
                                            isActive={chat.id === activeChatId}
                                            onClick={() => onChatSelect(chat.id)}
                                            onDelete={onChatDelete}
                                            onRename={onChatRename}
                                        />
                                    </div>
                                ))
                            }
                        </div>
                    </>
                )}
            </div>

            {/* Sidebar Footer / Settings */}
            <div className="p-3 border-t border-gray-800 flex flex-col space-y-1 bg-gray-900/50">
                <button
                    onClick={onSettingsOpen}
                    className="flex items-center w-full text-gray-400 hover:text-white hover:bg-gray-800 px-3 py-2 rounded-lg transition-all text-sm group"
                >
                    <svg className="w-4 h-4 mr-3 text-gray-500 group-hover:text-blue-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Settings
                </button>
                <div className="text-[9px] text-gray-600 px-3 py-1 uppercase tracking-tighter flex justify-between">
                    <span>v0.1.0</span>
                    <span>Local AI</span>
                </div>
            </div>
        </div>
    );
};

export default Sidebar;
