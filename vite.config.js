import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

// Les traductions passent par un runtime JSX maison (src/i18n/jsx-runtime.js)
// qui traduit les textes au moment de l'affichage.
export default defineConfig({
  base: './',
  plugins: [react({ jsxImportSource: 'fonte-jsx' })],
  resolve: {
    alias: [
      { find: /^fonte-jsx\/(jsx-runtime|jsx-dev-runtime)$/, replacement: fileURLToPath(new URL('./src/i18n/$1.js', import.meta.url)) },
    ],
  },
  build: { target: 'es2020' },
});
