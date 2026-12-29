'use strict';
/* الجدول المسرّع مرجع للصبات الأسبوعية. الجدول نفسه سجل في القاعدة المشتركة (acts، النوع prog) ولا يُكتب في الكود. للمتابعة الداخلية فقط، ولا يظهر في PDF أو Excel. */
const pgDoc = () => Store.list('acts').filter(a => a.kind === 'prog' && a.L?.length).sort((a, b) => (b.dd || '') < (a.dd || '') ? -1 : 1)[0], pgAll = () => pgDoc()?.L || [], pgGet = n => pgAll().find(l => l.n === num(n));
const pgT = l => Lang.en ? l.en : l.ar, pgName = l => `\u2066${l.lv} ${l.z}\u2069${Lang.en ? ',' : '،'} ${pgT(l)}`, pgD = (d, o = { day: 'numeric', month: 'long' }) => Lang.en ? new Intl.DateTimeFormat('en-GB', o).format(day(d)) : fmt(d, o);
const pgGap = (a, b) => Math.round((day(b) - day(a)) / 864e5), famOf = t => ({ slab: 'slab', beam: 'slab', raft: 'raft', foot: 'raft', colw: 'col', col: 'col', wall: 'col' })[t] || '';
// الربط التلقائي: نفس نوع العنصر والدور والمنطقة، وبنتيجة واحدة فقط. ما يختاره المهندس يغلب
function pgAuto(p) {
  const f = famOf(p.type), d = pgDoc(), en = String(p.locEn || ''); if (!f || !d || !p.date || p.date < d.dd && pgGap(p.date, d.dd) > 3) return null;
  const V = en.match(/\b(L0\d|GF|RF)\b/g), lv = f === 'col' ? (V?.length > 1 ? V.at(-1) : '') : V?.at(-1) || (f === 'raft' && /found|raft/i.test(en) ? 'BF' : ''), z = (/zone\s+([A-Z]\d?)\b/i.exec(en)?.[1] || p.zone || '').toUpperCase(); if (!lv || !z) return null;
  const C = d.L.filter(l => famOf(l.t) === f && l.lv === lv && l.z.startsWith(z)); return C.length === 1 ? C[0] : null;
}
const pgOf = p => p.ref === '-' ? null : p.ref ? pgGet(p.ref) : pgAuto(p), pgLinks = l => Store.list('pours').filter(p => p.date && pgOf(p)?.n === l.n).sort((a, b) => a.date < b.date ? -1 : 1);
const pgDiff = (l, d) => { const g = pgGap(l.d, d), u = n => n === 1 ? 'بيوم' : n === 2 ? 'بيومين' : `بـ ${n} ${n < 11 ? 'أيام' : 'يوماً'}`; return !g ? 'في موعد الجدول' : `${g < 0 ? 'قبل' : 'بعد'} الجدول ${u(Math.abs(g))}`; };
function pgChip(p) { const l = pgOf(p); return l ? `<i>${ic('rep')}<span>مرجع ${l.n}</span></i>` : ''; }
const pgRow = l => {
  const P = pgLinks(l), x = P.at(-1), late = !x && l.d < today();
  return `<div class="pgr"><b class="pgn">${l.n}</b><span><b class="keep">${esc(pgName(l))}</b><small><span>موعد الجدول</span> <span class="keep">${pgD(l.d, { weekday: 'long', day: 'numeric', month: 'long' })}</span></small>${l.c ? `<small class="pgc">${esc(l.c)}</small>` : ''}${x ? `<button class="tag ${x.date > l.d ? 'y' : 'g'}" data-a="go" data-v="pour-${x.id}"><span>مجدولة</span> <span class="keep">${P.map(p => pgD(p.date)).join(' + ')}</span><br><span>${pgDiff(l, x.date)}</span></button>` : late ? '<small class="pgc">مرّ موعدها ولم تُضف</small>' : ''}</span>${x ? '' : `<button class="btn l s" data-a="pgadd" data-v="${l.n}" aria-label="أضف الصبة ${l.n}">${ic('plus')}أضف</button>`}</div>`;
};
function pgBox(w) {
  if (!pgAll().length) return ''; const e = shift(w, 6), now = w === satOf(today()), L = pgAll().filter(l => l.d >= w && l.d <= e), late = now ? pgAll().filter(l => l.d < w && !pgLinks(l).length) : [];
  return `<section class="sec pgx"><div class="hd"><h2>مرجع الأسبوع من الجدول المسرّع</h2><span>${L.length}</span></div>${[...late, ...L].map(pgRow).join('') || '<p class="note">لا توجد صبات في الجدول المسرّع هذا الأسبوع.</p>'}${btn('go', 'كل صبات الجدول المسرّع', 'week', 'l s', 'prog')}<p class="note">للمتابعة الداخلية فقط، ولا يظهر في الطباعة.</p></section>`;
}
const week2 = VIEWS.week; VIEWS.week = () => week2().replace('<div class="wb">', () => pgBox(curWeek) + '<div class="wb">');
const pour2 = VIEWS.pour; VIEWS.pour = () => {
  if (!pgAll().length) return pour2(); const p = E, a = pgAuto(p), l = pgOf(p), f = famOf(p.type), O = pgAll().filter(x => !f || famOf(x.t) === f || x.n === num(p.ref)), op = x => `${x.n}. ${pgName(x)} (${pgD(x.d, { day: 'numeric', month: 'short' })})`;
  return pour2().replace('<section class="sec" id="plan">', () => `<section class="sec"><h2>المرجع في الجدول المسرّع</h2><select id="f-ref" data-m="ref" aria-label="المرجع في الجدول المسرّع"><option value="">${a ? (Lang.en ? 'Automatic: ' : 'تلقائي: ') + esc(op(a)) : Lang.en ? 'Not linked' : 'غير مرتبطة'}</option>${a ? `<option value="-" ${p.ref === '-' ? 'selected' : ''}>${Lang.en ? 'No reference' : 'بدون مرجع'}</option>` : ''}${O.map(x => `<option value="${x.n}" ${String(x.n) === String(p.ref) ? 'selected' : ''}>${esc(op(x))}</option>`).join('')}</select>${l ? `<p class="note"><span>موعد الجدول</span> <b class="keep">${pgD(l.d)}</b><br><span>${pgDiff(l, p.date)}</span></p>` : ''}</section><section class="sec" id="plan">`);
};
document.addEventListener('change', e => { if (V === 'pour' && ['ref', 'zone', 'floor'].includes(e.target.dataset?.m) && pgAll().length) { const y = scrollY; render(); scrollTo(0, y); } });
VIEWS.prog = () => {
  const d = pgDoc(); if (!d) return '<p class="msg">الجدول المسرّع غير مُدخل بعد.</p>'; const M = [...new Set(d.L.map(l => l.d.slice(0, 7)))];
  return `<p class="note"><span>${d.L.length} صبة متبقية، والجدول بتاريخ</span> <b class="keep">${pgD(d.dd, { day: 'numeric', month: 'long', year: 'numeric' })}</b></p>${M.map(m => { const L = d.L.filter(l => l.d.startsWith(m)); return `<section class="sec pgx"><div class="hd"><h2 class="keep">${pgD(m + '-01', { month: 'long', year: 'numeric' })}</h2><span>${L.length}</span></div>${L.map(pgRow).join('')}</section>`; }).join('')}`;
};
Object.assign(TITLES, { prog: 'الجدول المسرّع' }); UP.prog = 'week'; NAVOF.prog = 'week';
const PGF = { BF: 'الأساسات', GF: 'الأرضي', L01: 'الأول', L02: 'الثاني', L03: 'الثالث', L04: 'الرابع', L05: 'الخامس', L06: 'السادس', RF: 'السطح', UR: 'السطح' };
Object.assign(ACT, {
  pgadd(v) {
    const l = pgGet(v); if (!l) return; const n = { BF: 'الأساسات', GF: 'الدور الأرضي', RF: 'السطح', UR: 'السطح العلوي' }[l.lv] || 'الدور ' + PGF[l.lv], z = l.z.replace('tanks', 'خزانات'), fr = /\((\w+)→(\w+)\)/.exec(l.en);
    const locAr = [fr && famOf(l.t) === 'col' ? `من ${fr[1]} إلى ${fr[2]}` : n, 'منطقة ' + z].join('، '), locEn = [fr && famOf(l.t) === 'col' ? `${fr[1]} to ${fr[2]}` : l.lv === 'BF' ? 'Foundation' : l.lv, 'Zone ' + l.z].join(' '), t = today(), date = l.d < t ? t : l.d;
    pgNew = { id: '', type: l.t, date, dn: dnDay(date), start: dnStart(dnDay(date), date), zone: l.z[0], floor: setup().floors.includes(PGF[l.lv]) ? PGF[l.lv] : '', locAr, locEn, ref: String(l.n), prep: {}, staff: {} }; go('pour-new-' + date);
  }
});
let pgNew = null;
const route3 = route; route = function () { const n = pgNew; pgNew = null; route3(); if (n && V === 'pour' && E && !E.id) { E = n; render(); scrollTo(0, 0); } };
