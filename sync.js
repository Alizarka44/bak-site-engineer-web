'use strict';
/* القاعدة المشتركة: يحفظ على الجهاز أولاً، ثم يرسل ويستقبل عند توفر الإنترنت */
const API = window.SITE_API || '', SHARED = COLLS, MINE = ['engineer', 'sign', 'submitBy'];
const Sync = {
  out: new Map(), seq: 0, busy: false, again: false, last: 0, err: '', t: 0,
  get acc() { return Acc.cur; }, get on() { return !!(API && this.acc?.token); },
  send(k, u) { this.out.set(k, u); Store._r('docs', 'put', u, '_out/' + k).catch(() => {}); this.soon(2000); },
  soon(ms) { clearTimeout(this.t); this.t = setTimeout(() => this.run(), ms); },
  shares(c) { return !['setup', 'rates'].includes(c) || !!this.acc?.boss; },
  async load() {
    window.ME = this.acc?.id; this.out.clear();
    const [K, L] = await Promise.all([Store._r('docs', 'getAllKeys'), Store._r('docs', 'getAll')]);
    K.forEach((k, i) => { if (k.startsWith('_out/')) this.out.set(k.slice(5), L[i]); if (k === '_seq/main') this.seq = L[i]; });
    if (this.on && !this.acc.rs) this.resend();
  },
  async all() {                                // عند الربط: كل ما على الجهاز يُرسل
    for (const c of COLLS) if (this.shares(c)) for (const [id, v] of Store.data[c]) if (!v._o || v._o === ME) this.send(c + '/' + id, v.u || Date.now());
    for (const id of await Store._r('photos', 'getAllKeys')) this.send('_ph/' + id, 1);
  },
  resend() {                                   // نسختا أندرويد 2.2.0 و2.3.0 خرجتا بدون عنوان الفريق: ما سُجل فيهما يُرسل مرة واحدة، والأحدث يبقى
    let own = ''; for (const c of COLLS) if (this.shares(c)) for (const [id, v] of Store.data[c]) if (this.acc.boss || !v._o || v._o === ME) { this.send(c + '/' + id, v.u || 1); own += JSON.stringify(v.photos || v.dwgs ? v : ''); }
    Store._r('photos', 'getAllKeys').then(K => { for (const id of K) if (own.includes(id) && !this.out.has('_ph/' + id)) this.send('_ph/' + id, 1); }).catch(() => {});
    this.seq = 0; Acc.set(ME, { rs: 1 });
  },
  async call(body, f, o = {}) {
    const r = await fetch(API + (f ? '?f=' + f : ''), { method: 'POST', body: body && JSON.stringify(body), ...o, headers: { ...(f ? {} : { 'content-type': 'application/json' }), ...(this.acc?.token ? { 'x-site': this.acc.token } : {}) } });
    if (r.status === 401) { Acc.set(ME, { token: '' }); this.err = 'auth'; this.show(); throw new Error('auth'); }
    if (!r.ok && !(f && r.status === 404)) throw new Error('http ' + r.status); return r;
  },
  async done(k, u) { if (this.out.get(k) === u) { this.out.delete(k); await Store._r('docs', 'delete', '_out/' + k); } },
  async run() {
    if (!this.on || !Store.ready) return; if (this.busy) { this.again = true; return; }
    this.busy = true; this.again = false; clearTimeout(this.t);
    try {
      for (const [k, u] of [...this.out]) if (k.startsWith('_ph/')) {
        const id = k.slice(4), b = u > 0 ? await Store._r('photos', 'get', id) : 0;
        if (u > 0 && b) { const j = await (await this.call(null, id, { method: 'PUT', body: asBlob(b) })).json(); if (j.err === 'full') { this.err = 'full'; continue; } }
        else if (u < 0) await this.call(null, id, { method: 'DELETE', body: undefined });
        await this.done(k, u);
      }
      for (let more = true, fresh = false; ; ) {
        const ch = [], raw = [...this.out].filter(([k]) => !k.startsWith('_ph/')); let size = 0;
        for (const [k, u] of raw) { const [c, id] = k.split('/'), v = Store.data[c]?.get(id) || null, n = JSON.stringify(v).length; if (ch.length && (ch.length >= 40 || size + n > 6e5)) break; size += n; ch.push({ k, u, v }); }
        if (!ch.length && !more) { if (fresh) Store.onchange(); break; }
        const r = await (await this.call({ a: 'sync', since: this.seq, ch })).json();
        for (const x of ch) await this.done(x.k, x.u);
        if (r.rej.length) toast(`${r.rej.length === 1 ? 'سجل واحد يخص' : r.rej.length + ' سجلات تخص'} مهندساً آخر، فبقيت نسخته`);
        for (const x of r.rows) { if (this.out.has(x.k)) continue; await this.take(x); fresh = true; }
        this.seq = r.seq; await Store._r('docs', 'put', r.seq, '_seq/main'); more = r.more;
        if (r.me && (r.me.boss !== !!this.acc.boss || r.me.name !== this.acc.name)) Acc.set(ME, r.me);
      }
      this.last = Date.now(); if (this.err !== 'full') this.err = '';
    } catch (e) { if (this.err !== 'auth') { this.err = navigator.onLine ? 'fail' : 'off'; if (navigator.onLine) console.warn('sync', e?.message); } }
    this.busy = false; this.show(); if (this.again) this.soon(300);
  },
  async take({ k, v, u, o, by }) {
    const [c, id] = k.split('/'), m = Store.data[c]; if (!m) return;
    if (c === 'setup') { if (this.acc.boss && m.get(id)?.u > u) return; if (v && !this.acc.boss) { const old = m.get(id) || {}; v = { ...v }; for (const f of MINE) { delete v[f]; if (old[f]) v[f] = old[f]; } v.engineer ||= this.acc.name; } }
    if (c === 'rates' && !this.acc.boss && m.has(id) && !m.get(id)._o) return;       // رقم عدّله المهندس لموقعه يبقى عنده
    if (v) { v = { ...v, u, _o: o, _by: by }; m.set(id, v); await Store._r('docs', 'put', v, k); }
    else { m.delete(id); await Store._r('docs', 'delete', k); }
    if (E && E.id === id && EC === c && !saveT) { if (v && locked(v)) { E = Store.get(c, id); render(); } else if (!v) { E = null; go('home'); } else if (!['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) { E = Store.get(c, id); render(); } }
  },
  text() {
    const n = this.out.size, w = n ? `، ${n === 1 ? 'تغيير واحد ينتظر' : n + ' تغييرات تنتظر'} الإرسال` : '';
    return !this.on ? 'هذا الجهاز غير مربوط بالفريق. اكتب رمزك من الإعدادات.' : !navigator.onLine || this.err === 'off' ? 'بدون إنترنت، عملك محفوظ على الجهاز' + w : this.err === 'full' ? 'مساحة الصور المشتركة امتلأت، والصور الجديدة على هذا الجهاز فقط' : this.err ? 'تعذر الاتصال بالفريق، سيحاول مرة أخرى' + w : this.last ? `مشترك مع الفريق${w}` : 'جارٍ الاتصال بالفريق…';
  },
  show() { const e = $('#sy'); if (e) { e.textContent = this.text(); e.dataset.s = !this.on || this.err ? 'n' : 'y'; } }
};
const locked = x => Sync.on && !Sync.acc.boss && !!x?._o && x._o !== ME;
if (API) {
  const open0 = Store.open, put0 = Store.put, del0 = Store.del, add0 = Store.addPhoto, rm0 = Store.delPhoto, url0 = Store.photoUrl, render1 = render;
  Store.open = async function () { await open0.call(this); if (this === Store) { await Sync.load(); Sync.soon(50); } };
  Store.put = function (c, id, o) {
    const old = this.data[c].get(id); if (locked(old)) { toast(`السجل يخص ${old._by}. التعديل له أو للمدير.`); return Promise.resolve(); }
    o = { ...o }; delete o._o; delete o._by; if (old?._o) { o._o = old._o; o._by = old._by; } else if (Sync.on && Sync.shares(c)) { o._o = ME; o._by = Sync.acc.name; }
    const r = put0.call(this, c, id, o); if (Sync.on && Sync.shares(c)) Sync.send(c + '/' + id, this.data[c].get(id).u); return r;
  };
  Store.del = function (c, id) { if (locked(this.data[c].get(id))) { toast('الحذف لصاحب السجل أو للمدير'); return Promise.resolve(); } const u = Math.max(Date.now(), (this.data[c].get(id)?.u || 0) + 1), r = del0.call(this, c, id); if (Sync.on && Sync.shares(c)) Sync.send(c + '/' + id, u); return r; };
  Store.addPhoto = async function (...a) { const p = await add0.apply(this, a); if (Sync.on) Sync.send('_ph/' + p.l, 1); return p; };
  Store.delPhoto = async function (p) { await rm0.call(this, p); if (Sync.on) Sync.send('_ph/' + p.l, -1); };
  Store.photoUrl = async function (p) {
    if (this._url.get(p.l) === '') this._url.delete(p.l);
    if (!this._url.has(p.l) && Sync.on && !await this._r('photos', 'get', p.l)) try { const r = await Sync.call(null, p.l, { method: 'GET', body: undefined }); if (r.ok) await this._r('photos', 'put', await r.arrayBuffer(), p.l); } catch {}
    return url0.call(this, p);
  };
  render = function () {
    render1(); const ro = !pages && E && locked(E); document.body.classList.toggle('ro', !!ro);
    if (ro) { $('#app').insertAdjacentHTML('afterbegin', `<p class="warn">هذا السجل للمهندس ${esc(E._by)}. تقدر تراه وتطبعه، والتعديل له أو للمدير.</p>`); document.querySelectorAll('#app .sec :is(input,textarea,select)').forEach(x => x.disabled = true); }
    if (V === 'home' && !pages) { $('#app').insertAdjacentHTML('beforeend', `<button class="sy" data-a="go" data-v="${Sync.acc?.boss && Sync.on ? 'team' : 'setup'}"><span id="sy"></span></button>`); Sync.show(); }
  };
  addEventListener('online', () => { Sync.err = ''; Sync.soon(200); }); addEventListener('offline', () => Sync.show());
  document.addEventListener('visibilitychange', () => { if (document.hidden) { flush(); Sync.soon(0); } else Sync.soon(200); });
  setInterval(() => { if (!document.hidden) Sync.run(); }, 60000);

  /* ---- الدخول برمز المهندس ---- */
  const codeBox = `<label>رمز الدخول الذي أرسله لك المدير (8 أحرف وأرقام، وليس الاسم)<input id="g-code" dir="ltr" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="12" placeholder="XXXX-XXXX"></label>`;
  const login = async () => {
    const code = $('#g-code').value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (code.length !== 8) { $('#g-code').focus(); toast('هذا ليس رمز دخول. الرمز من 8 أحرف وأرقام، وليس اسم المهندس.'); return null; }
    let j; try { j = await (await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ a: 'login', code }) })).json(); } catch { toast('أول دخول يحتاج إنترنت. تأكد من الاتصال.'); return null; }
    if (!j.token) { toast(j.err === 'wait' ? 'محاولات كثيرة. انتظر ربع ساعة ثم حاول.' : j.err === 'code' ? 'الرمز غير صحيح أو أوقفه المدير' : 'تعذر الدخول الآن. حاول بعد قليل.'); return null; } return j;
  };
  GATE.create = () => gate('الدخول', `<section class="sec">${codeBox}</section>${nb('make', 'دخول', 'ok')}${Acc.all().length ? nb('list', 'رجوع', 'back', 'l') : ''}${isIOS && !navigator.standalone ? '<p class="warn">على آيفون: اضغط زر المشاركة ثم "إضافة إلى الشاشة الرئيسية" أولاً، ثم افتح الأيقونة واكتب الرمز فيها.</p>' : ''}<p class="note">الدخول مرة واحدة ويحتاج إنترنت. بعدها يعمل التطبيق بدون إنترنت، ويصل عملك للفريق عند عودة الاتصال.</p>`);
  GATE.make = async () => {
    const j = await login(); if (!j) return; const o = { id: j.id, name: j.name, boss: j.boss, token: j.token, dept: 'pour' };
    if (Acc.all().some(a => a.id === j.id)) Acc.set(j.id, o); else Acc.save([...Acc.all(), o]);
    gacc = Acc.all().find(a => a.id === j.id); await enter(gacc); if (!Store.get('setup', 'main') && !j.boss) Store.put('setup', 'main', { engineer: j.name });
  };
  NACT.link = async () => {
    const j = await login(); if (!j) return; const a = Acc.cur;
    if (j.id === a.id) { Acc.set(a.id, { token: j.token, boss: j.boss, name: j.name }); Sync.err = ''; await Sync.run(); render(); return toast('رجع الاتصال بالفريق'); }
    if (Acc.all().some(x => x.id === j.id)) return toast('هذا الرمز له حساب آخر على الجهاز. افتحه من تبديل المهندس.');
    const D = Store.data, P = await Promise.all((await Store._r('photos', 'getAllKeys')).map(async k => [k, await Store._r('photos', 'get', k)]));   // حساب قديم بدون فريق: ينتقل عمله إلى الحساب المشترك
    const copy = COLLS.flatMap(c => [...D[c]].map(([id, v]) => [c, id, v])); Acc.save([...Acc.all(), { id: j.id, name: j.name, boss: j.boss, token: j.token, dept: 'pour' }]); localStorage.account = j.id;
    Store.data = Object.fromEntries(COLLS.map(c => [c, new Map()])); Store.ready = false; Store._url.clear(); Sync.seq = 0; Store.dbName = Acc.db(j.id); await Store.open();
    for (const [k, b] of P) await Store._r('photos', 'put', b, k); for (const [c, id, v] of copy) { const w = { ...v }; delete w._o; delete w._by; Store.data[c].set(id, w); await Store._r('docs', 'put', w, c + '/' + id); }
    await Sync.all(); await Sync.run(); go(j.boss ? 'team' : 'home'); toast('انتقل عملك إلى حساب الفريق');
  };
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'g-code') $('[data-na="make"],[data-na="link"]').click(); });
  const setup1 = VIEWS.setup;
  VIEWS.setup = () => (Sync.on ? `<section class="sec"><div class="hd"><h2>الفريق</h2><span>${Sync.acc.boss ? 'مدير' : 'مهندس'}</span></div><p class="note">${esc(Sync.text())}</p>${Sync.acc.boss ? btn('go', 'المهندسون ورموز الدخول', 'men', '', 'team') : ''}${nb('syncnow', 'تحديث الآن', 'rep', 'l s')}</section>` : `<section class="sec"><h2>الربط بالفريق</h2>${codeBox}${nb('link', 'ربط هذا الحساب', 'ok')}</section>`) + setup1().replace('البيانات على هذا الجوال فقط، فاحفظ نسخة كل أسبوع أو أرسلها لمدير المشروع.', Sync.on ? 'عملك محفوظ أيضاً في القاعدة المشتركة.' : 'البيانات على هذا الجهاز فقط.').replace('البيانات محفوظة على هذا الجهاز فقط.', Sync.on ? Sync.acc.boss ? 'إعدادات المشروع والترقيم التي تكتبها هنا تصل لكل المهندسين.' : 'اسم المشروع والترقيم وتقسيم الموقع يحددها المدير.' : 'البيانات محفوظة على هذا الجهاز فقط.');
  NACT.syncnow = async () => { flush(); await Sync.run(); render(); toast(Sync.err ? Sync.text() : 'وصل آخر تحديث'); };

  /* ---- شاشة المدير: المهندسون ورموزهم ---- */
  let T = null, card = null;
  Object.assign(TITLES, { team: 'المهندسون' }); UP.team = 'home';
  const link = () => location.origin.includes('localhost') ? window.SITE_URL || '' : location.origin + location.pathname;
  const msg = c => Lang.en ? `Site Engineer App\n${link()}\n\nName: ${c.name}\nCode: ${c.code}\n\niPhone: open the link in Safari, tap Share, then "Add to Home Screen". Open the icon and enter the code.\nAndroid: open the link in Chrome, tap the three dots, then "Install app" or "Add to Home screen", then enter the code.\nComputer: open the link in Chrome or Edge and enter the code.\n\nThis code is yours only. Do not share it.` : `تطبيق مهندس الموقع\n${link()}\n\nالاسم: ${c.name}\nرمز الدخول: ${c.code}\n\nآيفون: افتح الرابط من Safari، اضغط زر المشاركة ثم "إضافة إلى الشاشة الرئيسية"، وافتح الأيقونة واكتب الرمز.\nأندرويد: افتح الرابط من Chrome، اضغط النقاط الثلاث ثم "تثبيت التطبيق" أو "إضافة إلى الشاشة الرئيسية"، ثم اكتب الرمز.\nالكمبيوتر: افتح الرابط من Chrome أو Edge واكتب الرمز.\n\nالرمز خاص بك، لا ترسله لغيرك.`;
  const seen = t => { if (!t) return 'لم يدخل بعد'; const m = (Date.now() - new Date(t)) / 60000; return m < 5 ? 'متصل الآن' : 'آخر دخول ' + fdt(new Date(t)); };
  const team = async (o = {}) => { let j; try { j = await (await Sync.call({ a: 'team', ...o })).json(); } catch (e) { toast('تحتاج إنترنت لإدارة المهندسين'); return null; } if (j.err) { toast(j.err === 'dup' ? 'يوجد مهندس بهذا الاسم' : 'اكتب اسم المهندس'); return null; } T = j; return j; };
  VIEWS.team = () => {
    if (!Sync.on || !Sync.acc.boss) return '<p class="msg">هذه الشاشة للمدير فقط.</p>';
    if (!T) { team().then(j => { if (V !== 'team') return; if (j) render(); else $('#app').innerHTML = '<p class="msg">افتح هذه الشاشة عند توفر الإنترنت.</p>'; }); return '<p class="msg">جارٍ التحميل…</p>'; }
    return `${card ? `<section class="sec cdb"><h2>رمز ${esc(card.name)}</h2><p class="cod"><bdi dir="ltr">${card.code}</bdi></p><p class="note">أرسله الآن، فلن يظهر مرة ثانية. إذا ضاع اعمل رمزاً جديداً.</p><div class="two">${nb('tsend', 'إرسال واتساب', 'send', 'g')}${nb('tcopy', 'نسخ الرسالة', 'copy', 'l')}</div></section>` : ''}
      <section class="sec"><h2>أضف مهندساً</h2><label>الاسم<input id="t-name" autocomplete="off"></label>${nb('tadd', 'إضافة وإنشاء رمز', 'plus')}</section>
      ${T.team.map(u => `<section class="sec tm"><div class="hd"><h2>${esc(u.name)}</h2><span class="tag ${u.boss ? 'b' : u.active ? 'g' : 'r'}">${u.boss ? 'مدير' : u.active ? 'يعمل' : 'موقوف'}</span></div><p class="note">${u.active ? seen(u.seen) + '، ' : ''}الصبات ${u.pours}، طلبات الاستلام ${u.wir}</p>${u.boss ? '' : `<div class="two">${nb('tcode', u.active ? 'رمز جديد' : 'تشغيل برمز جديد', 'rep', 'l s', u.id)}${u.active ? nb('toff', armed === 'off' + u.id ? 'اضغط للتأكيد' : 'إيقاف', 'ban', 'l s', u.id) : ''}</div>`}</section>`).join('')}`;
  };
  Object.assign(NACT, {
    async tadd() { const name = $('#t-name').value.trim(); if (!name) { $('#t-name').focus(); return toast('اكتب اسم المهندس'); } const j = await team({ do: 'add', name }); if (j) { card = { name, code: j.code }; render(); scrollTo(0, 0); } },
    async tcode(id) { if (armed !== 'code' + id && T.team.find(u => u.id === id).active) { armed = 'code' + id; return toast('الرمز الجديد يخرجه من أجهزته الحالية. اضغط مرة ثانية للتأكيد.'); } armed = ''; const j = await team({ do: 'code', id }); if (j) { card = { name: j.team.find(u => u.id === id).name, code: j.code }; render(); scrollTo(0, 0); } },
    async toff(id) { if (armed !== 'off' + id) { armed = 'off' + id; return render(); } armed = ''; card = null; if (await team({ do: 'off', id })) { render(); toast('أُوقف دخوله'); } },
    tsend() { window.open('https://wa.me/?text=' + encodeURIComponent(msg(card)), '_blank', 'noopener'); },
    async tcopy() { try { await navigator.clipboard.writeText(msg(card)); toast('نُسخت الرسالة'); } catch { toast('لم يتم النسخ. استخدم زر واتساب.'); } }
  });
  addEventListener('hashchange', () => { if (!location.hash.startsWith('#team')) { T = null; card = null; } });
}
