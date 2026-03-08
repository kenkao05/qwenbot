// src/utils/export.js — frontend utility for direct filesystem saves

/**
 * Sends content to the local Express backend (port 3001) to be saved
 * directly to the ~/Documents/qwenbot-exports directory.
 * 
 * @param {string} content - The file content to save
 * @param {string} filename - The name of the file (e.g. "my-script.py")
 * @param {string} subfolder - (Optional) Subfolder name (e.g. "2024-03-21")
 * @returns {Promise<{success: boolean, path?: string, error?: string}>}
 */
export const saveToLaptop = async (content, filename, subfolder = '') => {
  try {
    const response = await fetch('http://localhost:3001/save-file', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        content,
        filename,
        subfolder
      }),
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Server error');
    }

    return await response.json();
  } catch (error) {
    console.error('FileSystem Save Error:', error);
    return { 
      success: false, 
      error: error.message || 'Is the QwenBot server running?' 
    };
  }
};
