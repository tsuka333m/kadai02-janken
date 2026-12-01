import { defineConfig } from 'vite';

export default defineConfig({
  // 相対パスで出力する。GitHub Pages など、サブフォルダに置いても動くようにするため
  base: './',
});
