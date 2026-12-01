const DB_NAME = 'fonte-db';

function openDb() {
  return new Promise((e, t) => {
    let a = indexedDB.open(DB_NAME, 1);
    ((a.onupgradeneeded = () => {
      let r = a.result;
      r.objectStoreNames.contains('kv') || r.createObjectStore('kv');
    }),
      (a.onsuccess = () => e(a.result)),
      (a.onerror = () => t(a.error)));
  });
}

async function idbGet(e) {
  let t = await openDb();
  return new Promise((a, r) => {
    let n = t.transaction('kv', 'readonly').objectStore('kv').get(e);
    ((n.onsuccess = () => a(n.result)), (n.onerror = () => r(n.error)));
  });
}

async function idbSet(e, t) {
  let a = await openDb();
  return new Promise((r, n) => {
    let l = a.transaction('kv', 'readwrite');
    (l.objectStore('kv').put(t, e), (l.oncomplete = () => r()), (l.onerror = () => n(l.error)));
  });
}

async function idbDelete(e) {
  let t = await openDb();
  return new Promise((a, r) => {
    let n = t.transaction('kv', 'readwrite');
    (n.objectStore('kv').delete(e), (n.oncomplete = () => a()), (n.onerror = () => r(n.error)));
  });
}

async function idbList(e) {
  let t = await openDb();
  return new Promise((a, r) => {
    let n = t.transaction('kv', 'readonly').objectStore('kv').getAllKeys();
    ((n.onsuccess = () => a(n.result.filter((l) => !e || String(l).startsWith(e)))),
      (n.onerror = () => r(n.error)));
  });
}

window.storage = {
  async get(e) {
    let t = await idbGet(e);
    return t === void 0
      ? null
      : {
          key: e,
          value: t,
        };
  },
  async set(e, t) {
    return (
      await idbSet(e, t),
      {
        key: e,
        value: t,
      }
    );
  },
  async delete(e) {
    return (
      await idbDelete(e),
      {
        key: e,
        deleted: !0,
      }
    );
  },
  async list(e) {
    return {
      keys: await idbList(e),
      prefix: e,
    };
  },
};
