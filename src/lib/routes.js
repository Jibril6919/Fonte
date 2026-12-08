// Adresses propres : chaque onglet a sa propre adresse (comme les pages de Next.js).
//   jibril6919.github.io/Fonte/            -> Séance
//   jibril6919.github.io/Fonte/programmes  -> Programmes
//   jibril6919.github.io/Fonte/profil      -> Profil …
// Une adresse = un seul mot, pour que les fichiers ./assets/… se chargent pareil partout.
// GitHub Pages ne connaît pas ces adresses : il sert 404.html, qui est une copie de index.html
// (créée au build, voir vite.config.js), puis l'appli lit l'adresse et ouvre le bon onglet.

export const ROUTES = {
  workout: { slug: '', space: 'carnet' },
  programs: { slug: 'programmes', space: 'carnet' },
  goals: { slug: 'objectifs', space: 'carnet' },
  nutrition: { slug: 'nutrition', space: 'carnet' },
  friends: { slug: 'amis', space: 'carnet' },
  profile: { slug: 'profil', space: 'carnet' },
  settings: { slug: 'reglages', space: 'carnet' },
  athletes: { slug: 'coachs', space: 'coaching' },
  mycoach: { slug: 'mon-coach', space: 'coaching' },
};

const BY_SLUG = Object.fromEntries(
  Object.entries(ROUTES)
    .filter(([, r]) => r.slug)
    .map(([tab, r]) => [r.slug, { tab, space: r.space }]),
);

/** Dossier de l'appli : « /Fonte/ » en ligne, « / » sur le PC. Ex : /Fonte/profil -> /Fonte/ */
export function appRoot(pathname) {
  const parts = pathname.split('/');
  const last = parts[parts.length - 1];
  if (BY_SLUG[last]) parts.pop();
  else if (last !== '') return pathname + '/';
  const root = parts.join('/') + '/';
  return root.replace(/\/{2,}/g, '/');
}

/** Onglet à ouvrir pour une adresse. Ex : /Fonte/profil -> { tab: 'profile', space: 'carnet' } */
export function routeFromPath(pathname) {
  const last = pathname.split('/').pop();
  return BY_SLUG[last] || null;
}

/** Adresse d'un onglet. Ex : ('/Fonte/', 'programs') -> /Fonte/programmes */
export function pathForTab(root, tab) {
  const r = ROUTES[tab];
  return root + (r ? r.slug : '');
}

export const APP_ROOT = typeof location !== 'undefined' ? appRoot(location.pathname) : '/';
export const START_ROUTE =
  (typeof location !== 'undefined' && routeFromPath(location.pathname)) || null;
