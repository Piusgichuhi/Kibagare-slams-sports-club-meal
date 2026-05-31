import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: {
        // Explicitly ignore the data_store directory to prevent reload loops
        ignored: ['**/.data_store/**', '**/*.json'],
      },
    },
    // Exclude data_store from optimization
    optimizeDeps: {
      entries: ['!**/.data_store/**'],
    },
  };
});