export const cropSquareImage = (e) =>
  new Promise((t, a) => {
    let r = URL.createObjectURL(e);
    let n = new Image();
    n.onload = () => {
      let i = Math.min(n.width, n.height);
      let f = (n.width - i) / 2;
      let d = (n.height - i) / 2;
      let g = document.createElement('canvas');
      g.width = 256;
      g.height = 256;
      g.getContext('2d').drawImage(n, f, d, i, i, 0, 0, 256, 256);
      URL.revokeObjectURL(r);
      t(g.toDataURL('image/jpeg', 0.7));
    };
    n.onerror = () => {
      URL.revokeObjectURL(r);
      a(new Error('image'));
    };
    n.src = r;
  });

export const resizeImage = (e) =>
  new Promise((t, a) => {
    let r = URL.createObjectURL(e);
    let n = new Image();
    n.onload = () => {
      let i = Math.min(1, 900 / Math.max(n.width, n.height));
      let f = Math.round(n.width * i);
      let d = Math.round(n.height * i);
      let g = document.createElement('canvas');
      g.width = f;
      g.height = d;
      g.getContext('2d').drawImage(n, 0, 0, f, d);
      URL.revokeObjectURL(r);
      t(g.toDataURL('image/jpeg', 0.72));
    };
    n.onerror = () => {
      URL.revokeObjectURL(r);
      a(new Error('image'));
    };
    n.src = r;
  });

/**
 * Photo à envoyer dans le cloud (messages coach) : réduite à 1600 px max et recompressée en JPEG.
 * Ex : une photo d'iPhone de 4 Mo devient ~300 Ko. Si le navigateur n'y arrive pas, on garde l'original.
 */
export const compressForUpload = (file, max = 1600, quality = 0.8) =>
  new Promise((resolve) => {
    if (!file || !/^image\//.test(file.type || 'image/')) return resolve(file);
    let url = URL.createObjectURL(file);
    let img = new Image();
    img.onload = () => {
      let k = Math.min(1, max / Math.max(img.width, img.height));
      let canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * k);
      canvas.height = Math.round(img.height * k);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob(
        (blob) => resolve(blob && blob.size < file.size ? blob : file),
        'image/jpeg',
        quality,
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
