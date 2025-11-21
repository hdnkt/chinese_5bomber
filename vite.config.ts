import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // GitHub Pagesなどのサブディレクトリでのホスティングに対応するため相対パスを設定
  base: './',
  define: {
    // ビルド環境（GitHub Actions等）の環境変数をコード内の process.env.API_KEY に置換
    'process.env.API_KEY': JSON.stringify(process.env.API_KEY),
  },
});