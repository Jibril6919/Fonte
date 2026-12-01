export let syncBusy = !1;

export function setSyncBusy(value) {
  syncBusy = value;
  return value;
}

export let syncAgain = null;

export function setSyncAgain(value) {
  syncAgain = value;
  return value;
}

export let liveSync = null;

export function setLiveSync(value) {
  liveSync = value;
  return value;
}

export const pendingWrites = {};

export const hashString = (t) => {
  let e = 5381;
  for (let a = 0; a < t.length; a++) e = Math.imul(e, 33) ^ t.charCodeAt(a);
  return (e >>> 0).toString(36) + ':' + t.length;
};

const flushPendingWrites = () => {
  for (let k in pendingWrites) {
    let v = pendingWrites[k];
    delete pendingWrites[k];
    try {
      window.storage.set(k, JSON.stringify(v)).catch(() => {});
    } catch {}
  }
};

const syncNow = (q) => {
  try {
    liveSync && liveSync.sync && liveSync.sync(q);
  } catch {}
};

typeof document < 'u' &&
  (document.addEventListener('visibilitychange', () => {
    document.visibilityState === 'hidden' ? (flushPendingWrites(), syncNow(!0)) : syncNow(!1);
  }),
  window.addEventListener('pagehide', () => {
    (flushPendingWrites(), syncNow(!0));
  }),
  window.addEventListener('online', () => syncNow(!1)));
