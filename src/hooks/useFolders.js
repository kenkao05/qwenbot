import { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { getFolders, saveFolders } from '../utils/storage';

export const useFolders = () => {
    // Initialize from localStorage to avoid wiping on mount
    const [folders, setFolders] = useState(() => getFolders());

    // Save on change
    useEffect(() => {
        saveFolders(folders);
    }, [folders]);

    const createFolder = (name = 'New Folder') => {
        const newFolder = {
            id: uuidv4(),
            name,
            collapsed: false,
        };
        setFolders((prev) => [...prev, newFolder]);
        return newFolder.id;
    };

    const deleteFolder = (id) => {
        // Just delete the folder. Moving chats out is handled in App.jsx
        setFolders((prev) => prev.filter((f) => f.id !== id));
    };

    const updateFolder = (id, updates) => {
        setFolders((prev) =>
            prev.map((f) => (f.id === id ? { ...f, ...updates } : f))
        );
    };

    const toggleFolderCollapse = (id) => {
        setFolders((prev) =>
            prev.map((f) =>
                f.id === id ? { ...f, collapsed: !f.collapsed } : f
            )
        );
    };

    return {
        folders,
        createFolder,
        deleteFolder,
        updateFolder,
        toggleFolderCollapse,
    };
};
