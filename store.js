// الحفظ: قاعدة بيانات الصفحة عند فتحها من Claude، أو ذاكرة الجهاز (IndexedDB) عند فتحها كملف مستقل.
const COLLS = ['reports', 'wir', 'snags', 'setup', 'pours', 'acts', 'rates', 'rfi', 'wrongs'];
const Store = {
  data: Object.fromEntries(COLLS.map(c => [c, new Map()])),
  mode: '', ready: false, onchange() {}, onstate() {},
  _q: new Map(), _bad: new Map(), _url: new Map(),

  async open() {
    if (window.claude?.use) {
      const [db, assets] = await Promise.all([claude.use('db'), claude.use('assets')]);
      if (db) { this.mode = 'cloud'; this.db = db; this.assets = assets; return this._cloud(); }
      this.mode = 'none';
      throw new Error('no-db');
    }
    this.mode = 'device';
    this.idb = await new Promise((res, rej) => {
      const r = indexedDB.open(this.dbName || 'site-engineer', 1);
      r.onupgradeneeded = () => { r.result.createObjectStore('docs'); r.result.createObjectStore('photos'); };
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
    const [keys, vals] = await Promise.all([this._r('docs', 'getAllKeys'), this._r('docs', 'getAll')]);
    keys.forEach((k, i) => { const [c, id] = k.split('/'); this.data[c]?.set(id, vals[i]); });
    this.ready = true;
  },
  _r(store, op, ...a) {
    return new Promise((res, rej) => {
      const t = this.idb.transaction(store, /^get/.test(op) ? 'readonly' : 'readwrite'), r = t.objectStore(store)[op](...a);
      t.oncomplete = () => res(r.result); t.onerror = t.onabort = () => rej(t.error);
    });
  },
  _cloud() {
    return new Promise((res, rej) => {
      const fresh = new Set();
      for (const c of COLLS) this.db.collection(c).onSnapshot(s => {
        const m = this.data[c], seen = new Set();
        for (const d of s.docs) { seen.add(d.id); if (!this._busy(c + '/' + d.id)) m.set(d.id, JSON.parse(JSON.stringify(d.data()))); }
        for (const id of [...m.keys()]) if (!seen.has(id) && !this._busy(c + '/' + id)) m.delete(id);
        if (!s.metadata.fromCache) fresh.add(c);
        if (fresh.size === COLLS.length && !this.ready) { this.ready = true; this._restore(); res(); }
        if (this.ready) this.onchange(c);
      }, e => { this.onstate('lost'); rej(e); });
    });
  },
  _busy(k) { return this._q.has(k) || this._bad.has(k); },
  // ما لم يصل إلى الخادم يبقى في المتصفح ويُرسل عند الفتح التالي
  _restore() {
    try {
      for (const k of Object.keys(localStorage)) if (k.startsWith('pend:')) {
        const [c, id] = k.slice(5).split('/'), v = JSON.parse(localStorage[k]), now = this.data[c]?.get(id);
        if (!now || (v.u || 0) > (now.u || 0)) this.put(c, id, v); else localStorage.removeItem(k);
      }
    } catch {}
  },
  list(c) { return [...this.data[c]].map(([id, v]) => ({ ...v, id })); },
  get(c, id) { const v = this.data[c].get(id); return v ? { ...JSON.parse(JSON.stringify(v)), id } : null; },
  put(c, id, obj) {
    const v = JSON.parse(JSON.stringify(obj)); delete v.id; v.u = Math.max(Date.now(), (this.data[c].get(id)?.u || 0) + 1);
    this.data[c].set(id, v);
    if (this.mode === 'cloud') try { localStorage['pend:' + c + '/' + id] = JSON.stringify(v); } catch {}
    return this._write(c + '/' + id, v);
  },
  del(c, id) { this.data[c].delete(id); try { localStorage.removeItem('pend:' + c + '/' + id); } catch {} return this._write(c + '/' + id, null); },
  async _write(key, v) {               // كتابة واحدة في الوقت نفسه لكل سجل
    const q = this._q.get(key);
    if (q) { q.next = v; q.more = true; return; }
    const job = { more: true, next: v }; this._q.set(key, job);
    this.onstate('saving');
    try {
      while (job.more) {
        const val = job.next; job.more = false;
        for (let tries = 0; ; tries++) try {
          if (this.mode === 'cloud') await (val ? this.db.doc(key).set(val) : this.db.doc(key).delete());
          else await (val ? this._r('docs', 'put', val, key) : this._r('docs', 'delete', key));
          break;
        } catch (e) { if (tries || e?.code !== 'unavailable') throw e; await new Promise(r => setTimeout(r, 800 + Math.random() * 800)); }
      }
      this._q.delete(key);
      try { localStorage.removeItem('pend:' + key); } catch {}
      this._bad.delete(key);
      if (!this._q.size) this.onstate(this._bad.size ? 'failed' : 'saved');
    } catch (e) {
      this._q.delete(key); this._bad.set(key, job.next); this.onstate(e?.code === 'quota_exceeded' ? 'full' : 'failed');
    }
  },
  retry() { const b = [...this._bad]; this._bad.clear(); for (const [k, v] of b) this._write(k, v); },

  async addPhoto(file, max) {
    const blob = await shrink(file, max);
    if (this.mode === 'cloud') {
      if (!this.assets) throw new Error('no-assets');
      return { a: (await this.assets.upload(blob)).id };
    }
    const l = uid(); await this._r('photos', 'put', await blob.arrayBuffer(), l); return { l };   // متصفح آيفون قد يرفض حفظ Blob، فتُحفظ الصورة كبايتات
  },
  async photoUrl(p) {
    if (p.a) return '/_blob/' + p.a;
    if (!this._url.has(p.l)) { const b = asBlob(await this._r('photos', 'get', p.l)); this._url.set(p.l, b ? URL.createObjectURL(b) : ''); }
    return this._url.get(p.l);
  },
  async delPhoto(p) { try { p.a ? await this.assets?.delete(p.a) : await this._r('photos', 'delete', p.l); } catch {} }
};
const asBlob = v => !v || v instanceof Blob ? v : new Blob([v], { type: 'image/jpeg' });
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
async function shrink(file, max = 1400) {
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('image')); i.src = URL.createObjectURL(file); });
  const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
  c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src);
  return new Promise(r => c.toBlob(r, 'image/jpeg', .8));
}
