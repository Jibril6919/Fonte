// Sous-page d'un écran (ex : Réglages → Modules).
// Le geste retour du téléphone ferme la sous-page au lieu de changer d'onglet.
import { useEffect, useRef, useState } from 'react';

export function useSubPage() {
  const [page, setPage] = useState(null);
  const pushed = useRef(false);

  useEffect(() => {
    const onPop = () => {
      pushed.current = false;
      setPage(null);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const open = (p) => {
    if (!pushed.current) {
      window.history.pushState(null, '', window.location.href);
      pushed.current = true;
    }
    setPage(p);
    window.scrollTo(0, 0);
  };
  const close = () => {
    if (pushed.current) window.history.back();
    else setPage(null);
  };
  return [page, open, close];
}
