import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // Relative paths work both under /habit-city/ on GitHub Pages and inside Capacitor.
  base: './',
  plugins: [react()],
});
