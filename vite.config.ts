
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  return {
    base: '/VYBORA/',

    plugins: [
      react(),
      tailwindcss(),

      {
        name: 'github-pages-spa-fix',
        apply: 'build',

        closeBundle() {
          const distDir = path.resolve(__dirname, 'dist');
          const indexFile = path.join(distDir, 'index.html');
          const notFoundFile = path.join(distDir, '404.html');

          // GitHub Pages fallback for React routes
          if (fs.existsSync(indexFile)) {
            fs.copyFileSync(indexFile, notFoundFile);
          }

          // Copy existing public-facing source assets
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');

          if (fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {
              recursive: true,
              force: true,
            });
          }
        },
      },
    ],

    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },

    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});