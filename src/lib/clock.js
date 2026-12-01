// Horloge partagée pour les chronos (durée de séance, temps de récup…).
// Avant : l'heure était rangée dans l'état de toute l'appli -> tout l'écran était recalculé
// chaque seconde pendant une séance. Maintenant, seuls les petits composants <Tick> qui
// affichent un temps se redessinent ; le reste de l'appli ne bouge pas.
import { useSyncExternalStore } from 'react';

let now = Date.now();
const subs = new Set();
let timer = null;

function subscribe(fn) {
  subs.add(fn);
  if (!timer) {
    now = Date.now();
    timer = setInterval(() => {
      now = Date.now();
      subs.forEach((f) => f());
    }, 1000);
  }
  return () => {
    subs.delete(fn);
    if (!subs.size) {
      clearInterval(timer);
      timer = null;
    }
  };
}

const getNow = () => now;

/** Heure actuelle, mise à jour chaque seconde (redessine seulement le composant qui l'utilise). */
export function useNow() {
  return useSyncExternalStore(subscribe, getNow, getNow);
}

/** <Tick>{(now) => formatDuration(now - debut)}</Tick> : n'affiche que ce morceau à la seconde. */
export function Tick({ children }) {
  const t = useNow();
  return children(t);
}
