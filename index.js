/**
 * @fileoverview Entry point for the application.
 * Loads environment variables, validates configuration, and starts the Next.js server.
 * @module index
 */

require('dotenv').config();
const { spawn } = require('child_process');
const path = require('path');

/**
 * Validates the environment configuration.
 * @throws {Error} If required environment variables are missing.
 */
function validateConfig() {
    const apiKey = process.env.API_KEY;
    const port = process.env.PORT || 3000;

    if (!apiKey) {
        console.warn('⚠️  Warning: API_KEY is missing in the environment variables. Continuing without API key.');
    } else {
        console.log('✅ Success: API_KEY loaded correctly.');
    }

    console.log(`🚀 Server environment ready on port ${port}`);
    return port;
}

/**
 * Starts the Next.js development server
 */
function startServer(port) {
    console.log('🔄 Starting Helal Store Next.js server...');
    
    const nextProcess = spawn('npm', ['run', 'dev'], {
        cwd: path.join(__dirname, 'helal-store'),
        stdio: 'inherit',
        shell: true,
        env: { ...process.env, PORT: port }
    });

    nextProcess.on('error', (error) => {
        console.error('❌ Failed to start server:', error.message);
        process.exit(1);
    });

    nextProcess.on('exit', (code) => {
        if (code !== 0) {
            console.error(`❌ Server exited with code ${code}`);
            process.exit(code);
        }
    });

    // Keep the process running
    process.on('SIGINT', () => {
        console.log('\n🛑 Shutting down server...');
        nextProcess.kill();
        process.exit(0);
    });
}

// Execute validation and start server
try {
    const port = validateConfig();
    startServer(port);
} catch (error) {
    console.error('❌ Fatal Error:', error.message);
    process.exit(1);
}

