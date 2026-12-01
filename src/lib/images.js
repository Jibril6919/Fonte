export const cropSquareImage = (e) =>
  new Promise((t, a) => {
    let r = URL.createObjectURL(e),
      n = new Image();
    ((n.onload = () => {
      let i = Math.min(n.width, n.height),
        f = (n.width - i) / 2,
        d = (n.height - i) / 2,
        g = document.createElement('canvas');
      ((g.width = 256),
        (g.height = 256),
        g.getContext('2d').drawImage(n, f, d, i, i, 0, 0, 256, 256),
        URL.revokeObjectURL(r),
        t(g.toDataURL('image/jpeg', 0.7)));
    }),
      (n.onerror = () => {
        (URL.revokeObjectURL(r), a(new Error('image')));
      }),
      (n.src = r));
  });

export const resizeImage = (e) =>
  new Promise((t, a) => {
    let r = URL.createObjectURL(e),
      n = new Image();
    ((n.onload = () => {
      let i = Math.min(1, 900 / Math.max(n.width, n.height)),
        f = Math.round(n.width * i),
        d = Math.round(n.height * i),
        g = document.createElement('canvas');
      ((g.width = f),
        (g.height = d),
        g.getContext('2d').drawImage(n, 0, 0, f, d),
        URL.revokeObjectURL(r),
        t(g.toDataURL('image/jpeg', 0.72)));
    }),
      (n.onerror = () => {
        (URL.revokeObjectURL(r), a(new Error('image')));
      }),
      (n.src = r));
  });
