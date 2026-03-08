import { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { getChats, saveChats } from '../utils/storage';

export const useChats = () => {
    // Initialize from localStorage to avoid wiping on mount
    const [chats, setChats] = useState(() => getChats());
    const [activeChatId, setActiveChatId] = useState(null);

    // Set initial active chat after mount if not already set
    useEffect(() => {
        if (!activeChatId && chats.length > 0) {
            const sortedChats = [...chats].sort((a, b) => b.createdAt - a.createdAt);
            setActiveChatId(sortedChats[0].id);
        }
    }, []);

    // Save on change
    useEffect(() => {
        saveChats(chats);
    }, [chats]);

    const activeChat = chats.find((c) => c.id === activeChatId) || null;

    const createChat = () => {
        const newChat = {
            id: uuidv4(),
            title: 'New Chat',
            folderId: null,
            model: 'qwen2.5:3b',
            createdAt: Date.now(),
            messages: [],
        };
        setChats((prev) => [newChat, ...prev]);
        setActiveChatId(newChat.id);
        return newChat.id;
    };

    const deleteChat = (id) => {
        setChats((prev) => prev.filter((c) => c.id !== id));
        if (activeChatId === id) {
            setActiveChatId(null);
        }
    };

    const updateChat = (id, updates) => {
        setChats((prev) =>
            prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
        );
    };

    const addMessage = (chatId, message) => {
        setChats((prev) =>
            prev.map((c) => {
                if (c.id === chatId) {
                    const newMessages = [...c.messages, message];
                    // Auto-generate title from first user message if it's currently "New Chat"
                    let newTitle = c.title;
                    if (
                        newMessages.length === 1 &&
                        message.role === 'user' &&
                        c.title === 'New Chat'
                    ) {
                        newTitle = message.content.slice(0, 30) + (message.content.length > 30 ? '...' : '');
                    }
                    return { ...c, messages: newMessages, title: newTitle };
                }
                return c;
            })
        );
    };

    const updateMessage = (chatId, messageIndex, contentUpdater) => {
        setChats((prev) =>
            prev.map((c) => {
                if (c.id === chatId) {
                    const newMessages = [...c.messages];
                    if (newMessages[messageIndex]) {
                         newMessages[messageIndex] = { ...newMessages[messageIndex] };
                         if (typeof contentUpdater === 'function') {
                             newMessages[messageIndex].content = contentUpdater(newMessages[messageIndex].content)
                         } else {
                             newMessages[messageIndex].content = contentUpdater;
                         }
                    }
                    return { ...c, messages: newMessages };
                }
                return c;
            })
        );
    };

    return {
        chats,
        activeChatId,
        activeChat,
        setActiveChatId,
        setChats, // Exporting setChats so other hooks can use it if needed
        createChat,
        deleteChat,
        updateChat,
        addMessage,
        updateMessage,
    };
};
