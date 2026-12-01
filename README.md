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
  App.jsx             l'état principal (données, réglages) et les actions de séance
  screens/            un fichier par écran ou fenêtre (Séance, Programmes, Profil, Réglages, Coaching…),
                      sortis d'App.jsx par scripts/extract-screen.cjs ; leurs props gardent pour l'instant
                      les noms courts d'origine, à renommer petit à petit
  components/         composants réutilisables (carte d'exercice, calendrier, graphiques…)
  lib/                fonctions utiles (stockage, dates, formatage, synchro, images, nutrition…)
                      + logique sortie d'App.jsx par scripts/extract-logic.cjs :
                      cloudSync.js (sauvegarde cloud), auth.js (connexion), friends.js (amis),
                      coaching.js (coach / athlète), coachChat.js (messages coach)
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
- **Traductions** : deux langues, français (les textes du code) et anglais (`src/i18n/locales/en.json`).
  Tout pays non francophone passe en anglais. Le test `tests/unit/i18n.test.js` bloque la mise en ligne
  si une phrase française n'a pas sa traduction anglaise.
- **Adresses propres** : chaque onglet a son adresse (`/Fonte/programmes`, `/Fonte/profil`…), voir `src/lib/routes.js`.
  Le build crée `404.html` (copie de `index.html`) pour que GitHub Pages ouvre ces adresses directement.
- **Grand écran** : à partir de 1000 px de large, la barre du bas devient un menu à gauche et l'accueil passe
  sur 2 colonnes ; entre 640 et 1000 px (tablette), la colonne s'élargit. Le téléphone ne change pas.
- **Images** : réduites à l'ajout (photos du corps 900 px, photos des messages coach 1600 px en JPEG). Pas d'images sur les exercices (fonction retirée en déc. 2026).
- **Version** : le numéro est dans `package.json` (`"version"`).

## Mise en ligne (GitHub Pages)

Le fichier `.github/workflows/deploy.yml`, à chaque `git push` sur `main` :
1. vérifie TypeScript et lance les tests Vitest ;
2. lance le robot sur la version précédente ET la nouvelle, et bloque si elles se comportent différemment
   (si tu as changé l'interface exprès, mets `[ui]` dans le message du commit : le robot ignore alors
   les textes changés, mais bloque toujours sur une nouvelle erreur ou des données différentes) ;
3. si tout est vert, construit et publie l'app.
Activation (une fois) : sur GitHub → Settings → Pages → Source : **GitHub Actions**.
