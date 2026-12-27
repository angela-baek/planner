// Photos for book covers and the scrapbook. They're shrunk on this device first and kept apart from the plans, which hold only each photo's id.
// On the website they're saved in this browser, and github.js copies them to the private repository. In Claude they're private uploads.
const Covers = {
  data: new Map(), // id -> small JPEG as a data: address
  bad: new Set(), // photos that didn't load
  changed: () => {}, // app.js replaces this
  ok: v => typeof v === 'string' && v.length < 400000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v),
  src: id => (!id || Covers.bad.has(id) ? '' : Covers.data.get(id) || (Store.synced ? `/_blob/${id}` : '')),
  db: null,
  open() {
    return Covers.db ||= new Promise((yes, no) => {
      const r = indexedDB.open('planner', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('covers'); r.onsuccess = () => yes(r.result); r.onerror = () => no(r.error);
    });
  },
  async keep(id, data) {
    const db = await Covers.open();
    await new Promise((yes, no) => { const t = db.transaction('covers', 'readwrite'); t.objectStore('covers').put(data, id); t.oncomplete = yes; t.onerror = t.onabort = () => no(t.error); });
  },
  // Reads the photos saved in this browser.
  async start() {
    if (Store.synced) return;
    try {
      const db = await Covers.open();
      await new Promise((yes, no) => { const r = db.transaction('covers').objectStore('covers').openCursor(); r.onerror = no; r.onsuccess = () => { const c = r.result; if (!c) return yes(); if (Covers.ok(c.value) && !Covers.data.has(c.key)) Covers.data.set(c.key, c.value); c.continue(); }; });
    } catch { /* no saved photos can be read: books keep their drawn covers */ }
    Covers.changed();
  },
  picture: src => new Promise((yes, no) => { const i = new Image(); i.onload = () => yes(i); i.onerror = () => no(new Error('not a picture')); i.src = src; }),
  draw(img, w, h, quality = 0.8) {
    const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', quality);
  },
  // Big enough to look sharp on a shelf, small enough to sync quickly.
  async shrink(file, big = false) {
    const img = await Covers.picture(await new Promise((yes, no) => { const r = new FileReader(); r.onload = () => yes(r.result); r.onerror = no; r.readAsDataURL(file); }));
    const w = img.naturalWidth, h = img.naturalHeight, by = Math.min(1, big ? 800 / w : Math.max(320 / w, 480 / h), (big ? 1300 : 1000) / Math.max(w, h));
    let data = Covers.draw(img, w * by, h * by);
    for (let q = 0.7; q > 0.3 && data.length >= 400000; q -= 0.15) data = Covers.draw(img, w * by, h * by, q);
    if (!Covers.ok(data)) throw new Error('not a picture');
    return data;
  },
  blob(data) { const s = atob(data.split(',')[1]), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return new Blob([b], { type: 'image/jpeg' }); },
  // Saves a shrunk photo and returns its id.
  async add(data, id = crypto.randomUUID()) {
    if (Store.synced) {
      const assets = await window.claude.use('assets'); if (!assets) throw new Error('no uploads');
      id = (await assets.upload(Covers.blob(data))).id;
    } else await Covers.keep(id, data);
    Covers.data.set(id, data); Covers.bad.delete(id); return id;
  },
  // Reads uploaded photos back, so a backup can hold them.
  async read(ids) {
    if (Store.synced) await Promise.all(ids.filter(id => !Covers.data.has(id)).map(async id => {
      try { const i = await Covers.picture(`/_blob/${id}`), d = Covers.draw(i, i.naturalWidth, i.naturalHeight); if (Covers.ok(d)) Covers.data.set(id, d); } catch { /* left out of the backup */ }
    }));
  },
};
