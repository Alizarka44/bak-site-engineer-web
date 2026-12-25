'use strict';
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => iso(new Date());
const shift = (s, n) => { const d = day(s); d.setDate(d.getDate() + n); return iso(d); };
const fmt = (s, o = { weekday: 'long', day: 'numeric', month: 'long' }) => s ? new Intl.DateTimeFormat('ar-u-ca-gregory-nu-latn', o).format(day(s)) : '';
const fdt = t => new Intl.DateTimeFormat('ar-u-ca-gregory-nu-latn', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }).format(t);
const num = v => { const n = parseFloat(String(v ?? '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace('٫', '.')); return isFinite(n) ? n : 0; };
const total = o => Object.values(o || {}).reduce((a, b) => a + num(b), 0);
const setup = () => ({ ...SETUP0, ...(Store.get('setup', 'main') || {}) });
// المحاور مثل 3-5 / B-D تُعزل باتجاه اليسار لليمين حتى لا تنقلب أرقامها داخل النص العربي
const ltr = t => String(t ?? '').replace(/[A-Za-z0-9][A-Za-z0-9 \/\-.:+]*[A-Za-z0-9]/g, m => '\u2066' + m + '\u2069');
const place = x => [x.zone && 'منطقة ' + x.zone, x.floor, x.axes && 'محاور ' + ltr(x.axes)].filter(Boolean).join('، ') || 'بدون موقع';
const nextNo = c => Math.max(0, ...Store.list(c).map(x => x.no || 0)) + 1;
const code = (p, x) => `${p}-${String(x.no).padStart(3, '0')}${x.rev ? '-R' + x.rev : ''}`;

let V = 'home', E = null, EC = '', filt = { inspections: 'live', rfis: 'live', snags: 'open' }, q = '', armed = '', pages = null, pdfName = '', saveT = 0, toastT = 0;

function toast(t) { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => e.hidden = true, 3200); }

/* ---------- التنقل ---------- */
function go(h) { if (location.hash === '#' + h) route(); else location.hash = h; }
function route() {
  flush(); armed = ''; pages = null;
  const [v, ...r] = (location.hash.slice(1) || 'home').split('-'), id = r.join('-');
  V = v; q = '';
  if (V === 'report') { const d = /^\d{4}-\d\d-\d\d$/.test(id) ? id : today(); EC = 'reports'; E = blankReport(Store.get('reports', d) || { id: d }); }
  else if (V === 'inspection') { EC = 'wir'; E = Store.get('wir', id); if (!E && id === 'new') E = { id: '', type: '', disc: '', zone: '', floor: '', axes: '', purpose: '', date: '', time: '', checks: {}, st: 'draft', log: [], photos: [], rev: 0, ...preset }; preset = null; }
  else if (V === 'rfi') { EC = 'rfi'; E = Store.get('rfi', id); if (!E && id === 'new') E = { id: '', subject: '', info: '', att: {}, st: 'draft', log: [], photos: [], rev: 0 }; }
  else if (V === 'snag') { EC = 'snags'; E = Store.get('snags', id); if (!E && id === 'new') E = { id: '', title: '', zone: '', floor: '', axes: '', team: '', pr: 'n', due: '', st: 'open', before: [], after: [], log: [], ...(dept === 'hse' ? { cat: 'hse' } : {}) }; }
  else if (V === 'week') { E = null; curWeek = satOf(/^\d{4}-\d\d-\d\d$/.test(id) ? id : curWeek || today()); }
  else if (V === 'pour') { EC = 'pours'; E = Store.get('pours', id); if (E) curWeek = satOf(E.date || today()); else if (id === 'new') { const t = today(), w = curWeek || satOf(t); E = { id: '', type: 'slab', date: t >= w && t <= shift(w, 6) ? t : w, prep: {}, staff: {} }; E.dn = dnDay(E.date); E.start = dnStart(E.dn, E.date); } }
  else if (V === 'act') { EC = 'acts'; E = Store.get('acts', id); if (!E && id === 'new') E = { id: '', kind: 'form', zone: '', nameAr: '', nameEn: '', start: curWeek || today(), finish: '' }; }
  else if (V === 'rate') { EC = 'rates'; E = id === 'new' ? { id: '', kind: rKind === 'pump' ? 'form' : rKind, ar: '', en: '', unit: 'م²', out: '', crew: {}, eq: {} } : rateGet(id); if (E) { delete E.edited; rKind = E.kind; } }
  else if (V === 'depts' || V === 'pours' || V === 'cubes') E = null;
  else if (V === 'setup') { EC = 'setup'; E = { ...setup(), id: 'main' }; }
  else E = null;
  if (['report', 'inspection', 'snag', 'setup', 'pour', 'act', 'rate', 'rfi'].includes(V) && !E) return go(up());
  render(); scrollTo(0, 0);
}
const blankReport = r => ({ weather: '', shift: 'نهاري', crew: {}, equip: {}, works: [], mats: [], delays: [], photos: [], notes: '', done: false, ...r });

/* ---------- الحفظ ---------- */
function touch() { if (!E?.id) return; clearTimeout(saveT); saveT = setTimeout(flush, 600); $('#sv') && ($('#sv').textContent = 'جارٍ الحفظ…'); saveT ||= 1; }
function flush() { if (saveT && E?.id) { clearTimeout(saveT); saveT = 0; Store.put(EC, E.id, E); } saveT = 0; }

/* ---------- قطع الواجهة ---------- */
const tag = (s, k) => `<span class="tag ${s[k]?.[1] || ''}">${s[k]?.[0] || ''}</span>`;
const btn = (a, t, i, c = '', v = '') => `<button class="btn ${c}" data-a="${a}" data-v="${esc(v)}">${i ? ic(i) : ''}${t}</button>`;
const chips = (path, opts, val) => `<div class="chips">${opts.map(o => { const [k, n] = Array.isArray(o) ? o : [o, o]; return `<button data-a="pick" data-p="${path}" data-v="${esc(k)}" aria-pressed="${val === k}">${esc(n)}</button>`; }).join('')}</div>`;
const inp = (l, path, val, x = '') => `<label>${l}<input id="f-${path}" data-m="${path}" value="${esc(val)}" ${x}></label>`;
const area = (l, path, val, ph = '') => `<label>${l}<textarea id="f-${path}" data-m="${path}" placeholder="${ph}">${esc(val)}</textarea></label>`;
const sel = (l, path, val, opts) => `<label>${l}<select id="f-${path}" data-m="${path}"><option value="">اختر</option>${[...new Set([...opts, val].filter(Boolean))].map(o => `<option ${o === val ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>`;
const where = () => { const s = setup(); return `<div class="two">${sel('المنطقة', 'zone', E.zone, s.zones)}${sel('الدور', 'floor', E.floor, s.floors)}</div>${inp('المحاور', 'axes', E.axes, 'placeholder="مثال: 3-5 / B-D" dir="auto"')}`; };
const step = (g, k, n, v) => `<div class="st ${num(v) ? 'on' : ''}" id="st-${g}-${k}">${n}<span><button data-a="step" data-p="${g}.${k}" data-v="1" aria-label="زيادة ${n}">+</button><input id="f-${g}-${k}" data-m="${g}.${k}" data-n="1" inputmode="numeric" value="${num(v) || ''}" placeholder="0" aria-label="عدد ${n}"><button data-a="step" data-p="${g}.${k}" data-v="-1" aria-label="إنقاص ${n}">−</button></span></div>`;
const photos = (path, list) => `${list.length ? `<div class="ph">${list.map((p, i) => `<figure><img data-ph="${esc(p.a ? 'a:' + p.a : 'l:' + p.l)}" alt="${esc(p.cap || 'صورة من الموقع')}"><input id="f-${path}-${i}" data-m="${path}.${i}.cap" value="${esc(p.cap)}" placeholder="وصف الصورة" aria-label="وصف الصورة"><button class="x" data-a="unphoto" data-p="${path}" data-v="${i}">${ic('del')}${armed === path + i ? 'اضغط للتأكيد' : 'حذف'}</button></figure>`).join('')}</div>` : ''}${btn('photo', 'إضافة صور', 'snag', 'l s', path)}`;
const log = l => l?.length ? `<div class="sec"><h2>سجل الحركة</h2><ol class="log">${l.map(x => `<li>${esc(x.s)}${x.n ? ': ' + esc(x.n) : ''}<small>${fdt(x.t)}</small></li>`).join('')}</ol></div>` : '';
const delBtn = () => E.id ? `<button class="x" data-a="del">${ic('del')}${armed === 'del' ? 'اضغط مرة ثانية للحذف النهائي' : 'حذف هذا السجل'}</button>` : '';

function progress(r) {
  if (!r) return 0;
  return [r.weather, total(r.crew), r.works?.some(w => w.act), r.photos?.length].filter(Boolean).length / 4;
}
const snagLate = s => s.st === 'open' && s.due && s.due < today();
const wItem = w => `<button class="it" data-a="go" data-v="inspection-${w.id}"><span><b>${esc(WIR_TYPES[w.type]?.n || 'فحص')}</b><small>${esc(place(w))}</small><small><bdi>${esc(shortNo('wir', w))}</bdi>${w.date ? '، ' + fmt(w.date) : ''}${w.time ? ' ' + esc(w.time) : ''}</small></span>${tag(WST, w.st)}</button>`;
const sItem = s => { const p = s.after?.[0] || s.before?.[0]; return `<button class="it" data-a="go" data-v="snag-${s.id}">${p ? `<img data-ph="${esc(p.a ? 'a:' + p.a : 'l:' + p.l)}" alt="">` : `<i class="noimg">${ic('snag')}</i>`}<span><b>${esc(s.title)}</b><small>${esc(place(s))}${s.team ? '، ' + esc(s.team) : ''}</small>${s.due ? `<small>${snagLate(s) ? 'متأخرة منذ' : 'المطلوب قبل'} ${fmt(s.due, { day: 'numeric', month: 'long' })}</small>` : ''}</span>${snagLate(s) ? '<span class="tag r">متأخرة</span>' : tag(SST, s.st)}</button>`; };

/* ---------- الشاشات ---------- */
const VIEWS = {
  home() {
    const t = today(), r = Store.get('reports', t), W = Store.list('wir'), S = Store.list('snags'), p = progress(r);
    const near = Store.list('pours').filter(x => x.date === t || x.date === shift(t, 1)).sort((a, b) => a.date < b.date ? -1 : 1);
    const alerts = [
      ...W.filter(w => w.st === 'rej' && !w.redo).map(w => [0, wItem(w)]),
      ...S.filter(snagLate).map(s => [1, sItem(s)]),
      ...W.filter(w => (w.st === 'draft' || w.st === 'sent') && w.date && w.date <= t).map(w => [2, wItem(w)]),
      ...S.filter(s => s.st === 'open' && s.pr === 'h' && !snagLate(s)).map(s => [3, sItem(s)])
    ].sort((a, b) => a[0] - b[0]);
    return `<section class="hero"><div class="fig"><div><b>${total(r?.crew)}</b>عامل اليوم</div><div><b>${W.filter(w => w.st === 'sent').length + Store.list('rfi').filter(r => r.st === 'sent').length}</b>طلب بانتظار الرد</div><div><b>${S.filter(s => s.st === 'open').length}</b>ملاحظة مفتوحة</div></div>
      ${btn('go', r?.done ? 'تقرير اليوم مكتمل، اعرضه' : p ? 'أكمل تقرير اليوم' : 'ابدأ تقرير اليوم', r?.done ? 'ok' : 'rep', 'w', 'report-' + t)}</section>
      <div class="two"><button class="act" data-a="go" data-v="inspection-new">${ic('wir')}طلب فحص جديد</button><button class="act" data-a="go" data-v="snag-new">${ic('snag')}ملاحظة بالصورة</button></div>${btn('go', 'طلب معلومات RFI جديد', 'rep', 'l', 'rfi-new')}${Store.list('pours').length ? btn('printweek', 'طباعة جدول الصب الأسبوعي والخطط', 'print') : ''}
      <section class="sec"><div class="hd"><h2>يحتاج متابعة</h2>${alerts.length ? `<span>${alerts.length}</span>` : ''}</div>${alerts.length ? alerts.slice(0, 8).map(a => a[1]).join('') : '<p class="note">لا يوجد فحص مرفوض أو موعد اليوم، ولا ملاحظات متأخرة.</p>'}</section>
      ${near.length ? `<section class="sec"><div class="hd"><h2>صبات اليوم والغد</h2></div>${near.map(pItem).join('')}</section>` : ''}
      <section class="sec"><div class="hd"><h2>تقارير آخر 7 أيام</h2></div><div class="week">${[6, 5, 4, 3, 2, 1, 0].map(n => { const d = shift(t, -n), x = Store.get('reports', d); return `<button data-a="go" data-v="report-${d}" class="${x?.done ? 'ok' : progress(x) ? 'part' : ''} ${n ? '' : 'now'}" aria-label="${fmt(d)}: ${x?.done ? 'مكتمل' : progress(x) ? 'غير مكتمل' : 'لا يوجد'}">${fmt(d, { weekday: 'short' }).replace(/^ال(?!اثن)/, '')}<b>${day(d).getDate()}</b>${x?.done ? 'مكتمل' : progress(x) ? 'ناقص' : 'لا يوجد'}</button>`; }).join('')}</div></section>
      ${setup().project ? '' : `<div class="warn">أدخل اسم المشروع والمناطق والأدوار مرة واحدة لتظهر في كل تقرير.</div>${btn('go', 'إعداد المشروع', 'set', 'l', 'setup')}`}`;
  },
  report() {
    const r = E, prev = Store.list('reports').filter(x => x.id < r.id && total(x.crew)).sort((a, b) => a.id < b.id ? 1 : -1)[0];
    return `<div class="two">${btn('go', 'اليوم السابق', '', 'l s', 'report-' + shift(r.id, -1))}${r.id < today() ? btn('go', 'اليوم التالي', '', 'l s', 'report-' + shift(r.id, 1)) : btn('preview', 'معاينة PDF', '', 'l s')}</div>
      ${r.done ? '<div class="warn">هذا التقرير مُنهى. أي تعديل عليه يُحفظ مباشرة.</div>' : ''}
      <section class="sec"><h2>الطقس والوردية</h2>${chips('weather', WEATHER, r.weather)}${chips('shift', ['نهاري', 'ليلي'], r.shift)}</section>
      <section class="sec"><div class="hd"><h2>العمالة</h2><span id="tot-crew">المجموع ${total(r.crew)}</span></div>${loadOf([r.id]).tot[0] ? `<p class="note">المطلوب حسب البرنامج: ${loadOf([r.id]).tot[0]}</p>` : ''}${prev && !total(r.crew) ? btn('copyprev', `نسخ أعداد ${fmt(prev.id, { weekday: 'long' })} (${total(prev.crew)})`, 'copy', 'l s', prev.id) : ''}<div class="crew">${TRADES.map(([k, n]) => step('crew', k, n, r.crew[k])).join('')}</div></section>
      <section class="sec"><div class="hd"><h2>المعدات</h2><span id="tot-equip">المجموع ${total(r.equip)}</span></div><div class="crew">${EQUIP.map(([k, n]) => step('equip', k, n, r.equip[k])).join('')}</div></section>
      <section class="sec"><h2>الأعمال المنفذة</h2>${r.works.map((w, i) => `<div class="row">${inp('العمل', `works.${i}.act`, w.act, 'placeholder="مثال: صب بلاطة"')}${inp('الموقع', `works.${i}.loc`, w.loc, 'placeholder="المنطقة والدور"')}${inp('المحاور', `works.${i}.ax`, w.ax, 'dir="ltr" placeholder="3-5 / B-D"')}<div class="two">${inp('الكمية', `works.${i}.qty`, w.qty, 'inputmode="decimal"')}${sel('الوحدة', `works.${i}.unit`, w.unit, UNITS)}</div>${workRate(w, i)}<button class="x" data-a="unrow" data-p="works" data-v="${i}">${ic('del')}حذف العمل</button></div>`).join('')}${planOf(r.id).some(({ key, r: x }) => !r.works.some(w => w.k === key || x.kind === 'conc' && w.p === x.pour)) ? btn('addplan', 'أضف أعمال اليوم من البرنامج', 'week', 'l s') : ''}${btn('addrow', 'إضافة عمل', 'plus', 'l s', 'works')}</section>
      <section class="sec"><h2>المواد الواصلة</h2>${r.mats.map((m, i) => `<div class="row">${inp('المادة', `mats.${i}.n`, m.n)}<div class="two">${inp('الكمية', `mats.${i}.qty`, m.qty, 'inputmode="decimal"')}${sel('الوحدة', `mats.${i}.unit`, m.unit, UNITS)}</div><button class="x" data-a="unrow" data-p="mats" data-v="${i}">${ic('del')}حذف المادة</button></div>`).join('')}${btn('addrow', 'إضافة مادة', 'plus', 'l s', 'mats')}</section>
      <section class="sec"><h2>التأخير والعوائق</h2>${r.delays.map((d, i) => `<div class="row"><div class="two">${sel('السبب', `delays.${i}.why`, d.why, DELAYS)}${inp('ساعات التوقف', `delays.${i}.hrs`, d.hrs, 'inputmode="decimal"')}</div>${inp('التفاصيل', `delays.${i}.note`, d.note)}<button class="x" data-a="unrow" data-p="delays" data-v="${i}">${ic('del')}حذف العائق</button></div>`).join('')}${btn('addrow', 'إضافة عائق', 'plus', 'l s', 'delays')}</section>
      <section class="sec"><h2>صور اليوم</h2>${photos('photos', r.photos)}</section>
      <section class="sec">${area('ملاحظات عامة', 'notes', r.notes, 'زيارات، تعليمات، سلامة')}</section>
      ${btn('finish', r.done ? 'عرض التقرير ومشاركته' : 'إنهاء التقرير ومعاينته', 'ok', 'g')}`;
  },
  inspections() {
    const W = Store.list('wir').sort((a, b) => b.no - a.no || (b.rev || 0) - (a.rev || 0)), F = { live: ['الجارية', w => ['draft', 'sent'].includes(w.st) || w.st === 'rej' && !w.redo], done: ['المعتمدة', w => ['ok', 'okc'].includes(w.st)], all: ['الكل', () => true] };
    return list('inspections', F, W, wItem, w => [WIR_TYPES[w.type]?.n, place(w), w.purpose, docNo('wir', w)].join(' '), 'طلب فحص جديد', 'inspection-new', 'لا توجد طلبات فحص هنا.');
  },
  snags() {
    const S = mySnags().sort((a, b) => snagLate(b) - snagLate(a) || b.no - a.no), F = { open: ['المفتوحة', s => s.st === 'open'], fixed: ['بانتظار الإغلاق', s => s.st === 'fixed'], closed: ['المغلقة', s => s.st === 'closed'], all: ['الكل', () => true] };
    return list('snags', F, S, sItem, s => [s.title, place(s), s.team].join(' '), 'ملاحظة جديدة', 'snag-new', 'لا توجد ملاحظات هنا.') + (S.some(s => s.st === 'open') ? btn('snagpdf', 'تقرير PDF بالملاحظات المفتوحة', 'pdf', 'l') : '');
  },
  snag() {
    const s = E;
    return `${s.id ? `<div class="hd"><b><bdi>${esc(code('SN', s))}</bdi></b>${tag(SST, s.st)}</div>` : ''}
      <section class="sec"><h2>الصورة قبل الإصلاح</h2>${photos('before', s.before)}</section>
      <section class="sec">${inp('الملاحظة', 'title', s.title, 'placeholder="مثال: تعشيش في العمود"')}${where()}${sel('الفريق المسؤول', 'team', s.team, TEAMS)}<div class="two">${inp('المطلوب قبل', 'due', s.due, 'type="date"')}<label>الأهمية${chips('pr', [['n', 'عادية'], ['h', 'عاجلة']], s.pr)}</label></div></section>
      ${s.id ? `<section class="sec"><h2>الصورة بعد الإصلاح</h2>${photos('after', s.after)}</section>` : ''}
      ${!s.id ? btn('create', 'حفظ الملاحظة', 'ok') : s.st === 'open' ? btn('snst', 'تم الإصلاح', 'ok', 'g', 'fixed') : s.st === 'fixed' ? `<div class="two">${btn('snst', 'إغلاق', 'ok', 'g', 'closed')}${btn('snst', 'لم تُصلح، أعد فتحها', '', 'l', 'open')}</div>` : btn('snst', 'إعادة فتح', '', 'l', 'open')}
      ${s.id ? wa(snagText(s)) : ''}${log(s.log)}${delBtn()}`;
  },
  setup() {
    return `<section class="sec"><h2>المشروع</h2>${inp('اسم المشروع', 'project', E.project)}${inp('اسم المشروع بالإنجليزي', 'projectEn', E.projectEn, 'dir="ltr"')}${inp('اسم المهندس', 'engineer', E.engineer)}${inp('سطر التوقيع في جدول الصب والخطط', 'sign', E.sign, 'dir="auto" placeholder="الاسم والمنصب"')}</section>
      <section class="sec"><h2>فورم الطلبات</h2>${inp('Submitted By (الاسم في الفورم)', 'submitBy', E.submitBy, 'dir="ltr"')}${inp('بداية الترقيم', 'prefix', E.prefix, 'dir="ltr"')}<div class="two">${inp('آخر رقم WIR مستخدم', 'lastWir', E.lastWir, 'inputmode="numeric"')}${inp('آخر رقم RFI مستخدم', 'lastRfi', E.lastRfi, 'inputmode="numeric"')}</div><p class="note">يبدأ التطبيق من الرقم التالي. راجعه مع ضبط الوثائق.</p></section>
      <section class="sec"><h2>تقسيم الموقع</h2><p class="note">اكتب كل اسم في سطر. هذه القوائم تظهر عند اختيار الموقع.</p>${area('المناطق', 'zones', E.zones.join('\n'))}${area('الأدوار', 'floors', E.floors.join('\n'))}${area('رتب الخرسانة', 'grades', E.grades.join('\n'))}</section>
      ${btn('go', 'مكتبة الإنتاجيات', 'rate', 'l', 'rates')}<p class="note">${Store.mode === 'device' ? 'البيانات محفوظة على هذا الجهاز فقط.' : 'البيانات محفوظة في حسابك وتظهر على أي جهاز تفتح منه هذا الرابط. الحفظ يحتاج اتصالاً بالإنترنت.'}</p>`;
  }
};
function list(k, F, rows, item, text, add, to, none) {
  const n = q.trim(), f = rows.filter(F[filt[k]][1]).filter(x => !n || text(x).toLowerCase().includes(n.toLowerCase()));
  return `${btn('go', add, 'plus', '', to)}<input id="search" type="search" placeholder="بحث بالموقع أو الوصف" aria-label="بحث" value="${esc(q)}"><div class="chips">${Object.entries(F).map(([id, x]) => `<button data-a="filt" data-p="${k}" data-v="${id}" aria-pressed="${filt[k] === id}">${x[0]} (${rows.filter(x[1]).length})</button>`).join('')}</div><section class="sec" id="res">${f.map(item).join('') || `<p class="msg">${none}</p>`}</section>`;
}
const wa = t => `<a class="btn l" href="https://wa.me/?text=${encodeURIComponent(t)}" target="_blank" rel="noopener">${ic('wa')}واتساب</a>`;
const wirText = w => [`طلب فحص ${docNo('wir', w)}${setup().project ? ' - ' + setup().project : ''}`, `العمل: ${WIR_TYPES[w.type].n}`, `الموقع: ${place(w)}`, w.purpose, w.date && `الموعد: ${fmt(w.date)} ${w.time || ''}`, `الحالة: ${WST[w.st][0]}`].filter(Boolean).join('\n');
const snagText = s => [`ملاحظة ${code('SN', s)}${setup().project ? ' - ' + setup().project : ''}`, s.title, `الموقع: ${place(s)}`, s.team && `المسؤول: ${s.team}`, s.due && `المطلوب قبل: ${fmt(s.due)}`, `الحالة: ${SST[s.st][0]}`].filter(Boolean).join('\n');
function repText(r) {
  return [`التقرير اليومي - ${fmt(r.id, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}`, setup().project, `العمالة: ${total(r.crew)} (${TRADES.filter(t => num(r.crew[t[0]])).map(t => `${t[1]} ${num(r.crew[t[0]])}`).join('، ')})`,
    r.works.some(w => w.act) && 'الأعمال:\n' + r.works.filter(w => w.act).map(w => `- ${w.act}${w.loc ? '، ' + w.loc : ''}${w.ax ? '، محاور ' + ltr(w.ax) : ''}${w.qty ? '، ' + w.qty + ' ' + (w.unit || '') : ''}`).join('\n'),
    r.delays.some(d => d.why) && 'العوائق:\n' + r.delays.filter(d => d.why).map(d => `- ${d.why}${d.hrs ? '، ' + d.hrs + ' ساعة' : ''}${d.note ? '، ' + d.note : ''}`).join('\n'), r.notes && 'ملاحظات: ' + r.notes].filter(Boolean).join('\n');
}

const TITLES = { home: 'يوم الموقع', report: 'التقرير اليومي', inspections: 'طلبات الفحص', inspection: 'طلب فحص', snags: 'ملاحظات الموقع', snag: 'ملاحظة', setup: 'إعداد المشروع', week: 'الأسبوع', pour: 'صبة', act: 'نشاط' };
const UP = { depts: 'home', pours: '', cubes: '', report: 'home', inspection: 'inspections', snag: 'snags', setup: 'home', pour: 'week', act: 'week' };
const up = () => UP[V] === 'week' && curWeek ? 'week-' + curWeek : UP[V];
function render() {
  if (!VIEWS[V]) V = 'home';
  const s = setup(), sub = V === 'report' ? fmt(E.id) : V === 'home' ? [s.project, fmt(today())].filter(Boolean).join('، ') : V === 'inspection' && E.type ? WIR_TYPES[E.type].n : s.project;
  $('#top').innerHTML = `<div>${pages ? `<button class="ic" data-a="unpreview" aria-label="رجوع">${ic('back')}</button>` : UP[V] ? `<button class="ic" data-a="go" data-v="${up()}" aria-label="رجوع">${ic('back')}</button>` : ''}<h1>${pages ? 'معاينة' : V === 'home' && !dept ? TITLES.depts : V === 'home' && dept !== 'all' ? DEPTS[dept].ar + ' <bdi>' + DEPTS[dept].en + '</bdi>' : TITLES[V]}<small>${esc(sub)}</small></h1><span id="sv"></span>${V === 'home' && dept ? `<button class="ic" data-a="go" data-v="depts" aria-label="تغيير الاختصاص">${ic('grid')}</button><button class="ic" data-a="go" data-v="setup" aria-label="إعداد المشروع">${ic('set')}</button>` : ''}</div>`;
  const nv = navHtml(); $('#nav').innerHTML = nv; $('#nav').hidden = !nv;
  $('#app').innerHTML = pages ? `${btn('save', 'تنزيل PDF للطباعة', 'print')}<p class="note">افتح الملف بعد التنزيل واضغط طباعة.</p>${''}${V === 'report' ? `<div class="two">${wa(repText(E))}${btn('copy', 'نسخ النص', 'copy', 'l')}</div>` : ''}${pages.map((p, i) => `<img class="pg" src="${p}" alt="صفحة ${i + 1}">`).join('')}` : VIEWS[V]();
  fillPhotos();
}
function fillPhotos() {
  document.querySelectorAll('img[data-ph]').forEach(async m => { const [k, id] = m.dataset.ph.split(':'); try { m.src = await Store.photoUrl({ [k]: id }); } catch {} });
}

/* ---------- الأحداث ---------- */
const setPath = (path, v) => { const k = path.split('.'), l = k.pop(); let o = E; for (const x of k) o = o[x] ??= {}; o[l] = v; };
const getPath = path => path.split('.').reduce((o, k) => o?.[k], E);
const stamp = (s, n) => (E.log ??= []).push({ t: Date.now(), s, ...(n ? { n } : {}) });
const saveNow = () => { saveT ||= 1; flush(); };

const ACT = {
  go: v => go(v),
  pick(v, p) { if (p === 'dn') E.start = dnStart(v, E.date); setPath(p, getPath(p) === v && !['dn', 'pr', 'shift', 'type', 'kind'].includes(p) ? '' : v); if (p === 'kind') E.r = ''; touch(); render(); },
  step(v, p) { const n = Math.max(0, num(getPath(p)) + +v), [g, k] = p.split('.'); setPath(p, n); touch(); $(`#f-${g}-${k}`).value = n || ''; counts(g, k); },
  addrow(v) { E[v].push({}); touch(); render(); const l = document.querySelectorAll(`[data-m^="${v}.${E[v].length - 1}."]`)[0]; l?.focus(); },
  unrow(v, p) { E[p].splice(+v, 1); touch(); render(); },
  copyprev(v) { const r = Store.get('reports', v); E.crew = { ...r.crew }; if (!total(E.equip)) E.equip = { ...r.equip }; touch(); render(); toast('نُسخت الأعداد. عدّل ما تغيّر اليوم.'); },
  photo(v) { const f = $('#pick'); f.value = ''; f.dataset.p = v; f.click(); },
  unphoto(v, p) { if (armed !== p + v) { armed = p + v; return render(); } armed = ''; const [x] = E[p].splice(+v, 1); saveNow(); Store.delPhoto(x); render(); },
  check(v) { E.checks[v] = !E.checks[v]; armed = ''; touch(); const c = WIR_TYPES[E.type].c, n = c.filter((_, i) => E.checks[i]).length; $(`.ck[data-v="${v}"]`).setAttribute('aria-checked', E.checks[v]); $('#ckn').textContent = `${n} من ${c.length}`; $('#ckb').style.width = n / c.length * 100 + '%'; },
  create() {
    if (EC === 'snags' && !E.title.trim()) { $('#f-title').focus(); return toast('اكتب الملاحظة أولاً'); }
    if (EC === 'wir' && !E.zone && !E.floor && !E.axes) { $('#f-zone').focus(); return toast('حدد موقع الفحص أولاً'); }
    if (EC === 'pours' && !E.date) { $('#f-date').focus(); return toast('حدد تاريخ الصبة'); }
    if (EC === 'acts' && (!E.start || !E.finish || E.finish < E.start)) { $('#f-finish').focus(); return toast('حدد بداية ونهاية صحيحة للنشاط'); }
    if (EC === 'rates' && (!E.ar.trim() || !num(E.out) || !E.kind || !E.unit)) { $(E.ar.trim() ? '#f-out' : '#f-ar').focus(); return toast('اكتب اسم البند ووحدته وإنتاجه'); }
    if (EC === 'rfi' && (!E.subject.trim() || !E.info.trim())) { $(E.subject.trim() ? '#f-info' : '#f-subject').focus(); return toast('اكتب الموضوع والمعلومات المطلوبة'); }
    if (['wir', 'rfi'].includes(EC)) { E.sn = num(E.sn) || nextSn(EC); if (Store.list(EC).some(x => snOf(EC, x) === E.sn && (x.rev || 0) === (E.rev || 0))) { $('#f-sn').focus(); return toast('رقم التسلسل مستخدم في طلب آخر'); } }
    E.no = nextNo(EC); E.at = today(); stamp('أُنشئ السجل'); E.id = uid(); saveNow(); toast('تم الحفظ'); if (EC === 'acts' || EC === 'rates') return go(up()); const h = V + '-' + E.id; history.replaceState(null, '', '#' + h); route();
  },
  send() { const c = WIR_TYPES[E.type].c; if (c.some((_, i) => !E.checks[i]) && armed !== 'send') { armed = 'send'; return render(); } armed = ''; E.st = 'sent'; stamp('أُرسل للاستشاري'); saveNow(); render(); },
  snst(v) { E.st = v; stamp({ fixed: 'تم الإصلاح', closed: 'أُغلقت', open: 'أُعيد فتحها' }[v]); saveNow(); render(); },
  del() { if (armed !== 'del') { armed = 'del'; return render(); } const x = E, c = EC; clearTimeout(saveT); saveT = 0; E = null; Store.del(c, x.id); const old = ['wir', 'rfi'].includes(c) && x.rev && Store.list(c).find(w => snOf(c, w) === snOf(c, x) && (w.rev || 0) === x.rev - 1); if (old) Store.put(c, old.id, { ...old, redo: false }); [...(x.photos || []), ...(x.before || []), ...(x.after || [])].forEach(p => Store.delPhoto(p)); toast('حُذف السجل'); go(up()); },
  filt(v, p) { filt[p] = v; render(); },
  finish() { if (!E.done) { if (!total(E.crew) && !E.works.some(w => w.act)) return toast('أدخل العمالة أو الأعمال المنفذة أولاً'); E.done = true; saveNow(); } return ACT.preview(); },
  async preview() { flush(); await show(await repSheet(E), `تقرير-يومي-${E.id}`); },
  async snagpdf() { await show(await snagSheet(), `ملاحظات-مفتوحة-${today()}`); },
  unpreview() { pages = null; render(); },
  retry() { Store.retry(); },
  async copy() { try { await navigator.clipboard.writeText(repText(E)); toast('نُسخ نص التقرير'); } catch { toast('تعذر النسخ في هذا المتصفح'); } },
  async save() {
    toast('جارٍ تجهيز الملف…');
    try {
      if (await saveFile(await pdfBlob(pages), pdfName + '.pdf')) toast('الملف جاهز');
    } catch (e) { toast(e?.message === 'jspdf' ? 'تعذر تحميل أداة PDF. تأكد من الاتصال.' : 'لم يتم التنزيل'); }
  }
};
function counts(g, k) { $(`#st-${g}-${k}`).classList.toggle('on', num(E[g][k]) > 0); $(`#tot-${g}`).textContent = 'المجموع ' + total(E[g]); }

/* ---------- ملفات PDF ---------- */
async function show(sh, name) { const p = sh.end(), n = sh.missing; pages = p; pdfName = name; render(); scrollTo(0, 0); if (n) toast(`تعذر عرض ${n} صورة في الملف`); }
const urls = l => Promise.all((l || []).map(async p => ({ url: await Store.photoUrl(p).catch(() => ''), cap: p.cap || '' })));
async function sheet(t, sub) { try { await Promise.all([document.fonts.load('400 24px "IBM Plex Sans Arabic"', 'أ'), document.fonts.load('700 24px "IBM Plex Sans Arabic"', 'أ')]); } catch {} const s = setup(); return new Sheet(t, [s.project, sub].filter(Boolean).join('  |  '), s.engineer ? 'مهندس الموقع: ' + s.engineer : 'BAK United Contracting'); }
async function repSheet(r) {
  const s = await sheet('التقرير اليومي للموقع', fmt(r.id, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
  s.table([['الطقس', 1], ['الوردية', 1], ['مجموع العمالة', 1], ['مجموع المعدات', 1]], [[r.weather || 'لم يُحدد', r.shift, total(r.crew), total(r.equip)]]);
  const cr = TRADES.filter(t => num(r.crew[t[0]])).map(t => [t[1], num(r.crew[t[0]])]), eq = EQUIP.filter(t => num(r.equip[t[0]])).map(t => [t[1], num(r.equip[t[0]])]);
  if (cr.length || eq.length) { s.head('العمالة والمعدات'); s.table([['العمالة', 3], ['العدد', 1], ['المعدات', 3], ['العدد', 1]], Array.from({ length: Math.max(cr.length, eq.length) }, (_, i) => [...(cr[i] || ['', '']), ...(eq[i] || ['', ''])])); }
  const w = r.works.filter(x => x.act), m = r.mats.filter(x => x.n), d = r.delays.filter(x => x.why || x.note), W = Store.list('wir').filter(x => x.date === r.id || x.at === r.id), S = Store.list('snags').filter(x => x.at === r.id);
  if (w.length) { s.head('الأعمال المنفذة'); s.table([['العمل', 4], ['الموقع', 4], ['الكمية', 2]], w.map(x => [x.act, [x.loc, x.ax && 'محاور ' + x.ax].filter(Boolean).join('، '), [x.qty, x.unit].filter(Boolean).join(' ')])); }
  if (m.length) { s.head('المواد الواصلة'); s.table([['المادة', 6], ['الكمية', 2]], m.map(x => [x.n, [x.qty, x.unit].filter(Boolean).join(' ')])); }
  if (d.length) { s.head('التأخير والعوائق'); s.table([['السبب', 3], ['ساعات التوقف', 2], ['التفاصيل', 5]], d.map(x => [x.why, x.hrs, x.note])); }
  if (W.length) { s.head('طلبات الفحص'); s.table([['الرقم', 2], ['العمل', 3], ['الموقع', 4], ['الحالة', 2]], W.map(x => [shortNo('wir', x), WIR_TYPES[x.type].n, place(x), WST[x.st][0]])); }
  if (S.length) { s.head('ملاحظات سُجلت اليوم'); s.table([['الملاحظة', 4], ['الموقع', 4], ['المسؤول', 2], ['الحالة', 2]], S.map(x => [x.title, place(x), x.team, SST[x.st][0]])); }
  if (r.notes) { s.head('ملاحظات عامة'); s.text(r.notes); }
  if (r.photos.length) { s.head('صور اليوم', 520); await s.photos(await urls(r.photos)); }
  return s;
}
async function snagSheet() {
  const L = mySnags().filter(s => s.st === 'open').sort((a, b) => a.no - b.no), s = await sheet('الملاحظات المفتوحة', `${fmt(today())}  |  العدد ${L.length}`);
  s.table([['الرقم', 2], ['الملاحظة', 4], ['الموقع', 4], ['المسؤول', 2], ['المطلوب قبل', 2]], L.map(x => [code('SN', x), x.title, place(x), x.team, x.due ? fmt(x.due, { day: 'numeric', month: 'long' }) : '']));
  const ph = []; for (const x of L) for (const p of await urls(x.before)) ph.push({ url: p.url, cap: `${code('SN', x)}: ${p.cap || x.title}` });
  if (ph.length) { s.head('الصور', 520); await s.photos(ph); }
  return s;
}

document.addEventListener('click', async e => {
  const b = e.target.closest('[data-a]'); if (!b || !Store.ready && b.dataset.a !== 'retry') return;
  const wait = ['printweek', 'weekpdf', 'weekxls', 'planpdf', 'planxls', 'respdf', 'resxls', 'preview', 'finish', 'formpdf', 'formdoc', 'snagpdf', 'save'].includes(b.dataset.a); if (wait) b.disabled = true;
  try { await ACT[b.dataset.a](b.dataset.v, b.dataset.p); } finally { if (wait) b.disabled = false; }
});
document.addEventListener('input', e => {
  const t = e.target; hot();
  if (t.id === 'search') { q = t.value; const d = document.createElement('div'); d.innerHTML = VIEWS[V](); $('#res').innerHTML = d.querySelector('#res').innerHTML; return fillPhotos(); }
  const p = t.dataset.m; if (!p || !E) return;
  const auto = V === 'pour' && p === 'date' && !E.id && E.dn === dnDay(E.date) && E.start === dnStart(E.dn, E.date);
  if (V === 'setup' && ['zones', 'floors', 'grades'].includes(p)) E[p] = t.value.split('\n').map(x => x.trim()).filter(Boolean); else setPath(p, t.dataset.n ? num(t.value) : t.value);
  if (auto && E.date) { E.dn = dnDay(E.date); E.start = dnStart(E.dn, E.date); touch(); render(); return $('#f-date').focus(); }   // صبة جديدة: الوقت يتبع اليوم
  if (V === 'pour' && !t.closest('#plan')) { $('#plan').innerHTML = planBox(E); prepRefresh(); }
  if (V === 'inspection' || V === 'rfi') formInput(p);
  if (V === 'pour' && $('#dn')) $('#dn').textContent = doneTxt(E);
  if (V === 'act') { if (p === 'r') { touch(); render(); } actCalc(p); }
  if (V === 'report' && p.startsWith('works.')) { const i = p.split('.')[1], n = $('#pr-' + i); if (n) n.textContent = prodTxt(E.works[i]); }
  if (t.dataset.n) counts(...p.split('.'));
  touch();
});
$('#pick').addEventListener('change', async e => {
  const f = [...e.target.files], p = e.target.dataset.p, target = E, coll = EC; let bad = 0; if (!f.length) return;
  for (const [i, x] of f.entries()) { toast(`جارٍ إضافة الصورة ${i + 1} من ${f.length}…`); try { target[p].push(await Store.addPhoto(x)); } catch { bad++; } }
  if (target === E) { saveNow(); render(); } else if (target.id) Store.put(coll, target.id, target);
  toast(bad ? `تعذر حفظ ${bad} صورة. حاول مرة أخرى.` : 'أُضيفت الصور');
});
addEventListener('hashchange', () => Store.ready && route());
addEventListener('pagehide', flush);
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); else if (Store.ready && !E && !pages) render(); });

/* ---------- البدء ---------- */
const hotState = () => ({ hash: location.hash, E, filt });
function hot() { window.claude?.hot?.snapshot?.(hotState); }
Store.onchange = () => { if (!E && !pages && document.activeElement?.id !== 'search') render(); };
Store.onstate = s => { const e = $('#sv'); if (!e) return; if (s === 'failed') { e.innerHTML = '<button class="btn w s" data-a="retry">لم يُحفظ، أعد المحاولة</button>'; } else e.textContent = { saving: 'جارٍ الحفظ…', saved: 'حُفظ', full: 'المساحة ممتلئة', lost: 'انقطع الاتصال' }[s]; if (s === 'saved') setTimeout(() => e.textContent === 'حُفظ' && (e.textContent = ''), 2000); };
async function start(d) {
  const slow = setTimeout(() => $('#app').innerHTML = '<p class="msg">تأخر الاتصال بالبيانات. ستفتح الشاشة عند عودة الاتصال.</p>', 10000);
  try { await Store.open(); clearTimeout(slow); }
  catch (e) { clearTimeout(slow); $('#app').innerHTML = `<p class="msg">${Store.mode === 'none' ? 'سجّل الدخول إلى حسابك لفتح بيانات الموقع.' : 'تعذر فتح مكان الحفظ في هذا المتصفح. جرّب متصفحاً آخر.'}</p>`; return; }
  route();
  if (d?.E && !d.E.id && location.hash === d.hash) { E = d.E; render(); }
  hot();
}
