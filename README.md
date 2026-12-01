# FONTE

Journal de musculation (PWA) — React + Vite + Supabase.

## Lancer l'app sur ton PC

```bash
npm install          # une seule fois
npm run dev          # ouvre http://localhost:5173 — la page se met à jour à chaque sauvegarde
```

## Commandes

| Commande | Ce qu'elle fait |
|---|---|
| `npm run dev` | Lance l'app en local avec rechargement instantané |
| `npm run build` | Construit la version finale dans `dist/` |
| `npm run preview` | Ouvre la version construite (`dist/`) pour la tester |
| `npm run typecheck` | Vérifie le code TypeScript |
| `npm run test:unit` | Tests des calculs avec Vitest (records, 1RM, maintien adaptatif, nutrition…) — 1 seconde |
| `npm run test:unit:watch` | Pareil, relancé à chaque sauvegarde |
| `npm test` | Construit l'app puis lance le robot de test (≈ 8 min) |
| `npm run test:update` | Enregistre la version actuelle comme nouvelle référence du robot |

Avant le premier `npm test` : `npx playwright install chromium` (installe le navigateur du robot).

## Organisation du code

```
src/
  main.jsx            point d'entrée (affiche <App/>)
  App.jsx             l'application (écrans, état principal) — à découper petit à petit
  components/         composants réutilisables (carte d'exercice, calendrier, graphiques…)
  lib/                fonctions utiles (stockage, dates, formatage, synchro, images, nutrition…)
  lib/stats.js        calculs testés : 1RM, records d'un exercice, maintien adaptatif
  data/               catalogue d'exercices, constantes, pays
  i18n/               traductions (locales/en.json, es.json) + runtime JSX qui traduit l'affichage
  theme.js            couleurs, thèmes et réglages par défaut
  config.ts           adresses Supabase (lues dans .env)
  sw.js               service worker (hors connexion, mises à jour automatiques)
tests/                robot de test (Playwright) + tests/unit (Vitest)
```

## Bon à savoir

- **Service worker** : plus besoin de changer `fonte-vXXX` à la main. Chaque build crée une nouvelle version, le téléphone la récupère tout seul.
- **Données** : elles restent dans le téléphone (IndexedDB `fonte-db`) + Supabase. Changer le code ne les efface pas.
- **Sentry** (suivi des plantages) : crée un projet sur sentry.io, colle le DSN dans `.env` (`VITE_SENTRY_DSN=…`). Vide = désactivé.
- **Traductions** : les textes sont écrits en français dans le code ; `src/i18n/locales/*.json` contient leur traduction.
- **Version** : le numéro est dans `package.json` (`"version"`).

## Mise en ligne (GitHub Pages)

Le fichier `.github/workflows/deploy.yml`, à chaque `git push` sur `main` :
1. vérifie TypeScript et lance les tests Vitest ;
2. lance le robot sur la version précédente ET la nouvelle, et bloque si elles se comportent différemment
   (si tu as changé l'interface exprès, mets `[ui]` dans le message du commit) ;
3. si tout est vert, construit et publie l'app.
Activation (une fois) : sur GitHub → Settings → Pages → Source : **GitHub Actions**.
