'use strict';
/* الواجهة البسيطة: لوحة بصرية بأربعة أقسام. تستخدم محركات الصب والفورم والإنتاجيات كما هي */
dept = 'pour';
Object.assign(ICON, {
  sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3 7 7M17 17l1.7 1.7M18.7 5.3 17 7M7 17l-1.7 1.7"/>', moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
  calc: '<path d="M5 3h14v18H5zM8 7h8M8 12h1M12 12h1M16 12h0M8 16h1M12 16h1M16 16h0"/>', ban: '<circle cx="12" cy="12" r="9"/><path d="m5.7 5.7 12.6 12.6"/>', file: '<path d="M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h5"/>',
  draw: '<path d="M4 20h16M5 16 15.5 5.5l3 3L8 19H5z"/>', send: '<path d="M20 4 3 11l7 3 3 7zM10 14l10-10"/>', men: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-4 3-6 6.5-6s6.5 2 6.5 6M16 5a3.5 3.5 0 0 1 0 6.5M18 14.5c2.200.8 3.5 2.7 3.5 5.5"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  // عناصر الصب
  p_slab: '<path d="M3 8h18v4H3zM6 12v8M18 12v8M12 12v8"/>', p_raft: '<path d="M3 12h18v7H3zM7 12V6M12 12V6M17 12V6M6 16h12"/>', p_colw: '<path d="M4 20V5h4v15M12 20V5h8v15zM3 20h18M12 10h8M12 15h8"/>', p_col: '<path d="M9 20V5h6v15M4 20h16M6 5h12"/>', p_wall: '<path d="M4 20V6h16v14zM4 11h16M4 15.5h16M10 6v5M14 11v4.5"/>',
  p_ramp: '<path d="M3 19h18V6zM9 19v-3.5M15 19v-8"/>', p_foot: '<path d="M10 4h4v8h-4zM6 12h12v3H6zM3 15h18v5H3z"/>', p_beam: '<path d="M2 7h20v5H2zM5 12v8M19 12v8"/>', p_stair: '<path d="M3 20h5v-4h4v-4h4V8h5V4"/>', p_blind: '<path d="M3 13h18v3H3zM5 19h.01M9 20h.01M13 19h.01M17 20h.01M8 9l4-4 4 4"/>',
  // أنواع الفحص والأنشطة
  k_rebar: '<path d="M4 7h16M4 12h16M4 17h16M8 4v16M16 4v16"/>', k_form: '<path d="M4 4h16v9H4zM7 13v7M17 13v7M4 8.5h16M12 4v9"/>', k_conc: '<path d="M3 17V9h7l2 3v5zM12 12l7-6 2 3-5 8h-4"/><circle cx="7" cy="18.5" r="2"/><circle cx="16" cy="18.5" r="2"/>', k_wp: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11zM9.5 15a2.5 2.5 0 0 0 2.5 2.5"/>', k_block: '<path d="M3 5h18v14H3zM3 9.7h18M3 14.3h18M9 5v4.7M15 9.7v4.600M9 14.3V19"/>',
  k_fill: '<path d="M2 19h20M4 19c2-7 5-10 8-10s6 3 8 10M9 14h.01M13 13h.01M15 16h.01"/>', k_mep: '<path d="M4 8h9a3 3 0 0 1 3 3v9M4 4v8M12 20h8"/>', k_other: '<circle cx="6" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="18" cy="12" r="1.5"/>', k_exc: '<path d="M3 18h9M4 15h8v-5H6zM12 11l4-6 4 5-2 5h-3"/><circle cx="5" cy="18.5" r="1.5"/><circle cx="11" cy="18.5" r="1.5"/>',
  k_demo: '<path d="m4 20 8-8M10 6l8 8 2-2-8-8zM15 17l1 4M19 16l2 2"/>', k_pile: '<path d="M8 3h8v13l-4 5-4-5zM8 8h8M8 12h8"/>', k_san: '<path d="M4 10h11a4 4 0 0 1 4 4v2h-5v-1H4zM9 10V6M6 6h6M16.5 19v2"/>', k_plas: '<path d="M4 5h16l-2 7H6zM12 12v3M10 15h4v6h-4z"/>', k_tile: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
  k_paint: '<path d="M4 4h14v6H4zM18 7h3v5h-9v3M10.5 15h3v6h-3z"/>', k_ceil: '<path d="M3 5h18M6 5v5M18 5v5M3 10h18v4H3zM9 10v4M15 10v4"/>', k_wood: '<path d="M3 5h18v14H3zM3 12h18M8 5v7M15 5v7M11 12v7M18 12v7"/>', k_road: '<path d="M8 3 3 21M16 3l5 18M12 4v3M12 10.5v3M12 17v3"/>', k_pump: '<path d="M3 18h18M5 18v-6h7v6M12 14h6l2 4M8 12V6l9-3v8"/>', k_crew: '<path d="M4 15a8 8 0 0 1 16 0M2 15h20v3H2zM10 7V4h4v3"/>'
});
const isNative = () => !!window.Capacitor?.isNativePlatform?.(), isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || /Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1;
const kic = k => ic(ICON['k_' + k] ? 'k_' + k : 'k_other');
const defWeek = () => satOf(shift(today(), 1));           // الجمعة تفتح على الأسبوع القادم
const isDay = p => dnOf(p) === DN.day;
const PNAME = { colw: 'أعمدة وجدران', blind: 'نظافة' };
const BOOMS = ['36', '42', '47', '52', '58', '63', '70'];
const FLOOR_EN = { 'الأساسات': 'Foundation', 'القبو': 'Basement', 'القبو الأول': 'B1', 'القبو الثاني': 'B2', 'الأرضي': 'GF', 'الأول': 'L01', 'الثاني': 'L02', 'الثالث': 'L03', 'الرابع': 'L04', 'الخامس': 'L05', 'السادس': 'L06', 'السطح': 'Roof', 'الموقع العام': 'Site' };
const bigQ = p => qMax(p) ? `<bdi dir="ltr">${qTxt(qMin(p), qMax(p))}</bdi>` : '؟';
const seg = (a, opts, val) => `<div class="seg">${opts.map(([k, n, i, c = '']) => `<button data-a="${a}" data-v="${k}" class="${c}" aria-pressed="${val === k}">${i ? ic(i) : ''}${n}</button>`).join('')}</div>`;
const tiles = (a, opts, val) => `<div class="tl">${opts.map(([k, n, i]) => `<button data-a="${a}" data-v="${esc(k)}" aria-pressed="${val === k}">${i}<span>${esc(n)}</span></button>`).join('')}</div>`;
const thumbs = (path, L) => L?.length ? `<div class="ph">${L.map((p, i) => `<figure><img data-ph="${esc(p.a ? 'a:' + p.a : 'l:' + p.l)}" alt="${esc(p.cap || 'مرفق')}">${p.cap ? `<small><bdi>${esc(p.cap)}</bdi></small>` : ''}<button class="x" data-a="unphoto" data-p="${path}" data-v="${i}">${ic('del')}${armed === path + i ? 'اضغط للتأكيد' : 'حذف'}</button></figure>`).join('')}</div>` : '';

/* ---- التنقل ---- */
Object.assign(TITLES, { home: 'مهندس الموقع', week: 'لوك أهيد الصب', pour: 'صبة', inspections: 'طلبات الاستلام', inspection: 'طلب استلام', help: 'مساعد المهندس', calc: 'الحاسبة', wrongs: 'أخطاء ممنوعة', wrong: 'خطأ ممنوع', rate: 'تعديل الإنتاجية', setup: 'الإعدادات' });
Object.assign(UP, { week: 'home', inspections: 'home', help: '', wrongs: 'home', wrong: 'wrongs', rfis: 'inspections' });
const HIDE = { report: 'home', snags: 'home', snag: 'home', depts: 'home', cubes: 'home', pours: 'week', act: 'week', rates: 'help' };
const NAV = [['home', 'اللوحة', 'home'], ['week', 'الصب', 'week'], ['inspections', 'استلام', 'wir'], ['help', 'المساعد', 'calc'], ['wrongs', 'الممنوع', 'ban']];
const NAVOF = { pour: 'week', inspection: 'inspections', rfi: 'inspections', rfis: 'inspections', calc: 'help', rate: 'help', wrong: 'wrongs' };
let hKind = '', C = {};
const route0 = route, open1 = (v, c, e) => { flush(); armed = ''; pages = null; q = ''; V = v; EC = c; E = e; render(); scrollTo(0, 0); };
route = function () {
  const [v, ...r] = (location.hash.slice(1) || 'home').split('-'), id = r.join('-');
  if (HIDE[v]) return go(HIDE[v]);
  curWeek ||= defWeek();
  if (v === 'pour' && /^new/.test(id)) { const d = /^new-(\d{4}-\d\d-\d\d)$/.exec(id)?.[1] || curWeek; curWeek = satOf(d); return open1(v, 'pours', { id: '', type: '', date: d, dn: dnDay(d), start: dnStart(dnDay(d), d), prep: {}, staff: {} }); }
  if (v === 'help') { hKind = WORKS[id] || ['pump', 'crew'].includes(id) ? id : ''; UP.help = hKind ? 'help' : 'home'; return open1(v, '', null); }
  if (v === 'calc') { const x = rateGet(id); if (!x) return go('help'); if (C.id !== id) C = { id, mode: C.mode || 'men', tu: 'd', time: '', qty: '', done: '', men: '' }; hKind = x.kind; UP.calc = 'help-' + x.kind; return open1(v, '', null); }
  if (v === 'rate') { const x = rateGet(id); UP.rate = !x ? hKind ? 'help-' + hKind : 'help' : ['pump', 'crew'].includes(x.kind) ? 'help-' + x.kind : 'calc-' + id; if (hKind) rKind = hKind; }
  if (v === 'wrong') { const e = id === 'new' ? { id: '', title: '', fix: '', photos: [] } : Store.get('wrongs', id); return e ? open1(v, 'wrongs', e) : go('wrongs'); }
  route0();
};
render = function () {
  if (!VIEWS[V]) V = 'home';
  document.body.dataset.v = pages ? 'pages' : V;
  const s = setup(), sub = V === 'home' ? [s.project, fmt(today(), { day: 'numeric', month: 'long' })].filter(Boolean).join('، ') : V === 'pour' ? fmt(E.date) : V === 'help' && hKind ? RKIND(hKind) : V === 'calc' ? RKIND(rateGet(C.id).kind) : s.project;
  $('#top').innerHTML = `<div>${pages ? `<button class="ic" data-a="unpreview" aria-label="رجوع">${ic('back')}</button>` : UP[V] ? `<button class="ic" data-a="go" data-v="${up()}" aria-label="رجوع">${ic('back')}</button>` : ''}<h1>${pages ? 'الملف جاهز' : TITLES[V]}<small>${esc(sub)}</small></h1><span id="sv"></span>${V === 'home' ? `${window.APP_VERSION ? `<span class="ver">نسخة <bdi>${esc(APP_VERSION)}</bdi></span>` : ''}${Lang.btn()}<button class="ic" data-a="go" data-v="setup" aria-label="الإعدادات">${ic('set')}</button>` : ''}</div>`;
  $('#nav').hidden = false; $('#nav').innerHTML = NAV.map(([k, n, i]) => `<a href="#${k}" ${(NAVOF[V] || V) === k ? 'aria-current="page"' : ''}>${ic(i)}${n}</a>`).join('');
  $('#app').innerHTML = pages ? `${isNative() ? btn('save', 'طباعة أو إرسال', 'send') : isIOS ? btn('share', 'طباعة أو إرسال', 'send') : `<div class="two">${btn('save', 'طباعة', 'print')}${btn('share', 'إرسال', 'send', 'g')}</div><p class="note">زر الطباعة ينزّل ملف PDF، افتحه واضغط طباعة.</p>`}${pages.map((p, i) => `<img class="pg" src="${p}" alt="صفحة ${i + 1}">`).join('')}` : (V === 'setup' ? Lang.box() : '') + VIEWS[V]();
  fillPhotos();
};
Store.onchange = () => { if (!E && !pages && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) render(); };

/* ---- خطة الصب المختصرة تحت مدخلات الصبة ---- */
const menOf = (pl, s = 0) => POS.filter(x => x.k !== 'vib').reduce((a, x) => a + (staff(pl, s, x) || 0), 0);
const planFull = planBox;
planBox = function (p) {
  const m = [!p.type && 'العنصر', ...missing(p)].filter(Boolean), pl = m.length ? null : plan(p), open = $('#plan details')?.open;
  if (!pl) return `<h2>خطة الصب</h2><p class="note">تخرج وحدها بعد إدخال: ${m.join('، ')}.</p>`;
  const u = supply(pl);
  return `<div class="hd"><h2>خطة الصب جاهزة</h2></div><div class="kp"><div>${ic('clock')}<b>${nf(pl.H)}</b>ساعات الصب</div><div>${ic('next')}<b><bdi dir="ltr">${clock(p, pl.H)}</bdi></b>نهاية الصب</div><div>${ic('k_conc')}<b><bdi dir="ltr">${qTxt(u.lo, u.hi)}</bdi></b>رحلة خلاطة</div><div>${ic('men')}<b>${menOf(pl)}</b>أفراد الصبة</div></div>
    ${hasFin(p) && !num(p.area) ? '<p class="warn">اكتب مساحة الصبة ليُحسب فريق الفرمجة.</p>' : ''}${btn('planpdf', 'خطة هذه الصبة PDF', 'print', 'l')}<details ${open ? 'open' : ''}><summary>جدول الساعات وتعديل العمالة</summary>${planFull(p)}</details>`;
};
const autoLoc = (z, f) => [[f && (/^ال(أ|ث|ر|خ|س)/.test(f) && !/السطح|الأساسات/.test(f) ? 'الدور ' + f : f), z && 'منطقة ' + z].filter(Boolean).join('، '), [FLOOR_EN[f] || '', z && 'Zone ' + z].filter(Boolean).join(' ')];

const askWeek = () => { const w = curWeek, P = poursOf(w); return { w, P, tot: P.reduce((a, p) => a + qMax(p), 0) }; };
const dayName = d => Lang.en ? enDay(d, 'short') : fmt(d, { weekday: 'short' }).replace(/^ال(?!اثن)/, '');
// في النسخة المشتركة يظهر اسم صاحب السجل، ويُنبه إذا أخذ مهندسان رقم الطلب نفسه
const who = x => x._by && x._o !== window.ME ? `<small class="wh">${esc(x._by)}</small>` : '';
const dupNo = w => Store.list('wir').some(x => x.id !== w.id && snOf('wir', x) === snOf('wir', w) && (x.rev || 0) === (w.rev || 0));
const pCard = p => `<button class="pc ${isDay(p) ? 'dy' : 'nt'}" data-a="go" data-v="pour-${p.id}">
  <span class="pi">${ic('p_' + p.type)}</span><span class="pb"><b>${esc(ptype(p)[1])}</b>${p.locAr || p.zone ? `<small>${esc(p.locAr || 'منطقة ' + p.zone)}</small>` : ''}${who(p)}</span><span class="pq"><b>${bigQ(p)}</b>م³</span>
  <span class="pf"><i>${ic(isDay(p) ? 'sun' : 'moon')}${isDay(p) ? 'صباحي' : 'مسائي'} <bdi dir="ltr">${startOf(p)}</bdi></i>${p.grade ? `<i><bdi dir="ltr">${esc(p.grade)}</bdi></i>` : '<i class="no">النوع؟</i>'}${lens(p).length ? `<i>${ic('k_pump')}<bdi dir="ltr">${lens(p).join(' + ')} m</bdi></i>` : '<i class="no">المضخة؟</i>'}${pipesOf(p) ? `<i>${ic('k_mep')}مواسير</i>` : ''}${pgChip(p)}</span></button>`;

Object.assign(VIEWS, {
  home() {
    const w = defWeek(), P = poursOf(w), D = weekDays(w), W = Store.list('wir'), wait = W.filter(x => x.st === 'sent').length, rej = W.filter(x => x.st === 'rej' && !x.redo).length, X = Store.list('wrongs').sort((a, b) => b.u - a.u);
    return `<section class="bd wk"><button class="bh" data-a="go" data-v="week-${w}">${ic('week')}<span><b>صب الأسبوع</b><small>${fmt(D[0], { day: 'numeric', month: 'long' })} إلى ${fmt(D[6], { day: 'numeric', month: 'long' })}</small></span><em>${P.length ? `<b>${nf(P.reduce((a, p) => a + qMax(p), 0))}</b>م³` : 'ابدأ'}</em></button>
        <div class="gn">${D.map(d => { const L = P.filter(p => p.date === d); return `<button class="dc ${L.length ? isDay(L[0]) ? 'dy' : 'nt' : ''} ${d === today() ? 'now' : ''}" data-a="go" data-v="${L.length ? L.length > 1 ? 'week-' + w : 'pour-' + L[0].id : 'pour-new-' + d}" aria-label="${fmt(d)}${L.length ? '، ' + L.map(p => ptype(p)[1]).join(' و') : '، لا توجد صبة'}"><small>${dayName(d)}</small>${L.length ? ic('p_' + L[0].type) + `<b>${nf(L.reduce((a, p) => a + qMax(p), 0)) || '؟'}</b>` : ic('plus') + '<b>&nbsp;</b>'}</button>`; }).join('')}</div>
        ${P.length ? btn('printweek', 'طباعة الجدول والخطط', 'print') : ''}</section>
      <div class="two"><button class="bt" data-a="go" data-v="inspections">${ic('wir')}<b>طلب استلام</b><small>${rej ? `${rej} مرفوض` : wait ? `${wait} بانتظار الرد` : 'QC مع سكتش أو مخطط'}</small></button>
      <button class="bt" data-a="go" data-v="help">${ic('calc')}<b>مساعد المهندس</b><small>كم عامل؟ كم ساعة؟</small></button></div>
      <button class="bd wr" data-a="go" data-v="wrongs"><span class="bh">${ic('ban')}<span><b>أخطاء ممنوعة</b><small>${X.length ? `${X.length} على اللوحة` : 'أضف أول صورة'}</small></span></span>${X.some(x => x.photos?.length) ? `<span class="st3">${X.filter(x => x.photos?.length).slice(0, 3).map(x => `<img data-ph="${esc(x.photos[0].a ? 'a:' + x.photos[0].a : 'l:' + x.photos[0].l)}" alt="${esc(x.title)}">`).join('')}</span>` : ''}</button>`;
  },
  week() {
    const { w, P, tot } = askWeek(), D = weekDays(w), bad = P.filter(p => missing(p).length).length;
    return `<div class="hd"><button class="ic wn" data-a="go" data-v="week-${shift(w, -7)}" aria-label="الأسبوع السابق">${ic('back')}</button><b class="ctr">${fmt(D[0], { day: 'numeric', month: 'long' })} إلى ${fmt(D[6], { day: 'numeric', month: 'long' })}<small class="note">${P.length ? `${P.length === 1 ? 'صبة واحدة' : P.length === 2 ? 'صبتان' : P.length + (P.length > 10 ? ' صبة' : ' صبات')}، ${nf(tot)} م³` : 'لا توجد صبات بعد'}</small></b><button class="ic wn" data-a="go" data-v="week-${shift(w, 7)}" aria-label="الأسبوع التالي">${ic('next')}</button></div>
      ${P.length ? btn('weekpdf', 'طباعة الجدول والخطط', 'print', '', 'pack') + (bad ? `<p class="warn">${bad === 1 ? 'صبة واحدة ناقصة ولن تخرج خطتها' : bad + ' صبات ناقصة ولن تخرج خططها'}. اضغط عليها وأكمل الكمية والمضخة.</p>` : '') : ''}
      <div class="wb">${D.map(d => { const L = P.filter(p => p.date === d); return `<div class="wd ${d === today() ? 'now' : ''}"><div class="dl"><b>${dayName(d)}</b><span>${+d.slice(8)}</span>${L.length ? `<button class="pa" data-a="go" data-v="pour-new-${d}" aria-label="صبة ثانية يوم ${arDay(d)}">${ic('plus')}</button>` : ''}</div><div class="dp2">${L.map(pCard).join('') || `<button class="em" data-a="go" data-v="pour-new-${d}">${ic('plus')}أضف صبة</button>`}</div></div>`; }).join('')}</div>
      ${P.length ? `<div class="two">${btn('weekpdf', 'الجدول فقط', 'pdf', 'l s', 'book')}${btn('weekxls', 'ملف Excel', 'xls', 'l s')}</div>` : ''}`;
  },
  pour() {
    const p = E, s = setup(), n = Math.max(1, lens(p).length, num(p.np)), D = weekDays(satOf(p.date)), pp = pipesOf(p);
    return `<section class="sec"><h2>ماذا ستصب؟</h2>${tiles('ptype', POUR_TYPES.map(t => [t[0], PNAME[t[0]] || t[1], ic('p_' + t[0])]), p.type)}</section>
      <section class="sec"><h2>متى؟</h2><div class="gn dy7">${D.map(d => `<button data-a="pday" data-v="${d}" aria-pressed="${d === p.date}"><small>${dayName(d)}</small><b>${+d.slice(8)}</b></button>`).join('')}</div>
        ${seg('pdn', [['day', 'صباحي', 'sun', 'dy'], ['night', 'مسائي', 'moon', 'nt']], isDay(p) ? 'day' : 'night')}${inp('وقت بدء الصب', 'start', startOf(p), 'type="time"')}</section>
      <section class="sec"><h2>الكمية</h2><div class="qs"><button data-a="qadd" data-v="-10" aria-label="إنقاص 10">−</button><label><input id="f-q1" data-m="q1" inputmode="decimal" value="${esc(p.q1)}" placeholder="0" aria-label="الكمية بالمتر المكعب"><span>م³</span></label><button data-a="qadd" data-v="10" aria-label="زيادة 10">+</button></div>
        <div class="two">${inp('إلى (لو تقريبية)', 'q2', p.q2, 'inputmode="decimal" placeholder="اختياري"')}<span id="ar">${!p.type || hasFin(p) || p.type === 'beam' ? inp('المساحة م²', 'area', p.area, 'inputmode="decimal" placeholder="للفرمجة"') : ''}</span></div></section>
      <section class="sec"><h2>نوع الخرسانة</h2>${chips('grade', [...new Set([...s.grades, p.grade].filter(Boolean))].map(g => [g, lr(g)]), p.grade)}</section>
      <section class="sec"><h2>المضخة</h2>${seg('pn', [['1', 'مضخة'], ['2', 'مضختان'], ['3', '3'], ['4', '4']], String(n))}
        ${[...Array(n).keys()].map(i => `<div class="bm"><b>${n > 1 ? 'طول المضخة ' + (i + 1) : 'طول المضخة'} بالمتر</b><div class="chips">${[...new Set([...BOOMS, lens(p)[i]].filter(Boolean))].map(b => `<button data-a="boom" data-p="${i}" data-v="${b}" aria-pressed="${lens(p)[i] === b}">${b}</button>`).join('')}</div></div>`).join('')}
        <div class="bm"><b>هل تحتاج مواسير؟</b>${seg('ppipe', [['y', 'نعم'], ['n', 'لا']], pp === null ? '' : pp ? 'y' : 'n')}</div></section>
      <section class="sec"><h2>المكان</h2><div class="two">${sel('المنطقة', 'zone', p.zone, s.zones)}${sel('الدور', 'floor', p.floor, s.floors)}</div>${inp('وصف المكان كما يظهر في الجدول', 'locAr', p.locAr, 'placeholder="مثال: سقف غرفة الكهرباء"')}
        <details><summary>تفاصيل إضافية</summary><div class="gp">${inp('الوصف بالإنجليزي', 'locEn', p.locEn, 'dir="ltr"')}${inp('مضخات احتياطية', 'standby', p.standby, 'inputmode="numeric" placeholder="0"')}${inp('معدل الصب م³ في الساعة لكل مضخة', 'rate', p.rate, `inputmode="decimal" placeholder="${p.type ? nf(rateLib(p)) : ''}"`)}${inp('اتجاه الصب (يُحسب تلقائياً)', 'dir', p.dir)}${area('ملاحظة تظهر في الخطة', 'note', p.note)}</div></details></section>
      <section class="sec" id="plan">${planBox(p)}</section>
      ${p.id ? btn('go', 'تم، رجوع للأسبوع', 'ok', 'g', 'week-' + satOf(p.date)) : btn('create', 'حفظ الصبة', 'ok', 'g')}${delBtn()}`;
  },
  inspections() {
    const W = Store.list('wir').sort((a, b) => snOf('wir', b) - snOf('wir', a) || (b.rev || 0) - (a.rev || 0));
    return `<section class="sec"><h2>طلب استلام جديد، اختر العمل</h2>${tiles('newwir', Object.entries(WIR_TYPES).map(([k, t]) => [k, k === 'mep' ? 'أعمال MEP' : t.n, kic(k)]), '')}</section>
      ${W.length ? `<div class="hd"><h2>الطلبات السابقة</h2><span>${W.length}</span></div><div class="qb">${W.map(w => `<button class="qc ${WST[w.st][1]}" data-a="go" data-v="inspection-${w.id}">${kic(w.type)}<span><b>${esc(wirName(w))}</b><small>${esc(place(w))}</small><small><bdi>${esc(shortNo('wir', w))}</bdi>${w.date ? '، ' + fmt(w.date, { day: 'numeric', month: 'long' }) : ''}</small>${who(w)}${dupNo(w) ? '<small class="no">الرقم مكرر، غيّره</small>' : ''}</span>${tag(WST, w.st)}</button>`).join('')}</div>` : ''}
      <button class="x mu" data-a="go" data-v="rfis">${ic('rep')}طلبات المعلومات RFI</button>`;
  },
  inspection() {
    const w = E, T = WIR_TYPES[w.type], n = T ? T.c.filter((_, i) => w.checks?.[i]).length : 0, s = setup(), D = [0, 1, 2].map(i => shift(today(), i));
    return `${w.id ? `<div class="hd"><b><bdi>${esc(shortNo('wir', w))}</bdi></b><span class="tag ${WST[w.st][1]}">${WST[w.st][0]}${w.code ? ' ' + ltr(w.code) : ''}</span></div>` : ''}
      <section class="sec"><h2>العمل المطلوب استلامه</h2>${tiles('type', Object.entries(WIR_TYPES).map(([k, t]) => [k, k === 'mep' ? 'أعمال MEP' : t.n, kic(k)]), w.type)}</section>
      ${EL_ON.includes(w.type) ? `<section class="sec" id="els"><h2>العنصر المطلوب تسليمه</h2><p class="note">تقدر تختار أكثر من عنصر.</p>${tiles('elem', ELEMS.map(e => [e[0], e[1], ic('p_' + e[0])]), '').replace(/data-v="(\w+)" aria-pressed="false"/g, (m, k) => `data-v="${k}" aria-pressed="${(w.el || []).includes(k)}"`)}</section>` : ''}
      <section class="sec"><h2>أين؟</h2><b class="sm">المنطقة</b>${chips('zone', s.zones, w.zone)}<b class="sm">الدور</b>${chips('floor', s.floors, w.floor)}${inp('المحاور', 'axes', w.axes, 'placeholder="3-5 / B-D" dir="ltr"')}</section>
      <section class="sec"><h2>متى الفحص؟</h2>${chips('date', D.map((d, i) => [d, ['اليوم', 'غداً', dayName(d)][i]]), w.date)}${chips('time', [['08:00', '8 صباحاً'], ['10:00', '10 صباحاً'], ['13:00', '1 ظهراً'], ['16:00', '4 عصراً']], w.time)}<div class="two">${inp('التاريخ', 'date', w.date, 'type="date"')}${inp('الوقت', 'time', w.time, 'type="time"')}</div></section>
      <section class="sec"><h2>السكتش والمخطط والصور</h2><p class="note">تخرج في صفحات بعد الفورم.</p>${thumbs('dwgs', w.dwgs)}<div class="two"><button class="up" data-a="dwg" data-v="cam">${ic('draw')}صورة سكتش</button><button class="up" data-a="dwg" data-v="file">${ic('file')}إرفاق مخطط<small>PDF أو صورة</small></button></div>${photos('photos', w.photos)}</section>
      ${T?.c.length ? `<section class="sec"><details ${n ? 'open' : ''}><summary>تأكد قبل الطلب&nbsp;<span id="ckn">${n} من ${T.c.length}</span></summary><div class="bar"><i id="ckb" style="width:${n / T.c.length * 100}%"></i></div><p class="note">للمهندس فقط، ولا تظهر في الفورم.</p><div>${T.c.map((c, i) => `<button class="ck" role="checkbox" aria-checked="${!!w.checks[i]}" data-a="check" data-v="${i}"><i>${ic('ok')}</i>${c}</button>`).join('')}</div></details></section>` : ''}
      <section class="sec"><details><summary>رقم الطلب وباقي خانات الفورم</summary><div class="gp">${area('الغرض من الفحص بالإنجليزي', 'purpose', w.purpose).replace('<textarea', '<textarea dir="auto"')}<p class="note" id="ln">${lineTxt(purpBlock(w), 3)}</p><div class="two" dir="ltr">${[['LOCATION', 'loc'], ['DWG.', 'dwg'], ['LOT', 'lot'], ['BLOCK', 'block'], ['BLDG', 'bldg']].map(([l, k]) => inp(l, k, w[k])).join('')}</div>${discBox().replace('class="sec"', 'class="gp"')}${numBox('wir').replace('class="sec"', 'class="gp"')}</div></details></section>
      ${btn('wirpdf', 'تجهيز الطلب للإرسال أو الطباعة', 'pdf')}
      ${w.id ? w.st === 'draft' ? `${armed === 'send' ? `<div class="warn">بقي ${T.c.length - n} من بنود التأكد غير مكتمل. اضغط مرة ثانية للتسجيل رغم ذلك.</div>` : ''}${btn('send', 'سجّل أنه أُرسل للاستشاري', 'ok', 'l')}`
        : w.st === 'sent' ? `<section class="sec"><h2>رد الاستشاري</h2>${area('ملاحظات الاستشاري', 'reply', w.reply)}<div class="gs" dir="ltr">${GSTAT.map(([k, t, c]) => `<button data-a="answer" data-v="${esc(k)}" class="tag ${WST[c][1]}"><b>${esc(k)}</b>${t}</button>`).join('')}</div></section>`
        : `${w.reply ? `<section class="sec"><h2>ملاحظات الاستشاري</h2><p>${esc(w.reply)}</p></section>` : ''}${w.st === 'rej' && !w.redo ? btn('redo', 'إعادة الطلب بعد التصحيح', 'copy') : ''}` : ''}${delBtn()}`;
  },
  help() {
    const n = q.trim().toLowerCase(), K = [...new Set(rateAll().map(r => r.kind))], hit = r => [r.ar, r.en, RKIND(r.kind)].join(' ').toLowerCase().includes(n);
    const card = r => { const est = r.src === 'C' && !r.edited, own = ['pump', 'crew'].includes(r.kind); return `<button class="lc" style="--k:${WORKS[r.kind]?.[2] || '#5E1224'}" data-a="go" data-v="${own ? 'rate' : 'calc'}-${r.id}"><span class="ln">${kic(r.kind)}<b>${esc(r.ar)}</b></span><span class="lv"><b>${nf(num(r.out))}</b>${esc(r.unit)}</span>${own ? '' : `<small>${esc(crewTxt(r.crew, MEN) || crewTxt(r.eq, MACH) || 'فرقة')}</small>`}${r.edited ? '<span class="tag b">رقمك</span>' : est ? '<span class="tag y">تقدير</span>' : ''}</button>`; };
    const lib = L => `<div class="lb">${L.map(card).join('')}</div>`;
    return `${hKind ? '' : `<input id="search" type="search" placeholder="ابحث: بلاط، حديد، شدة…" aria-label="بحث في الأنشطة" value="${esc(q)}">`}<div id="res" class="gp">${n ? lib(rateAll().filter(hit)) || '' : hKind ? `<p class="note">${['pump', 'crew'].includes(hKind) ? 'أرقام خطة الصب. اضغط أي رقم لتعديله.' : 'إنتاج الفرقة في 8 ساعات. اضغط النشاط لحساب العمال أو الساعات.'}</p>${lib(ratesOf(hKind))}${['pump', 'crew'].includes(hKind) ? '' : btn('go', 'أضف نشاطاً من موقعك', 'plus', 'l', 'rate-new')}`
      : `<p class="note">اختر النشاط، ثم احسب العمال المطلوبين أو الساعات المتبقية.</p><div class="kb">${K.map(k => `<button style="--k:${WORKS[k]?.[2] || '#5E1224'}" data-a="go" data-v="help-${k}">${kic(k)}<b>${RKIND(k)}</b><small>${ratesOf(k).length}</small></button>`).join('')}</div>`}${n && !rateAll().some(hit) ? '<p class="msg">لا يوجد نشاط بهذا الاسم.</p>' : ''}</div>`;
  },
  calc() {
    const r = rateGet(C.id), u = esc(r.unit), size = total(r.crew), ci = (l, k, x = '') => `<label>${l}<input id="c-${k}" data-c="${k}" inputmode="decimal" value="${esc(C[k])}" ${x}></label>`;
    return `<section class="sec cd" style="--k:${WORKS[r.kind]?.[2]}"><div class="ln">${kic(r.kind)}<h2>${esc(r.ar)}</h2></div>${seg('cmode', [['men', 'كم عامل أحتاج؟', 'men'], ['hrs', 'كم ساعة بقيت؟', 'clock']], C.mode)}
      ${C.mode === 'men' ? `${ci(`الكمية (${u})`, 'qty', 'placeholder="0"')}<div class="two">${ci('المدة المتاحة', 'time', 'placeholder="0"')}<label>&nbsp;${seg('ctu', [['d', 'يوم'], ['h', 'ساعة']], C.tu)}</label></div>`
      : `<div class="two">${ci(`الكمية (${u})`, 'qty', 'placeholder="0"')}${ci('المنجز منها', 'done', 'placeholder="0"')}</div>${ci(size ? 'عدد العمال الموجودين' : 'عدد الفرق الموجودة', 'men', 'placeholder="0"')}`}</section>
      <section class="rs" id="cres" aria-live="polite">${calcBox()}</section>
      <section class="sec"><h2>الإنتاجية المستخدمة</h2><p><b>${nf(num(r.out))} ${u}</b> للفرقة في 8 ساعات</p><p class="note">الفرقة: ${esc([crewTxt(r.crew, MEN), crewTxt(r.eq, MACH)].filter(Boolean).join(' + ') || 'غير محددة في المصدر')}</p><p class="note">المصدر: ${esc(srcTxt(r))}.</p>${r.note ? `<p class="note">${esc(r.note)}</p>` : ''}${btn('go', 'تعديل الرقم حسب موقعك', 'set', 'l s', 'rate-' + r.id)}</section>`;
  },
  wrongs() {
    const X = Store.list('wrongs').sort((a, b) => (b.no || 0) - (a.no || 0));
    return `${btn('go', 'أضف خطأ ممنوع', 'plus', '', 'wrong-new')}${X.length ? `<div class="wg">${X.map(x => `<button class="wc" data-a="go" data-v="wrong-${x.id}">${x.photos?.[0] ? `<img data-ph="${esc(x.photos[0].a ? 'a:' + x.photos[0].a : 'l:' + x.photos[0].l)}" alt="">` : `<i>${ic('ban')}</i>`}<span class="wb1">${ic('ban')}ممنوع</span><b>${esc(x.title)}</b>${x.fix ? `<small>${ic('ok')}${esc(x.fix)}</small>` : ''}${who(x)}</button>`).join('')}</div>${btn('wrongpdf', 'طباعة اللوحة أو إرسالها', 'print', 'l')}` : `<div class="nx">${ic('ban')}<p>اللوحة فارغة. صوّر الخطأ المعيب الذي يتكرر واكتب ما هو، ليظهر هنا لكل الفريق.</p></div>`}`;
  },
  wrong() {
    const x = E;
    return `<section class="sec"><h2>صورة الخطأ</h2>${x.photos.length ? thumbs('photos', x.photos) + btn('photo', 'صورة ثانية', 'snag', 'l s', 'photos') : `<button class="up big" data-a="photo" data-v="photos">${ic('snag')}صوّر أو اختر صورة</button>`}</section>
      <section class="sec">${area('ما هو الخطأ؟', 'title', x.title, 'مثال: صب العمود مع وجود نشارة أسفل الشدة')}${area('الطريقة الصحيحة (اختياري)', 'fix', x.fix, 'مثال: تنظيف القاع بالهواء قبل الإغلاق')}</section>
      ${x.id ? btn('go', 'تم، رجوع للوحة', 'ok', 'g', 'wrongs') : btn('create', 'ضعه على اللوحة', 'ban')}${delBtn()}`;
  }
});

/* ---- حاسبة العمالة والساعات ---- */
/* ---- العنصر المطلوب استلامه: يمكن اختيار أكثر من عنصر، ويُكتب في الغرض بالفورم ---- */
const ELEMS = [['col', 'أعمدة', 'Columns'], ['wall', 'جدران', 'Walls'], ['slab', 'بلاطة', 'Slab'], ['raft', 'لبشة', 'Raft'], ['foot', 'قواعد', 'Footings'], ['beam', 'كمرات', 'Beams'], ['stair', 'درج', 'Stairs'], ['ramp', 'رامب', 'Ramp']];
const EL_MUST = ['rebar', 'form', 'conc'], EL_ON = [...EL_MUST, 'wp', 'mep'];
const elOf = w => ELEMS.filter(e => EL_ON.includes(w.type) && (w.el || []).includes(e[0]));
const elAr = w => elOf(w).map(e => e[1]).join(' و'), elEn = w => { const L = elOf(w).map(e => e[2]); return L.length > 1 ? L.slice(0, -1).join(', ') + ' & ' + L.at(-1) : L[0] || ''; };
const purposeOf = w => [WIR_EN[w.type], elEn(w)].filter(Boolean).join(' for ');
const wirName = w => [WIR_TYPES[w.type]?.n || 'فحص', elAr(w)].filter(Boolean).join('، ');
const rePurpose = (w, f) => { const auto = !w.purpose || w.purpose === purposeOf(w); f(); if (auto) w.purpose = purposeOf(w); };
const hoursAr = h => { const n = Math.round(h * 10) / 10; return n === 1 ? 'ساعة' : n === 2 ? 'ساعتان' : n > 2 && n <= 10 && Number.isInteger(n) ? 'ساعات' : 'ساعة'; };
function share(crew, men) {                // توزيع العدد على مهن الفرقة بنسبتها، والباقي للأكبر كسراً
  const T = total(crew), L = Object.entries(crew).filter(([, n]) => num(n)).map(([k, n]) => ({ k, x: men * num(n) / T })); L.forEach(o => o.n = Math.floor(o.x + 1e-9));
  let left = Math.round(men - L.reduce((a, o) => a + o.n, 0)); for (const o of [...L].sort((a, b) => (b.x - b.n) - (a.x - a.n))) if (left-- > 0) o.n++;
  return L.filter(o => o.n);
}
function calcOf(c, r) {
  const hr = num(r.out) / 8, size = total(r.crew);        // إنتاج الفرقة في الساعة
  if (c.mode === 'men') { const H = num(c.time) * (c.tu === 'd' ? 8 : 1), Q = num(c.qty); if (!H || !Q || !hr) return null; const n = Math.max(1, Math.ceil(Q / (hr * H) - 1e-6)), by = Object.entries(r.crew || {}).filter(([, x]) => num(x)).map(([k, x]) => ({ k, n: Math.ceil(num(x) * n - 1e-6) })); return { n, by, men: by.reduce((a, x) => a + x.n, 0), H: Q / (hr * n), eq: scaleAll(r.eq, n) }; }
  const Q = num(c.qty) - num(c.done), m = num(c.men); if (!num(c.qty) || !m || !hr) return null; if (Q <= 0) return { left: 0 };
  const n = size ? m / size : m; return { left: Q, n, H: Q / (hr * n), by: size ? share(r.crew, m) : [], daily: num(r.out) * n };
}
const pick2 = by => `<div class="mn">${by.map(x => `<span><b>${x.n}</b>${MEN[x.k][0]}</span>`).join('')}</div>`;
function calcBox() {
  const r = rateGet(C.id), x = calcOf(C, r); if (!x) return `<p>${C.mode === 'men' ? 'اكتب الكمية والمدة، ويظهر عدد العمال هنا.' : `اكتب الكمية وعدد ${total(r.crew) ? 'العمال' : 'الفرق'}، وتظهر الساعات المتبقية هنا.`}</p>`;
  if (x.left === 0) return '<p>العمل مكتمل، لا توجد ساعات متبقية.</p>';
  if (C.mode === 'men') return `<div class="rb"><b>${x.men || x.n}</b>${x.men ? 'عامل' : 'فرقة أو معدة'}</div>${x.men ? pick2(x.by) : ''}<p>${crewsAr(x.n)}${Object.keys(x.eq).length ? ' مع ' + esc(crewTxt(x.eq, MACH)) : ''}، تنهي ${nf(num(C.qty))} ${esc(r.unit)} في ${nf(x.H)} ${hoursAr(x.H)} عمل${x.H > 8 ? ` (${nf(x.H / 8)} يوم من 8 ساعات)` : ''}.</p>`;
  return `<div class="rb"><b>${nf(x.H)}</b>${hoursAr(x.H)} متبقية</div><p>${x.H > 8 ? `تساوي ${nf(x.H / 8)} يوم عمل من 8 ساعات. ` : ''}المتبقي ${nf(x.left)} ${esc(r.unit)}، وإنتاجهم ${nf(x.daily)} ${esc(r.unit)} في 8 ساعات.</p>${x.by.length ? `<p>التوزيع المناسب لهذا العدد:</p>${pick2(x.by)}` : ''}`;
}
document.addEventListener('input', e => { const k = e.target.dataset?.c; if (V !== 'calc' || !k) return; C[k] = e.target.value; $('#cres').innerHTML = calcBox(); });

/* ---- مرفقات الاستلام: سكتش أو مخطط صورة أو PDF ---- */
document.body.insertAdjacentHTML('beforeend', '<input id="dwgf" type="file" accept="image/*,application/pdf" multiple hidden><input id="dwgc" type="file" accept="image/*" capture="environment" hidden>');
async function pdfPages(file, max = 10) {
  if (!window.pdfjsLib) { await script('lib/pdfjs.worker.min.js'); await script('lib/pdfjs.min.js'); }
  const d = await pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise, out = [];
  for (let i = 1; i <= Math.min(max, d.numPages); i++) {
    const p = await d.getPage(i), v = p.getViewport({ scale: 1 }), s = p.getViewport({ scale: 2600 / Math.max(v.width, v.height) }), c = document.createElement('canvas'); c.width = s.width; c.height = s.height;
    await p.render({ canvasContext: c.getContext('2d'), viewport: s, background: '#fff' }).promise; out.push(await new Promise(r => c.toBlob(r, 'image/jpeg', .85)));
  }
  const all = d.numPages; d.destroy(); return { out, all };
}
for (const id of ['#dwgf', '#dwgc']) $(id).addEventListener('change', async e => {
  const F = [...e.target.files], w = E; if (!F.length || EC !== 'wir') return; w.dwgs ??= []; let bad = 0, cut = 0;
  for (const f of F) try {
    toast('جارٍ إضافة المرفق…'); const nm = id === '#dwgc' ? 'Sketch' : f.name.replace(/\.\w+$/, '').slice(0, 60);
    if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) { const { out, all } = await pdfPages(f); if (all > out.length) cut = all; for (const [i, b] of out.entries()) w.dwgs.push({ ...await Store.addPhoto(b, 2600), cap: nm + (all > 1 ? ` (${i + 1}/${all})` : '') }); }
    else w.dwgs.push({ ...await Store.addPhoto(f, 2600), cap: nm });
  } catch (x) { console.warn('dwg', x?.message); bad++; }
  if (w === E) { saveNow(); render(); } else if (w.id) Store.put('wir', w.id, w);
  toast(bad ? 'تعذرت إضافة ملف. جرّب صورة أو PDF آخر.' : cut ? `أُضيفت أول 10 صفحات من ${cut}` : 'أُضيف المرفق');
});
FormSheet.prototype.drawings = async function (no, L) {       // صفحة كاملة لكل مخطط، بالعرض إن كان عريضاً
  for (const [i, p] of L.entries()) {
    const im = await pic(p.url); if (!im) { this.missing++; continue; }
    const wide = im.naturalWidth > im.naturalHeight, W = wide ? 841.9 : 595.3, H = wide ? 595.3 : 841.9, c = document.createElement('canvas'); c.width = wide ? 2339 : 1654; c.height = wide ? 1654 : 2339; this.pages.push(c);
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.scale(c.width / W, c.width / W); const s = Math.min((W - 48) / im.naturalWidth, (H - 70) / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s;
    g.drawImage(im, (W - w) / 2, 24 + (H - 70 - h) / 2, w, h); g.fillStyle = '#C8102E'; g.font = serif(11, 1); g.direction = 'ltr'; g.textAlign = 'left'; g.fillText(`${no} | Att. A - ${p.cap || 'Sketch / Drawing'}${L.length > 1 ? ` | ${i + 1} of ${L.length}` : ''}`, 24, H - 24);
  }
};

/* ---- لوحة الأخطاء للطباعة: أربع بطاقات في الصفحة ---- */
async function wrongSheet() {
  await Promise.all([400, 700].map(w => document.fonts.load(w + ' 24px "IBM Plex Sans Arabic"', 'أ'))).catch(() => {});
  const X = Store.list('wrongs').sort((a, b) => (b.no || 0) - (a.no || 0)), P = [], W = 1240, H = 1754, s = setup(); let g, miss = 0;
  const font = (z, b) => { g.font = `${b ? 700 : 400} ${z}px "IBM Plex Sans Arabic", sans-serif`; }, wrap = (t, w) => { const o = []; let l = ''; for (const x of String(t).split(/\s+/)) { const n = l ? l + ' ' + x : x; if (l && g.measureText(n).width > w) { o.push(l); l = x; } else l = n; } return [...o, l]; };
  for (const [i, x] of X.entries()) {
    if (i % 4 === 0) { const c = document.createElement('canvas'); c.width = W; c.height = H; P.push(c); g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = '#C8102E'; g.fillRect(0, 0, W, 150); g.direction = 'rtl'; g.textAlign = 'right'; g.fillStyle = '#fff'; font(54, 1); g.fillText(Lang.T('أخطاء ممنوعة، مطلوب تجنبها'), W - 50, 82); font(26); g.fillText(s.project, W - 50, 126); }
    const x0 = W - 50 - 560 - (i % 2) * 580, y0 = 180 + Math.floor(i % 4 / 2) * 775, im = x.photos?.[0] && await pic(await Store.photoUrl(x.photos[0]).catch(() => '')); if (x.photos?.[0] && !im) miss++;
    g.fillStyle = '#EEE6E7'; g.fillRect(x0, y0, 560, 440); if (im) { const k = Math.min(560 / im.naturalWidth, 440 / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k; g.drawImage(im, x0 + 280 - w / 2, y0 + 220 - h / 2, w, h); }
    g.strokeStyle = '#C8102E'; g.lineWidth = 6; g.strokeRect(x0, y0, 560, 745); g.fillStyle = '#C8102E'; g.fillRect(x0 + 380, y0, 180, 60); g.fillStyle = '#fff'; g.textAlign = 'center'; font(34, 1); g.fillText(Lang.T('ممنوع'), x0 + 470, y0 + 42);
    g.textAlign = 'right'; g.fillStyle = '#221'; font(32, 1); let y = y0 + 490; for (const l of wrap(x.title, 510).slice(0, x.fix ? 3 : 5)) { g.fillText(ltr(l), x0 + 535, y); y += 44; }
    if (x.fix) { g.fillStyle = '#0B7A3B'; font(27, 1); y += 6; for (const l of wrap(Lang.T('الصحيح: ') + x.fix, 510).slice(0, 3)) { g.fillText(ltr(l), x0 + 535, y); y += 38; } }
  }
  return { end: () => P.map(c => c.toDataURL('image/jpeg', .88)), missing: miss };
}

/* ---- الأوامر ---- */
// آيفون لا يفتح المشاركة إلا مباشرة بعد الضغط، لذلك يُجهّز الملف مسبقاً عند عرض الصفحات
let made = {};
const show0 = show; show = async function (sh, name) { await show0(sh, name); const p = pages; if (p && !isNative()) { made = { pages: p, blob: pdfBlob(p) }; made.blob.catch(() => { made = {}; }); } };
const create0 = ACT.create, del0 = ACT.del, redo0 = ACT.redo, repour = () => { touch(); render(); };
Object.assign(ACT, {
  ptype(v) { E.type = v; repour(); },
  pday(v) { const auto = E.dn === dnDay(E.date) && startOf(E) === dnStart(E.dn, E.date); E.date = v; if (auto) { E.dn = dnDay(v); E.start = dnStart(E.dn, v); } repour(); },
  pdn(v) { E.dn = v; E.start = dnStart(v, E.date); repour(); },
  qadd(v) { E.q1 = String(Math.max(0, num(E.q1) + +v) || ''); $('#f-q1').value = E.q1; $('#plan').innerHTML = planBox(E); touch(); },
  pn(v) { const L = lens(E).slice(0, +v); while (L.length && L.length < +v) L.push(L[0]); E.np = v; E.lens = L.join('+'); repour(); },
  boom(v, i) { const L = lens(E), n = Math.max(1, num(E.np), L.length); if (!L.length) E.lens = Array(n).fill(v).join('+'); else { L[+i] = v; E.lens = L.join('+'); } repour(); },
  ppipe(v) { E.pipes = v; repour(); },
  newwir(v) { preset = { type: v, purpose: WIR_EN[v], zone: '', floor: '' }; go('inspection-new'); },
  type(v) { rePurpose(E, () => { if (E.type !== v) E.checks = {}; E.type = v; }); touch(); render(); },
  elem(v) { rePurpose(E, () => { const L = E.el || []; E.el = L.includes(v) ? L.filter(x => x !== v) : [...L, v]; }); touch(); render(); },
  dwg(v) { const f = $(v === 'cam' ? '#dwgc' : '#dwgf'); f.value = ''; f.click(); },
  async wirpdf() { if (!E.type) { scrollTo(0, 0); return toast('اختر العمل أولاً'); } if (EL_MUST.includes(E.type) && !elOf(E).length) { $('#els').scrollIntoView({ block: 'center' }); return toast('اختر العنصر المطلوب تسليمه'); } if (!E.id) { ACT.create(); if (!E.id) return; } await ACT.formpdf('wir'); },
  async formpdf(k) {
    flush(); if (!formReady(k)) return; const s = new FormSheet(), D = E.dwgs || []; try { await s.form(k, E); } catch { return toast('تعذر فتح الفورم. تأكد من الاتصال.'); }
    if (D.length) await s.drawings(docNo(k, E), (await urls(D)).map((u, i) => ({ ...u, cap: D[i].cap }))); if (E.photos?.length) await s.photos(docNo(k, E), await urls(E.photos), D.length ? 'B' : 'A'); await show(s, docNo(k, E));
  },
  cmode(v) { C.mode = v; render(); }, ctu(v) { C.tu = v; render(); },
  async wrongpdf() { await show(await wrongSheet(), 'أخطاء-ممنوعة-' + today()); },
  create() {
    if (EC === 'pours') { if (!E.type) { scrollTo(0, 0); return toast('اختر ماذا ستصب أولاً'); } }
    else if (EC === 'wrongs') { if (!E.title.trim()) { $('#f-title').focus(); return toast('اكتب ما هو الخطأ'); } }
    else { if (EC === 'wir' && !E.zone && !E.floor && !E.axes) { $('[data-p="zone"]').scrollIntoView({ block: 'center' }); return toast('حدد موقع الفحص أولاً'); } return create0(); }
    E.no = nextNo(EC); E.at = today(); E.id = uid(); saveNow(); toast(EC === 'pours' ? 'حُفظت الصبة' : 'أُضيف للوحة'); go(EC === 'pours' ? 'week-' + satOf(E.date) : 'wrongs');
  },
  del() { const D = armed === 'del' ? E.dwgs || [] : []; del0(); D.forEach(p => Store.delPhoto(p)); },
  redo() { redo0(); E.dwgs = []; saveNow(); },
  async printweek() { curWeek = defWeek(); go('week-' + curWeek); await new Promise(r => setTimeout(r, 60)); await ACT.weekpdf('pack'); },
  async share() {
    toast('جارٍ تجهيز الملف…'); const name = pdfName + '.pdf'; let b; try { b = await (made.pages === pages ? made.blob : pdfBlob(pages)); } catch { return toast('تعذر تحميل أداة PDF. تأكد من الاتصال.'); }
    if (!isNative()) { const f = new File([b], name, { type: 'application/pdf' }); try { if (navigator.canShare?.({ files: [f] })) return void await navigator.share({ files: [f], title: pdfName }); } catch (e) { if (e?.name === 'AbortError') return; } }
    try { if (await saveFile(b, name) && !isNative()) toast('نزل الملف. أرفقه في واتساب أو البريد.'); } catch { toast('لم يتم التنزيل'); }
  }
});
document.addEventListener('change', e => {      // المنطقة والدور يكتبان وصف المكان إن لم يكتبه المهندس
  const p = e.target.dataset?.m; if (V !== 'pour' || !['zone', 'floor'].includes(p)) return;
  if (!E.locAr || E.locAr === E.la) { [E.locAr, E.locEn] = autoLoc(E.zone, E.floor); E.la = E.locAr; $('#f-locAr').value = E.locAr; $('#f-locEn').value = E.locEn; touch(); }
});
