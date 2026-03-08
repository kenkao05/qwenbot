// src/components/ModelSelector.jsx
import { useState, useEffect } from 'react';
import { getModels } from '../utils/ollama';

const ModelSelector = ({ selectedModel, onModelChange }) => {
    const [models, setModels] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchModels = async () => {
        setLoading(true);
        setError(null);
        try {
            const fetchedModels = await getModels();
            setModels(fetchedModels);
            
            // If no model is selected and we have models, pick a default
            if (!selectedModel && fetchedModels.length > 0) {
                // Try to find qwen2.5:3b as default, else pick first
                const defaultModel = fetchedModels.find(m => m.name.includes('qwen2.5:3b')) || fetchedModels[0];
                onModelChange(defaultModel.name);
            }
        } catch (err) {
            setError('Failed to load models');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchModels();
    }, []);

    const formatSize = (bytes) => {
        if (!bytes) return '';
        const gb = bytes / (1024 * 1024 * 1024);
        return `${gb.toFixed(1)} GB`;
    };

    return (
        <div className="flex items-center space-x-2">
            <div className="relative">
                <select
                    value={selectedModel || ''}
                    onChange={(e) => onModelChange(e.target.value)}
                    disabled={loading}
                    className="bg-gray-700 text-gray-100 text-sm rounded-md border border-gray-600 outline-none px-3 py-1.5 pr-8 appearance-none hover:bg-gray-600 transition-colors disabled:opacity-50"
                >
                    {loading && <option>Loading models...</option>}
                    {error && <option>Error loading models</option>}
                    {!loading && !error && models.length === 0 && <option>No models found</option>}
                    {models.map((model) => (
                        <option key={model.name} value={model.name}>
                            {model.name} ({formatSize(model.size)})
                        </option>
                    ))}
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none text-gray-400">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                </div>
            </div>

            <button
                onClick={fetchModels}
                disabled={loading}
                className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-700 rounded-md transition-all disabled:opacity-30"
                title="Refresh models"
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`}
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
                    />
                </svg>
            </button>
        </div>
    );
};

export default ModelSelector;
