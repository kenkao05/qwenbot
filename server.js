// server.js — tiny Express backend for direct filesystem saves
// Runs on port 3001 alongside Vite on port 5173
import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Main export directory
const EXPORT_ROOT = path.join(os.homedir(), 'Documents', 'qwenbot-exports');

// POST /save-file — save content to filesystem
app.post('/save-file', (req, res) => {
    const { content, filename, subfolder } = req.body;

    if (!content || !filename) {
        return res.status(400).json({ success: false, error: 'Content and filename are required' });
    }

    try {
        const targetDir = subfolder 
            ? path.join(EXPORT_ROOT, subfolder) 
            : EXPORT_ROOT;

        // Ensure directory exists
        if (!fs.existsSync(targetDir)) {
            fs.mkdirSync(targetDir, { recursive: true });
        }

        let finalPath = path.join(targetDir, filename);
        const ext = path.extname(filename);
        const base = path.basename(filename, ext);
        let counter = 1;

        // Conflict resolution: append -2, -3 etc
        while (fs.existsSync(finalPath)) {
            counter++;
            finalPath = path.join(targetDir, `${base}-${counter}${ext}`);
        }

        fs.writeFileSync(finalPath, content, 'utf8');
        console.log(`✓ Saved: ${finalPath}`);
        
        res.json({ 
            success: true, 
            path: finalPath 
        });
    } catch (error) {
        console.error('Save error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

import { exec } from 'child_process';

// POST /kill — shut down all QwenBot processes
app.post('/kill', (req, res) => {
    console.log('⏹ Received kill signal...');
    res.json({ success: true, message: 'Shutting down...' });
    
    // Execute kill.sh after a small delay to allow response to send
    setTimeout(() => {
        const killScript = path.join(path.dirname(fileURLToPath(import.meta.url)), 'kill.sh');
        exec(`bash ${killScript}`, (error, stdout, stderr) => {
            if (error) console.error(`Kill error: ${error}`);
            console.log(stdout);
            process.exit(0);
        });
    }, 500);
});

app.listen(PORT, () => {
    console.log(`✓ QwenBot server ready (port ${PORT})`);
});
