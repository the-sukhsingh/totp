import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function githubPagesSpaPlugin(): Plugin {
  return {
    name: 'github-pages-spa',
    closeBundle() {
      const distDir = path.resolve(import.meta.dirname, 'dist');
      const indexHtml = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexHtml)) return;

      fs.copyFileSync(indexHtml, path.join(distDir, '404.html'));
      const articleDir = path.join(distDir, 'article');
      fs.mkdirSync(articleDir, { recursive: true });
      fs.copyFileSync(indexHtml, path.join(articleDir, 'index.html'));
    },
  };
}

export default defineConfig({
  base: process.env.GITHUB_PAGES === 'true' ? '/totp/' : '/',
  plugins: [react(), tailwindcss(), githubPagesSpaPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
});
