import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  // Load env file based on `mode` in the current working directory.
  const env = loadEnv(mode, '.', '');

  return {
    plugins: [react()],
    // Base public path must be relative for Electron file:// protocol
    base: './',
    server: {
      port: 3000,
      host: '0.0.0.0',
    },
    define: {
      // Polyfill process.env.GEMINI_API_KEY for the Gemini SDK
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    }
  };
});