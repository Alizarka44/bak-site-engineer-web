'use strict';
/* نسخة الجوال: تعمل بدون إنترنت، حساب لكل مهندس، حفظ الملفات ومشاركتها، ونسخة احتياطية */
const PLUG = () => window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins : null;
const Acc = {
  all() { try { return JSON.parse(localStorage.accounts || '[]'); } catch { return []; } },
  save(L) { localStorage.accounts = JSON.stringify(L); },
  get cur() { return this.all().find(a => a.id === localStorage.account); },
  set(id, o) { this.save(this.all().map(a => a.id === id ? { ...a, ...o } : a)); },
  db: id => 'site-engineer-' + id,
  async hash(pin, salt) {
    const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']);
    const b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 150000 }, k, 256);
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  }
};
const latin = t => String(t).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).trim();
const APPV = window.APP_VERSION || '';

/* ---- الدخول ---- */
const gate = (title, html) => {
  $('#top').innerHTML = `<div><div class="ic">${ic('hat')}</div><div><b>${esc(title)}</b><small>تطبيق مهندس الموقع</small></div>${Lang.btn(true)}</div>`;
  $('#nav').hidden = true; $('#app').innerHTML = html; scrollTo(0, 0);
};
const nb = (a, t, i, c = '', v = '') => `<button class="btn ${c}" data-n="1" data-na="${a}" data-v="${esc(v)}">${i ? ic(i) : ''}${t}</button>`;
let gacc = null, starter = null, tries = 0;
const GATE = {
  list() {
    const L = Acc.all(); if (!L.length) return GATE.create();
    gate('اختر حسابك', `<section class="sec">${L.map(a => `<button class="it" data-na="open" data-v="${a.id}"><span><b>${esc(a.name)}</b>${a.hash ? '<small>برمز دخول</small>' : ''}</span>${ic('next')}</button>`).join('')}</section>${nb('create', 'حساب مهندس جديد', 'plus')}${nb('import', 'فتح ملف نسخة احتياطية', 'rep', 'l')}`);
  },
  create() {
    gate('حساب جديد', `<section class="sec"><label>اسم المهندس<input id="g-name" autocomplete="off"></label><label>رمز الدخول، 4 أرقام (اختياري)<input id="g-pin" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></label>${window.SEED ? `<button class="ck" id="g-seed" data-na="seed" role="checkbox" aria-checked="true"><i>${ic('ok')}</i><span>ابدأ بجدول الصبات المسجل حتى 1 يناير 2027</span></button>` : ''}</section>${nb('make', 'إنشاء الحساب والدخول', 'ok')}${Acc.all().length ? nb('list', 'رجوع', 'back', 'l') : nb('import', 'لدي ملف نسخة احتياطية', 'rep', 'l')}<p class="note">كل حساب له بياناته وحده. البيانات تُحفظ على هذا الجوال ولا تحتاج إنترنت.</p>`);
  },
  seed(v, b) { b.setAttribute('aria-checked', b.getAttribute('aria-checked') !== 'true'); },
  async make() {
    const name = $('#g-name').value.trim(), pin = latin($('#g-pin').value), d = 'pour';
    if (!name) { $('#g-name').focus(); return toast('اكتب اسم المهندس'); }
    if (pin && !/^\d{4}$/.test(pin)) { $('#g-pin').focus(); return toast('الرمز 4 أرقام'); }
    if (Acc.all().some(a => a.name === name)) return toast('يوجد حساب بهذا الاسم على الجوال');
    const id = uid(), a = { id, name, dept: d, ...(pin ? await pinOf(pin) : {}) }, seed = $('#g-seed')?.getAttribute('aria-checked') === 'true';
    Acc.save([...Acc.all(), a]); gacc = a; await enter(a);
    Store.put('setup', 'main', { engineer: name });
    if (seed) for (const [k, v] of Object.entries(window.SEED)) { const [c, i] = k.split('/'); if (!Store.get(c, i)) Store.put(c, i, v); }
    render(); if (a.code) showCode(a.code);
  },
  open(v) { gacc = Acc.all().find(a => a.id === v); tries = 0; if (!gacc.hash) return enter(gacc); GATE.pin(); },
  pin() { gate(gacc.name, `<section class="sec"><label>رمز الدخول<input id="g-pin" type="password" inputmode="numeric" maxlength="6" autocomplete="off"></label></section>${nb('unlock', 'دخول', 'ok')}${nb('list', 'حساب آخر', 'back', 'l')}<p class="note">نسيت الرمز؟ اكتب رمز الاسترجاع المكون من 6 أرقام في الخانة نفسها.</p>`); $('#g-pin').focus(); },
  async unlock() {
    const p = latin($('#g-pin').value), a = gacc;
    if (Date.now() < (a.wait || 0)) return toast('انتظر دقيقة ثم حاول مرة أخرى');
    if (p.length === 4 && await Acc.hash(p, a.salt) === a.hash) return enter(a);
    if (p.length === 6 && p === a.code) { Acc.set(a.id, { hash: '', code: '', salt: '' }); await enter(a); return toast('دخلت برمز الاسترجاع وأُلغي الرمز القديم. ضع رمزاً جديداً من الإعدادات.'); }
    if (++tries >= 5) { tries = 0; a.wait = Date.now() + 60000; Acc.set(a.id, { wait: a.wait }); }
    $('#g-pin').value = ''; toast('الرمز غير صحيح');
  },
  import() { pickBackup(); },
  async ota() { toast('جارٍ البحث عن تحديث…'); const r = await Ota.check(); if (r === 'ready') { flush(); await settle(); return Ota.apply(); } toast({ same: 'عندك أحدث نسخة', off: 'لا يوجد اتصال الآن. حاول لاحقاً.', bad: 'لم يفتح التحديث الأخير بشكل سليم. ننتظر النسخة التالية.' }[r]); }
};
async function pinOf(pin) { const salt = uid(); return { salt, hash: await Acc.hash(pin, salt), code: String(crypto.getRandomValues(new Uint32Array(1))[0] % 900000 + 100000) }; }
const showCode = c => $('#app').insertAdjacentHTML('afterbegin', `<div class="warn">رمز الاسترجاع: <b><bdi dir="ltr">${c}</bdi></b>. اكتبه عندك، وتجده أيضاً في الإعدادات.</div>`);
async function enter(a) {
  localStorage.account = a.id; dept = 'pour'; Store.dbName = Acc.db(a.id);
  $('#nav').hidden = false; $('#app').innerHTML = '<p class="msg">جارٍ فتح بيانات الموقع…</p>';
  history.replaceState(null, '', '#home'); await starter();
  navigator.storage?.persist?.().catch(() => {});
}
function acctGate(start) { starter = start; const a = Acc.cur; if (a && !a.hash) return enter(a); if (a) { gacc = a; return GATE.pin(); } GATE.list(); }
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-na]'); if (!b || b.disabled) return; b.disabled = true;
  try { await (GATE[b.dataset.na] || NACT[b.dataset.na])(b.dataset.v, b); } catch (x) { console.error(x); toast('لم تكتمل العملية. حاول مرة أخرى.'); } finally { b.disabled = false; }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'g-pin' && gacc && !Store.ready) GATE.unlock(); });

/* ---- الإعدادات: الحساب والنسخة الاحتياطية ---- */
const setup0 = VIEWS.setup;
VIEWS.setup = () => {
  const a = Acc.cur, last = a?.saved ? fmt(a.saved, { day: 'numeric', month: 'long' }) : '';
  return `<section class="sec"><div class="hd"><h2>${esc(a?.name)}</h2></div>
    ${a?.hash ? `<p class="note">رمز الاسترجاع: <b><bdi dir="ltr">${a.code}</bdi></b></p>` : ''}
    <label>${a?.hash ? 'تغيير رمز الدخول' : 'قفل هذا الجوال (4 أرقام، اختياري)'}<input id="n-pin" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></label>
    <div class="two">${nb('setpin', 'حفظ الرمز', 'ok', 'l s')}${a?.hash ? nb('nopin', 'إلغاء الرمز', '', 'l s') : ''}</div>
    ${nb('switch', 'تبديل المهندس', 'back', 'l')}</section>
    <section class="sec"><h2>النسخة الاحتياطية</h2><p class="note">${last ? 'آخر نسخة: ' + last + '.' : 'لم تُحفظ نسخة بعد.'} البيانات على هذا الجوال فقط، فاحفظ نسخة كل أسبوع أو أرسلها لمدير المشروع.</p>${nb('backup', 'حفظ نسخة وإرسالها', 'pdf')}${nb('import', 'فتح ملف نسخة احتياطية', 'rep', 'l')}</section>` + setup0() + (APPV ? `<p class="note">النسخة ${esc(APPV)}</p>${typeof Ota !== 'undefined' && Ota.on() ? nb('ota', 'البحث عن تحديث', '', 'l s') : ''}` : '');
};
const NACT = {
  async setpin() { const p = latin($('#n-pin').value); if (!/^\d{4}$/.test(p)) return toast('الرمز 4 أرقام'); Acc.set(Acc.cur.id, await pinOf(p)); render(); toast('حُفظ الرمز'); },
  nopin() { Acc.set(Acc.cur.id, { hash: '', code: '', salt: '' }); render(); toast('أُلغي الرمز'); },
  async switch() { flush(); await settle(); delete localStorage.account; location.hash = ''; location.reload(); },
  async backup() {
    flush(); await settle(); toast('جارٍ تجهيز النسخة…'); const a = Acc.cur;
    if (await saveNative(await backupBlob(a), `BAK-Site-${a.name.replace(/[\\/:*?"<>|\s]+/g, '-')}-${today()}.json`)) { Acc.set(a.id, { saved: today() }); render(); }
  }
};
async function settle() { for (let i = 0; i < 60 && Store._q.size; i++) await new Promise(r => setTimeout(r, 50)); }
const b64 = blob => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = () => rej(r.error); r.readAsDataURL(blob); });
async function backupBlob(a) {
  const [k, v, pk] = await Promise.all([Store._r('docs', 'getAllKeys'), Store._r('docs', 'getAll'), Store._r('photos', 'getAllKeys')]);
  const parts = [JSON.stringify({ app: 'bak-site', v: 1, id: a.id, name: a.name, dept: a.dept, at: new Date().toISOString(), docs: Object.fromEntries(k.map((x, i) => [x, v[i]])) }).slice(0, -1), ',"photos":{'];
  for (const [i, id] of pk.entries()) parts.push((i ? ',' : '') + JSON.stringify(id) + ':"', await b64(asBlob(await Store._r('photos', 'get', id))), '"');
  return new Blob([...parts, '}}'], { type: 'application/json' });
}
function pickBackup() { const f = document.createElement('input'); f.type = 'file'; f.id = 'imp'; f.hidden = true; $('#imp')?.remove(); document.body.append(f); f.onchange = () => f.files[0] && importFile(f.files[0]).catch(e => { console.error(e); toast('هذا الملف ليس نسخة احتياطية من التطبيق'); }); f.click(); }
async function importFile(file) {
  const d = JSON.parse(await file.text()); if (d.app !== 'bak-site' || !d.docs || !d.id || !d.name) throw new Error('format');
  toast('جارٍ فتح النسخة…');
  if (Store.ready) { flush(); await settle(); }
  const S = Object.create(Store); Object.assign(S, { data: Object.fromEntries(COLLS.map(c => [c, new Map()])), ready: false, dbName: Acc.db(d.id) }); await S.open();
  let n = 0;                             // الأحدث يبقى، فلا يمسح ملف قديم عملاً جديداً
  for (const [id, v] of Object.entries(d.photos || {})) await S._r('photos', 'put', await (await fetch('data:image/jpeg;base64,' + v)).arrayBuffer(), id);
  for (const [k, v] of Object.entries(d.docs)) { const [c, id] = k.split('/'); if (!COLLS.includes(c)) continue; const old = S.data[c].get(id); if (!old || (v.u || 0) > (old.u || 0)) { await S._r('docs', 'put', v, k); if (Acc.all().find(a => a.id === d.id)?.token) await S._r('docs', 'put', v.u || 1, '_out/' + k); n++; } }
  S.idb.close();
  if (!Acc.all().some(a => a.id === d.id)) Acc.save([...Acc.all(), { id: d.id, name: String(d.name), dept: 'pour' }]);
  if (localStorage.account === d.id && Store.ready) { sessionStorage.msg = `أُضيف ${n} سجل من النسخة`; return location.reload(); }
  if (Store.ready) return toast(`أُضيف حساب ${d.name}. افتحه من تبديل المهندس.`);
  GATE.list(); toast(`أُضيف حساب ${d.name}`);
}

/* ---- الملفات: تُحفظ في Documents ثم تفتح المشاركة ---- */
async function saveNative(blob, filename) {
  const P = PLUG();
  if (!P && isIOS) { const f = new File([blob], filename, { type: blob.type }); try { if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f] }); return true; } } catch (e) { if (e?.name === 'AbortError') return true; } }
  if (!P) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; a.click(); return true; }
  const F = P.Filesystem, path = 'share/' + filename, STEP = 3 * 262144;
  for (let i = 0; i < blob.size || !i; i += STEP) { const data = await b64(blob.slice(i, i + STEP)); await (i ? F.appendFile({ path, data, directory: 'CACHE' }) : F.writeFile({ path, data, directory: 'CACHE', recursive: true })); }
  let kept = false;
  try { await F.mkdir({ path: 'BAK Site', directory: 'DOCUMENTS', recursive: true }).catch(() => {}); await F.deleteFile({ path: 'BAK Site/' + filename, directory: 'DOCUMENTS' }).catch(() => {}); await F.copy({ from: path, directory: 'CACHE', to: 'BAK Site/' + filename, toDirectory: 'DOCUMENTS' }); kept = true; } catch (e) { console.warn('documents', e?.message); }
  const { uri } = await F.getUri({ path, directory: 'CACHE' });
  try { await P.Share.share({ title: filename, files: [uri], dialogTitle: Lang.T('طباعة أو إرسال الملف') }); } catch (e) { if (!/cancel/i.test(e?.message || '')) { if (!kept) throw e; } }
  if (kept) setTimeout(() => toast('الملف محفوظ في Documents / BAK Site'), 300);
  return true;
}

/* ---- الكاميرا ---- */
document.body.insertAdjacentHTML('beforeend', '<input id="cam" type="file" accept="image/*" capture="environment" hidden>');
ACT.cam = v => { const f = $('#cam'); f.value = ''; f.dataset.p = v; f.click(); };
$('#cam').addEventListener('change', e => { const p = $('#pick'); p.dataset.p = e.target.dataset.p; const d = new DataTransfer(); for (const x of e.target.files) d.items.add(x); p.files = d.files; p.dispatchEvent(new Event('change')); });
if (matchMedia('(pointer:coarse)').matches) new MutationObserver(() => document.querySelectorAll('[data-a="photo"]:not([data-c])').forEach(b => { b.dataset.c = 1; const c = b.cloneNode(true); c.dataset.a = 'cam'; c.innerHTML = ic('snag') + 'التقاط صورة'; b.before(c); })).observe($('#app'), { childList: true, subtree: true });
if (sessionStorage.msg) { const m = sessionStorage.msg; delete sessionStorage.msg; setTimeout(() => toast(m), 600); }
