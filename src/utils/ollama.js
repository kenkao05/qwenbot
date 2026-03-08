// src/utils/ollama.js

const OLLAMA_BASE_URL = 'http://localhost:11434';

/**
 * Fetches the list of installed models from Ollama
 */
export const getModels = async () => {
    try {
        const response = await fetch(`${OLLAMA_BASE_URL}/api/tags`);
        if (!response.ok) throw new Error('Failed to fetch models');
        const data = await response.json();
        return data.models || [];
    } catch (error) {
        console.error('Error fetching models:', error);
        throw error;
    }
};

/**
 * Streams a chat completion from Ollama
 * @param {string} model - The model name to use
 * @param {Array} messages - Conversation history
 * @param {Function} onToken - Callback for each new token
 * @param {Function} onError - Callback for errors
 */
export const streamChat = async (model, messages, onToken, onError) => {
    try {
        const response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model,
                messages,
                stream: true,
            }),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split('\n');

            for (const line of lines) {
                if (!line.trim()) continue;
                try {
                    const json = JSON.parse(line);
                    if (json.message && json.message.content) {
                        onToken(json.message.content);
                    }
                    if (json.done) {
                        return;
                    }
                } catch (e) {
                    console.warn('Failed to parse JSON chunk:', line);
                }
            }
        }
    } catch (error) {
        console.error('Streaming error:', error);
        onError(error.message);
    }
};
