const STORAGE_KEY_CHATS = 'qwenbot_chats';
const STORAGE_KEY_FOLDERS = 'qwenbot_folders';

// --- Chats ---

export const getChats = () => {
    try {
        const chats = localStorage.getItem(STORAGE_KEY_CHATS);
        return chats ? JSON.parse(chats) : [];
    } catch (error) {
        console.error("Error loading chats from localStorage:", error);
        return [];
    }
};

export const saveChats = (chats) => {
    try {
        localStorage.setItem(STORAGE_KEY_CHATS, JSON.stringify(chats));
    } catch (error) {
        console.error("Error saving chats to localStorage:", error);
    }
};

// --- Folders ---

export const getFolders = () => {
    try {
        const folders = localStorage.getItem(STORAGE_KEY_FOLDERS);
        return folders ? JSON.parse(folders) : [];
    } catch (error) {
        console.error("Error loading folders from localStorage:", error);
        return [];
    }
};

export const saveFolders = (folders) => {
    try {
        localStorage.setItem(STORAGE_KEY_FOLDERS, JSON.stringify(folders));
    } catch (error) {
        console.error("Error saving folders to localStorage:", error);
    }
};
