'use strict';
/* التحديث التلقائي لنسخة الأندرويد: ينزّل ملفات الشاشات من الرابط العام، يتحقق من بصمة كل ملف، ثم يفتحها.
   البيانات لا تتأثر لأن العنوان (https://localhost) نفسه. النسخة الجديدة لا تُثبّت إلا بعد أن تفتح سليمة، وإلا يرجع للسابقة. */
const Ota = (() => {
  const P = () => window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins : null, L = localStorage, V0 = window.APP_VERSION, URL0 = window.SITE_URL;
  const cmp = (a, b) => { const x = String(a).split('.'), y = String(b).split('.'); for (let i = 0; i < 3; i++) if ((x[i] | 0) !== (y[i] | 0)) return (x[i] | 0) - (y[i] | 0); return 0; };
  const ready = () => { try { return JSON.parse(L.otaReady || 'null'); } catch { return null; } }, drop = () => { delete L.otaReady; delete L.otaTry; };
  const sha = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join('');
  const b64 = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1] || ''); r.onerror = no; r.readAsDataURL(new Blob([b])); });
  const say = t => typeof toast === 'function' && toast(t);
  let busy = null, last = 0, bad = false;

  async function download(m) {
    const F = P().Filesystem, dir = 'ota/' + m.v; await F.rmdir({ path: dir, directory: 'DATA', recursive: true }).catch(() => {});
    const names = Object.keys(m.files).sort((a, b) => (a === 'index.html') - (b === 'index.html'));
    for (const f of names) {
      let b = null; try { const r = await fetch('/' + f, { cache: 'no-store' }); if (r.ok) { b = await r.arrayBuffer(); if (await sha(b) !== m.files[f]) b = null; } } catch {}
      if (!b) { const r = await fetch(`${URL0}${f === 'index.html' ? 'app.html' : f}?v=${m.v}`, { cache: 'no-store' }); if (!r.ok) throw new Error(f + ' ' + r.status); b = await r.arrayBuffer(); if (await sha(b) !== m.files[f]) throw new Error('hash ' + f); }
      const N = 3 * 262144; for (let i = 0; i < b.byteLength || !i; i += N) { const data = await b64(b.slice(i, i + N)), o = { path: `${dir}/${f}`, data, directory: 'DATA' }; await (i ? F.appendFile(o) : F.writeFile({ ...o, recursive: true })); }
    }
    const { uri } = await F.getUri({ path: dir, directory: 'DATA' }); L.otaReady = JSON.stringify({ v: m.v, path: decodeURIComponent(uri.replace(/^file:\/\//, '')) });
  }
  async function apply() {
    const r = ready(); if (!r || cmp(r.v, V0) <= 0) return false;
    try { await P().Filesystem.stat({ path: `ota/${r.v}/index.html`, directory: 'DATA' }); } catch { drop(); return false; }
    L.otaPrev = (await P().WebView.getServerBasePath()).path || 'public'; L.otaTry = r.v; await P().WebView.setServerBasePath({ path: r.path }); return true;
  }
  async function back() { const p = L.otaPrev || 'public'; fail(L.otaTry); await (p[0] === '/' ? P().WebView.setServerBasePath({ path: p }) : P().WebView.setServerAssetPath({ path: 'public' })); }
  function fail(v) { const n = L.otaFail?.split(' ')[0] === v ? +L.otaFail.split(' ')[1] + 1 : 1; L.otaFail = `${v} ${n}`; delete L.otaTry; if (n > 1) delete L.otaReady; }
  const blocked = v => { const [a, n] = (L.otaFail || '').split(' '); return a === v && +n > 1; };
  async function confirm() {
    if (bad || !document.querySelector('#app')?.childElementCount) return back();
    await P().WebView.persistServerBasePath(); drop(); delete L.otaFail; say(`تم تحديث التطبيق إلى النسخة ${V0}`); clean();
  }
  async function clean() { const F = P().Filesystem, k = ready()?.v; try { for (const f of (await F.readdir({ path: 'ota', directory: 'DATA' })).files) if (f.name !== V0 && f.name !== k) await F.rmdir({ path: 'ota/' + f.name, directory: 'DATA', recursive: true }); } catch {} }
  // لا يعيد الفتح أثناء الكتابة: فقط من اللوحة الرئيسية أو شاشة الدخول
  const calm = () => { const e = document.activeElement; if (e && /INPUT|TEXTAREA|SELECT/.test(e.tagName)) return false; return typeof Store === 'undefined' || !Store.ready || V === 'home'; };
  const locked = () => typeof Acc !== 'undefined' && !!Acc.cur?.hash && Store.ready;
  // النتيجة: same أحدث نسخة، ready جاهزة، off لا يوجد إنترنت، bad فشلت سابقاً
  function check() {
    if (!P() || !URL0) return Promise.resolve('off'); if (busy) return busy; last = Date.now();
    return busy = (async () => {
      let m; try { const r = await fetch(`${URL0}app.json?t=${Date.now()}`, { cache: 'no-store' }); if (!r.ok) return 'off'; m = await r.json(); } catch { return 'off'; }
      if (cmp(m.v, V0) <= 0) return 'same'; if (blocked(m.v)) return 'bad';
      if (ready()?.v !== m.v) try { await download(m); } catch (e) { console.warn('ota', e?.message); return 'off'; }
      return 'ready';
    })().finally(() => { busy = null; });
  }
  const auto = () => check().then(r => { if (r === 'ready' && calm() && (document.hidden || !locked())) return apply(); }).catch(e => console.warn('ota', e?.message));

  if (P()) {
    const t = L.otaTry, fresh = t === V0; if (t && !fresh) fail(t);
    if (fresh) { addEventListener('error', e => { if (e.target === window || e.target?.tagName === 'SCRIPT') bad = true; }, true); addEventListener('load', () => setTimeout(() => confirm().catch(e => console.warn('ota', e?.message)), 2500)); }
    else { const r = ready(); if (r && cmp(r.v, V0) > 0 && !blocked(r.v)) apply().catch(() => {}); else if (r) drop(); addEventListener('load', () => setTimeout(auto, 1500)); }
    document.addEventListener('visibilitychange', () => { if (L.otaTry) return; if (document.hidden) { if (ready() && calm()) apply().catch(() => {}); } else if (Date.now() - last > 6e5) auto(); });
  }
  return { check, apply, on: () => !!P() };
})();
