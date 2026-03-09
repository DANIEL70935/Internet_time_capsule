// vite.config.js — Vite build configuration
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Proxy /api requests to the Express backend during development.
    // In production, configure a reverse proxy (nginx, Vercel rewrites, etc.).
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      // Proxy uploaded-file requests so <img>/<video>/<a> tags
      // can reference /uploads/… without cross-origin issues in dev.
      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});
