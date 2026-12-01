import { useEffect, useRef } from 'react';
import { pendingWrites } from './sync';

export const loadStored = async (e, t) => {
  try {
    let a = await window.storage.get(e);
    if (a && a.value != null) {
      let r = JSON.parse(a.value);
      return r ?? t;
    }
    return t;
  } catch {
    return t;
  }
};

export const usePersist = (e, t, a) => {
  let r = useRef(null);
  useEffect(() => {
    if (a)
      return (
        (pendingWrites[e] = t),
        clearTimeout(r.current),
        (r.current = setTimeout(() => {
          (pendingWrites[e] === t && delete pendingWrites[e],
            window.storage.set(e, JSON.stringify(t)).catch(() => {}));
        }, 400)),
        () => clearTimeout(r.current)
      );
  }, [e, t, a]);
};
