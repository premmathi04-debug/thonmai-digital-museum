import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: {
        index: resolve(__dirname, 'index.html'),
        about: resolve(__dirname, 'pages/about.html'),
        directory: resolve(__dirname, 'pages/directory.html'),
        explorer: resolve(__dirname, 'pages/explorer.html'),
        chera: resolve(__dirname, 'pages/chera.html'),
        chola: resolve(__dirname, 'pages/chola.html'),
        pandya: resolve(__dirname, 'pages/pandya.html'),
        pallava: resolve(__dirname, 'pages/pallava.html'),
        nayak: resolve(__dirname, 'pages/nayak.html'),
        gallery: resolve(__dirname, 'pages/gallery.html'),
        timeline: resolve(__dirname, 'pages/timeline.html'),
      },
    },
  },
});
