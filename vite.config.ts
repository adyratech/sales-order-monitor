import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // Relative asset paths let the same build run at a domain root (Vercel,
  // Netlify) or under a sub-path (GitHub Pages).
  base: './',
  plugins: [react()],
});
