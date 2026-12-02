import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' keeps every path relative, so the build works on any host or sub-folder.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: { chunkSizeWarningLimit: 1200 }, // three.js is most of the bundle
});
