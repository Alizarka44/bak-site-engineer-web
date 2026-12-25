'use strict';
/* الاختصاصات: كل مهندس يختار اختصاصه مرة واحدة ويرى شاشاته فقط */
Object.assign(ICON, { pump: '<path d="M3 18h18M6 18v-6h7v6M13 14h5l2 4M9 12V6l9-2v5"/><circle cx="8" cy="19" r="1.6"/><circle cx="17" cy="19" r="1.6"/>', hat: '<path d="M4 16a8 8 0 0 1 16 0M2 16h20v3H2zM10 8V5h4v3"/>', shield: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5"/>', cube: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>', grid: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>' });
const DEPTS = {
  pour: { ar: 'الصب', en: 'Pouring', ic: 'pump', t: 'جدول الصب والخطط والطباعة وتسجيل الصب الفعلي', nav: [['home', 'الصب', 'pump'], ['week', 'جدول الأسبوع', 'week'], ['pours', 'كل الصبات', 'rep']] },
  qc: { ar: 'الجودة', en: 'QC', ic: 'wir', t: 'طلبات الفحص WIR وطلبات RFI ومكعبات الخرسانة', nav: [['home', 'الجودة', 'wir'], ['inspections', 'الفحص WIR', 'ok'], ['rfis', 'طلبات RFI', 'rep'], ['cubes', 'المكعبات', 'cube']] },
  exec: { ar: 'التنفيذ', en: 'Site Execution', ic: 'hat', t: 'التقرير اليومي والعمالة والملاحظات بالصور', nav: [['home', 'التنفيذ', 'hat'], ['report', 'التقرير', 'rep'], ['snags', 'الملاحظات', 'snag']] },
  plan: { ar: 'التخطيط', en: 'Planning', ic: 'week', t: 'لوك أهيد الأسبوع والعمالة والإنتاجيات', nav: [['home', 'التخطيط', 'week'], ['week', 'اللوك أهيد', 'rep'], ['rates', 'الإنتاجيات', 'rate']] },
  hse: { ar: 'السلامة', en: 'HSE', ic: 'shield', t: 'ملاحظات السلامة بالصور ومتابعة إغلاقها', nav: [['home', 'السلامة', 'shield'], ['snags', 'الملاحظات', 'snag']] },
  all: { ar: 'كل الاختصاصات', en: 'Project Manager', ic: 'grid', t: 'لمدير المشروع: كل الشاشات معاً', nav: [['home', 'اليوم', 'home'], ['week', 'الأسبوع', 'week'], ['report', 'التقرير', 'rep'], ['inspections', 'الطلبات', 'wir'], ['snags', 'الملاحظات', 'snag']] }
};
let dept = ''; try { dept = DEPTS[localStorage.dept] ? localStorage.dept : ''; } catch {}
const FAM = { pour: ['week', 'pours'], act: ['week'], inspection: ['inspections'], rfi: ['rfis', 'inspections'], rfis: ['rfis', 'inspections'], snag: ['snags'], rate: ['rates', 'week'], rates: ['rates', 'week'], pours: ['pours', 'week'], cubes: ['cubes'] };
function navHtml() {
  if (!dept || V === 'depts') return '';
  const n = { inspections: Store.list('wir').filter(w => w.st === 'rej' && !w.redo).length, snags: mySnags().filter(snagLate).length, cubes: cubesDue().filter(c => c.due <= today()).length }, N = DEPTS[dept].nav, on = N.find(x => x[0] === V) || (FAM[V] || []).map(k => N.find(x => x[0] === k)).find(Boolean);
  return N.map(x => `<a href="#${x[0]}" ${x === on ? 'aria-current="page"' : ''}>${ic(x[2])}${x[1]}${n[x[0]] ? `<b>${n[x[0]]}</b>` : ''}</a>`).join('');
}
const mySnags = () => Store.list('snags').filter(s => dept === 'all' || !dept || (s.cat === 'hse') === (dept === 'hse'));

/* ---- الصب الفعلي والمكعبات ---- */
const didPour = p => num(p.done?.q) > 0;
const realRate = p => didPour(p) && num(p.done.h) ? num(p.done.q) / num(p.done.h) / Math.max(1, lens(p).length) : 0;
function cubesDue() {
  return Store.list('pours').filter(p => p.date && num(p.done?.cubes)).flatMap(p => [7, 28].filter(n => !num(p.done['r' + n])).map(n => ({ p, n, due: shift(p.date, n) }))).sort((a, b) => a.due < b.due ? -1 : 1);
}
const doneTxt = p => { const r = realRate(p), plan0 = rateOf(p); return r ? `المعدل الفعلي ${nf(r)} م³ في الساعة لكل مضخة، والمخطط ${nf(plan0)}.` : 'اكتب الكمية والمدة ليظهر معدل الضخ الفعلي.'; };
const doneBox = p => !p.id || p.date > today() ? '' : `<section class="sec"><h2>تسجيل الصب الفعلي</h2><div class="two">${inp('الكمية الفعلية م³', 'done.q', p.done?.q, 'inputmode="decimal"')}${inp('مدة الصب بالساعات', 'done.h', p.done?.h, 'inputmode="decimal"')}</div><div class="two">${inp('الهبوط (سلامب) مم', 'done.slump', p.done?.slump, 'inputmode="decimal"')}${inp('عدد المكعبات', 'done.cubes', p.done?.cubes, 'inputmode="numeric"')}</div><p class="note" id="dn">${doneTxt(p)}</p><p class="note">عند كتابة عدد المكعبات يظهر موعد كسر 7 و28 يوماً عند مهندس الجودة.</p></section>`;
const gradeN = p => num(String(p.grade || '').match(/\d+/)?.[0]);
const cubeTxt = (p, n) => { const r = num(p.done?.['r' + n]), g = gradeN(p); return r && g ? `${Math.round(r / g * 100)}% من ${g}` : ''; };
const dueTag = d => d < today() ? '<span class="tag r">متأخر</span>' : d === today() ? '<span class="tag y">اليوم</span>' : `<span class="tag">${fmt(d, { day: 'numeric', month: 'long' })}</span>`;
const noWir = () => Store.list('pours').filter(p => p.date >= today() && p.date <= shift(today(), 3) && !Store.list('wir').some(w => w.pour === p.id)).sort((a, b) => a.date < b.date ? -1 : 1);

/* ---- الشاشات ---- */
const fig = L => `<div class="fig">${L.map(([n, t]) => `<div><b>${n}</b>${t}</div>`).join('')}</div>`;
const box = (t, items, none) => items.length || none ? `<section class="sec"><div class="hd"><h2>${t}</h2>${items.length ? `<span>${items.length}</span>` : ''}</div>${items.slice(0, 10).join('') || `<p class="note">${none}</p>`}</section>` : '';
const homeAll = VIEWS.home, weekAll = VIEWS.week, pourAll = VIEWS.pour, inspAll = VIEWS.inspections, rfisAll = VIEWS.rfis;
const HOME = {
  pour() {
    const t = today(), P = poursOf(satOf(t)), A = Store.list('pours').filter(p => p.date).sort((a, b) => a.date < b.date ? -1 : 1), bad = A.filter(p => p.date >= t && missing(p).length), rec = A.filter(p => p.date <= t && !didPour(p));
    return `<section class="hero">${fig([[P.length, 'صبات هذا الأسبوع'], [nf(P.reduce((a, p) => a + qMax(p), 0)), 'م³ هذا الأسبوع'], [P.filter(didPour).length, 'صبات مسجلة']])}${A.length ? btn('printweek', 'طباعة جدول الصب والخطط', 'print', 'w') : ''}</section>
      <div class="two">${btn('go', 'إضافة صبة', 'plus', '', 'pour-new')}${btn('go', 'جدول الأسبوع', 'week', 'l', 'week')}</div>
      ${box('صبات اليوم والقادمة', A.filter(p => p.date >= t).map(pItem), 'لا توجد صبات قادمة. أضف صبة.')}
      ${bad.length ? `<div class="warn">${bad.length === 1 ? 'صبة واحدة' : bad.length + ' صبات'} بلا خطة لأن الكمية أو المضخة غير مدخلة.</div>` : ''}
      ${box('سجّل الكمية الفعلية', rec.reverse().map(pItem), '')}`;
  },
  qc() {
    const t = today(), W = Store.list('wir'), F = Store.list('rfi'), C = cubesDue(), late = C.filter(c => c.due <= t), al = [...W.filter(w => w.st === 'rej' && !w.redo), ...W.filter(w => ['draft', 'sent'].includes(w.st) && w.date && w.date <= t)], N = noWir();
    return `<section class="hero">${fig([[W.filter(w => w.st === 'sent').length + F.filter(r => r.st === 'sent').length, 'بانتظار الاستشاري'], [W.filter(w => w.st === 'rej' && !w.redo).length, 'فحص يحتاج إعادة'], [late.length, 'مكعبات حان كسرها']])}${btn('go', 'طلب فحص WIR جديد', 'wir', 'w', 'inspection-new')}</section>
      <div class="two">${btn('go', 'طلب RFI جديد', 'rep', 'l', 'rfi-new')}${btn('go', 'المكعبات', 'cube', 'l', 'cubes')}</div>
      ${box('يحتاج متابعة', al.map(wItem), 'لا يوجد فحص مرفوض أو موعده اليوم.')}
      ${box('صبات قريبة بلا طلب فحص', N.map(p => `<button class="it" data-a="wirfor" data-v="${p.id}"><span><b>${esc(pAr(p))}</b><small>${fmt(p.date)}</small></span><span class="tag y">اطلب الفحص</span></button>`), '')}
      ${box('طلبات RFI بلا رد', F.filter(r => r.st === 'sent').map(rfItem), '')}`;
  },
  exec() {
    const t = today(), r = Store.get('reports', t), S = mySnags(), late = S.filter(snagLate), pl = planOf(t);
    return `<section class="hero">${fig([[total(r?.crew), 'عامل اليوم'], [loadOf([t]).tot[0], 'المطلوب حسب البرنامج'], [S.filter(s => s.st === 'open').length, 'ملاحظة مفتوحة']])}${btn('go', r?.done ? 'تقرير اليوم مكتمل، اعرضه' : progress(r) ? 'أكمل تقرير اليوم' : 'ابدأ تقرير اليوم', r?.done ? 'ok' : 'rep', 'w', 'report-' + t)}</section>
      ${btn('go', 'ملاحظة بالصورة', 'snag', 'l', 'snag-new')}
      ${box('أعمال اليوم من البرنامج', pl.map(({ r: x }) => `<div class="it"><span><b>${esc(WORKS[x.kind][0])}</b><small>${esc([x.zone && 'منطقة ' + x.zone, x.ar].filter(Boolean).join('، '))}</small></span>${x.calc?.daily ? `<span class="rv"><b>${nf(x.calc.daily)}</b>${esc(x.calc.r.unit)}</span>` : x.qty ? `<span class="rv"><b>${lr(x.qty)}</b>م³</span>` : ''}</div>`), 'لا توجد أعمال مجدولة لهذا اليوم.')}
      ${box('ملاحظات متأخرة', late.map(sItem), '')}${homeAll().match(/<section class="sec"><div class="hd"><h2>تقارير آخر 7 أيام[\s\S]*?<\/section>/)?.[0] || ''}`;
  },
  plan() {
    const w = satOf(today()), R = lookRows(w), n = satOf(shift(w, 7)), L = loadOf(weekDays(w));
    return `<section class="hero">${fig([[R.length, 'أعمال هذا الأسبوع'], [lookRows(n).length, 'أعمال الأسبوع القادم'], [Math.max(...L.tot), 'أعلى عمالة في يوم']])}${btn('go', 'افتح لوك أهيد الأسبوع', 'week', 'w', 'week-' + w)}</section>
      <div class="two">${btn('go', 'إضافة نشاط', 'plus', '', 'act-new')}${btn('go', 'الأسبوع القادم', 'next', 'l', 'week-' + n)}</div>${btn('go', 'مكتبة الإنتاجيات', 'rate', 'l', 'rates')}${weekLoad((curWeek = w))}`;
  },
  hse() {
    const S = mySnags(), o = S.filter(s => s.st === 'open').sort((a, b) => snagLate(b) - snagLate(a) || (b.pr === 'h') - (a.pr === 'h'));
    return `<section class="hero">${fig([[o.length, 'ملاحظة مفتوحة'], [o.filter(snagLate).length, 'متأخرة'], [S.filter(s => s.st === 'fixed').length, 'بانتظار الإغلاق']])}${btn('go', 'ملاحظة سلامة بالصورة', 'snag', 'w', 'snag-new')}</section>
      ${box('المفتوحة', o.map(sItem), 'لا توجد ملاحظات سلامة مفتوحة.')}${box('تأكد وأغلق', S.filter(s => s.st === 'fixed').map(sItem), '')}${o.length ? btn('snagpdf', 'تقرير PDF بالملاحظات المفتوحة', 'print', 'l') : ''}`;
  }
};
Object.assign(TITLES, { depts: 'اختر اختصاصك', pours: 'كل الصبات', cubes: 'مكعبات الخرسانة' });
filt.pours = 'next';
Object.assign(VIEWS, {
  depts: () => `<div class="dp">${Object.entries(DEPTS).map(([k, d]) => `<button data-a="dept" data-v="${k}" ${k === dept ? 'aria-current="true"' : ''}>${ic(d.ic)}<span><b>${d.ar} <bdi>${d.en}</bdi></b><small>${d.t}</small></span></button>`).join('')}</div><p class="note">يتذكر التطبيق اختيارك على هذا الجهاز. البيانات مشتركة بين كل الاختصاصات.</p>`,
  home: () => !dept ? VIEWS.depts() : dept === 'all' ? homeAll() : HOME[dept](),
  week() {
    const h = weekAll(), cut = (x, a) => { const i = x.indexOf(a); if (i < 0) return x; const j = x.indexOf('</section>', i) + 10; return x.slice(0, i) + x.slice(j); };
    if (dept !== 'pour' && dept !== 'plan') return h;
    const w = curWeek, P = poursOf(w), R = lookRows(w), top = h.slice(0, h.indexOf('</div>') + 6);
    if (dept === 'pour') return `${top}${P.length ? `<section class="sec"><h2>طباعة وتقديم</h2>${btn('weekpdf', 'طباعة جدول الصب والخطط', 'print', '', 'pack')}<div class="two">${btn('weekpdf', 'جدول الصب فقط', 'print', 'l', 'book')}${btn('weekpdf', 'خطط الصب فقط', 'print', 'l', 'plans')}</div>${btn('weekxls', 'ملف Excel', 'xls', 'l')}</section>` : ''}${btn('go', 'إضافة صبة', 'plus', P.length ? 'l' : '', 'pour-new')}
      <section class="sec"><div class="hd"><h2>الصبات</h2>${P.length ? `<span>${lr(qTxt(P.reduce((a, p) => a + qMin(p), 0), P.reduce((a, p) => a + qMax(p), 0)))} م³</span>` : ''}</div>${P.map(pItem).join('') || '<p class="msg">لا توجد صبات في هذا الأسبوع.</p>'}</section>`;
    return cut(h, '<section class="sec"><h2>طباعة وتقديم').replace('</div>', `</div>${R.length ? `<div class="two">${btn('weekpdf', 'طباعة اللوك أهيد', 'print', '', 'look')}${btn('weekxls', 'ملف Excel', 'xls', 'l')}</div>` : ''}`);
  },
  pour() { return doneBox(E) + pourAll(); },
  inspections: () => dept === 'qc' ? inspAll().replace(reqTabs('inspections'), '') : inspAll(),
  rfis: () => dept === 'qc' ? rfisAll().replace(reqTabs('rfis'), '') : rfisAll(),
  pours() {
    const t = today(), P = Store.list('pours').filter(p => p.date).sort((a, b) => a.date < b.date ? -1 : 1);
    return list('pours', { next: ['القادمة', p => p.date >= t], rec: ['بلا كمية فعلية', p => p.date <= t && !didPour(p)], done: ['المسجلة', didPour], all: ['الكل', () => true] }, P, pItem, p => [pAr(p), pEn(p), p.zone, p.grade, p.date].join(' '), 'إضافة صبة', 'pour-new', 'لا توجد صبات هنا.');
  },
  cubes() {
    const P = Store.list('pours').filter(p => num(p.done?.cubes)).sort((a, b) => a.date < b.date ? 1 : -1), D = new Map(cubesDue().map(c => [c.p.id + c.n, c.due]));
    return `<section class="sec">${P.map(p => `<div class="row"><b>${esc(pAr(p))}</b><small class="note">${fmt(p.date, { day: 'numeric', month: 'long' })}، ${ltr(p.grade || 'بلا رتبة')}، ${num(p.done.cubes)} مكعبات</small><div class="two">${[7, 28].map(n => `<label>نتيجة ${n} يوماً (MPa)<input id="c-${p.id}-${n}" data-cube="${p.id}" data-n28="${n}" inputmode="decimal" value="${esc(p.done['r' + n])}"><span class="cx">${D.has(p.id + n) ? dueTag(D.get(p.id + n)) : `<span class="tag b">${cubeTxt(p, n) || 'مسجلة'}</span>`}</span></label>`).join('')}</div></div>`).join('') || '<p class="msg">لا توجد مكعبات. تظهر هنا عندما يسجل مهندس الصب عدد المكعبات بعد الصبة.</p>'}</section><p class="note">النسبة مقارنة برقم رتبة الخرسانة فقط، وليست حكماً بالقبول. القبول حسب المواصفات.</p>`;
  }
});
Object.assign(ACT, {
  dept(v) { dept = v; try { localStorage.dept = v; } catch {} go('home'); render(); scrollTo(0, 0); },
  wirfor(v) { const p = Store.get('pours', v); preset = { pour: v, type: 'conc', zone: p.zone || '', purpose: 'Pre-Pour Inspection of ' + pEn(p), date: p.date === today() ? p.date : shift(p.date || today(), -1) }; go('inspection-new'); },
  wirpour() { flush(); ACT.wirfor(E.id); }
});
document.addEventListener('change', e => {
  const t = e.target, id = t.dataset.cube; if (!id) return; const p = Store.get('pours', id); if (!p) return;
  p.done['r' + t.dataset.n28] = t.value; Store.put('pours', id, p); render();
});
