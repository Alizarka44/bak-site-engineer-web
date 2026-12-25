'use strict';
/* الفورم المعتمد: طلب الفحص WIR وطلب المعلومات RFI، نفس ملفات Word الأصلية وتُملأ خاناتها فقط */
const FORM = {"wir":{"f":{"no":{"x":479.6,"y":117.7,"s":9.0,"b":1,"L":389.8,"R":573.7,"c":1},"date":{"x":167.8,"y":229.9,"s":14.0,"b":0,"L":162.3,"R":299.0},"time":{"x":451.6,"y":229.2,"s":11.0,"b":1,"L":446.2,"R":573.7,"u":1},"loc":{"x":76.8,"y":282.4,"s":11.0,"b":1,"L":36.0,"R":123.4,"c":1,"u":1},"zone":{"x":151.3,"y":282.4,"s":11.0,"b":1,"L":123.4,"R":183.7,"c":1,"u":1},"lot":{"x":203.2,"y":282.4,"s":11.0,"b":1,"L":183.7,"R":227.0,"c":1,"u":1},"block":{"x":259.9,"y":282.4,"s":11.0,"b":1,"L":227.0,"R":299.0,"c":1,"u":1},"bldg":{"x":318.6,"y":282.4,"s":11.0,"b":1,"L":299.0,"R":343.9,"c":1,"u":1},"floor":{"x":373.9,"y":282.4,"s":11.0,"b":1,"L":343.9,"R":407.0,"c":1,"u":1},"axes":{"x":435.6,"y":282.4,"s":11.0,"b":1,"L":407.0,"R":470.0,"c":1,"u":1},"dwg":{"x":520.0,"y":281.8,"s":9.0,"b":1,"L":470.0,"R":573.7,"c":1,"u":1},"p1":{"x":41.0,"y":338.0,"s":11.0,"b":0,"L":36.0,"R":573.7,"u":1},"p2":{"x":41.0,"y":353.4,"s":11.0,"b":0,"L":36.0,"R":573.7,"u":1},"p3":{"x":41.0,"y":373.7,"s":11.0,"b":0,"L":36.0,"R":573.7,"u":1},"by":{"x":105.7,"y":397.1,"s":10.0,"b":1,"L":36.0,"R":261.8},"sdate":{"x":304.4,"y":398.7,"s":16.0,"b":1,"L":261.8,"R":409.4}},"c":[[97.9,187.9,107.3,197.3],[228.2,187.9,237.6,197.3],[325.4,187.9,334.8,197.3],[435.6,187.9,445.0,197.3],[529.6,187.9,538.9,197.3],[81.7,626.0,87.5,631.8],[207.4,626.0,213.1,631.8],[319.3,626.0,325.1,631.8],[414.0,626.0,419.8,631.8],[79.9,645.5,85.7,650.9],[207.4,645.5,212.8,650.9],[319.3,644.8,325.1,650.9],[414.0,645.5,419.4,650.9]]},"rfi":{"f":{"no":{"x":389.9,"y":100.0,"s":9.0,"b":1,"L":384.4,"R":573.8},"spec":{"x":150.1,"y":215.9,"s":11.0,"b":1,"L":144.6,"R":573.8},"subject":{"x":82.9,"y":245.8,"s":11.0,"b":1,"L":36.0,"R":573.7},"i1":{"x":41.0,"y":276.7,"s":11.0,"b":0,"L":36.0,"R":573.7},"i2":{"x":41.0,"y":291.7,"s":11.0,"b":0,"L":36.0,"R":573.7},"i3":{"x":41.0,"y":306.7,"s":11.0,"b":0,"L":36.0,"R":573.7},"i4":{"x":41.0,"y":321.7,"s":11.0,"b":0,"L":36.0,"R":573.7},"i5":{"x":41.0,"y":336.7,"s":11.0,"b":0,"L":36.0,"R":573.7},"i6":{"x":41.0,"y":351.7,"s":11.0,"b":0,"L":36.0,"R":573.7},"i7":{"x":41.0,"y":366.7,"s":11.0,"b":0,"L":36.0,"R":573.7},"i8":{"x":41.0,"y":381.7,"s":11.0,"b":0,"L":36.0,"R":573.7},"by":{"x":116.8,"y":404.8,"s":12.0,"b":1,"L":36.0,"R":573.7,"m":262},"sdate":{"x":296.8,"y":404.8,"s":12.0,"b":1,"L":36.0,"R":573.7,"m":395}},"c":[[97.9,185.8,107.3,195.1],[228.2,185.8,237.6,195.1],[337.7,185.8,347.0,195.5],[456.8,185.8,466.6,195.5],[538.9,186.1,548.3,195.5],[150.1,654.5,159.5,663.8],[297.7,654.5,307.1,663.8],[399.2,654.5,408.6,663.8],[510.8,654.5,520.2,663.8]]}};
Object.assign(SETUP0, { prefix: 'HMP-BAK-AJI-02', lastWir: '1', lastRfi: '15', submitBy: '' });
const AREAS = ['GEN', 'FDN', 'B2F', 'B1F', 'GFL', '01F', '02F', '03F', '04F', '05F', '06F', '07F', '08F', '09F', '10F', 'RFL', 'SIT'], CODES = ['STR', 'ARC', 'MEP', 'CIV', 'HSE', 'COM'];
const FLOORAREA = { 'الأساسات': 'FDN', 'القبو': 'B1F', 'القبو الأول': 'B1F', 'القبو الثاني': 'B2F', 'الأرضي': 'GFL', 'الأول': '01F', 'الثاني': '02F', 'الثالث': '03F', 'الرابع': '04F', 'الخامس': '05F', 'السادس': '06F', 'السابع': '07F', 'الثامن': '08F', 'التاسع': '09F', 'العاشر': '10F', 'السطح': 'RFL', 'الموقع العام': 'SIT' };
const DISC = [['c', 'Civil', 'STR'], ['a', 'Architectural', 'ARC'], ['e', 'Electrical', 'MEP'], ['m', 'Mechanical', 'MEP'], ['o', 'Other', 'HSE']];
const WIR_EN = { rebar: 'Inspection of Steel Reinforcement', form: 'Inspection of Formwork', conc: 'Pre-Pour Inspection', wp: 'Inspection of Waterproofing', block: 'Inspection of Blockwork', fill: 'Inspection of Backfilling and Compaction', mep: 'Inspection of MEP Works', other: '' };
const GSTAT = [['A', 'Approved', 'ok'], ['AAN', 'Approved as Noted', 'okc'], ['R&R', 'Revise, Re-Submit', 'rej'], ['CA', 'Conditional Approval', 'okc'], ['NAR', 'Not Approved, Resubmit', 'rej'], ['R', 'Rejected', 'rej'], ['NFD', 'Need Further Detail', 'rej'], ['NFI', 'Noted for info', 'ok']];
const RST = { draft: ['مسودة', ''], sent: ['بانتظار الاستشاري', 'b'], ok: ['تم الرد', 'g'], rej: ['أُعيد للتوضيح', 'r'] };
const ATT = [['doc', 'Document'], ['sk', 'Sketch / Drawing'], ['test', 'Test Result'], ['oth', 'Other']];

const kindOf = () => EC === 'rfi' ? 'rfi' : 'wir', lastOf = k => num(setup()[k === 'rfi' ? 'lastRfi' : 'lastWir']);
const snOf = (k, d) => num(d.sn) || (d.no ? lastOf(k) + d.no : nextSn(k));
const nextSn = k => Math.max(lastOf(k), ...Store.list(k).map(d => num(d.sn) || (d.no ? lastOf(k) + d.no : 0))) + 1;
const areaOf = d => d.area || FLOORAREA[d.floor] || 'GEN', discOf = d => d.disc || { mep: 'm', block: 'a' }[d.type] || 'c', codeOf = d => d.dcode || DISC.find(x => x[0] === discOf(d))[2];
const p5 = n => String(n).padStart(5, '0'), p2 = n => String(n || 0).padStart(2, '0');
// WIR الأول من غير رقم مراجعة كما في الفورم، وRFI دائماً برقم المراجعة
const docNo = (k, d) => d.official?.trim() || [setup().prefix, k.toUpperCase(), areaOf(d), codeOf(d), p5(snOf(k, d)), ...(k === 'rfi' || d.rev ? [p2(d.rev)] : [])].filter(Boolean).join('-');
const shortNo = (k, d) => `${k.toUpperCase()}-${p5(snOf(k, d))}${d.rev ? '-' + p2(d.rev) : ''}`;
const t12 = t => { if (!t) return ''; const [h, m] = t.split(':').map(Number); return `${p2(h % 12 || 12)}:${p2(m)} ${h < 12 ? 'AM' : 'PM'}`; };

/* ---- تعبئة الخانات ---- */
const mg = document.createElement('canvas').getContext('2d');
const serif = (s, b) => `${b ? 700 : 400} ${s}px FormSerif, "Times New Roman", "IBM Plex Sans Arabic", serif`;
const tw = (t, s, b) => { mg.font = serif(s, b); return mg.measureText(t).width; };
const formFonts = () => Promise.all([400, 700].map(w => document.fonts.load(w + ' 20px FormSerif', 'A'))).catch(() => {});
function wrapTo(t, w, s, b) {
  const out = []; for (const para of String(t || '').trim().split('\n')) { let l = ''; for (const x of para.split(/\s+/)) { const n = l ? l + ' ' + x : x; if (l && tw(n, s, b) > w) { out.push(l); l = x; } else l = n; } out.push(l); } return out;
}
function block(t, max, f) { for (const s of [11, 10.5, 10, 9.5, 9]) { const l = wrapTo(t, f.R - f.x - 6, s, 0); if (l.length <= max) return { l, s, n: l.length }; if (s === 9) return { l: l.slice(0, max), s, n: l.length, over: true }; } }
const infoBlock = d => block(d.info, 8, FORM.rfi.f.i1), purpBlock = d => block(d.purpose, 3, FORM.wir.f.p1);
function values(k, d) {
  const s = setup(), v = { no: docNo(k, d), by: s.submitBy, sdate: dmy(d.sdate || d.at || today()) }, box = DISC.map(x => x[0] === discOf(d)), size = {};
  if (k === 'wir') {
    const b = purpBlock(d), a = areaOf(d); Object.assign(v, { date: dmy(d.date), time: t12(d.time), loc: d.loc, zone: d.zone, lot: d.lot, block: d.block, bldg: d.bldg, floor: d.floor || d.area ? (a === 'GFL' ? 'GF' : a === 'GEN' ? d.floor : a) : '', axes: d.axes, dwg: d.dwg });
    [1, 2, 3].forEach(i => { v['p' + i] = b.l[i - 1] || ''; size['p' + i] = b.s; });
  } else {
    const b = infoBlock(d); Object.assign(v, { spec: d.spec, subject: d.subject }); for (let i = 1; i <= 8; i++) { v['i' + i] = b.l[i - 1] || ''; size['i' + i] = b.s; } box.push(...ATT.map(x => !!d.att?.[x[0]]));
  }
  for (const [n, f] of Object.entries(FORM[k].f)) { v[n] = String(v[n] ?? '').trim(); const w = f.c ? f.R - f.L - 6 : (f.m || f.R) - f.x - 4; let z = size[n] || f.s; while (z > 5.5 && tw(v[n], z, f.b) > w) z -= .5; size[n] = z; }
  return { v, box, size };
}
class FormSheet {
  constructor() { this.pages = []; this.missing = 0; }
  page() { const c = document.createElement('canvas'); c.width = 1654; c.height = 2339; this.pages.push(c); const g = this.g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 1654, 2339); g.scale(1654 / 595.3, 1654 / 595.3); return g; }
  async form(k, d) {
    await formFonts(); const g = this.page(), im = await pic(`forms/form-${k}.png`); if (!im) throw new Error('form'); g.drawImage(im, 0, 0, 595.3, 2339 * 595.3 / 1654);
    const { v, box, size } = values(k, d); g.fillStyle = g.strokeStyle = '#000';
    for (const [n, f] of Object.entries(FORM[k].f)) if (v[n]) { g.font = serif(size[n], f.b); g.direction = /[\u0600-\u06ff]/.test(v[n]) ? 'rtl' : 'ltr'; g.textAlign = 'left'; const w = g.measureText(v[n]).width, x = f.c ? (f.L + f.R - w) / 2 : f.x; g.fillText(v[n], x, f.y); if (f.u) g.fillRect(x, f.y + 1.2, w, .6); }
    g.lineWidth = 1; box.forEach((on, i) => { if (!on) return; const [a, b, c, e] = FORM[k].c[i]; g.beginPath(); g.moveTo(a, b); g.lineTo(c, e); g.moveTo(c, b); g.lineTo(a, e); g.stroke(); });
  }
  async photos(no, list, att = 'A') {                // المرفق: صور الموقع، أربع في الصفحة
    for (let i = 0; i < list.length; i++) {
      if (i % 4 === 0) { const g = this.page(); g.direction = 'ltr'; g.textAlign = 'left'; g.fillStyle = '#C8102E'; g.font = serif(11, 1); g.fillText(`${no} | Att. ${att} - Site Photos`, 40, 818); }
      const g = this.g, x = 40 + (i % 2) * 262, y = 40 + Math.floor(i % 4 / 2) * 385, im = await pic(list[i].url); g.strokeStyle = '#999'; g.lineWidth = .6; g.strokeRect(x, y, 252, 340);
      if (im) { const s = Math.min(248 / im.naturalWidth, 336 / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s; g.drawImage(im, x + 126 - w / 2, y + 170 - h / 2, w, h); } else this.missing++;
      const c = `Photo ${i + 1}${list[i].cap ? ': ' + list[i].cap : ''}`; g.fillStyle = '#000'; g.direction = 'ltr'; g.textAlign = 'left'; wrapTo(c, 250, 10, 0).slice(0, 2).forEach((l, j) => { g.font = serif(10); g.fillText(l, x, y + 354 + j * 13); });
    }
  }
  end() { return this.pages.map(c => c.toDataURL('image/jpeg', .92)); }
}
const pic = async src => { if (!src) return null; const i = new Image(); i.src = src; try { await i.decode(); return i; } catch { return null; } };
async function formDocx(k, d) {
  if (!window.JSZip) await script('lib/jszip.min.js'); await formFonts();
  if (!window.FORMDOC?.[k]) await script(`forms/${k}-docx.js`);
  const z = await JSZip.loadAsync(FORMDOC[k], { base64: true }), { v, box, size } = values(k, d); let x = await z.file('word/document.xml').async('string'), n = 0;
  x = x.replace(/<w:r>(?:(?!<\/w:r>)[\s\S])*?\{\{(\w+)\}\}[\s\S]*?<\/w:r>/g, (m, t) => { const f = FORM[k].f[t]; if (size[t] !== f.s) m = m.replace(/(<w:szC?s? w:val=")\d+/g, `$1${Math.round(size[t] * 2)}`); return m.replace(`{{${t}}}`, () => esc(v[t])); });
  x = x.replace(/<w:checkBox>[\s\S]*?<\/w:checkBox>/g, m => m.replace(/(<w:default w:val=")\d/, `$1${box[n++] ? 1 : 0}`));
  z.file('word/document.xml', x); return z.generateAsync({ type: 'blob', compression: 'DEFLATE', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}

/* ---- الشاشات ---- */
const reqTabs = v => `<div class="chips">${[['inspections', 'طلبات الفحص WIR'], ['rfis', 'طلبات المعلومات RFI']].map(([k, n]) => `<button data-a="go" data-v="${k}" aria-pressed="${v === k}">${n}</button>`).join('')}</div>`;
const rfItem = r => `<button class="it" data-a="go" data-v="rfi-${r.id}"><span><b>${esc(r.subject)}</b><small><bdi>${esc(shortNo('rfi', r))}</bdi>${r.sentAt ? '، أُرسل ' + fmt(r.sentAt, { day: 'numeric', month: 'long' }) : ''}</small></span>${tag(RST, r.st)}</button>`;
const numBox = k => `<section class="sec"><h2>رقم الطلب</h2><p class="docno"><bdi id="docno">${esc(docNo(k, E))}</bdi></p><div class="two">${inp('رقم التسلسل', 'sn', E.sn, `inputmode="numeric" placeholder="${snOf(k, E)}"`)}${sel2('منطقة الترقيم', 'area', E.area, AREAS.map(a => [a, a])).replace('>بدون<', `>تلقائي (${areaOf({ floor: E.floor })})<`)}</div><div class="two">${sel2('رمز التخصص', 'dcode', E.dcode, CODES.map(a => [a, a])).replace('>بدون<', '>تلقائي<')}${inp('تاريخ التقديم', 'sdate', E.sdate || E.at || today(), 'type="date"')}</div><details><summary>كتابة رقم كامل مختلف</summary>${inp('الرقم الكامل', 'official', E.official, 'dir="ltr"')}</details></section>`;
const discBox = () => `<section class="sec"><h2>التخصص</h2><div dir="ltr">${chips('disc', DISC.map(x => [x[0], x[1]]), discOf(E))}</div></section>`;
const lineTxt = (b, max) => b.over ? `النص ${b.n} سطر والفورم يتسع إلى ${max}. اختصره أو ضع التفاصيل في مرفق.` : `${b.l[0] ? b.n : 0} من ${max} أسطر في الفورم`;
const fileBtns = k => `<div class="two">${btn('formpdf', 'الفورم PDF', 'pdf', 'l', k)}${btn('formdoc', 'الفورم Word', 'rep', 'l', k)}</div>`;
Object.assign(TITLES, { rfis: 'طلبات المعلومات', rfi: 'طلب معلومات RFI' }); Object.assign(UP, { rfi: 'rfis' });
const wirList = VIEWS.inspections;
Object.assign(VIEWS, {
  inspections() { return reqTabs('inspections') + wirList(); },
  rfis() {
    const R = Store.list('rfi').sort((a, b) => snOf('rfi', b) - snOf('rfi', a) || (b.rev || 0) - (a.rev || 0)), F = { live: ['الجارية', r => ['draft', 'sent'].includes(r.st) || r.st === 'rej' && !r.redo], done: ['تم الرد', r => r.st === 'ok'], all: ['الكل', () => true] };
    return reqTabs('rfis') + list('rfis', F, R, rfItem, r => [r.subject, r.info, docNo('rfi', r)].join(' '), 'طلب معلومات جديد', 'rfi-new', 'لا توجد طلبات معلومات هنا.');
  },
  inspection() {
    const w = E, T = WIR_TYPES[w.type], n = T ? T.c.filter((_, i) => w.checks[i]).length : 0;
    if (!w.type) return `<section class="sec"><h2>ما العمل المطلوب فحصه؟</h2></section><div class="two">${Object.entries(WIR_TYPES).map(([k, t]) => `<button class="act" data-a="type" data-v="${k}">${t.n}</button>`).join('')}</div>`;
    return `${w.id ? `<div class="hd"><b><bdi>${esc(shortNo('wir', w))}</bdi></b><span class="tag ${WST[w.st][1]}">${WST[w.st][0]}${w.code ? ' ' + ltr(w.code) : ''}</span></div>` : ''}
      <section class="sec"><h2>الموقع والموعد</h2>${where()}${area('الغرض من الفحص بالإنجليزي، كما يظهر في الفورم', 'purpose', w.purpose).replace('<textarea', '<textarea dir="auto"')}<p class="note" id="ln">${lineTxt(purpBlock(w), 3)}</p><div class="two">${inp('تاريخ الفحص', 'date', w.date, 'type="date"')}${inp('الوقت', 'time', w.time, 'type="time"')}</div>
      <details><summary>باقي خانات الموقع في الفورم</summary><div class="two" dir="ltr">${[['LOCATION', 'loc'], ['DWG.', 'dwg'], ['LOT', 'lot'], ['BLOCK', 'block'], ['BLDG', 'bldg']].map(([l, k]) => inp(l, k, w[k])).join('')}</div></details></section>
      ${discBox()}${numBox('wir')}
      ${T.c.length ? `<section class="sec"><div class="hd"><h2>التأكد قبل الطلب</h2><span id="ckn">${n} من ${T.c.length}</span></div><div class="bar"><i id="ckb" style="width:${n / T.c.length * 100}%"></i></div><p class="note">للمهندس فقط، ولا تظهر في الفورم.</p><div>${T.c.map((c, i) => `<button class="ck" role="checkbox" aria-checked="${!!w.checks[i]}" data-a="check" data-v="${i}"><i>${ic('ok')}</i>${c}</button>`).join('')}</div></section>` : ''}
      <section class="sec"><h2>الصور</h2><p class="note">تخرج في صفحة مرفق بعد الفورم.</p>${photos('photos', w.photos)}</section>
      ${!w.id ? btn('create', 'حفظ الطلب', 'ok') : fileBtns('wir') + (w.st === 'draft' ? `${armed === 'send' ? `<div class="warn">بقي ${T.c.length - n} من بنود التأكد غير مكتمل. اضغط مرة ثانية للتسجيل رغم ذلك.</div>` : ''}${btn('send', 'سجّل أنه أُرسل للاستشاري', 'next')}`
        : w.st === 'sent' ? `<section class="sec"><h2>رد الاستشاري</h2>${area('ملاحظات الاستشاري', 'reply', w.reply)}<p class="note">اختر الحالة كما وضعها في الفورم.</p><div class="gs" dir="ltr">${GSTAT.map(([k, t, s]) => `<button data-a="answer" data-v="${esc(k)}" class="tag ${WST[s][1]}"><b>${esc(k)}</b>${t}</button>`).join('')}</div></section>`
        : `${w.reply ? `<section class="sec"><h2>ملاحظات الاستشاري</h2><p>${esc(w.reply)}</p></section>` : ''}${w.st === 'rej' && !w.redo ? btn('redo', 'إعادة الطلب بعد التصحيح', 'copy') : ''}`)}
      ${w.id ? wa(wirText(w)) : ''}${log(w.log)}${delBtn()}`;
  },
  rfi() {
    const r = E;
    return `${r.id ? `<div class="hd"><b><bdi>${esc(shortNo('rfi', r))}</bdi></b>${tag(RST, r.st)}</div>` : ''}
      <section class="sec"><h2>الموضوع والسؤال</h2><p class="note">اكتب بالإنجليزي كما سيظهر في الفورم.</p>${inp('Subject', 'subject', r.subject, 'dir="auto"')}${area('Information Required', 'info', r.info).replace('<textarea', '<textarea dir="auto" rows="8"')}<p class="note" id="ln">${lineTxt(infoBlock(r), 8)}</p></section>
      ${discBox()}<section class="sec">${inp('Other (Specify)', 'spec', r.spec, 'dir="auto"')}${sel('الدور', 'floor', r.floor, setup().floors)}</section>${numBox('rfi')}
      <section class="sec"><h2>نوع المرفقات</h2><div>${ATT.map(([k, n]) => `<button class="ck" role="checkbox" aria-checked="${!!r.att?.[k]}" data-a="att" data-v="${k}"><i>${ic('ok')}</i>${n}</button>`).join('')}</div></section>
      <section class="sec"><h2>الصور</h2><p class="note">تخرج في صفحة مرفق بعد الفورم.</p>${photos('photos', r.photos)}</section>
      ${!r.id ? btn('create', 'حفظ الطلب', 'ok') : fileBtns('rfi') + (r.st === 'draft' ? btn('rfisend', 'سجّل أنه أُرسل للاستشاري', 'next') : r.st === 'sent' ? `<section class="sec"><h2>رد الاستشاري</h2>${area('نص الرد', 'reply', r.reply)}<div class="two">${btn('rfians', 'تم الرد', 'ok', 'g', 'ok')}${btn('rfians', 'أُعيد للتوضيح', '', 'l', 'rej')}</div></section>`
        : `${r.reply ? `<section class="sec"><h2>رد الاستشاري</h2><p>${esc(r.reply)}</p></section>` : ''}${r.st === 'rej' && !r.redo ? btn('redo', 'إصدار مراجعة جديدة', 'copy') : ''}`)}
      ${r.id ? wa([docNo('rfi', r), setup().project, r.subject, 'الحالة: ' + RST[r.st][0]].filter(Boolean).join('\n')) : ''}${log(r.log)}${delBtn()}`;
  }
});
function formInput(p) {                   // تحديث الرقم وعدد الأسطر أثناء الكتابة
  const k = kindOf(), n = $('#docno'), l = $('#ln'); if (n) n.textContent = docNo(k, E);
  if (l && (p === 'purpose' || p === 'info')) { const b = k === 'rfi' ? infoBlock(E) : purpBlock(E); l.textContent = lineTxt(b, k === 'rfi' ? 8 : 3); l.classList.toggle('bad', !!b.over); }
}
const formReady = k => { if ((k === 'rfi' ? infoBlock(E) : purpBlock(E)).over) { toast('النص أطول من مساحة الفورم. اختصره أولاً.'); $(k === 'rfi' ? '#f-info' : '#f-purpose')?.focus(); return false; } return true; };
Object.assign(ACT, {
  type(v) { E.type = v; if (!E.purpose) E.purpose = WIR_EN[v]; render(); },
  att(v) { (E.att ??= {})[v] = !E.att[v]; touch(); $(`.ck[data-v="${v}"]`).setAttribute('aria-checked', E.att[v]); },
  async formpdf(k) { flush(); if (!formReady(k)) return; const s = new FormSheet(); try { await s.form(k, E); } catch { return toast('تعذر فتح الفورم. تأكد من الاتصال.'); } await s.photos(docNo(k, E), await urls(E.photos)); await show(s, docNo(k, E)); },
  async formdoc(k) { flush(); if (!formReady(k)) return; toast('جارٍ تجهيز الملف…'); try { if (await saveFile(await formDocx(k, E), docNo(k, E) + '.docx')) toast('الملف جاهز'); } catch { toast('لم يتم التنزيل'); } },
  answer(v) { const g = GSTAT.find(x => x[0] === v); if (!['A', 'NFI'].includes(v) && !String(E.reply || '').trim()) { $('#f-reply').focus(); return toast('اكتب ملاحظات الاستشاري أولاً'); } E.st = g[2]; E.code = v; stamp('رد الاستشاري: ' + v, E.reply); saveNow(); render(); },
  rfisend() { if (!formReady('rfi')) return; E.st = 'sent'; E.sentAt = today(); stamp('أُرسل للاستشاري'); saveNow(); render(); },
  rfians(v) { if (!String(E.reply || '').trim()) { $('#f-reply').focus(); return toast('اكتب رد الاستشاري أولاً'); } E.st = v; stamp(RST[v][0], E.reply); saveNow(); render(); },
  redo() {
    const o = E, k = kindOf(), n = { ...JSON.parse(JSON.stringify(o)), id: uid(), sn: snOf(k, o), rev: (o.rev || 0) + 1, st: 'draft', checks: {}, date: '', time: '', reply: '', code: '', official: '', sdate: '', sentAt: '', at: today(), log: [], photos: [] };
    o.redo = true; saveNow(); E = n; stamp('إعادة طلب بعد رد الاستشاري', o.reply); saveNow(); go((k === 'rfi' ? 'rfi-' : 'inspection-') + n.id);
  }
});
