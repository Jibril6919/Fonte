// Garde l'écran allumé tant que `active` est vrai (séance ouverte à l'écran).
// Le téléphone retire ce droit quand on quitte l'appli : on le redemande au retour.
import { useEffect } from 'react';

export function useWakeLock(active) {
  useEffect(() => {
    if (!active || !navigator.wakeLock) return;
    let lock = null;
    let off = false;
    const ask = async () => {
      if (off || document.visibilityState !== 'visible') return;
      try {
        const l = await navigator.wakeLock.request('screen');
        if (off) l.release().catch(() => {});
        else lock = l;
      } catch {
        // refusé (batterie faible, mode économie) : l'écran s'éteindra comme d'habitude
      }
    };
    ask();
    document.addEventListener('visibilitychange', ask);
    return () => {
      off = true;
      document.removeEventListener('visibilitychange', ask);
      if (lock) lock.release().catch(() => {});
    };
  }, [active]);
}
