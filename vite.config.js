import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Only proxy API endpoints, not all routes
      '/signup': 'http://localhost:8000',
      '/token': 'http://localhost:8000',
      '/chat': 'http://localhost:8000',
      '/chats': 'http://localhost:8000',
      '/conversations': 'http://localhost:8000',
    },
  },
});
