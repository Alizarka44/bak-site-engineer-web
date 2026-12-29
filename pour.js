'use strict';
/* الأسبوع (لوك أهيد)، حجز الخرسانة، وخطة الصب المحسوبة من كل صبة */
const satOf = s => shift(s, -((day(s).getDay() + 1) % 7));
const weekDays = w => [0, 1, 2, 3, 4, 5, 6].map(i => shift(w, i));
const enDay = (s, f = 'long') => new Intl.DateTimeFormat('en-GB', { weekday: f }).format(day(s));
const arDay = s => fmt(s, { weekday: 'long' });
const dmy = s => s ? s.split('-').reverse().join('-') : '';
const lr = t => '\u2066' + t + '\u2069';           // نطاقات الأرقام مثل 60 – 80 تُقرأ من اليسار
const nf = n => n.toLocaleString('en-US', { maximumFractionDigits: 1 });
const ptype = p => POUR_TYPES.find(t => t[0] === p.type) || POUR_TYPES[0];
const pAr = p => ptype(p)[1] + (p.locAr ? ' – ' + p.locAr : ''), pEn = p => ptype(p)[2] + (p.locEn ? ' – ' + p.locEn : '');
const lens = p => String(p.lens || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).match(/\d+(\.\d+)?/g) || [];
const qMax = p => Math.max(num(p.q1), num(p.q2)), qMin = p => num(p.q2) ? Math.min(num(p.q1) || num(p.q2), num(p.q2)) : num(p.q1);
const qTxt = (a, b) => a === b ? (a ? nf(a) : '') : `${nf(a)} – ${nf(b)}`;
const DN = { day: ['Day', 'نهاراً'], night: ['Night', 'ليلاً'] };
const DNT = { day: '10:00', night: '23:00' };
// قاعدة علي: النهاري 10 صباحاً والليلي 11 ليلاً، والصبة بلا وقت نهارية
const dnStart = (v, d) => v === 'night' && d && day(d).getDay() === 5 ? '01:00' : DNT[v];   // صبات الجمعة الليلية بعد 1 صباحاً
const dnDay = d => d && [0, 4].includes(day(d).getDay()) ? 'day' : 'night';   // كل الصبات ليلاً إلا الأحد والخميس
const startOf = p => p.start || dnStart(p.dn || 'day', p.date);
const dnOf = p => { const h = +startOf(p).slice(0, 2); return DN[h >= 18 || h < 5 ? 'night' : 'day']; };
const pumpTxt = p => { const l = lens(p), n = num(p.standby); return !l.length ? '' : (l.length > 1 ? `${l.length} Pumps (${l.map(x => x + ' m').join(' + ')})` : l[0] + ' m') + (n ? ` + ${n} Standby` : ''); };
const pipesOf = p => p.pipes ? p.pipes === 'y' : /مواسير/.test(p.note || '') || null;   // نعم أو لا، أو لم يُحدد
const poursOf = w => Store.list('pours').filter(p => p.date >= w && p.date <= shift(w, 6)).sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : startOf(a) < startOf(b) ? -1 : 1);

/* ---- أنشطة ما قبل الصب تُحسب للخلف من تاريخ الصبة (الجمعة إجازة) ---- */
const prepOrder = p => ptype(p)[4] === 'col' ? ['rebar', 'mep', 'form', 'insp'] : ['form', 'rebar', 'mep', 'insp'];
function prepOf(p) {
  let end = p.date; const out = [];
  const back = d => { do d = shift(d, -1); while (day(d).getDay() === 5); return d; };
  for (const k of prepOrder(p).slice().reverse()) {
    const n = prepDays(p, k); if (n < 1) continue;
    const finish = back(end); let start = finish; for (let i = 1; i < n; i++) start = back(start);
    out.unshift({ kind: k, start, finish, ar: pAr(p), en: pEn(p), zone: p.zone, pour: p.id, ...resRow(prepCalc(p, k)) }); end = start;
  }
  return out;
}
const lookRows = w => lookRange(w, shift(w, 6));
function lookRange(w, e) {
  const hit = x => x.start <= e && x.finish >= w, P = Store.list('pours').filter(p => p.date);
  return [...Store.list('acts').filter(a => a.start && a.finish).map(a => { const c = calc(a); return { ...a, ar: a.nameAr || c?.r.ar, en: a.nameEn || c?.r.en, act: a.id, qty: '', ...resRow(c) }; }), ...P.flatMap(prepOf), ...P.map(p => ({ kind: 'conc', start: p.date, finish: p.date, ar: pAr(p), en: pEn(p), zone: p.zone, pour: p.id, qty: qTxt(qMin(p), qMax(p)) }))]
    .filter(hit).sort((a, b) => !a.zone - !b.zone || (a.zone || '').localeCompare(b.zone || '') || (a.start < b.start ? -1 : a.start > b.start ? 1 : a.finish < b.finish ? -1 : 1));
}

/* ---- خطة الصب ---- */
const rateId = p => ptype(p)[4] === 'col' ? 'puC' : ptype(p)[0] === 'slab' ? 'puB' : 'puS', rateLib = p => num(rateGet(rateId(p)).out), rateOf = p => num(p.rate) || rateLib(p);
function missing(p) { return [!p.date && 'التاريخ', !qMax(p) && 'الكمية', !lens(p).length && 'المضخة'].filter(Boolean); }
function plan(p) {
  if (missing(p).length) return null;
  const pumps = lens(p).length, rate = rateOf(p) * pumps, q = qMax(p), H = Math.max(.5, Math.ceil(q / rate * 2) / 2), n = Math.ceil(H / 12), col = ptype(p)[4] === 'col', rows = [];
  const ts = Math.min(H, Math.max(1, Math.round(H * num(rateGet('trs').out) / 100)));   // الفرمجة بعد 30% تقريباً من مدة الصب، مقربة لأول ساعة
  const S = (en, ar) => [en, ar], Z = col ? [S('Far Group', 'المجموعة البعيدة'), S('Middle Group', 'المجموعة الوسطى'), S('Near Group', 'المجموعة القريبة')] : [S('Far End', 'الطرف البعيد'), S('Middle', 'المنتصف'), S('Near Pump', 'قرب المضخة')];
  for (let s = 0; s < n; s++) {         // سطر لكل ساعة صب، وآخر سطر قد يكون نصف ساعة
    const L = Math.min(12, H - s * 12), N = Math.ceil(L);
    for (let i = 0; i < N; i++) {
      const t = s * 12 + i, h = Math.min(1, H - t), end = t + h, fin = end >= H;
      const f = !hasFin(p) || t < ts ? S('–', '') : S('Yes', 'فرمجة');
      rows.push({ s, i, n: N, t, h, cum: Math.min(q, end * rate), loc: Z[!t ? 0 : Math.min(2, Math.floor((t + h / 2) / H * 3))], fin: f, note: fin ? S('Final', 'النهاية') : !t ? S('Start', 'البداية') : s && !i ? S('Handover', 'تسليم الوردية') : S('Ongoing', 'مستمر') });
    }
  }
  const pl = { p, pumps, rate, q, H, n, rows, col, ts, post: [] };
  if (hasFin(p)) {                      // تكمل الفرمجة بعد الصب إن احتاجت المساحة وقتاً أطول
    const te = pl.te = H + num(rateGet('tre').out), N = Math.ceil(te - H);
    for (let i = 0; i < N; i++) { const t = H + i, h = Math.min(1, te - t); pl.post.push({ s: n, i, n: N, t, h, loc: Z[Math.min(2, Math.floor((t + h / 2) / te * 3))], note: i === N - 1 ? S('Trowel end', 'نهاية الفرمجة') : S('Troweling', 'فرمجة') }); }
  }
  return pl;
}
/* ---- توريد الخرسانة: رحلات الخلاطات من الكمية وسعة الخلاطة، والفاصل من معدل الصب ---- */
const trips = (q, cap) => Math.ceil(q / cap - 1e-6);
function supply(pl) {
  const cap = num(rateGet('trk').out) || 10, m = Math.round(pl.H * 60);
  return { cap, lo: trips(qMin(pl.p), cap), hi: trips(pl.q, cap), gap: cap / pl.rate * 60, time: [m >= 60 && Math.floor(m / 60) + ' h', m % 60 && m % 60 + ' min'].filter(Boolean).join(' ') };
}
/* ---- اتجاه الصب: سهم لكل مضخة. الأولى من اليسار، والثانية من اليمين، والثالثة من الأعلى، والرابعة من الأسفل. ما يكتبه المهندس يبقى كما هو ---- */
const DIRS = [['→', 'Left to right', 'من اليسار إلى اليمين', 0], ['←', 'Right to left', 'من اليمين إلى اليسار', Math.PI], ['↓', 'Top to bottom', 'من الأعلى إلى الأسفل', Math.PI / 2], ['↑', 'Bottom to top', 'من الأسفل إلى الأعلى', -Math.PI / 2]];
const dirsOf = pl => pl.p.dir ? [] : [...Array(pl.pumps).keys()].map(i => DIRS[i % 4]);
const dirCell = pl => { const D = dirsOf(pl); return !D.length ? { t: pl.p.dir } : { t: D.length > 1 ? D.map((d, i) => `P${i + 1} ${d[0]}`) : D[0].slice(0, 3), arrows: D }; };
const dirNote = pl => { const D = dirsOf(pl), n = D.length; return !n ? null : [`Pour direction: ${D.map((d, i) => (n > 1 ? `Pump ${i + 1} ` : '') + d[1].toLowerCase()).join(', ')}.`, `اتجاه الصب: ${D.map((d, i) => (n > 1 ? `المضخة ${i + 1} ` : '') + d[2]).join('، ')}.`]; };
const supplyRows = pl => {
  const u = supply(pl), p = pl.p;
  return [['Total concrete', 'إجمالي الخرسانة', qTxt(qMin(p), qMax(p)) + ' m³'], ['Main pumps', 'المضخات الرئيسية', String(pl.pumps)], ['Standby pumps', 'مضخات احتياطية', String(num(p.standby) || '–')], ['Boom length', 'طول ذراع المضخة', lens(p).join(' + ') + ' m'], ['Pipes', 'مواسير', pipesOf(p) === null ? '–' : pipesOf(p) ? 'Yes' : 'No'], ['Truck capacity', 'سعة الخلاطة', nf(u.cap) + ' m³'], ['Supply rate', 'معدل التوريد', nf(pl.rate) + ' m³/h'], ['Total truck trips', 'إجمالي رحلات الخلاطات', qTxt(u.lo, u.hi), 1], ['Truck interval', 'الفاصل بين الخلاطات', nf(u.gap) + ' min'], ['Pouring time', 'مدة الصب', u.time]];
};
/* ---- عدد العمالة: محسوب من معدل الصب والمساحة، لا رقم ثابت ---- */
const hasFin = p => ['slab', 'raft', 'ramp', 'blind'].includes(p.type);
const isNight = p => dnOf(p) === DN.night;
const trowel = ({ p, H, ts }) => { const mh = num(p.area) * 2 / num(rateGet('trw').out), win = H + num(rateGet('tre').out) - ts, m = Math.ceil(mh / win - 1e-6); return { mh, win, m }; };
function crewOf(pl) {                    // عامل لكل مهمة فعلية حول المضخة
  const { p, pumps, rate, H, col } = pl, g = id => num(rateGet(id).out), up = x => Math.ceil(x - 1e-6), L = {}, why = [], add = (k, n, en, ar) => { L[k] = n; why.push([k, en, ar]); };
  // لكل مضخة: عاملان للّي وعامل لكل هزاز. عامل الوصلات مع المواسير فقط، وعامل بنزين واحد لكل مضختين
  const one = rate / pumps, vo = g(col ? 'vbC' : 'vbS'), v = Math.min(g('vbX'), Math.max(g('vbN'), up(one / vo))), hose = g('hlH') * pumps, vm = g('hlV'), vib = v * vm * pumps, pipe = pipesOf(p) ? g('hlP') * pumps : 0, fuel = up(g('hlF') * pumps / 2), lab = hose + vib + pipe + fuel, A = num(p.area), tw = g('trw');
  add('labor', lab, `Labor: ${hose} hose + ${vib} vibrators${pipe ? ` + ${pipe} pipe connections` : ''} + ${fuel} fuel = ${lab}`, `العمال: ${hose} للّي و${vib} للهزازات${pipe ? ` و${pipe} لتركيب الوصلات` : ''} و${fuel} للبنزين، والإجمالي ${lab}`);
  add('vib', v * pumps, `Vibrators: ${v} per pump${pumps > 1 ? ` x ${pumps} = ${v * pumps}` : ''}`, `الهزازات: ${v} لكل مضخة`);
  L.mason = col || hasFin(p) && A && A <= 300 ? 0 : up(pumps / 2); if (['slab', 'ramp', 'beam'].includes(p.type)) { const n = Math.max(A && A <= 300 ? 1 : 2, up(A / g('fwC') - .1)); add('carp', n, `Carpenters: ${n} checking under the formwork during the pour`, `النجارون: ${n} لتشييك أسفل الشدة أثناء الصب`); } else L.carp = Math.max(1, Math.round(pumps * 1.25)); L.safe = pumps > 2 ? [pumps, up(pumps * 1.5)] : 0; L.mep = ['slab', 'raft', 'beam'].includes(p.type) ? 1 : 0; L.drv = pumps > 2 ? 1 : 0; L.elec = isNight(p) || H > 8 ? 1 : 0;
  if (!hasFin(p)) L.fin = 0; else if (!A) L.fin = null; else { const { mh, win, m } = trowel(pl); const men = Math.max(2, m); add('fin', men, `Troweling: ${nf(A)} m² x 2 passes / ${nf(tw)} m²/h = ${nf(mh)} machine-hours over ${nf(win)} h = ${m} machine(s), ${men} men`, `الفرمجة: هليكوبتر عدد ${m}، والعمال ${men}`); }
  L.fore = Math.max(1, up((lab + L.mason + L.carp + (L.fin || 0)) / 19));
  return { ...L, why };
}
function staff(pl, s, x) { const o = pl.p.staff?.[s]?.[x.k]; if (o !== undefined && o !== '') return num(o); const c = (pl.crew ??= crewOf(pl))[x.k]; return c === undefined ? x.n : Array.isArray(c) ? c[Math.min(s, 1)] : c; }
const timeAt = (p, h) => { const [H, M] = startOf(p).split(':').map(Number), d = day(p.date); d.setHours(H, M + Math.round(h * 60)); return d; };
const clock = (p, h) => { const d = timeAt(p, h); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const dayAt = (p, h) => iso(timeAt(p, h));

/* ---- الجداول المشتركة بين PDF وExcel ----
   الخلية: نص، أو [سطور]، أو {t, span, fill, color, bold}. القيمة null = خلية مدموجة مع ما فوقها */
const SHIFTC = ['#DCE1F3', '#E2EFDA', '#FFF2CC'];
function tBook(w) {
  const P = poursOf(w), s = setup(), big = P.filter(p => lens(p).length > 1);
  return {
    title: `One-Week Pour Lookahead & Concrete Booking${s.projectEn ? ' – ' + s.projectEn : ''}  |  لوك أهيد الصب وحجز الخرسانة${s.project ? ' – ' + s.project : ''}`, sub: P.length ? `Week: ${dmy(w)} to ${dmy(shift(w, P.some(p => day(p.date).getDay() === 5) ? 6 : 5))}` : '', sheet: 'Concrete Booking',
    cols: [['No.', 'م', 6], ['Day', 'اليوم', 14], ['Date', 'التاريخ', 13], ['Element', 'العنصر', 28], ['Grade', 'الرتبة', 14], ['Qty (m³)', 'الكمية م³', 13], ['Pump', 'المضخة', 20], ['Pipes', 'مواسير', 9]],
    rows: P.map((p, i) => ({ fill: i % 2 ? '#F1F1F1' : '', cells: [String(i + 1), [enDay(p.date), arDay(p.date)], { t: [dmy(p.date), `${dnOf(p)[0]} ${startOf(p)}`, dnOf(p)[1]], fill: '#FFEB3B' }, [pEn(p), pAr(p)], { t: p.grade || '', bold: 1 }, { t: qMax(p) ? qTxt(qMin(p), qMax(p)) : ['TBC', 'تُحدد لاحقاً'], bold: 1 }, pumpTxt(p), pipesOf(p) === null ? '–' : pipesOf(p) ? { t: ['Yes', 'نعم'], bold: 1 } : ['No', 'لا']] })),
    total: ['Total approx. m³  /  الإجمالي التقريبي م³', qTxt(P.reduce((a, p) => a + qMin(p), 0), P.reduce((a, p) => a + qMax(p), 0)) + (P.some(p => !qMax(p)) ? ' + TBC' : ''), 5],
    notes: [P.some(p => /SRC/i.test(p.grade)) && ['SRC = Sulphate Resisting Cement, as per location.', 'أسمنت مقاوم للكبريتات حسب الموقع.'],
      ...big.map(p => [`${pEn(p)} (${enDay(p.date, 'short')}) ${qTxt(qMin(p), qMax(p))} m³: ${pumpTxt(p)}. Confirm plant capacity and trucks.`, `${pAr(p)}: يؤكد المصنع الطاقة والشاحنات.`]),
      P.some(p => qMin(p) !== qMax(p)) && ['Quantities shown as a range are confirmed one day before the pour.', 'الكميات التقريبية تؤكد قبل الصبة بيوم.'],
].filter(Boolean),
    sign: s.sign
  };
}
function tLook(w) {
  const s = setup(), D = weekDays(w), R = lookRows(w), used = [...new Set(R.filter(r => !r.others).map(r => r.kind))];
  return {
    title: `One-Week Lookahead${s.projectEn ? ' – ' + s.projectEn : ''}  |  أعمال الأسبوع القادم${s.project ? ' – ' + s.project : ''}`, sub: `${dmy(D[0])} to ${dmy(D[6])}`, sheet: 'Lookahead',
    cols: [['Zone', 'المنطقة', 8], ['Activity', 'النشاط', 30], ['Start', 'البداية', 11], ['Finish', 'النهاية', 11], ...D.map(d => [`${enDay(d, 'short')} ${+d.slice(8)}`, arDay(d), 8])],
    rows: R.map(r => ({
      cells: [r.zone || '–', [`${WORKS[r.kind][1]}${r.en ? ': ' + r.en : ''}`, `${WORKS[r.kind][0]}${r.ar ? ': ' + r.ar : ''}`], dmy(r.start), dmy(r.finish),
        ...D.map((d, i) => { const on = d >= r.start && d <= r.finish && (day(d).getDay() !== 5 || r.start === r.finish); return on ? { fill: r.others ? '#9A9A9A' : WORKS[r.kind][2], color: '#FFFFFF', bold: 1, t: r.qty ? [r.qty, 'm³'] : !i && r.start < d ? '◄' : i === 6 && r.finish > d || i === 5 && r.finish > D[6] ? '►' : r.others && d === (r.start < w ? w : r.start) ? ['By', 'others'] : '' } : { t: '', fill: day(d).getDay() === 5 ? '#E3E3E3' : '' }; })]
    })),
    legend: [...used.map(k => [WORKS[k][2], `${WORKS[k][1]} / ${WORKS[k][0]}`]), ...(R.some(r => r.others) ? [['#9A9A9A', 'By others / أعمال جهات أخرى']] : [])], notes: [], sign: s.sign
  };
}
const headOf = pl => {
  const sum = (s, f) => POS.filter(x => x.k !== 'vib' && (!f || x.k === 'fin')).reduce((a, x) => a + (staff(pl, s, x) || 0), 0), n = [...Array(pl.n).keys()].map(s => sum(s)), m = hasFin(pl.p) ? sum(0, 1) : 0;
  return [`Total manpower: ${new Set(n).size > 1 ? n.map((x, i) => `S${i + 1}: ${x}`).join(', ') : n[0]}${n.length > 1 ? ' per shift' : ''}${m ? `, including ${m} for troweling` : ''}`, `إجمالي الأفراد: ${n.length > 1 ? 'لكل وردية ' : ''}${[...new Set(n)].join(' ثم ')}${m ? `، منهم ${m} للفرمجة` : ''}`];
};
// سطور طريقة الحساب، وتختفي للبند الذي كتب المهندس عدده بنفسه
const basis = pl => { const c = pl.crew ??= crewOf(pl); return c.why.filter(([k]) => !Object.values(pl.p.staff || {}).some(o => o?.[k] !== undefined && o[k] !== '')).map(([, en, ar]) => [en, ar]); };
const hlOf = p => `${enDay(p.date)} ${dmy(p.date)}  –  ${dnOf(p)[0]} ${startOf(p)}  \u2067${dnOf(p)[1]}\u2069`;
const TROW = { fill: '#2E7D32', color: '#FFFFFF', bold: 1 };
function tPlan(p) {
  const pl = plan(p), cap = supply(pl).cap, s = setup(), main = POS.filter(x => !x.foot), lead = main.slice(0, 3), crew = main.slice(3), foot = POS.filter(x => x.foot && !(x.slab && !hasFin(p)) && !(x.k === 'drv' && ![...Array(pl.n).keys()].some(i => staff(pl, i, x))));
  const sp = (r, t) => r.i ? null : { t, span: r.n };
  return {
    title: `Pouring Plan – ${pEn(p)}  |  \u2067خطة الصب – ${pAr(p)}\u2069`, sheet: `Plan ${dmy(p.date).slice(0, 5)} ${ptype(p)[2]}`.replace(/[\\/*?:[\]]/g, '').slice(0, 26),
    sub: [s.projectEn || s.project, hlOf(p), `${qTxt(qMin(p), qMax(p))} m³`, p.grade, pumpTxt(p)].filter(Boolean).join('   |   '),
    hl: hlOf(p),
    cols: [['Time', 'الوقت', 13], ['Shift', 'وردية', 6], ...lead.map(x => [x.en, x.ar, 9]), ['Location', 'المكان', 12], ['Direction', 'الاتجاه', 11], ['Pumps', 'مضخات', 7], ...crew.map(x => [x.en, x.ar, 9]), ['Cumulative (m³)', 'التراكمي م³', 11], ['Truck trips', 'رحلات الخلاطات', 9], ['Finishing', 'الفرمجة', 9], ['Notes', 'ملاحظات', 11]],
    rows: [...pl.rows.map((r, j) => ({
      fill: SHIFTC[r.s % 3], cells: [[`${clock(p, r.t)} – ${clock(p, r.t + r.h)}`, `${enDay(dayAt(p, r.t), 'short')} ${arDay(dayAt(p, r.t))}`], sp(r, String(r.s + 1)), ...lead.map(x => sp(r, String(staff(pl, r.s, x)))), r.loc, r.i ? null : { ...dirCell(pl), span: r.n }, sp(r, String(pl.pumps)), ...crew.map(x => sp(r, String(staff(pl, r.s, x) || '–'))),
        { t: nf(r.cum), bold: 1, cum: r }, { t: String(trips(r.cum, cap) - trips(j ? pl.rows[j - 1].cum : 0, cap) || '–'), bold: 1, trip: 1 }, r.fin[0] === 'Yes' ? { t: r.fin, ...TROW } : r.fin, r.note]
    })), ...pl.post.map(r => ({
      fill: '#F3F3F3', cells: [[`${clock(p, r.t)} – ${clock(p, r.t + r.h)}`, `${enDay(dayAt(p, r.t), 'short')} ${arDay(dayAt(p, r.t))}`], sp(r, '–'), ...lead.map(x => sp(r, x.k === 'eng' ? '–' : '1')), r.loc, ...['–', '–', ...crew.map(() => '–')].map(t => sp(r, t)), '–', '–', { t: ['Yes', 'فرمجة'], ...TROW }, r.note]
    }))],
    supply: supplyRows(pl), cap,
    foot: foot.map(x => [`${x.en} / ${x.ar}`, [...Array(pl.n).keys()].map(i => staff(pl, i, x) ?? 'TBC').map(n => n || '–')]),
    notes: [headOf(pl), ['Manpower is indicative and may be adjusted on site to suit the actual pour.', 'العدد تقديري ويُعدّل في الموقع حسب سير الصب.'], dirNote(pl), [`Pour rate ${nf(rateOf(p))} m³/h per pump × ${pl.pumps} = ${nf(pl.rate)} m³/h. Total ${nf(pl.H)} h, ${pl.n} shift(s) of 12 h max.`, `معدل الصب ${nf(rateOf(p))} م³ في الساعة لكل مضخة، والمدة ${nf(pl.H)} ساعة.`], ...basis(pl), hasFin(p) && [`Troweling starts after about ${nf(num(rateGet('trs').out))}% of the pouring time, ${clock(p, pl.ts)} to ${clock(p, pl.te)}.`, `الفرمجة تبدأ بعد ${nf(num(rateGet('trs').out))}% تقريباً من مدة الصب، من ${clock(p, pl.ts)} إلى ${clock(p, pl.te)}.`], p.note && [p.note, '']].filter(Boolean), sign: s.sign, pl
  };
}

const note = ([en, ar]) => en + (ar ? '  /  \u2067' + ar + '\u2069' : '');

/* ---- الرسم على صفحة عرضية ---- */
class Land {
  constructor(logo) { Object.assign(this, { logo, pages: [], W: 1754, H: 1240, M: 60, k: 1.25 }); }
  add(T) {
    const c = document.createElement('canvas'); c.width = this.W * this.k; c.height = this.H * this.k; this.pages.push(c);
    const g = this.g = c.getContext('2d'); g.scale(this.k, this.k); g.fillStyle = '#fff'; g.fillRect(0, 0, this.W, this.H); g.textBaseline = 'middle';
    if (this.logo) g.drawImage(this.logo, this.M, 30, 340, 340 * this.logo.height / this.logo.width);
    let s = 34; do this.font(s--, 700); while (g.measureText(T.title).width > this.W - 2 * this.M && s > 16);
    this.put(T.title, this.W / 2, 175, '#A2192E'); s = 23; do this.font(s--, 700); while (g.measureText(T.sub).width > this.W - 2 * this.M && s > 12); if (T.hl && T.sub.includes(T.hl)) { const m = x => g.measureText(x).width, x0 = this.W / 2 - m(T.sub) / 2 + m(T.sub.slice(0, T.sub.indexOf(T.hl))); g.fillStyle = '#FFEB3B'; g.fillRect(x0 - 8, 202, m(T.hl) + 16, 32); } this.put(T.sub, this.W / 2, 218, '#111'); this.y = 250;
  }
  font(s, w = 400) { this.fs = s; this.g.font = `${w} ${s}px "IBM Plex Sans Arabic", system-ui, sans-serif`; }
  put(t, x, y, color, al = 'center') { const g = this.g; g.direction = /^[^A-Za-z]*[\u0600-\u06ff]/.test(t) ? 'rtl' : 'ltr'; g.textAlign = al; g.fillStyle = color; g.fillText(/[\u0600-\u06ff]/.test(t) ? ltr(t) : t, x, y); }
  lines(t, w) { return (Array.isArray(t) ? t : [t]).flatMap(x => { const out = []; let l = ''; for (const word of String(x).split(' ')) { const n = l ? l + ' ' + word : word; if (l && this.g.measureText(n).width > w) { out.push(l); l = word; } else l = n; } out.push(l); return out; }).filter((x, i, a) => x || a.length === 1); }
  arrows(D, x, y, w, h, size) {        // سهم لكل مضخة، ومعه رقمها أو اتجاهه مكتوباً إن اتسعت الخانة
    const g = this.g, n = D.length, H = h / n, lh = size * 1.25;
    D.forEach((d, i) => {
      this.font(size, 700); const words = n > 1 ? [`Pump ${i + 1}`, `مضخة ${i + 1}`] : [d[1], d[2]], L = this.lines(words, w - 6), txt = H >= 34 + L.length * lh ? L : H >= 34 + lh && n > 1 ? [`P${i + 1}`] : [];
      const up = d[3] % Math.PI !== 0, len = up ? 26 : Math.min(w * .7, 74), all = 28 + txt.length * lh, cy = y + i * H + (H - all) / 2 + 14, cx = x + w / 2;
      g.save(); g.translate(cx, cy); g.rotate(d[3]); g.fillStyle = '#C8102E'; g.beginPath(); for (const [a, b] of [[-len / 2, -4], [len / 2 - 15, -4], [len / 2 - 15, -11], [len / 2, 0], [len / 2 - 15, 11], [len / 2 - 15, 4], [-len / 2, 4]]) g.lineTo(a, b); g.closePath(); g.fill(); g.restore();
      txt.forEach((t, k) => this.put(t, cx, cy + 16 + (k + .5) * lh, '#111'));
    });
  }
  draw(T, size = 21) {
    this.add(T); const R = T.rows.length, tight = T.pl && R > 6 && R <= 20; if (tight && R > 10) size = R > 16 ? 12.5 : Math.min(size, 14);   // الخطة تبقى في صفحة واحدة
    const full = this.W - 2 * this.M, tot = T.cols.reduce((a, c) => a + c[2], 0), ws = T.cols.map(c => c[2] / tot * full), xs = ws.map((_, i) => this.M + ws.slice(0, i).reduce((a, b) => a + b, 0)), lh = size * 1.32, g = () => this.g;
    const cell = (x, y, w, h, o, fill, color, bold) => { if (fill) { g().fillStyle = fill; g().fillRect(x, y, w, h); } g().strokeStyle = '#8b8b8b'; g().lineWidth = 1; g().strokeRect(x, y, w, h); this.font(size, bold ? 700 : 400); const L = this.lines(o, w - 8); L.forEach((l, i) => this.put(l, x + w / 2, y + h / 2 + (i - (L.length - 1) / 2) * lh, color)); };
    const head = () => { this.font(size, 700); const h = Math.max(...T.cols.map((c, i) => this.lines(c.slice(0, 2), ws[i] - 8).length)) * lh + 12; T.cols.forEach((c, i) => cell(xs[i], this.y, ws[i], h, c.slice(0, 2), '#A2192E', '#fff', 1)); this.y += h; };
    const norm = c => c && typeof c === 'object' && !Array.isArray(c) ? c : { t: c };
    head();
    const hs = T.rows.map(r => { this.font(size, 700); return Math.max(T.pl ? Math.min(60, 440 / Math.max(T.rows.length, 8)) : T.rowH || 46, ...r.cells.map((c, i) => c === null || c?.span > 1 ? 0 : this.lines(norm(c).t, ws[i] - 8).length * lh + (tight ? 2.5 : T.pl ? 5 : 12))); });
    T.rows.forEach((r, j) => {
      const group = r.cells.reduce((a, c) => Math.max(a, c?.span || 1), 1), need = hs.slice(j, j + group).reduce((a, b) => a + b, 0);
      if (!r.cells.includes(null) && this.y + need > this.H - 70) { this.add(T); head(); }
      r.cells.forEach((c, i) => { if (c === null) return; const o = norm(c), h = hs.slice(j, j + (o.span || 1)).reduce((a, b) => a + b, 0); if (o.arrows) { cell(xs[i], this.y, ws[i], h, '', o.fill || r.fill); this.arrows(o.arrows, xs[i], this.y, ws[i], h, size); } else cell(xs[i], this.y, ws[i], h, o.t, o.fill || r.fill, o.color || '#111', o.bold); });
      this.y += hs[j];
    });
    const room = h => { if (this.y + h > this.H - 50) this.add(T); };
    if (T.total) { room(50); const w = ws.slice(0, T.total[2]).reduce((a, b) => a + b, 0); cell(this.M, this.y, w, 46, T.total[0], '#595959', '#fff', 1); cell(this.M + w, this.y, full - w, 46, T.total[1], '#595959', '#fff', 1); this.y += 46; }
    this.y += T.supply ? 14 : 24;
    if (T.supply) {
      room(120); const w = full / T.supply.length, sz = size; size = Math.min(sz, 16); cell(this.M, this.y, full, 30, 'Concrete Supply Plan  /  \u2067خطة توريد الخرسانة\u2069', '#595959', '#fff', 1);
      T.supply.forEach(([en, ar, v, hl], i) => { size = Math.min(sz, 16); cell(this.M + i * w, this.y + 30, w, 46, [en, ar], '#F6E6E9', '#5E1224', 1); size = 19; cell(this.M + i * w, this.y + 76, w, 36, v, hl ? '#FFEB3B' : '', '#111', 1); });
      size = sz; this.y += tight ? 122 : 126;
    }
    const nw = tight ? full * .7 : full, fy = this.y;
    if (T.foot) { const fx = tight ? this.M + nw + 14 : this.M, w = (tight ? full - nw - 14 : full) / T.foot.length; room(50 + (T.fh || 40)); T.foot.forEach((f, i) => { cell(fx + i * w, this.y, w, 40, f[0], '#F6E6E9', '#5E1224', 1); cell(fx + i * w, this.y + 40, w, T.fh || 40, f[1].length > 1 && new Set(f[1]).size > 1 ? f[1].map((n, s) => `S${s + 1}: ${n}`).join('  ') : String(f[1][0]), '', '#111', 1); }); this.y = tight ? fy : this.y + 64 + (T.fh || 40); }
    if (T.legend) { let x = this.M; room(40); this.font(20); for (const [c, t] of T.legend) { const w = this.g.measureText(t).width + 60; if (x + w > this.W - this.M) { x = this.M; this.y += 36; } this.g.fillStyle = c; this.g.fillRect(x, this.y, 26, 20); this.font(20); this.put(t, x + 34, this.y + 11, '#111', 'left'); x += w; } this.y += 44; }
    let fsN = !tight ? 20 : R > 10 ? 16 : 17, step = !tight ? 30 : R > 10 ? 22 : 25;   // تصغر الملاحظات قليلاً لتبقى الخطة في صفحة واحدة
    if (tight) for (const fit = () => { this.font(fsN); return this.y + 20 + step * T.notes.reduce((a, n) => a + this.lines('• ' + note(n), nw).length, 0) <= this.H - 34; }; fsN > 12 && !fit(); fsN--, step = Math.round(fsN * 1.35));
    for (const n of T.notes) { const t = note(n); const fs = fsN; this.font(fs); for (const l of this.lines('• ' + t, nw)) { if (!tight) room(32); else if (this.y + step > this.H - 20) this.add(T); this.font(fs); this.put(l, this.M, this.y + 12, '#111', 'left'); this.y += step; } }
    if (T.sign) { room(50); this.y += 16; this.font(22, 700); this.put(T.sign, this.M, this.y + 12, '#111', 'left'); this.y += 30; }
  }
  end() { return this.pages.map(c => c.toDataURL('image/jpeg', .88)); }
}
async function land() {
  try { await Promise.all([400, 700].map(w => document.fonts.load(w + ' 24px "IBM Plex Sans Arabic"', 'أa'))); } catch {}
  const i = new Image(); i.src = 'logo.jpg'; try { await i.decode(); return new Land(i); } catch { return new Land(null); }
}

/* ---- Excel: كل جدول في ورقة، والتراكمي معادلات ---- */
const script = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('lib')); document.head.append(s); });
async function xlsxBlob(tables) {
  if (!window.ExcelJS) await script('lib/exceljs.min.js');
  const wb = new ExcelJS.Workbook(), names = new Set(), argb = c => 'FF' + c.slice(1).toUpperCase(), line = { style: 'thin', color: { argb: 'FF8B8B8B' } }, border = { top: line, bottom: line, left: line, right: line };
  for (const T of tables) {
    let nm = T.sheet, i = 2; while (names.has(nm)) nm = `${T.sheet} (${i++})`; names.add(nm);
    const ws = wb.addWorksheet(nm, { pageSetup: { orientation: 'landscape', paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 1 }, views: [{ showGridLines: false }] }), N = T.cols.length;
    const set = (r, c, v, o = {}) => { const x = ws.getCell(r, c); x.value = v; x.font = { name: 'Arial', size: o.size || 10, bold: !!o.bold, color: { argb: argb(o.color || '#111111') } }; x.alignment = { horizontal: o.al || 'center', vertical: 'middle', wrapText: !o.al }; if (o.fill) x.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: argb(o.fill) } }; if (!o.al && !o.bare) x.border = border; return x; };
    const txt = t => { const v = Array.isArray(t) ? t.filter(Boolean).join('\n') : t; return /^\d+(\.\d+)?$/.test(v) ? +v : v; };
    T.cols.forEach((c, k) => ws.getColumn(k + 1).width = Math.max(9, c[2] * 1.15));
    ws.mergeCells(1, 1, 1, N); set(1, 1, T.title, { size: 14, bold: 1, color: '#A2192E', bare: 1 }); ws.getRow(1).height = 26; ws.mergeCells(2, 1, 2, N); set(2, 1, T.sub, { bold: 1, bare: 1, fill: T.hl ? '#FFEB3B' : '' });
    T.cols.forEach((c, k) => set(4, k + 1, c[0] + '\n' + c[1], { bold: 1, fill: '#A2192E', color: '#FFFFFF' })); ws.getRow(4).height = 46;
    let r = 5; const after = r + T.rows.length + 1;
    if (T.pl) { set(after, 1, 'm³/h', { bold: 1 }); set(after, 2, T.pl.rate, { bold: 1 }); set(after, 3, 'Qty m³', { bold: 1 }); set(after, 4, T.pl.q, { bold: 1 }); set(after, 5, 'm³/truck', { bold: 1 }); set(after, 6, T.cap, { bold: 1 }); }
    for (const row of T.rows) {
      row.cells.forEach((c, k) => {
        if (c === null) return; const o = c && typeof c === 'object' && !Array.isArray(c) ? c : { t: c }, st = { fill: o.fill || row.fill, color: o.color, bold: o.bold };
        if (o.span > 1) { ws.mergeCells(r, k + 1, r + o.span - 1, k + 1); }
        const L = ws.getColumn(k + 1).letter, C = ws.getColumn(Math.max(1, k)).letter, up = n => `ROUNDUP(ROUND(${C}${n}/$F$${after},4),0)`;
        const x = set(r, k + 1, o.cum ? { formula: `MIN($D$${after},${r > 5 ? L + (r - 1) + '+' : ''}${o.cum.h}*$B$${after})`, result: o.cum.cum } : o.trip ? { formula: up(r) + (r > 5 ? '-' + up(r - 1) : ''), result: +o.t || 0 } : txt(o.t), st);
        if (o.cum) x.numFmt = '#,##0.#';
      });
      const o = row.cells.map(c => c && typeof c === 'object' && !Array.isArray(c) ? c : { t: c });
      ws.getRow(r).height = 6 + 13 * Math.max(2, ...o.map((c, k) => c.t === null || c.span > 1 ? 0 : (Array.isArray(c.t) ? c.t : [c.t]).reduce((a, x) => a + Math.ceil(String(x).length / T.cols[k][2] / 1.05), 0))); r++;
    }
    if (T.total) { ws.mergeCells(r, 1, r, T.total[2]); set(r, 1, T.total[0], { bold: 1, fill: '#595959', color: '#FFFFFF' }); ws.mergeCells(r, T.total[2] + 1, r, N); set(r, T.total[2] + 1, txt(T.total[1]), { bold: 1, fill: '#595959', color: '#FFFFFF' }); }
    r = after + 2;
    (T.supply || []).forEach(([en, ar, v, hl]) => { ws.mergeCells(r, 1, r, 3); set(r, 1, `${en} / ${ar}`, { bold: 1, fill: '#F6E6E9' }); ws.mergeCells(r, 4, r, 5); set(r, 4, txt(v), { bold: 1, fill: hl ? '#FFEB3B' : '' }); r++; });
    (T.foot || []).forEach(f => { ws.mergeCells(r, 1, r, 3); set(r, 1, f[0], { bold: 1, fill: '#F6E6E9' }); f[1].forEach((n, k) => set(r, 4 + k, n, { bold: 1 })); r++; });
    for (const [c, t] of T.legend || []) { set(r, 1, '', { fill: c }); set(r, 2, t, { al: 'left' }); r++; }
    for (const n of T.notes) set(r++, 1, '• ' + note(n), { al: 'left' });
    if (T.sign) set(r + 1, 1, T.sign, { al: 'left', bold: 1 });
  }
  return new Blob([await wb.xlsx.writeBuffer()], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

/* ---- الشاشات ---- */
let curWeek = '', preset = null;
const pItem = p => `<button class="it" data-a="go" data-v="pour-${p.id}"><i class="noimg day"><b>${+p.date.slice(8)}</b>${arDay(p.date)}</i><span><b>${esc(pAr(p))}</b><small>${esc([dnOf(p)[1], 'الساعة ' + startOf(p), p.grade && ltr(p.grade), qMax(p) && lr(qTxt(qMin(p), qMax(p))) + ' م³'].filter(Boolean).join('، '))}</small></span>${didPour(p) ? `<span class="tag b">صُبّت ${nf(num(p.done.q))} م³</span>` : missing(p).length ? '<span class="tag y">ناقص</span>' : '<span class="tag g">الخطة جاهزة</span>'}</button>`;
Object.assign(VIEWS, {
  week() {
    const w = curWeek, D = weekDays(w), R = lookRows(w), P = poursOf(w);
    return `<div class="hd"><button class="btn l s nv" data-a="go" data-v="week-${shift(w, -7)}">السابق</button><b class="ctr">${fmt(w, { day: 'numeric', month: 'long' })} إلى ${fmt(D[6], { day: 'numeric', month: 'long' })}</b><button class="btn l s nv" data-a="go" data-v="week-${shift(w, 7)}">التالي</button></div>
      ${R.length ? `<section class="sec"><h2>طباعة وتقديم</h2>${P.length ? `${btn('weekpdf', 'طباعة جدول الصب والخطط', 'print', '', 'pack')}<div class="two">${btn('weekpdf', 'جدول الصب فقط', 'print', 'l', 'book')}${btn('weekpdf', 'خطط الصب فقط', 'print', 'l', 'plans')}</div>` : ''}<div class="two">${btn('weekpdf', 'اللوك أهيد', 'print', 'l', 'look')}${btn('weekxls', 'ملف Excel', 'xls', 'l')}</div></section>` : ''}
      <div class="two">${btn('go', 'إضافة صبة', 'plus', '', 'pour-new')}${btn('go', 'إضافة نشاط', 'plus', 'l', 'act-new')}</div>${btn('go', 'مكتبة الإنتاجيات', 'rate', 'l s', 'rates')}
      <section class="sec"><div class="hd"><h2>لوك أهيد الأسبوع</h2><span>${R.length ? R.length + ' نشاط' : ''}</span></div>${R.length ? `<div class="gn hdr">${D.map(d => `<span class="${day(d).getDay() === 5 ? 'fri' : ''} ${d === today() ? 'now' : ''}">${fmt(d, { weekday: 'short' }).replace(/^ال(?!اثن)/, '')}<b>${+d.slice(8)}</b></span>`).join('')}</div>${R.map(r => `<button class="gr" data-a="go" data-v="${r.pour ? 'pour-' + r.pour : 'act-' + r.act}"><b>${esc(WORKS[r.kind][0])}${r.ar ? `<small>${esc(r.ar)}</small>` : ''}</b><span class="gn">${D.map(d => { const on = d >= r.start && d <= r.finish && (day(d).getDay() !== 5 || r.start === r.finish); return `<i class="${day(d).getDay() === 5 ? 'fri' : ''}" ${on ? `style="background:${r.others ? '#9A9A9A' : WORKS[r.kind][2]}"` : ''}>${on && r.kind === 'conc' ? 'صب' : ''}</i>`; }).join('')}</span></button>`).join('')}` : '<p class="msg">لا توجد أنشطة في هذا الأسبوع. أضف صبة أو نشاطاً.</p>'}</section>
      ${P.length ? `<section class="sec"><div class="hd"><h2>الصبات</h2><span>${lr(qTxt(P.reduce((a, p) => a + qMin(p), 0), P.reduce((a, p) => a + qMax(p), 0)))} م³</span></div>${P.map(pItem).join('')}</section>` : ''}
      ${weekLoad(w)}`;
  },
  pour() {
    const p = E, s = setup();
    return `<section class="sec"><h2>العنصر</h2>${chips('type', POUR_TYPES.map(t => [t[0], t[1]]), p.type)}${inp('الموقع بالعربي', 'locAr', p.locAr, 'placeholder="مثال: من الدور 2 إلى 3"')}${inp('الموقع بالإنجليزي (لمحطة الخرسانة)', 'locEn', p.locEn, 'dir="ltr" placeholder="L02 to L03"')}<div class="two">${sel('المنطقة', 'zone', p.zone, s.zones)}${sel('رتبة الخرسانة', 'grade', p.grade, s.grades)}</div></section>
      <section class="sec"><h2>الموعد والكمية</h2><div class="two">${inp('التاريخ', 'date', p.date, 'type="date"')}${inp('وقت البدء', 'start', p.start, 'type="time"')}</div>${chips('dn', [['day', 'نهاراً 10 صباحاً'], ['night', dnStart('night', p.date) === '01:00' ? 'ليلاً 1 صباحاً (الجمعة)' : 'ليلاً 11 مساءً']], ['day', 'night'].find(v => dnStart(v, p.date) === startOf(p)))}<div class="two">${inp('الكمية م³', 'q1', p.q1, 'inputmode="decimal"')}${inp('إلى (إن كانت تقريبية)', 'q2', p.q2, 'inputmode="decimal"')}</div>${hasFin(p) ? inp('مساحة الصبة م² (لحساب التشطيب والشدة)', 'area', p.area, 'inputmode="decimal"') : ''}</section>
      <section class="sec"><h2>المضخات</h2><div class="two">${inp('أطوال المضخات بالمتر', 'lens', p.lens, 'dir="ltr" placeholder="70 + 63"')}${inp('مضخات احتياط', 'standby', p.standby, 'inputmode="numeric" placeholder="0"')}</div><div class="two">${inp('م³ في الساعة لكل مضخة', 'rate', p.rate, `inputmode="decimal" placeholder="${rateLib(p)}"`)}${inp('اتجاه الصب', 'dir', p.dir, 'placeholder="سهم لكل مضخة"')}</div>${area('ملاحظة على الخطة', 'note', p.note)}</section>
      <section class="sec"><h2>الأعمال قبل الصب</h2><p class="note">اكتب عدد الفرق فتُحسب الأيام من الإنتاجية، أو اكتب الأيام بنفسك. تظهر في اللوك أهيد محسوبة للخلف من تاريخ الصبة، والجمعة إجازة.</p>${inp('ورديات في اليوم', 'psh', p.psh, 'inputmode="numeric" placeholder="1"')}${prepBox(p)}</section>
      <section class="sec" id="plan">${planBox(p)}</section>
      ${p.id ? `<div class="two">${btn('planpdf', 'طباعة الخطة', 'print')}${btn('planxls', 'Excel', 'xls', 'l')}</div>${btn('wirpour', 'طلب فحص ما قبل الصب', 'wir', 'l')}` : btn('create', 'حفظ الصبة', 'ok')}${delBtn()}`;
  },
  act() {
    return `<section class="sec"><h2>نوع النشاط</h2>${chips('kind', Object.entries(WORKS).filter(([k]) => k !== 'conc').map(([k, v]) => [k, v[0]]), E.kind)}${inp('الوصف بالعربي', 'nameAr', E.nameAr, 'placeholder="مثال: سقف الدور الثاني"')}${inp('الوصف بالإنجليزي', 'nameEn', E.nameEn, 'dir="ltr"')}${sel('المنطقة', 'zone', E.zone, setup().zones)}</section><section class="sec"><h2>المدة والعمالة</h2>${ratesOf(E.kind).length ? `${sel2('بند الإنتاجية', 'r', E.r, ratesOf(E.kind).map(r => [r.id, `${r.ar} (${nf(num(r.out))} ${r.unit})`]))}${E.r && rateGet(E.r) ? `<div class="two">${inp(`الكمية (${esc(rateGet(E.r).unit)})`, 'qty', E.qty, 'inputmode="decimal"')}${inp('عدد الفرق', 'crews', E.crews, 'inputmode="numeric"')}</div><div class="two">${inp('ورديات في اليوم', 'shifts', E.shifts, 'inputmode="numeric" placeholder="1"')}${inp('الكفاءة %', 'eff', E.eff, 'inputmode="numeric" placeholder="100"')}</div>` : ''}` : ''}<div class="two">${inp('البداية', 'start', E.start, 'type="date"')}${inp('النهاية', 'finish', E.finish, 'type="date"')}</div><div id="calc">${ratesOf(E.kind).length ? actBox() : ''}</div><button class="ck" role="checkbox" aria-checked="${!!E.others}" data-a="others"><i>${ic('ok')}</i>ينفذها طرف آخر</button></section>${E.id ? '' : btn('create', 'حفظ النشاط', 'ok')}${delBtn()}`;
  }
});
function planBox(p) {
  const pl = plan(p); if (!pl) return `<h2>خطة الصب</h2><p class="note">تخرج الخطة تلقائياً بعد إدخال: ${missing(p).join('، ')}.</p>`;
  return `<div class="hd"><h2>خطة الصب</h2><span>${lr(nf(pl.H))} ساعة، ${pl.n === 1 ? 'وردية واحدة' : pl.n === 2 ? 'ورديتان' : pl.n + ' ورديات'}</span></div>
    <div>${pl.rows.map(r => `<div class="pr" style="background:${SHIFTC[r.s % 3]}"><bdi>${clock(p, r.t)} – ${clock(p, r.t + r.h)}</bdi><span>${r.loc[Lang.en ? 0 : 1]}</span><b>${nf(r.cum)} م³</b></div>`).join('')}${pl.post.map(r => `<div class="pr" style="background:#E3EFE3"><bdi>${clock(p, r.t)} – ${clock(p, r.t + r.h)}</bdi><span>${r.loc[Lang.en ? 0 : 1]}</span><b>فرمجة</b></div>`).join('')}</div>
    <h2>توريد الخرسانة</h2><p class="note"><b>${lr(qTxt(supply(pl).lo, supply(pl).hi))} رحلة خلاطة</b> بسعة ${nf(supply(pl).cap)} م³، والفاصل ${nf(supply(pl).gap)} دقيقة بين كل خلاطة والتي بعدها.</p>
    ${[...Array(pl.n).keys()].map(s => `<h2>بوزشنات الوردية ${s + 1}</h2><div class="pos">${POS.filter(x => !(x.slab && !hasFin(p))).map(x => `<label>${x.ar}<input id="f-staff-${s}-${x.k}" data-m="staff.${s}.${x.k}" inputmode="numeric" value="${esc(p.staff?.[s]?.[x.k] ?? '')}" placeholder="${staff({ ...pl, crew: null, p: { ...p, staff: {} } }, s, x) ?? 'المساحة؟'}"></label>`).join('')}</div>`).join('')}
    <h2>كيف حُسبت العمالة</h2>${[headOf(pl), ...basis(pl)].map(([en, ar]) => `<p class="note">${Lang.en ? '' : `<b>${esc(ar)}</b><br>`}<bdi dir="ltr">${esc(en)}</bdi></p>`).join('')}${hasFin(p) && !num(p.area) ? '<p class="warn">اكتب مساحة الصبة ليُحسب فريق الفرمجة.</p>' : ''}<p class="note">عامل الوصلات يضاف فقط إذا اخترت مواسير. اكتب رقماً لتغيير أي عدد.</p>${btn('go', 'تعديل معدلات عمالة الصب', 'rate', 'l s', 'rates')}`;
}
function plansOf(w) { const P = poursOf(w), bad = P.filter(p => missing(p).length); if (bad.length) setTimeout(() => toast(`لم تخرج خطة ${bad.length} صبة لنقص الكمية أو المضخة`), 100); return P.filter(p => !missing(p).length); }
async function saveFile(blob, filename) {
  if (window.saveNative) return saveNative(blob, filename);
  if (Store.mode === 'device') { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; a.click(); return true; }
  const d = await claude.use('downloads'); if (!d) { toast('التنزيل غير متاح في هذا العرض'); return false; }
  await d.save({ filename, data: blob }); return true;
}
async function excel(tables, name) { toast('جارٍ تجهيز الملف…'); try { if (await saveFile(await xlsxBlob(tables), name + '.xlsx')) toast('الملف جاهز'); } catch (e) { toast(e?.message === 'lib' ? 'تعذر تحميل أداة Excel. تأكد من الاتصال.' : 'لم يتم التنزيل'); } }
Object.assign(ACT, {
  others() { E.others = !E.others; touch(); $('.ck').setAttribute('aria-checked', E.others); },
  async weekpdf(v) {
    const L = await land(), w = curWeek; if (v === 'look') L.draw(tLook(w), 20); if (v === 'book' || v === 'pack') L.draw(tBook(w), 22);
    if (v === 'plans' || v === 'pack') { const P = plansOf(w); if (!P.length && v === 'plans') return; P.forEach(p => L.draw(tPlan(p), 15)); }
    await show(L, { look: 'Lookahead-', book: 'Concrete-Booking-', plans: 'Pouring-Plans-', pack: 'Concrete-Booking-and-Pouring-Plans-' }[v] + w);
  },
  async printweek() { const t = today(), d = Store.list('pours').map(p => p.date).filter(Boolean).sort(), w = satOf(t); curWeek = poursOf(w).length ? w : satOf(d.find(x => x >= t) || d.at(-1) || t); await ACT.weekpdf('pack'); },
  async weekxls() { const w = curWeek; await excel([...(dept === 'pour' ? [] : [tLook(w)]), ...(poursOf(w).length ? [tBook(w)] : []), ...(dept === 'plan' ? [] : plansOf(w).map(tPlan))], 'Concrete-Week-' + w); },
  async planpdf() { flush(); if (missing(E).length) return toast('أدخل ' + missing(E).join(' و')); const L = await land(); L.draw(tPlan(E), 15); await show(L, `Pouring-Plan-${E.date}`); },
  async planxls() { flush(); if (missing(E).length) return toast('أدخل ' + missing(E).join(' و')); await excel([tPlan(E)], `Pouring-Plan-${E.date}`); },
});
