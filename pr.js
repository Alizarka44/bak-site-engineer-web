'use strict';
/* طلب شراء: من ملف جدول الحديد (BBS) أو من قائمة الحصر أو فارغ. الحديد يُحسب بالأسياخ 12 م بعد القص. يُحفظ في acts بنوع pr. */
const RBW = { 6: .222, 8: .395, 10: .617, 12: .888, 14: 1.209, 16: 1.579, 18: 1.998, 20: 2.467, 22: 2.985, 25: 3.855, 28: 4.835, 32: 6.316, 40: 9.868 }, rbw = d => RBW[d] || kgm(d);
const prAll = () => Store.list('acts').filter(a => a.kind === 'pr').sort((a, b) => (b.no || 0) - (a.no || 0)), t3 = x => (Math.ceil(x * 1000 - 1e-6) / 1000).toFixed(3);
/* ---- القص: أقل عدد أسياخ 12 م ---- [[طول مم، عدد]] ← [[تكرار، [[طول، عدد]]]] */
function cutBars(P, S = 12000) {
  const run = fill => {
    const D = new Map(), out = []; for (const [l, n] of P) D.set(l, (D.get(l) || 0) + n);
    while (D.size) {
      const K = [...D.keys()].sort((a, b) => b - a), pat = new Map([[K[0], 1]]), left = l => D.get(l) - (pat.get(l) || 0), use = l => pat.set(l, (pat.get(l) || 0) + 1); let r = S - K[0];
      if (fill) {                                                    // أفضل ملء للباقي بدقة 1 سم
        const R = Math.floor(r / 10), best = Array(R + 1).fill(null); best[0] = [];
        for (const l of K) { const w = Math.ceil(l / 10), m = Math.min(left(l), Math.floor(R / w)); for (let c = 0; c < m; c++) for (let x = R; x >= w; x--) if (!best[x] && best[x - w]) best[x] = [...best[x - w], l]; }
        let x = R; while (!best[x]) x--; best[x].forEach(use);
      } else for (const l of K) while (l <= r && left(l) > 0) { use(l); r -= l; }
      const t = Math.min(...[...pat].map(([l, c]) => Math.floor(D.get(l) / c))); out.push([t, [...pat]]);
      for (const [l, c] of pat) { const n = D.get(l) - t * c; n ? D.set(l, n) : D.delete(l); }
    }
    return out;
  }, sum = o => o.reduce((a, x) => a + x[0], 0), a = run(0), b = run(1); return sum(b) < sum(a) ? b : a;
}
/* ---- قراءة ملف جدول الحديد ---- */
const cv = c => { let v = c?.value; if (v && typeof v === 'object') v = v.richText ? v.richText.map(x => x.text).join('') : v.result ?? v.text ?? ''; return v == null ? '' : typeof v === 'object' ? '' : v; };
async function readBBS(file) {
  if (!window.ExcelJS) await script('lib/exceljs.min.js'); const wb = new ExcelJS.Workbook(); await wb.xlsx.load(await file.arrayBuffer());
  const out = { proj: '', pour: '', what: '', rows: [], skip: [], warn: [] };
  for (const ws of wb.worksheets) {
    if (ws.state && ws.state !== 'visible') continue; let H = null, col = {}; const last = Math.min(ws.rowCount, 3000);
    const cells = r => { const o = []; ws.getRow(r).eachCell((c, k) => { if (c.isMerged && c.master !== c) return; const v = cv(c); if (v !== '') o.push([k, v]); }); return o; };
    for (let r = 1; r <= Math.min(last, 30); r++) {
      const C = cells(r); if (H === null) {
        const f = re => C.find(([, v]) => re.test(String(v)))?.[0], d = f(/ø|⌀|\bdia|القطر/i), l = f(/cut.*length|cutting|طول القص|طول السيخ/i);
        if (d && l) { H = r; col = { d, l, n: C.find(([, v]) => /total|العدد الكلي|إجمالي العدد/i.test(v) && !/weight|kg|وزن/i.test(v))?.[0], e: f(/elmt|element.*(no|№)|(no|№).*(element|member)/i), b: f(/(no|№).*bars|عدد الأسياخ/i), m: f(/mark|رمز/i), s: f(/desc|الوصف|العنصر/i), w: f(/weight|وزن/i) }; }
      }
      C.forEach(([, v], i) => { const s = String(v).replace(/\s+/g, ' ').trim(), nx = String(C[i + 1]?.[1] ?? '').trim(); if (!out.proj && /^project\s*:/i.test(s)) out.proj = s.replace(/^project\s*:\s*/i, ''); if (!out.pour && /^pour(ing)?\s*no/i.test(s) && nx) out.pour = nx; if (!out.what && /^structure\s*id/i.test(s) && nx) out.what = nx.replace(/\s+/g, ' '); });
    }
    if (H === null) { out.skip.push(ws.name); continue; }
    for (let r = H + 1; r <= last; r++) {
      const R = ws.getRow(r), g = k => k ? cv(R.getCell(k)) : '', d = num(String(g(col.d)).replace(/[^\d.]/g, '')); let l = num(g(col.l)), n = num(g(col.n)); const eb = num(g(col.e) || 1) * num(g(col.b)); n ||= eb; if (!d || !RBW[d]) continue;
      if (!l || !n) { if (g(col.b) || g(col.n)) out.skip.push(`${ws.name}: ${g(col.m) || r}`); continue; } if (l < 50) l *= 1000;
      if (eb && n !== eb) { const w = num(g(col.w)) / (l / 1000 * rbw(d)), k = Math.abs(w - eb) < Math.abs(w - n) ? eb : n; out.warn.push([ws.name, `${g(col.m) || r} ${String(g(col.s)).trim()}`, d, n, eb, k]); n = k; }   // العدد الكلي يخالف العناصر × الأسياخ: نأخذ ما يوافق الوزن المكتوب
      out.rows.push([ws.name, String(g(col.m)), String(g(col.s)).trim(), d, n, Math.round(l)]);
    }
  }
  return out;
}
// سطور الحديد من الأسياخ: الوزن الصافي، وعدد الأسياخ 12 م، ووزن الشراء
function prSteel(rows, spare = 0) {
  const o = {}; for (const [, , , d, n, l] of rows) { const A = o[d] ||= []; let x = l; for (; x > 12000; x -= 12000) A.push([12000, n]); A.push([x, n]); }
  return Object.keys(o).map(Number).sort((a, b) => a - b).map(d => { const cut = cutBars(o[d]), net = o[d].reduce((a, [l, n]) => a + l * n, 0) / 1e6 * rbw(d), raw = cut.reduce((a, x) => a + x[0], 0), bars = Math.ceil(raw * (1 + spare / 100) - 1e-6); return { d, cut, net, raw, bars, ton: bars * 12 * rbw(d) / 1000 }; });
}
const prLine = s => ({ ar: 'حديد تسليح Ø' + s.d + '، طول 12 م', en: `Deformed rebar Ø${s.d}, 12 m`, qty: t3(s.ton), unit: 'طن', bars: s.bars, net: s.net, d: s.d });
const upq = (k, q) => String(MT[k][3] ? Math.ceil(q - 1e-6) : Math.ceil(q * 10 - 1e-6) / 10), barLn = (d, bars) => prLine({ d, bars, ton: bars * 12 * rbw(d) / 1000, net: 0 });
const PRNO = new Set(['trip', 'dig', 'fwk', 'wpa', 'spoil', 'load', 'flr', 'wls', 'cls', 'b12']);
function prFromMats(L = mShown()) {
  const T = mTotals(L), b = Object.fromEntries(T.filter(r => r[0] === 'b12').map(r => [r[2], r[1]]));
  return T.filter(r => !PRNO.has(r[0])).map(([k, q, sp]) => { const id = { k: k + '|' + (sp || ''), r: k === 'bar' && b[sp] || q }, bars = k === 'bar' && b[sp] ? Math.ceil(b[sp] - 1e-6) : 0, d = +String(sp || '').slice(1); if (k === 'bar') return bars ? { ...barLn(d, bars), ...id } : { ...id, ar: MT.bar[0], en: MT.bar[1], qty: t3(q / 1000), unit: 'طن' }; return { ...id, ar: MT[k][0] + (sp ? ' ' + sp : ''), en: MT[k][1] + (sp ? ' ' + sp : ''), qty: upq(k, q), unit: MT[k][2] }; });
}
const prMake = x => { const id = uid(), n = Math.max(0, ...prAll().map(a => num(String(a.num).replace(/\D/g, '')))) + 1; Store.put('acts', id, { kind: 'pr', no: nextNo('acts'), at: today(), num: 'PR-' + String(n).padStart(3, '0'), date: today(), need: '', proj: setup().projectEn || setup().project || '', loc: '', note: '', spare: '', lines: [], ...x }); return id; }, prNew = x => go('mat-pr-' + prMake(x));
const prGet = () => Store.get('acts', mPage.slice(3)), prCan = a => mMine(a) || Sync1(), prSet = f => { const a = prGet(); if (!a || !prCan(a)) return; const b = structuredClone(a); f(b); Store.put('acts', a.id || mPage.slice(3), b); };
// قائمة الشراء: طلبي المفتوح (cart). تُجمع فيه مواد الحصر، ويُغلق بعد طباعته حتى لا يتغير طلب سُلّم
const prCart = () => prAll().find(a => a.cart && mMine(a)); let cartSig = '';
function prJoin(L, N) {
  for (const n of N) {
    const i = L.findIndex(l => l.k === n.k && l.unit === n.unit), o = L[i], [k] = n.k.split('|'); if (!o) { L.push(n); continue; }
    if (o.r == null) { L[i] = { ...o, qty: String(+(num(o.qty) + num(n.qty)).toFixed(3)) }; continue; }   // كمية عدّلها المهندس بيده: نزيد عليها فقط
    const r = o.r + n.r; L[i] = o.bars ? { ...barLn(n.d, Math.ceil(r - 1e-6)), k: n.k, r } : { ...o, r, qty: k === 'bar' ? t3(r / 1000) : upq(k, r) };
  }
  return L;
}
function prPut(m) {   // m: بند حصر بصيغة M أو سجل محفوظ
  const x = matCalc(m); if (!x) return toast(m.mode === 'q' ? 'اكتب الكمية أولاً' : 'اكتب المقاسات أولاً');
  const N = prFromMats([{ rows: x.R }]); if (!N.length) return toast('لا توجد مواد تُشترى في هذا البند');
  const loc = (m.loc || '').trim(), sig = JSON.stringify([m.id, m.mode, m.v, m.p, m.q, loc]); if (cartSig === sig) { cartSig = ''; return toast('أُضيف من قبل. اضغط مرة ثانية لتكراره.'); } cartSig = sig;
  const c = prCart(); if (!c) prMake({ cart: 1, lines: N, loc }); else { const b = structuredClone(c); prJoin(b.lines, N); if (loc && !String(b.loc).split('، ').includes(loc)) b.loc = [b.loc, loc].filter(Boolean).join('، '); Store.put('acts', c.id, b); }
  toast(`أُضيف إلى قائمة الشراء ${prCart().num}`); render();
}
const cartBtn = () => { const c = prCart(); return c ? btn('go', `افتح قائمة الشراء (${c.lines.length})`, 'rep', 'l', 'mat-pr-' + c.id) : ''; };
const prDone = a => { if (a.cart && mMine(a)) { const b = structuredClone(a); delete b.cart; Store.put('acts', a.id, b); } };
const prTons = a => a.lines.filter(l => l.d).reduce((s, l) => s + num(l.qty), 0), prTot = a => { const L = a.lines.filter(l => l.d), n = L.reduce((s, l) => s + (l.net || 0), 0), t = prTons(a); return L.length ? `<p class="prt">مجموع الحديد: <b>${t.toFixed(3)}</b> <span>طن</span></p>${n ? `<p class="note">الوزن الصافي ${n.toFixed(3)} طن، والفرق بواقي قص ${nf((L.reduce((s, l) => s + (l.net ? num(l.qty) : 0), 0) / n - 1) * 100)}%.</p>` : ''}` : ''; };
/* ---- الشاشات ---- */
const prBtn = () => { const n = prAll().filter(mMine).length; return btn('go', `طلب شراء${n ? ` (${n})` : ''}`, 'rep', 'l', 'mat-pr'); };
function prHome() {
  const L = prAll(), m = mShown().length;
  return `<p class="note">اختر ملف جدول الحديد، فيُحسب عدد الأسياخ المطلوب شراؤها لكل قطر، ثم اطبع الطلب.</p>${btn('prfile', 'من ملف جدول الحديد Excel', 'xls')}${m ? btn('prmat', `من قائمة الحصر (${m})`, 'mat', 'l') : ''}${btn('prnew', 'طلب فارغ', 'plus', 'l')}${cartBtn()}
    ${L.length ? `<div class="hd"><h2>الطلبات</h2><span>${L.length}</span></div>${L.map(a => `<button class="it" data-a="go" data-v="mat-pr-${a.id}"><i class="noimg">${ic('rep')}</i><span><b class="keep">${esc(a.num)}${a.loc ? '، ' + esc(a.loc) : ''}</b><small><span>${dmy(a.date)}</span>${prTons(a) ? ` | <span>${prTons(a).toFixed(1)} طن حديد</span>` : ''}</small></span></button>`).join('')}` : ''}`;
}
function prEdit(a) {
  const ro = prCan(a) ? '' : 'disabled', fi = (l, k, x = '') => `<label>${l}<input id="p-${k}" data-pr="${k}" value="${esc(a[k] ?? '')}" ${x} ${ro}></label>`;
  return `<section class="sec"><div class="two">${fi('رقم الطلب', 'num', 'dir="ltr"')}${fi('تاريخ الطلب', 'date', 'type="date"')}</div>${fi('مطلوب في الموقع بتاريخ', 'need', 'type="date"')}${fi('المشروع', 'proj')}${fi('مكان الاستعمال', 'loc', 'placeholder="مثال: لبشة منطقة C"')}${a.src ? fi('احتياطي أسياخ %', 'spare', 'inputmode="decimal" placeholder="0"') : ''}</section>
    <section class="sec"><h2>المواد المطلوبة</h2><div id="prl">${prLines(a, ro)}</div>${ro ? '' : `<div class="two">${btn('pradd', 'أضف مادة', 'plus', 'l s')}${mMine(a) ? btn('prcart', 'أضف من حصر المواد', 'mat', 'l s') : ''}</div>`}<div id="prt">${prTot(a)}</div></section>
    ${a.warn?.length ? `<section class="sec"><h2>راجع في ملف الحديد</h2>${a.warn.map(w => `<p class="warn"><b class="keep">${esc(w[0])}، ${esc(w[1])}، Ø${w[2]}</b><br><span>العدد الكلي ${nf(w[3])}، والعناصر × الأسياخ ${nf(w[4])}. حُسب ${nf(w[5])}.</span></p>`).join('')}</section>` : ''}
    ${a.src ? `<section class="sec"><details><summary>خطة القص من أسياخ 12 م</summary>${prSteel(a.src, num(a.spare)).map(s => `<h3 class="mg">Ø${s.d}، ${nf(s.raw)} سيخ</h3><div class="bt"><table><tbody>${s.cut.map(([n, P]) => `<tr><td><b>${nf(n)}</b></td><td dir="ltr">${P.map(([l, c]) => `${c} × ${(l / 1000).toFixed(2)}`).join(' + ')} m</td></tr>`).join('')}</tbody></table></div>`).join('')}</details></section>` : ''}
    <section class="sec"><label>ملاحظات<textarea id="p-note" data-pr="note" ${ro}>${esc(a.note)}</textarea></label></section>
    <div class="two">${btn('prpdf', 'طباعة PDF', 'print')}${btn('prxls', 'ملف Excel', 'xls', 'l')}</div>${ro ? '' : `<button class="x" data-a="prdel">${ic('del')}${armed === 'pr' ? 'اضغط للتأكيد' : 'حذف الطلب'}</button>`}`;
}
const PRU = ['طن', 'كجم', 'م³', 'م²', 'م.ط', 'عدد', 'كيس', 'لوح', 'قطعة', 'رول', 'لتر', 'سيخ'];
const prLines = (a, ro) => a.lines.map((l, i) => `<div class="prr"><label>المادة<input data-pl="${i}.ar" value="${esc(Lang.en && l.d ? l.en : l.ar)}" ${ro}></label><div class="g2"><label>الكمية<input data-pl="${i}.qty" inputmode="decimal" value="${esc(l.qty)}" ${ro}></label><label>الوحدة<select data-pl="${i}.unit" ${ro}>${PRU.map(u => `<option value="${u}" ${u === l.unit ? 'selected' : ''}>${u}</option>`).join('')}</select></label></div><div class="prx">${l.bars ? `<span>${nf(l.bars)} سيخ</span>` : '<span></span>'}${ro ? '' : `<button class="x" data-a="prrm" data-v="${i}">${ic('del')}حذف</button>`}</div></div>`).join('') || '<p class="note">لا توجد مواد بعد.</p>';
const matV = VIEWS.mat; VIEWS.mat = () => { if (!mPage.startsWith('pr')) return matV(); const a = mPage !== 'pr' && prGet(); return a?.kind === 'pr' ? prEdit(a) : prHome(); };
const route2 = route; route = function () { const h = location.hash.slice(1); if (!/^mat-pr(-|$)/.test(h)) return route2(); mPage = h.slice(4); UP.mat = mPage === 'pr' ? 'mat' : 'mat-pr'; hKind = ''; open1('mat', '', null); };
document.body.insertAdjacentHTML('beforeend', '<input id="bbsf" type="file" accept=".xlsx,.xlsm,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel.sheet.macroEnabled.12" hidden>');
$('#bbsf').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; if (/\.xls$/i.test(f.name)) return toast('احفظ الملف بصيغة xlsx ثم اختره'); toast('جارٍ قراءة الملف…');
  try { const x = await readBBS(f); if (!x.rows.length) return toast('لم أجد جدول حديد في هذا الملف'); prNew({ ...(x.proj ? { proj: x.proj } : {}), loc: [x.pour, x.what].filter(Boolean).join(' – '), src: x.rows, warn: x.warn, lines: prSteel(x.rows).map(prLine) }); toast(x.skip.length ? `قُرئ ${x.rows.length} سطراً، ولم يُقرأ: ${x.skip.slice(0, 3).join('، ')}` : `قُرئ ${x.rows.length} سطراً من الملف`); }
  catch (er) { toast(er?.message === 'lib' ? 'تعذر تحميل أداة Excel. تأكد من الاتصال.' : 'تعذر فتح الملف'); }
});
document.addEventListener('input', e => {
  const k = e.target.dataset?.pr, l = e.target.dataset?.pl, x = e.target.value; if (V !== 'mat' || !k && !l) return;
  if (k === 'spare') { prSet(a => { a.spare = x; const S = prSteel(a.src, num(x)); a.lines = a.lines.map(o => { const s = o.d && !o.k && S.find(y => y.d === o.d); return s ? prLine(s) : o; }); }); const a = prGet(); $('#prl').innerHTML = prLines(a, ''); $('#prt').innerHTML = prTot(a); return; }
  if (k) return prSet(a => { a[k] = x; }); const [i, f] = l.split('.');
  prSet(a => { const o = a.lines[i]; o[f] = x; if (f === 'ar') o.en = x; if (f !== 'qty') delete o.k; delete o.r; if (f !== 'ar') delete o.bars; }); $('#prt').innerHTML = prTot(prGet());
});
/* ---- الملفات ---- */
function prTabs(a) {
  const unit = u => ({ 'كيس': 'bags', 'لوح': 'sheets', 'قطعة': 'pcs', 'سيخ': 'bars', 'رول': 'rolls', 'لتر': 'L' })[u] || enU(u), steel = a.lines.some(l => l.bars), S = a.src ? prSteel(a.src, num(a.spare)) : [], d8 = x => x ? dmy(x) : '........', st = i => i % 2 ? '#F1F1F1' : '';
  const sub = `PR No.: ${a.num}   |   Date: ${d8(a.date)}   |   Required on site: ${d8(a.need)}`, ton = prTons(a), net = a.lines.reduce((s, l) => s + (l.net || 0), 0), showNet = net > 0;
  const cols = [['No.', 'م', 5], ['Description', 'الوصف', 44], ...(showNet ? [['Net weight (ton)', 'الوزن الصافي طن', 14]] : []), ...(steel ? [['12 m bars', 'أسياخ 12 م', 14]] : []), ['Order quantity', 'كمية الشراء', 16], ['Unit', 'الوحدة', 10]];
  const T = [{ rowH: 48, title: 'PURCHASE REQUEST  |  طلب شراء', sub, sheet: 'Purchase Request', cols, rows: a.lines.map((l, i) => ({ fill: st(i), cells: [String(i + 1), l.en === l.ar ? l.ar : [l.en, l.ar.replace(/Ø\d+/, '\u2066$&\u2069')], ...(showNet ? [l.net ? l.net.toFixed(3) : '–'] : []), ...(steel ? [l.bars ? String(l.bars) : '–'] : []), { t: String(l.qty), bold: 1 }, [unit(l.unit), l.unit]] })),
    ...(ton ? { total: [`Total rebar (ton)  /  إجمالي الحديد طن`, ton.toFixed(3), cols.length - 2] } : {}),
    notes: [...(a.proj ? [[`Project: ${a.proj}`]] : []), ...(a.loc ? [[`For: ${a.loc}`]] : []), ...(showNet ? [['Order quantity is whole 12 m bars after cutting, so it is above the net weight.', 'كمية الشراء بالأسياخ الكاملة 12 م بعد القص، لذلك تزيد عن الوزن الصافي.']] : []), ...(num(a.spare) ? [[`Spare bars included: ${a.spare}%`, `احتياطي أسياخ: ${a.spare}%`]] : []), ...(a.note ? [[a.note]] : [])],
    foot: [['Requested by / طالب الشراء', ['']], ['Project Manager / مدير المشروع', ['']], ['Procurement / المشتريات', ['']]], fh: 90, sign: '' }];
  if (S.length) {
    const D = S.map(s => s.d), N = [...new Set(a.src.map(r => r[0]))], w = (n, d) => a.src.filter(r => r[0] === n && (!d || r[3] === d)).reduce((x, r) => x + r[4] * r[5] / 1e3 * rbw(r[3]), 0), f = x => x ? x.toFixed(1) : '–';
    T.push({ rowH: 34, title: 'NET REBAR WEIGHT BY SCHEDULE (kg)  |  الوزن الصافي حسب الجدول', sub, sheet: 'Weights', cols: [['Schedule', 'الجدول', 26], ...D.map(d => ['Ø' + d, 'كجم', 14]), ['Total', 'المجموع', 16]], rows: [...N.map((n, i) => ({ fill: st(i), cells: [n, ...D.map(d => f(w(n, d))), { t: f(w(n)), bold: 1 }] })), { fill: '#F6E6E9', cells: [{ t: 'Total', bold: 1 }, ...D.map(d => ({ t: f(N.reduce((x, n) => x + w(n, d), 0)), bold: 1 })), { t: f(N.reduce((x, n) => x + w(n), 0)), bold: 1 }] }], notes: [], sign: '' });
    let i = 0; T.push({ rowH: 30, title: 'CUTTING PLAN FROM 12 m BARS  |  خطة القص من أسياخ 12 م', sub, sheet: 'Cutting plan', cols: [['Dia.', 'القطر', 9], ['Bars', 'عدد الأسياخ', 12], ['Cut each bar into (m)', 'قص كل سيخ إلى (م)', 56], ['Remnant m', 'الباقي م', 12]], rows: S.flatMap((s, k) => s.cut.map(([n, P]) => ({ fill: st(k), cells: ['Ø' + s.d, { t: String(n), bold: 1 }, P.map(([l, c]) => `${c} × ${(l / 1000).toFixed(2)}`).join('  +  '), ((12000 - P.reduce((x, [l, c]) => x + l * c, 0)) / 1000).toFixed(2)] }))), notes: [], sign: '' });
  }
  return T;
}
Object.assign(ACT, {
  prfile() { $('#bbsf').click(); }, prnew() { prNew({}); }, prmat() { prNew({ lines: prFromMats() }); },
  matpr(v) { const a = v && Store.get('acts', v); prPut(a ? { ...a, id: a.it } : M); },
  prcart() { const a = prGet(), o = prCart(); if (o && o.id !== a.id) prDone(o); prSet(b => { b.cart = 1; }); cartSig = ''; go('mat'); toast(`ما تضيفه الآن يدخل في الطلب ${a.num}`); },
  pradd() { prSet(a => a.lines.push({ ar: '', en: '', qty: '', unit: 'عدد' })); render(); },
  prrm(v) { prSet(a => a.lines.splice(+v, 1)); render(); },
  prdel() { if (armed !== 'pr') { armed = 'pr'; return render(); } armed = ''; Store.del('acts', mPage.slice(3)); go('mat-pr'); },
  async prpdf() { const a = prGet(); if (!a?.lines.length) return toast('أضف مادة أولاً'); const L = await land(); prTabs(a).forEach((t, i) => L.draw(t, i ? 17 : 21)); await show(L, a.num + '-' + a.date); prDone(prGet()); },
  async prxls() { const a = prGet(); if (!a?.lines.length) return toast('أضف مادة أولاً'); await excel(prTabs(a), a.num + '-' + a.date); prDone(prGet()); }
});
