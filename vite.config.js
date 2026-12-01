import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import fs from 'node:fs';
import path from 'node:path';
import pkg from './package.json' with { type: 'json' };

// GitHub Pages ne connaît pas /Fonte/profil, /Fonte/programmes… : il sert alors 404.html.
// On en fait une copie de index.html, et l'appli ouvre le bon onglet (voir src/lib/routes.js).
function spaFallback() {
  let outDir = 'dist';
  return {
    name: 'fonte-404',
    apply: 'build',
    configResolved(c) {
      outDir = path.resolve(c.root, c.build.outDir);
    },
    closeBundle() {
      fs.copyFileSync(path.join(outDir, 'index.html'), path.join(outDir, '404.html'));
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [
    // Les traductions passent par un runtime JSX maison (src/i18n/jsx-runtime.js)
    // qui traduit les textes au moment de l'affichage.
    react({ jsxImportSource: '/src/i18n' }),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.js',
      injectRegister: false, // l'enregistrement est dans src/main.jsx
      manifest: false, // on garde public/manifest.webmanifest
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,png,webmanifest}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      },
    }),
    spaFallback(),
  ],
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  build: {
    target: 'es2020',
    sourcemap: true,
    // Code découpé (comme Next.js) : les bibliothèques qui changent rarement sont dans
    // leurs propres fichiers, gardés en cache. Une mise à jour de FONTE ne retélécharge
    // que le code de l'appli.
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react';
        },
      },
    },
  },
  test: {
    include: ['tests/unit/**/*.test.js'],
    setupFiles: ['tests/unit/setup.js'],
  },
});
