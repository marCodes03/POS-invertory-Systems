import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 4501,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://localhost:4500',
        changeOrigin: true,
        secure: false,
      },
    },
  },
  preview: {
    port: 4501,
    strictPort: true,
  },
});
