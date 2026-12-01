import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { fileURLToPath } from 'node:url';
import pkg from './package.json' with { type: 'json' };

export default defineConfig({
  base: './',
  plugins: [
    // Les traductions passent par un runtime JSX maison (src/i18n/jsx-runtime.js)
    // qui traduit les textes au moment de l'affichage.
    react({ jsxImportSource: 'fonte-jsx' }),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.js',
      injectRegister: false, // l'enregistrement est déjà dans index.html
      manifest: false, // on garde public/manifest.webmanifest
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,png,webmanifest}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      },
    }),
  ],
  resolve: {
    alias: [
      {
        find: /^fonte-jsx\/(jsx-runtime|jsx-dev-runtime)$/,
        replacement: fileURLToPath(new URL('./src/i18n/$1.js', import.meta.url)),
      },
    ],
  },
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  build: { target: 'es2020', sourcemap: true },
});
