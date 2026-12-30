'use strict';
/* حصر المواد: تختار العمل، تكتب المقاسات أو الكمية، فتخرج كميات المواد. ثم قائمة حصر بمجموع كل مادة، PDF وExcel. */
// المادة: عربي، إنجليزي، الوحدة، 1 = يُقرّب لأعلى (قطع وأكياس)
const MT = {
  dig: ['حفر', 'Excavation', 'م³'], bln: ['خرسانة نظافة', 'Blinding concrete', 'م³'], conc: ['خرسانة جاهزة', 'Ready-mix concrete', 'م³'], trip: ['رحلات خلاطة', 'Truck mixer trips', 'رحلة', 1], cem: ['أسمنت، كيس 50 كجم', 'Cement, 50 kg bags', 'كيس', 1], sand: ['رمل', 'Sand', 'م³'], grav: ['بحص', 'Aggregate', 'م³'],
  fwk: ['مساحة الشدة', 'Formwork area', 'م²'], ply: ['ألواح بلايوود 1.22×2.44', 'Plywood sheets 1.22×2.44', 'لوح', 1], prop: ['قوائم تدعيم', 'Shoring props', 'قطعة', 1],
  bar: ['حديد تسليح', 'Rebar', 'كجم'], b12: ['أسياخ 12 متر', '12 m bars', 'سيخ', 1], wire: ['سلك رباط', 'Tying wire', 'كجم'],
  wpa: ['مساحة العزل', 'Waterproofing area', 'م²'], mem: ['رولات ميمبرين 1×10 م', 'Membrane rolls 1×10 m', 'رول', 1], prim: ['برايمر بيتومين', 'Bitumen primer', 'لتر'], bit: ['دهان بيتومين', 'Bitumen coating', 'لتر'], prot: ['ألواح حماية', 'Protection boards', 'لوح', 1],
  blk: ['قطع بلوك', 'Blocks', 'قطعة', 1], hor: ['بلوك هوردي', 'Hollow (hourdi) blocks', 'قطعة', 1], flr: ['مساحة الأرضية', 'Floor area', 'م²'], wls: ['مساحة الحوائط', 'Wall area', 'م²'], cls: ['مساحة السقف', 'Ceiling area', 'م²'], tile: ['بلاط', 'Tiles', 'قطعة', 1], mar: ['رخام', 'Marble', 'م²'], adh: ['لاصق بلاط، كيس', 'Tile adhesive, bags', 'كيس', 1], grt: ['ترويبة', 'Tile grout', 'كجم'], skt: ['وزرة', 'Skirting', 'م.ط'],
  put: ['معجون', 'Putty', 'لتر'], pri: ['برايمر دهان', 'Paint primer', 'لتر'], pnt: ['دهان نهائي', 'Finish paint', 'لتر'],
  ct: ['بلاطات سقف 60×60', 'Ceiling tiles 60×60', 'قطعة', 1], mt: ['قطاع رئيسي', 'Main runner', 'م.ط'], c12: ['قطاع عرضي 1200', 'Cross tee 1200', 'م.ط'], c6: ['قطاع عرضي 600', 'Cross tee 600', 'م.ط'], hang: ['علاقات', 'Hangers', 'قطعة', 1], ang: ['زاوية جدار', 'Wall angle', 'م.ط'], gyp: ['ألواح جبس 1.2×2.4', 'Gypsum boards 1.2×2.4', 'لوح', 1],
  wood: ['ألواح أرضيات خشب', 'Wood flooring', 'م²'], und: ['طبقة تحت الخشب', 'Underlay', 'م²'],
  spoil: ['ناتج الحفر بعد الانتفاش', 'Spoil after bulking', 'م³'], fill: ['مادة ردم مفككة', 'Loose fill material', 'م³'], load: ['حمولات قلاب', 'Dump truck loads', 'حمولة', 1],
  base: ['طبقة أساس', 'Aggregate base', 'طن'], asp: ['أسفلت', 'Asphalt', 'طن'], mc: ['رش MC', 'Prime coat MC', 'لتر'], rc: ['رش RC', 'Tack coat RC', 'لتر'], pipe: ['مواسير', 'Pipes', 'قطعة', 1]
};
// الخانات: [المفتاح، عربي، إنجليزي، القيمة الأولى، تقدير؟]
const F_ = {
  L: ['الطول م', 'Length m'], W: ['العرض م', 'Width m'], H: ['الارتفاع م', 'Height m'], T: ['السماكة سم', 'Thickness cm'], a: ['العرض سم', 'Width cm'], b: ['العمق سم', 'Depth cm'], N: ['العدد', 'Number', '1'], O: ['مساحة الفتحات م²', 'Openings m²', '0'], D: ['قطر السيخ مم', 'Bar diameter mm', '16'], dia: ['القطر سم', 'Diameter cm'], S: ['المسافة سم', 'Spacing cm']
};
const lay = v => v.L * v.W * v.N, wal = v => Math.max(0, v.L * v.H * v.N - v.O), wst = (x, w) => x * (1 + w / 100), kgm = d => d * d / 162;
const Wst = n => ['w', 'الهدر %', 'Waste %', n, 1], Trk = () => ['cap', 'سعة الخلاطة م³', 'Truck capacity m³', String(num(rateGet('trk')?.out) || 10)], Tip = ['tip', 'سعة القلاب م³', 'Dump truck capacity m³', '18', 1], Blk = n => ['blk', 'نسبة الانتفاش %', 'Bulking %', n];
const Mix = n => ['mix', 'خلطة المونة: رمل لكل 1 أسمنت', 'Mortar mix: sand per 1 cement', n, 1], Dry = ['dry', 'معامل الحجم الجاف', 'Dry volume factor', '1.33', 1];
const mortar = (V, p) => { const d = V * p.dry / (1 + p.mix); return [['cem', d * 1440 / 50], ['sand', d * p.mix]]; };           // كثافة الأسمنت 1440 كجم/م³
const ready = (Q, p) => { const q = wst(Q, p.w); return [['conc', q], ['trip', q / p.cap]]; }, plyw = (Q, p) => [['ply', wst(Q, p.w) / (1.22 * 2.44) / p.use], ...(p.sp ? [['prop', Q / (p.sp * p.sp)]] : [])];
const steel = (kg, p, d) => { const q = wst(kg, p.w); return [['bar', q, d ? 'Ø' + d : ''], ...(d ? [['b12', q / (12 * kgm(d)), 'Ø' + d]] : [])]; };
// تراكب وتماسك، ضعف القطر، خرسانة 35 ميجا: [تماسك سفلي وعمودي، تراكب سفلي وعمودي، تراكب علوي]
const LAPS = d => d < 20 ? [37, 48, 62] : [46, 60, 78];
const lapd = (L, p, d, top) => L + Math.max(0, Math.ceil(L / 12 - 1e-9) - 1) * (p.lap < 0 ? LAPS(d)[top ? 2 : 1] : p.lap) * d / 1000;                                             // تراكب لكل وصلة إذا زاد الطول عن 12 م
const Use = ['use', 'عدد مرات استعمال اللوح', 'Uses per sheet', '1'], Sp = ['sp', 'مسافة القوائم م، من مخطط الشدة', 'Prop spacing m, from the formwork drawing', ''], Lap = ['lap', 'طول التراكب، ضعف القطر', 'Lap length, × diameter', ''];
const grout = (Q, p) => Q * (p.tl * 10 + p.tw * 10) / (p.tl * 10 * p.tw * 10) * p.tt * p.j * 1.6;                                       // معادلة ورقة بيانات Mapei
const TileP = [['tl', 'طول البلاطة سم', 'Tile length cm', '60'], ['tw', 'عرض البلاطة سم', 'Tile width cm', '60'], ['tt', 'سماكة البلاطة مم', 'Tile thickness mm', '10'], ['j', 'عرض الفاصل مم', 'Joint width mm', '3']], tileQ = (Q, p) => [['tile', wst(Q, p.w) / (p.tl * p.tw / 1e4), `${p.tl}×${p.tw}`], ['adh', wst(Q * p.ad, 0) / p.bag, `${p.bag} kg`], ['grt', wst(grout(Q, p), p.w)]], AdhP = [['ad', 'لاصق كجم لكل م²', 'Adhesive kg per m²', '5', 1], ['bag', 'وزن كيس اللاصق كجم', 'Adhesive bag kg', '20']];
const roof = (Q, p) => { const net = (1 - p.sl / 100) * (10 - p.el / 100); return [['mem', wst(Q, p.w) * p.lay / net], ['prim', wst(Q, p.w) / p.pc]]; }, RoofP = [['lay', 'عدد الطبقات', 'Layers', '1'], ['sl', 'التراكب الجانبي سم', 'Side lap cm', '10'], ['el', 'تراكب النهاية سم', 'End lap cm', '15'], ['pc', 'البرايمر م² لكل لتر', 'Primer m² per litre', '5'], Wst('5')];
const S_ = {
  geo: ['من المقاسات مباشرة. نسبة الهدر تقدير، عدّلها حسب موقعك.', 'Straight from the dimensions. The waste is an estimate, change it for your site.'],
  reb: ['الشراء بأسياخ 12 م كاملة بعد القص. التراكب من جدول الحديد لخرسانة 35 ميجا إذا تركت خانته فارغة. الأصل جدول الحديد في المخطط.', 'Bought as whole 12 m bars after cutting. A blank lap uses the rebar table for 35 MPa concrete. The bar schedule on the drawings governs.'],
  mem: ['مقاس الرول والتراكب من ورقة بيانات Sika وPolybit، والبرايمر 4 إلى 6 م² لكل لتر من Polybit.', 'Roll size and laps from Sika and Polybit data sheets. Primer 4 to 6 m² per litre from Polybit.'],
  bit: ['التغطية 2 إلى 4 م² لكل لتر للوجه، من ورقة بيانات Polybit Polycoat RBE.', 'Coverage 2 to 4 m² per litre per coat, from the Polybit Polycoat RBE data sheet.'],
  mor: ['الأسمنت 1440 كجم لكل م³. الخلطة ومعامل الحجم والهدر تقدير، والأصل المواصفات.', 'Cement 1440 kg per m³. Mix, volume factor and waste are estimates; the specification governs.'],
  blk: ['كيس أسمنت لكل 5 م² من البلوك وهدر 10%، من ملف الحصر الذي أرسله مدير المشروع. الخلطة تقدير.', 'One cement bag per 5 m² of blockwork and 10% waste, from the project manager\'s take-off file. The mix is an estimate.'],
  elm: ['أطوال الأسياخ والزيادات من ملف الحصر الذي أرسله مدير المشروع، والهدر تقدير. الأصل جدول الحديد في المخطط.', 'Bar lengths and allowances from the project manager\'s take-off file. Waste is an estimate; the bar schedule on the drawings governs.'],
  til: ['الترويبة بمعادلة Mapei. كمية اللاصق تقدير وتختلف حسب المنتج والمشط، فراجع ورقة بيانات المنتج.', 'Grout by the Mapei formula. Adhesive is an estimate that depends on the product and trowel, so check the product data sheet.'],
  pnt: ['التغطية متوسط أوراق بيانات Jotun: برايمر 7 إلى 9، معجون 4 إلى 6، دهان 6.4 إلى 11.7 م² لكل لتر.', 'Coverage is the middle of the Jotun data sheets: primer 7 to 9, putty 4 to 6, paint 6.4 to 11.7 m² per litre.'],
  cei: ['معدلات القطاعات والعلاقات من دليل Rockfon T24 لمقاس 60×60.', 'Grid and hanger rates from the Rockfon T24 guide for a 600×600 module.'],
  ear: ['الانتفاش المعتاد: رمل وتربة 20 إلى 30%، طين 20 إلى 40%، صخر 40 إلى 80%.', 'Usual bulking: sand and soil 20 to 30%, clay 20 to 40%, rock 40 to 80%.'],
  asp: ['الكثافات ومعدلات الرش من جدول الإدارة الفيدرالية للطرق الأمريكية FHWA. الأصل تصميم الخلطة والمواصفات.', 'Densities and spray rates from the US FHWA estimating table. The mix design and specification govern.']
};
// [القسم، عربي، إنجليزي، وحدة الكمية، المقاسات، حساب الكمية، المعدلات، حساب المواد، المصدر]
const MATS = {
  conS: ['conc', 'بلاطة أو لبشة', 'Slab or raft', 'م³', 'L W T N', v => lay(v) * v.T / 100, () => [Wst('3'), Trk()], ready, 'geo'],
  conF: ['conc', 'قواعد', 'Footings', 'م³', 'L W H N', v => lay(v) * v.H, () => [Wst('3'), Trk()], ready, 'geo'],
  conC: ['conc', 'أعمدة', 'Columns', 'م³', 'a b H N', v => v.a * v.b / 1e4 * v.H * v.N, () => [Wst('3'), Trk()], ready, 'geo'],
  conW: ['conc', 'جدران', 'Walls', 'م³', 'L H T N O', v => wal(v) * v.T / 100, () => [Wst('3'), Trk()], ready, 'geo'],
  conB: ['conc', 'كمرات', 'Beams', 'م³', 'a b L N', v => v.a * v.b / 1e4 * v.L * v.N, () => [Wst('3'), Trk()], ready, 'geo'],
  conM: ['conc', 'خرسانة خلط موقع', 'Site-mixed concrete', 'م³', 'L W T N', v => lay(v) * v.T / 100, () => [['ce', 'أسمنت كجم لكل م³', 'Cement kg per m³', '350', 1], ['sa', 'رمل م³ لكل م³', 'Sand m³ per m³', '0.4', 1], ['gr', 'بحص م³ لكل م³', 'Aggregate m³ per m³', '0.8', 1], Wst('5')], (Q, p) => { const q = wst(Q, p.w); return [['cem', q * p.ce / 50], ['sand', q * p.sa], ['grav', q * p.gr]]; }, 'mor'],
  frmS: ['form', 'شدة بلاطات', 'Slab formwork', 'م²', 'L W N', lay, () => [Wst('10'), Use, Sp], plyw, 'geo'],
  frmC: ['form', 'شدة أعمدة', 'Column formwork', 'م²', 'a b H N', v => 2 * (v.a + v.b) / 100 * v.H * v.N, () => [Wst('10'), Use], plyw, 'geo'],
  frmW: ['form', 'شدة جدران، وجهان', 'Wall formwork, 2 faces', 'م²', 'L H N O', v => 2 * wal(v), () => [Wst('10'), Use], plyw, 'geo'],
  frmB: ['form', 'شدة كمرات', 'Beam formwork', 'م²', 'a b L N', v => (v.a + 2 * v.b) / 100 * v.L * v.N, () => [Wst('10'), Use], plyw, 'geo'],
  frmF: ['form', 'شدة قواعد', 'Footing formwork', 'م²', 'L W H N', v => 2 * (v.L + v.W) * v.H * v.N, () => [Wst('10'), Use], plyw, 'geo'],
  rebK: ['rebar', 'حديد من كمية الخرسانة', 'Rebar from concrete quantity', 'كجم', 'V K', v => v.V * v.K, () => [Wst('5')], (Q, p) => steel(Q, p, 0), 'reb'],
  wpfN: ['wp', 'خرسانة نظافة', 'Blinding concrete', 'م³', 'L W T N', v => lay(v) * v.T / 100, () => [Wst('5'), Trk()], ready, 'geo'],
  wpfM: ['wp', 'ميمبرين أفقي', 'Membrane, horizontal', 'م²', 'L W N', lay, () => RoofP, roof, 'mem'],
  wpfV: ['wp', 'ميمبرين رأسي', 'Membrane, vertical', 'م²', 'L H N O', wal, () => RoofP, roof, 'mem'],
  wpfB: ['wp', 'دهان بيتومين', 'Bitumen coating', 'م²', 'L H N O', wal, () => [['cts', 'عدد الأوجه', 'Coats', '2'], ['cv', 'التغطية م² لكل لتر', 'Coverage m² per litre', '3'], Wst('5')], (Q, p) => [['bit', wst(Q, p.w) * p.cts / p.cv]], 'bit'],
  wpfP: ['wp', 'ألواح حماية العزل', 'Protection boards', 'م²', 'L W N', lay, () => [['pl', 'طول اللوح م', 'Board length m', '2'], ['pw', 'عرض اللوح م', 'Board width m', '1'], Wst('5')], (Q, p) => [['prot', wst(Q, p.w) / (p.pl * p.pw), `${p.pl}×${p.pw}`]], 'geo'],
  blkB: ['block', 'جدار بلوك', 'Block wall', 'م²', 'L H N O', wal, () => [['bl', 'طول البلوكة سم، مع الفاصل', 'Block length cm, with joint', '40'], ['bh', 'ارتفاع البلوكة سم، مع الفاصل', 'Block height cm, with joint', '20'], ['bt', 'سماكة البلوكة سم', 'Block thickness cm', '20'], ['cb', 'م² لكل كيس أسمنت', 'm² per cement bag', '5'], Mix('4'), Wst('10')], (Q, p) => { const c = wst(Q / p.cb, p.w); return [['blk', wst(Q / (p.bl * p.bh / 1e4), p.w), `${p.bl}×${p.bh}×${p.bt}`], ['cem', c], ['sand', c * 50 / 1440 * p.mix]]; }, 'blk'],
  plsW: ['plas', 'بياض أسمنتي', 'Cement plaster', 'م²', 'L H N O', wal, () => [['th', 'سماكة البياض مم', 'Plaster thickness mm', '20', 1], Mix('4'), Dry, Wst('10')], (Q, p) => mortar(wst(Q * p.th / 1000, p.w), p), 'mor'],
  plsS: ['plas', 'طرطشة', 'Spatter dash', 'م²', 'L H N O', wal, () => [['th', 'سماكة الطرطشة مم', 'Spatter thickness mm', '5', 1], Mix('2'), Dry, Wst('10')], (Q, p) => mortar(wst(Q * p.th / 1000, p.w), p), 'mor'],
  tilF: ['tile', 'بلاط أرضيات بلاصق', 'Floor tiles on adhesive', 'م²', 'L W N O', v => Math.max(0, lay(v) - v.O), () => [...TileP, ...AdhP, Wst('10')], tileQ, 'til'],
  tilW: ['tile', 'بلاط حوائط بلاصق', 'Wall tiles on adhesive', 'م²', 'L H N O', wal, () => [...TileP, ...AdhP, Wst('10')], tileQ, 'til'],
  tilM: ['tile', 'رخام أو بلاط على مونة', 'Marble or tiles on mortar', 'م²', 'L W N O', v => Math.max(0, lay(v) - v.O), () => [...TileP.map(x => x[0] === 'tt' ? [...x.slice(0, 3), '20'] : x), ['bed', 'سماكة المونة مم', 'Mortar bed mm', '40', 1], Mix('5'), Dry, Wst('10')], (Q, p) => [['mar', wst(Q, p.w), `${p.tl}×${p.tw}`], ...mortar(wst(Q * p.bed / 1000, p.w), p), ['grt', wst(grout(Q, p), p.w)]], 'til'],
  tilS: ['tile', 'وزرة', 'Skirting', 'م.ط', 'L N', v => v.L * v.N, () => [Wst('10')], (Q, p) => [['skt', wst(Q, p.w)]], 'geo'],
  pntI: ['paint', 'دهان داخلي كامل', 'Full interior painting', 'م²', 'L H N O', wal, () => [['c1', 'أوجه المعجون', 'Putty coats', '2'], ['v1', 'تغطية المعجون م² لكل لتر', 'Putty m² per litre', '5'], ['c2', 'أوجه البرايمر', 'Primer coats', '1'], ['v2', 'تغطية البرايمر م² لكل لتر', 'Primer m² per litre', '8'], ['c3', 'أوجه الدهان', 'Paint coats', '2'], ['v3', 'تغطية الدهان م² لكل لتر', 'Paint m² per litre', '9'], Wst('10')], (Q, p) => [['put', wst(Q, p.w) * p.c1 / p.v1], ['pri', wst(Q, p.w) * p.c2 / p.v2], ['pnt', wst(Q, p.w) * p.c3 / p.v3]], 'pnt'],
  ceiT: ['ceil', 'سقف معلق 60×60', 'Suspended ceiling 60×60', 'م²', 'L W N', lay, () => [Wst('5')], (Q, p, v, m) => [['ct', wst(Q, p.w) / .36], ['mt', wst(Q, p.w) * .83], ['c12', wst(Q, p.w) * 1.67], ['c6', wst(Q, p.w) * .83], ['hang', wst(Q, p.w) * .7], ...(m === 'd' ? [['ang', wst(2 * (v.L + v.W) * v.N, p.w)]] : [])], 'cei'],
  ceiG: ['ceil', 'سقف جبس بورد', 'Gypsum board ceiling', 'م²', 'L W N', lay, () => [['lay', 'عدد الطبقات', 'Layers', '1'], Wst('10')], (Q, p) => [['gyp', wst(Q, p.w) * p.lay / (1.2 * 2.4)]], 'geo'],
  wodF: ['wood', 'أرضيات خشب', 'Wood flooring', 'م²', 'L W N', lay, () => [Wst('10')], (Q, p, v, m) => [['wood', wst(Q, p.w)], ['und', wst(Q, p.w)], ...(m === 'd' ? [['skt', wst(2 * (v.L + v.W) * v.N, p.w)]] : [])], 'geo'],
  excX: ['exc', 'حفر وترحيل', 'Excavation & disposal', 'م³', 'L W H N', v => lay(v) * v.H, () => [Blk('25'), Tip], (Q, p) => [['spoil', wst(Q, p.blk)], ['load', wst(Q, p.blk) / p.tip]], 'ear'],
  filF: ['fill', 'ردم ودك', 'Backfill & compaction', 'م³', 'L W H N', v => lay(v) * v.H, () => [['blk', 'زيادة المادة المفككة عن المدكوكة %', 'Loose over compacted %', '25', 1], Tip], (Q, p) => [['fill', wst(Q, p.blk)], ['load', wst(Q, p.blk) / p.tip]], 'ear'],
  demB: ['demo', 'ترحيل ناتج تكسير', 'Demolition disposal', 'م³', 'L W H N', v => lay(v) * v.H, () => [Blk('60'), Tip], (Q, p) => [['spoil', wst(Q, p.blk)], ['load', wst(Q, p.blk) / p.tip]], 'ear'],
  sanP: ['san', 'خط مواسير مع فرشة رمل', 'Pipeline with sand bedding', 'م.ط', 'L N', v => v.L * v.N, () => [['pl', 'طول الماسورة م', 'Pipe length m', '6'], ['tr', 'عرض الخندق م', 'Trench width m', '0.6', 1], ['bd', 'سماكة الفرشة سم', 'Bedding thickness cm', '15', 1], Wst('5')], (Q, p) => [['pipe', wst(Q, p.w) / p.pl, `${p.pl} m`], ['sand', wst(Q * p.tr * p.bd / 100, p.w)]], 'geo'],
  pilR: ['pile', 'خوازيق حفر', 'Bored piles', 'م³', 'dia L N', v => Math.PI * (v.dia / 200) ** 2 * v.L * v.N, () => [['w', 'الزيادة في الخرسانة %', 'Concrete overbreak %', '10', 1], Trk()], ready, 'geo'],
  roaB: ['road', 'طبقة أساس', 'Aggregate base course', 'م²', 'L W N', lay, () => [['th', 'السماكة بعد الدك سم', 'Compacted thickness cm', '25'], ['den', 'الكثافة طن لكل م³', 'Density t per m³', '2.225'], Wst('5')], (Q, p) => [['base', wst(Q * p.th / 100 * p.den, p.w)]], 'asp'],
  roaI: ['road', 'أسفلت، طبقة رابطة مع MC', 'Asphalt binder with prime coat', 'م²', 'L W N', lay, () => [['th', 'السماكة بعد الدك سم', 'Compacted thickness cm', '5'], ['den', 'الكثافة طن لكل م³', 'Density t per m³', '2.325'], ['sp', 'الرش لتر لكل م²', 'Spray litre per m²', '1.5'], Wst('5')], (Q, p) => [['asp', wst(Q * p.th / 100 * p.den, p.w)], ['mc', Q * p.sp]], 'asp'],
  roaW: ['road', 'أسفلت، طبقة سطحية مع RC', 'Asphalt wearing with tack coat', 'م²', 'L W N', lay, () => [['th', 'السماكة بعد الدك سم', 'Compacted thickness cm', '4'], ['den', 'الكثافة طن لكل م³', 'Density t per m³', '2.325'], ['sp', 'الرش لتر لكل م²', 'Spray litre per m²', '0.45'], Wst('5')], (Q, p) => [['asp', wst(Q * p.th / 100 * p.den, p.w)], ['rc', Q * p.sp]], 'asp']
};
Object.assign(F_, { V: ['كمية الخرسانة م³', 'Concrete m³'], K: ['نسبة الحديد كجم لكل م³', 'Rebar ratio kg per m³'] });
/* ---- عنصر كامل: مقاسات وتسليح مرة واحدة، والناتج حفر ونظافة وخرسانة وشدة وعزل وحديد لكل قطر ---- */
const MW = Object.create(WORKS); MW.elm = ['عنصر كامل', 'Complete element', '#5E1224'];
const G_ = { dim: ['المقاسات', 'Dimensions'], bot: ['الحديد السفلي', 'Bottom steel'], top: ['الحديد العلوي، إن وجد', 'Top steel, if any'], main: ['الحديد الطولي', 'Main bars'], side: ['الحديد الجانبي، إن وجد', 'Side bars, if any'], tie: ['الكانات', 'Stirrups'], ver: ['الحديد الرأسي', 'Vertical bars'], hrz: ['الحديد الأفقي', 'Horizontal bars'], msh: ['شبكة البلاطة العلوية', 'Topping mesh'], rib: ['العصب والبلوك', 'Rib and block'] };
const nLong = ['عدد أسياخ الاتجاه الطويل', 'Bars along the length, no.'], nShort = ['عدد أسياخ الاتجاه القصير', 'Bars along the width, no.'], sLong = ['مسافة أسياخ الاتجاه الطويل سم', 'Spacing of lengthwise bars cm'], sShort = ['مسافة أسياخ الاتجاه القصير سم', 'Spacing of widthwise bars cm'], nBar = ['عدد الأسياخ', 'Number of bars'], sBar = ['المسافة سم', 'Spacing cm'], dBar = ['القطر مم', 'Diameter mm', '16'];
Object.assign(F_, { n1: nLong, n2: nShort, n3: nLong, n4: nShort, s1: sLong, s2: sShort, s3: sLong, s4: sShort, nb: nBar, nt: nBar, ns: nBar, sp: sBar, sq: sBar, D1: dBar, D2: dBar, D3: dBar, D4: dBar, dg: ['عمق الحفر م', 'Excavation depth m'], tb: ['سماكة النظافة سم', 'Blinding thickness cm', '10'], ln: ['طول الرقبة م', 'Neck length m'], hf: ['ارتفاع القاعدة تحتها م', 'Footing height below m'], nk: ['عدد الكانات بالطول', 'Stirrup sets along the length'], k: ['كانات في كل صف', 'Stirrups per set', '1'], hh: ['ارتفاع البلوك سم', 'Block height cm', '20'], rw: ['عرض العصب سم', 'Rib width cm', '18'], rc: ['بين محاور الأعصاب سم', 'Rib spacing cm', '55'] });
// الشراء: أسياخ 12 م كاملة بعد القص، وما زاد عن 12 م يوصل بتراكب. الناتج لكل قطر: وزن الشراء (ومعه الوزن الصافي)، ثم عدد الأسياخ
const splice = (z, p, d, top) => { const l = (p.lap >= 0 ? p.lap : LAPS(d)[top ? 2 : 1]) * d / 1000; if (l > 11) return 0; let k = 1; while (k < 9999 && 12 * k - (k - 1) * l < z - 1e-9) k++; return (k - 1) * l; };
function cutRows(R, p) {
  const o = {}, W = {}; for (const [d, m, L, top, z = L] of R) if (m > 0 && L > 0 && isFinite(m * L)) { const n = Math.ceil(m - 1e-6), t = Math.round((L + splice(z, p, d, top)) * 1000), f = Math.floor(t / 12000), A = o[d] ||= []; W[d] = (W[d] || 0) + n * t / 1000 * rbw(d); if (f) A.push([12000, n * f]); if (t % 12000) A.push([t % 12000, n]); }
  const K = Object.keys(o).map(Number).sort((a, b) => a - b).map(d => [d, Math.ceil(cutBars(o[d]).reduce((a, x) => a + x[0], 0) * (1 + (p.ex || 0) / 100) - 1e-6)]);
  return [...K.map(([d, n]) => ['bar', n * 12 * rbw(d), 'Ø' + d, W[d]]), ...K.map(([d, n]) => ['b12', n, 'Ø' + d])];
}
const cnt = (x, s) => s > 0 ? Math.floor(x / s * 100 + 1e-6) + 1 : 0;
// الأسياخ: [القطر، العدد، طول السيخ م، 1 = علوي، الطول الذي تُحسب عليه الوصلات إن كانت الزيادة تشمل التراكب]
const rods = (R, p) => { if (p.cut) { p.cut.push(...R); return []; } const o = {}; for (const [d, n, L, top, z = L] of R) if (n > 0 && L > 0) o[d] = (o[d] || 0) + n * (L - z + lapd(z, p, d, top)); const K = Object.keys(o).map(Number).sort((a, b) => a - b), kg = d => wst(o[d] * kgm(d), p.ws); return [...K.map(d => ['bar', kg(d), 'Ø' + d]), ...cutRows(R, p).filter(r => r[0] === 'b12')]; };
const Ws = ['ws', 'هدر الحديد %', 'Rebar waste %', '5', 1], Wc = ['w', 'هدر الخرسانة %', 'Concrete waste %', '3', 1], ElP = () => [Wc, Trk(), Ws, Lap], Cov = n => ['cov', 'الغطاء سم', 'Cover cm', n], Wk = ['wk', 'زيادة الحفر من كل جهة سم', 'Excavation margin each side cm', '15'], Bk = ['bk', 'بروز النظافة من كل جهة سم', 'Blinding margin each side cm', '10'], Hk = ['hk', 'طول الجنش، ضعف القطر', 'Hook length, × diameter', '10', 1];
const baseQ = (v, p) => { const m = x => 2 * x / 100; return [['dig', (v.L + m(p.wk)) * (v.W + m(p.wk)) * v.dg * v.N], ['bln', wst((v.L + m(p.bk)) * (v.W + m(p.bk)) * v.tb / 100 * v.N, p.w)], ...ready(lay(v) * v.H, p), ['fwk', 2 * (v.L + v.W) * v.H * v.N], ['wpa', 2 * ((v.L + v.W) * v.H + v.L * v.W) * v.N]]; };
const mat4 = (v, e, N, d) => [[v[d[0]], cnt(v.W, v[d[1]]) * N, v.L + e, d[4]], [v[d[2]], cnt(v.L, v[d[3]]) * N, v.W + e, d[4]]], MB = ['D1', 's1', 'D2', 's2', 0], MTp = ['D3', 's3', 'D4', 's4', 1];
const tieL = (v, p, d) => 2 * (v.a + v.b - 4 * p.cov) / 100 + 2 * p.hk * d / 1000;
const beamP = (sup, xb, xt, xs) => () => [...ElP(), Cov('4'), Hk, ['sup', 'دخول السيخ في الركيزة من كل جهة م', 'Bar into the support, each side m', sup], ['xb', 'زيادة السفلي، ضعف القطر', 'Bottom bar allowance, × diameter', xb], ['xt', 'زيادة العلوي، ضعف القطر', 'Top bar allowance, × diameter', xt], ['xs', 'زيادة الجانبي، ضعف القطر', 'Side bar allowance, × diameter', xs]];
const beamB = (v, p) => { const z = v.L + 2 * p.sup, L = (d, x) => z + x * d / 1000; return [[v.D1, v.nb * v.N, L(v.D1, p.xb), 0, z], [v.D2, v.nt * v.N, L(v.D2, p.xt), 1, z], [v.D3, v.ns * v.N, L(v.D3, p.xs), 0, z], [v.D4, cnt(v.L, v.sp) * v.k * v.N, tieL(v, p, v.D4)]]; }, beamV = v => v.a * v.b / 1e4 * v.L * v.N, beamF = '#dim a b L N #bot nb D1 #top nt D2 #side ns D3=12 #tie sp D4=10 k';
const footF = '#dim L W H N dg tb #bot n1 D1 n2 D2 #top n3 D3 n4 D4', gridF = '#bot s1 D1 s2 D2 #top s3 D3 s4 D4', End = n => ['end', 'زيادة طرفي السيخ م', 'Bar end allowance, both ends m', n];
const EL = {
  elF: ['elm', 'قاعدة منفصلة', 'Isolated footing', 'م³', footF, v => lay(v) * v.H, () => [...ElP(), Cov('5'), ['cb', 'الغطاء السفلي سم', 'Bottom cover cm', '7'], ['hb', 'جنش السفلي، ضعف القطر', 'Bottom hook, × diameter', '16'], ['gp', 'بُعد طرف الكابولي عن حافة القاعدة سم', 'Closed top bar end to footing edge cm', '35'], Wk, Bk],
    (Q, p, v) => { const c = p.cov / 100, b = (x, d) => x - 2 * c + 2 * p.hb * d / 1000, t = x => 2 * (x - p.gp / 100) + 2 * (v.H - c - p.cb / 100) + x - 2 * c; return [...baseQ(v, p), ...rods([[v.D1, v.n1 * v.N, b(v.L, v.D1)], [v.D2, v.n2 * v.N, b(v.W, v.D2)], [v.D3, v.n3 * v.N, t(v.L), 1], [v.D4, v.n4 * v.N, t(v.W), 1]], p)]; }, 'elm'],
  elJ: ['elm', 'قاعدة مشتركة', 'Combined footing', 'م³', footF, v => lay(v) * v.H, () => [...ElP(), Cov('5'), ['lb', 'خصم رجل السفلي من الارتفاع سم', 'Bottom leg = height minus cm', '17'], ['lt', 'خصم رجل العلوي من الارتفاع سم', 'Top leg = height minus cm', '20'], Wk, Bk],
    (Q, p, v) => { const u = (x, l) => x - 2 * p.cov / 100 + 2 * (v.H - l / 100); return [...baseQ(v, p), ...rods([[v.D1, v.n1 * v.N, u(v.L, p.lb)], [v.D2, v.n2 * v.N, u(v.W, p.lb)], [v.D3, v.n3 * v.N, u(v.L, p.lt), 1], [v.D4, v.n4 * v.N, u(v.W, p.lt), 1]], p)]; }, 'elm'],
  elR: ['elm', 'لبشة', 'Raft', 'م³', '#dim L W H N dg tb ' + gridF, v => lay(v) * v.H, () => [...ElP(), End('0.5'), Wk, Bk], (Q, p, v) => [...baseQ(v, p), ...rods([...mat4(v, p.end, v.N, MB), ...mat4(v, p.end, v.N, MTp)], p)], 'elm'],
  elN: ['elm', 'رقبة عمود', 'Column neck', 'عدد', '#dim a b ln=0 hf N #main nb D1 #tie nk D2=10 k', v => v.a * v.b > 0 ? v.N : 0, () => [...ElP(), Cov('4'), Hk, ['up', 'بروز السيخ فوق الرقبة م', 'Bar projection above the neck m', '1.2'], ['hd', 'رجل السيخ في القاعدة، ضعف القطر', 'Leg in the footing, × diameter', '30']],
    (Q, p, v) => [...ready(v.a * v.b / 1e4 * v.ln * v.N, p), ['fwk', 2 * (v.a + v.b) / 100 * v.ln * v.N], ['wpa', 2 * (v.a + v.b) / 100 * v.ln * v.N], ...rods([[v.D1, v.nb * v.N, v.ln + v.hf + p.up + p.hd * v.D1 / 1000], [v.D2, v.nk * v.k * v.N, tieL(v, p, v.D2)]], p)], 'elm'],
  elC: ['elm', 'عمود', 'Column', 'م³', '#dim a b H N #main nb D1 #tie sp D2=10 k', v => v.a * v.b / 1e4 * v.H * v.N, () => [...ElP(), Cov('4'), Hk, ['xc', 'زيادة السيخ الطولي، ضعف القطر', 'Main bar allowance, × diameter', '50']],
    (Q, p, v) => [...ready(Q, p), ['fwk', 2 * (v.a + v.b) / 100 * v.H * v.N], ...rods([[v.D1, v.nb * v.N, v.H + p.xc * v.D1 / 1000], [v.D2, cnt(v.H, v.sp) * v.k * v.N, tieL(v, p, v.D2)]], p)], 'elm'],
  elG: ['elm', 'ميدة', 'Tie beam', 'م³', beamF, beamV, beamP('0.25', '50', '80', '80'), (Q, p, v) => [...ready(Q, p), ['fwk', 2 * v.b / 100 * v.L * v.N], ['wpa', 2 * (v.a + v.b) / 100 * v.L * v.N], ...rods(beamB(v, p), p)], 'elm'],
  elB: ['elm', 'كمرة', 'Beam', 'م³', beamF, beamV, beamP('0.3', '50', '160', '100'), (Q, p, v) => [...ready(Q, p), ['fwk', (v.a + 2 * v.b) / 100 * v.L * v.N], ...rods(beamB(v, p), p)], 'elm'],
  elW: ['elm', 'جدار استنادي', 'Retaining wall', 'م³', '#dim L H T N #ver sp D1=12 #hrz sq D2=12', v => v.L * v.H * v.T / 100 * v.N, () => [...ElP(), ['fc', 'عدد طبقات الحديد', 'Steel layers', '2'], ['ev', 'زيادة السيخ الرأسي م', 'Vertical bar allowance m', '0.8'], ['eh', 'زيادة السيخ الأفقي م', 'Horizontal bar allowance m', '0.8']],
    (Q, p, v) => [...ready(Q, p), ['fwk', 2 * v.L * v.H * v.N], ['wpa', v.L * v.H * v.N], ...rods([[v.D1, cnt(v.L, v.sp) * p.fc * v.N, v.H + p.ev], [v.D2, cnt(v.H, v.sq) * p.fc * v.N, v.L + p.eh]], p)], 'elm'],
  elS: ['elm', 'بلاطة مصمتة', 'Solid slab', 'م³', '#dim L W T N ' + gridF, v => lay(v) * v.T / 100, () => [...ElP(), End('0.5'), ['xp', 'زيادة إضافية على طول السيخ %', 'Extra on bar length %', '0']],
    (Q, p, v) => [...ready(Q, p), ['fwk', lay(v)], ...rods([...mat4(v, p.end, v.N, MB), ...mat4(v, p.end, v.N, MTp)].map(r => [r[0], r[1] * (1 + p.xp / 100), r[2], r[3]]), p)], 'elm'],
  elH: ['elm', 'بلاطة هوردي', 'Ribbed (hourdi) slab', 'م³', '#dim L W T=7 N #rib hh rw rc #msh sp=20 D1=8 #bot nb=2 D2=14 #top nt=2 D3=10 #tie sq=20 D4=8', v => lay(v) * v.T / 100 + Math.ceil(v.W * 100 / v.rc - 1e-6) * v.rw * v.hh / 1e4 * v.L * v.N, () => [...ElP(), Cov('2.5'), Hk, ['bl', 'طول البلوك بمحاذاة العصب سم', 'Block length along the rib cm', '20'], ['wb', 'هدر البلوك %', 'Block waste %', '10'], End('0.8'), ['xr', 'زيادة حديد العصب، ضعف القطر', 'Rib bar allowance, × diameter', '100']],
    (Q, p, v) => { const n = Math.ceil(v.W * 100 / v.rc - 1e-6) * v.N, z = v.L + p.end, L = d => z + p.xr * d / 1000; return [...ready(Q, p), ['fwk', lay(v)], ['hor', wst(n * v.L * 100 / p.bl, p.wb), `h${v.hh}`], ...rods([[v.D1, cnt(v.W, v.sp) * v.N, v.L + p.end, 1], [v.D1, cnt(v.L, v.sp) * v.N, v.W + p.end, 1], [v.D2, v.nb * n, L(v.D2), 0, z], [v.D3, v.nt * n, L(v.D3), 1, z], [v.D4, cnt(v.L, v.sq) * n, 2 * (v.rw + v.hh + v.T - 4 * p.cov) / 100 + 2 * p.hk * v.D4 / 1000]], p)]; }, 'elm'],
  elO: ['elm', 'غرفة، مساحات التشطيب', 'Room, finishing areas', 'م²', '#dim L W H N O', lay, () => [Wst('10')], (Q, p, v) => [['flr', wst(Q, p.w)], ['wls', wst(Math.max(0, 2 * (v.L + v.W) * v.H * v.N - v.O), p.w)], ['cls', wst(Q, p.w)], ['skt', wst(2 * (v.L + v.W) * v.N, p.w)]], 'geo']
};
/* ---- حديد التسليح حسب العنصر: الأبعاد والتسليح، والناتج حسب القطر جاهز للشراء، ومعه الحديد الإضافي ---- */
const Ex = ['ex', 'احتياطي أسياخ %', 'Spare bars %', '0'], RBOFF = new Set(['w', 'cap', 'ws', 'wk', 'bk', 'wb', 'bl']);
for (const i of [5, 6, 7, 8]) Object.assign(F_, { ['D' + i]: dBar, ['s' + i]: sBar, ['w' + i]: ['عرض المنطقة المسلحة م', 'Width reinforced m'], ['l' + i]: ['طول السيخ م', 'Bar length m'], ['q' + i]: ['عدد الأماكن', 'Number of places', '1'], ['n' + i]: nBar });
Object.assign(G_, { x5: ['إضافي سفلي، الاتجاه الطويل', 'Additional bottom, lengthwise'], x6: ['إضافي سفلي، الاتجاه القصير', 'Additional bottom, widthwise'], x7: ['إضافي علوي، الاتجاه الطويل', 'Additional top, lengthwise'], x8: ['إضافي علوي، الاتجاه القصير', 'Additional top, widthwise'], y5: ['إضافي سفلي', 'Additional bottom'], y7: ['إضافي علوي', 'Additional top'], y6: ['أسياخ إضافية', 'Additional bars'] });
const XG = [5, 6, 7, 8].map(i => `#x${i} D${i} s${i} w${i} l${i} q${i}`).join(' '), YG = '#y5 D5 n5 l5 #y7 D7 n7 l7', ZG = '#y6 D6 n6 l6';
const addR = (v, N) => [5, 6, 7, 8].flatMap(i => [[v['D' + i], v['w' + i] > 0 ? cnt(v['w' + i], v['s' + i]) * v['q' + i] * N : 0, v['l' + i], i > 6], [v['D' + i], (v['n' + i] || 0) * N, v['l' + i], i > 6]]).filter(r => r[1] > 0 && r[2] > 0);
const RBX = { F: YG, J: YG, R: XG, N: ZG, C: ZG, G: YG, B: YG, W: ZG, S: XG, H: XG };
const rbItem = (ar, en, dims, P, R) => ['rebar', ar, en, 'كجم', dims, (v, p) => cutRows(R(v, p), p).reduce((s, r) => s + (r[3] || 0), 0), () => [...P(), Ex], (Q, p, v, m) => m === 'q' ? steel(Q, { w: 5 }, v.D) : cutRows(R(v, p), p), 'reb'];
const rbR = (E, v, p) => { const c = []; E[7](0, { ...p, cut: c }, v); return [...c, ...addR(v, v.N)]; };
for (const k of 'FJRSHBGCNW') { const E = EL['el' + k]; MATS['rb' + k] = rbItem('حديد ' + E[1], 'Rebar, ' + E[2].toLowerCase(), E[4].replace(/ (dg|tb)\b/g, '') + ' ' + RBX[k], () => E[6]().filter(x => !RBOFF.has(x[0])), (v, p) => rbR(E, v, p)); }
Object.assign(MATS, {
  rebX: rbItem('حديد إضافي', 'Additional rebar', XG, () => [Lap], v => addR(v, 1)),
  rebM: rbItem('شبكة حديد باتجاهين', 'Rebar mesh, both ways', 'L W D S N', () => [Lap], v => [[v.D, cnt(v.W, v.S) * v.N, v.L], [v.D, cnt(v.L, v.S) * v.N, v.W]]),
  rebB: rbItem('أسياخ بالعدد', 'Bars by number', 'D L N', () => [Lap], v => [[v.D, v.N, v.L]]),
  rebS: rbItem('كانات أعمدة أو كمرات', 'Column or beam stirrups', 'a b H S D N', () => [['cov', 'الغطاء سم', 'Cover cm', '4', 1], ['hk', 'طول العقفة، ضعف القطر', 'Hook length, × diameter', '10', 1]], (v, p) => [[v.D, cnt(v.H, v.S) * v.N, tieL(v, p, v.D)]])
});
const isCut = id => /^(rb|reb[XMBS])/.test(id), rbVol = (v, p) => { const E = EL['el' + M.id.slice(2)]; if (!E || !M.id.startsWith('rb') || M.id.startsWith('reb')) return 0; const q = { ...p, w: 0, cap: 1, cut: [] }; return E[7](E[5](v, q), q, v).find(r => r[0] === 'conc')?.[1] || 0; };
Object.assign(MATS, EL);
Object.assign(ICON, { k_elm: '<path d="M3 18h18v3H3zM9 18V7h6v11M4 3h16v4H4zM11 9v7M13 9v7"/>', mat: '<path d="M12 3 4 7v10l8 4 8-4V7zM4 7l8 4 8-4M12 11v10"/>' });
Object.assign(TITLES, { mat: 'حصر المواد' }); NAVOF.mat = 'help';

/* ---- الحساب ---- */
let M = { id: '', mode: 'd', v: {}, loc: '', rec: '' }, matAll = false;
const mKept = () => { try { return JSON.parse(localStorage.matp || '{}'); } catch { return {}; } }, mDef = id => Object.fromEntries(MATS[id][6]().map(f => [f[0], f[3]]));
const mPar = id => ({ ...mDef(id), ...(mKept()[id] || {}) }), mTok = id => MATS[id][4].split(' '), mDim = t => { const [k, d] = t.split('='), f = F_[k]; return [k, f[0], f[1], d ?? f[2]]; }, mDims = id => mTok(id).filter(t => t[0] !== '#').map(mDim), isEl = id => MATS[id][0] === 'elm' || isCut(id);
const mOpen = id => M = { id, mode: isEl(id) ? 'd' : M.mode, v: Object.fromEntries(mDims(id).map(f => [f[0], f[3] || ''])), p: mPar(id), q: '', loc: M.loc, rec: '' };
function matCalc(m) {
  const T = MATS[m.id], n = o => Object.fromEntries(Object.entries(o).map(([k, x]) => [k, num(x)])), v = n(m.v), p = { ...n(m.p), ...(String(m.p.lap ?? '').trim() ? {} : { lap: -1 }) }, Q = m.mode === 'q' ? num(m.q) : T[5](v, p);
  if (!(Q > 0) || !isFinite(Q)) return null; const R = T[7](Q, p, v, m.mode); return R.every(r => isFinite(r[1])) ? { Q, R: R.filter(r => r[1] > 0) } : null;
}
const mQ = (k, q) => MT[k][3] ? nf(Math.ceil(q - 1e-6)) : q < 10 ? String(+q.toFixed(2)) : nf(q);
const mRows = R => `<div class="mr">${R.map(r => `<div><span>${esc(MT[r[0]][0])}${r[2] ? ` <bdi dir="ltr">${esc(r[2])}</bdi>` : ''}</span><b>${mQ(r[0], r[1])}</b><small>${MT[r[0]][2]}</small></div>`).join('')}</div>`;
const mRatio = (R, w) => { const s = k => R.filter(r => r[0] === k).reduce((a, r) => a + r[1], 0), c = s('conc') / (1 + w('w') / 100), b = s('bar') / (1 + w('ws') / 100); if (isCut(M.id)) return ''; return isEl(M.id) && c && b ? `<p>نسبة الحديد: <b>${nf(b / c)}</b> <span>كجم لكل م³</span></p>` : ''; };
// نتيجة الحديد: سطر لكل قطر
const rbBox = x => { const B = x.R.filter(r => r[0] === 'bar'), n = Object.fromEntries(x.R.filter(r => r[0] === 'b12').map(r => [r[2], r[1]])), s = f => B.reduce((a, r) => a + f(r), 0), v = rbVol(Object.fromEntries(Object.entries(M.v).map(([k, y]) => [k, num(y)])), Object.fromEntries(Object.entries(M.p).map(([k, y]) => [k, num(y)]))), k = q => nf(Math.round(q * 10) / 10);
  return `<div class="mr rt"><table><thead><tr>${['القطر', 'الصافي كجم', 'أسياخ 12 م', 'الشراء كجم'].map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${B.map(r => `<tr><td><b dir="ltr">${r[2]}</b></td><td>${k(r[3])}</td><td><b>${nf(n[r[2]])}</b></td><td>${k(r[1])}</td></tr>`).join('')}<tr><td>المجموع</td><td>${k(s(r => r[3]))}</td><td><b>${nf(s(r => n[r[2]]))}</b></td><td>${k(s(r => r[1]))}</td></tr></tbody></table></div>${v ? `<p>نسبة الحديد: <b>${nf(x.Q / v)}</b> <span>كجم لكل م³</span></p>` : ''}<p class="wn1">الشراء بأسياخ 12 م كاملة بعد القص، لذلك يزيد عن الصافي.</p>`; };
const matBox = () => { const x = matCalc(M), T = MATS[M.id]; return x && isCut(M.id) && M.mode !== 'q' ? rbBox(x) : x ? `<p>الكمية الصافية: <b>${nf(x.Q)}</b> <span>${T[3]}</span></p>${mRatio(x.R, m => num(M.p[m]))}${mRows(x.R)}<p class="wn1">${isEl(M.id) && M.id !== 'elO' ? 'الخرسانة والحديد مع الهدر، وأسياخ 12 متر بعد القص. الشدة والعزل والحفر مساحات وكميات صافية.' : 'الكميات أعلاه تشمل الهدر.'}</p>` : `<p>${M.mode === 'q' ? 'اكتب الكمية وتظهر المواد هنا.' : 'اكتب المقاسات وتظهر المواد هنا.'}</p>`; };
const mRecs = () => Store.list('acts').filter(a => a.kind === 'mat' && MATS[a.it]).map(a => a.rows.some(r => r[0] === 'wire') ? { ...a, rows: a.rows.filter(r => r[0] !== 'wire') } : a), mMine = a => !a._o || a._o === window.ME, mShown = () => mRecs().filter(a => matAll || mMine(a)).sort((a, b) => (b.no || 0) - (a.no || 0));
function mTotals(L) { const o = new Map(); for (const a of L) for (const r of a.rows) { const k = r[0] + '|' + (r[2] || ''), x = o.get(k); x ? x[1] += r[1] : o.set(k, [...r]); } const K = Object.keys(MT); const s = r => +(/^Ø(\d+)/.exec(r[2] || '')?.[1] || 0); return [...o.values()].sort((a, b) => K.indexOf(a[0]) - K.indexOf(b[0]) || s(a) - s(b)); }

/* ---- الشاشات ---- */
const matSeg = on => `<div class="seg big">${[['help', 'الإنتاجية', 'calc'], ['mat', 'حصر المواد', 'mat']].map(([k, n, i]) => `<button data-a="go" data-v="${k}" aria-pressed="${k === on}">${ic(i)}${n}</button>`).join('')}</div>`;
const help1 = VIEWS.help; VIEWS.help = () => (hKind ? '' : matSeg('help')) + help1();
const matBtn = () => { const n = mRecs().filter(mMine).length; return btn('go', `قائمة الحصر${n ? ` (${n})` : ''}`, 'rep', 'l', 'mat-list'); };
const mCount = k => Object.values(MATS).filter(x => x[0] === k).length;
let mPage = '';
VIEWS.mat = () => {
  const id = mPage;
  if (id === 'list') return matList();
  if (MATS[id]) {
    const T = MATS[id], P = T[6](), chg = Object.keys(mKept()[id] || {}).length, f = (g, [k, l, , , est], x) => `<label>${l}${est ? ' <small class="es">تقدير</small>' : ''}${/^D\d?$/.test(k) ? `<select data-mf="${g}.${k}">${['6', '8', '10', '12', '14', '16', '18', '20', '22', '25', '28', '32', '40'].map(d => `<option value="${d}" ${d === x ? 'selected' : ''}>${d}</option>`).join('')}</select>` : `<input id="m-${g}-${k}" data-mf="${g}.${k}" inputmode="decimal" value="${esc(x)}" placeholder="${k === 'lap' ? 'من الجدول' : '0'}">`}</label>`, dims = () => { const o = []; for (const t of mTok(id)) if (t[0] === '#') o.push([t.slice(1), []]); else { if (!o.length) o.push(['', []]); const x = mDim(t); o.at(-1)[1].push(f('v', x, M.v[x[0]])); } const h = O => O.map(([g, L]) => `${g && g !== 'dim' ? `<h3 class="mg">${G_[g][0]}</h3>` : ''}<div class="g2">${L.join('')}</div>`).join(''), x = id === 'rebX' ? [] : o.filter(y => /^[xy]\d/.test(y[0])); return h(o.filter(y => !x.includes(y))) + (x.length ? `<details class="xd" ${[5, 6, 7, 8].some(i => num(M.v['l' + i])) ? 'open' : ''}><summary>الحديد الإضافي، إن وجد</summary>${h(x)}</details>` : ''); };
    return `<section class="sec cd" style="--k:${MW[T[0]][2]}"><div class="ln">${kic(T[0])}<h2>${T[1]}</h2></div>${isEl(id) ? '' : seg('mmode', [['d', 'بالمقاسات'], ['q', 'بالكمية']], M.mode)}
      ${M.mode === 'q' ? `<div class="g2"><label>${`الكمية (${T[3]})`}<input id="m-q" data-mf="q" inputmode="decimal" value="${esc(M.q)}" placeholder="0"></label>${mDims(id).some(x => x[0] === 'D') ? f('v', ['D', F_.D[0]], M.v.D) : ''}</div>` : dims()}</section>
      <section class="rs" id="mres" aria-live="polite">${matBox()}</section>
      <section class="sec"><label>المكان (اختياري)<input id="m-loc" data-mf="loc" value="${esc(M.loc)}" placeholder="مثال: الدور الأول، منطقة B"></label>${btn('matadd', M.rec ? 'حفظ التعديل' : 'أضف لقائمة الحصر', 'plus')}${btn('matpr', 'أضف إلى قائمة الشراء', 'rep')}<div class="two">${matBtn()}${cartBtn()}</div></section>
      <section class="sec"><details><summary>المعدلات والهدر</summary><div class="gp"><p class="note">${S_[T[8]][0]}</p><div class="g2">${P.map(x => f('p', x, M.p[x[0]])).join('')}</div>${chg ? btn('matreset', 'إرجاع الأرقام الأصلية', '', 'l s') : ''}</div></details></section>`;
  }
  if (id === 'rebar') { const c = L => `<div class="lb">${L.map(k => `<button class="lc" style="--k:${MW.rebar[2]}" data-a="go" data-v="mat-${k}"><span class="ln">${kic('rebar')}<b>${MATS[k][1]}</b></span></button>`).join('')}</div>`; return `<p class="note">اختر العنصر واكتب أبعاده وتسليحه، وتظهر كمية كل قطر جاهزة للشراء.</p>${c([...'FJRSHBGCNW'].map(k => 'rb' + k))}<div class="hd"><h2>الحديد الإضافي</h2></div>${c(['rebX'])}<div class="hd"><h2>حساب سريع</h2></div>${c(['rebM', 'rebB', 'rebS', 'rebK'])}${barTable()}`; }
  if (id) return `${id === 'elm' ? '<p class="note">اكتب المقاسات والتسليح مرة واحدة، وتظهر كل كميات العنصر.</p>' : ''}<div class="lb">${Object.entries(MATS).filter(([, x]) => x[0] === id).map(([k, x]) => `<button class="lc" style="--k:${MW[id][2]}" data-a="go" data-v="mat-${k}"><span class="ln">${kic(id)}<b>${x[1]}</b></span><small>${[...new Set(sampleOf(k))].map(m => `<span>${MT[m][0]}</span>`).join('')}</small></button>`).join('')}</div>${id === 'elm' ? barTable() : ''}`;
  const K = [...new Set(['elm', 'rebar', ...Object.keys(WORKS)])].filter(mCount);
  return `${matSeg('mat')}<div class="two">${matBtn()}${prBtn()}</div><p class="note">اختر العمل واكتب المقاسات، وتظهر كميات المواد المطلوبة.</p><div class="kb">${K.map(k => `<button style="--k:${MW[k][2]}" data-a="go" data-v="mat-${k}">${kic(k)}<b>${MW[k][0]}</b><small>${mCount(k)}</small></button>`).join('')}</div>`;
};
const sampleOf = id => { const T = MATS[id], v = Object.fromEntries(mDims(id).map(f => [f[0], f[0] === 'O' ? 0 : 20])), p = Object.fromEntries(Object.entries(mDef(id)).map(([k, x]) => [k, num(x)])); return T[7](100, p, v, 'd').map(r => r[0]).filter(k => !isEl(id) || !['trip', 'b12'].includes(k)); };
// جدول الحديد: الوزن وعدد الأسياخ في الطن وأطوال التماسك والتراكب بالسنتيمتر
const barTable = () => `<section class="sec"><details><summary>جدول الحديد: الوزن والتراكب</summary><div class="bt"><table><thead><tr>${['القطر مم', 'كجم لكل متر', 'سيخ 12 م في الطن', 'تماسك سم', 'تراكب سفلي وعمودي سم', 'تراكب علوي سم'].map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${[8, 10, 12, 14, 16, 18, 20, 22, 25, 28, 32].map(d => `<tr><td><b>${d}</b></td><td>${kgm(d).toFixed(2)}</td><td>${Math.round(1000 / 12 / kgm(d))}</td>${LAPS(d).map(x => `<td>${Math.ceil(x * d / 10)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="note">أطوال التماسك والتراكب لخرسانة 35 ميجا، من ملف الحصر الذي أرسله مدير المشروع. إذا ذكر المخطط قيمة أخرى فالمخطط هو الأصل.</p></details></section>`;
function matList() {
  const L = mShown(), team = mRecs().some(a => !mMine(a)), H = team ? seg('matall', [['0', 'قائمتي'], ['1', 'كل الفريق']], matAll ? '1' : '0') : '';
  if (!L.length) return `${H}<div class="nx">${ic('mat')}<p>القائمة فارغة. اختر عملاً، اكتب المقاسات، ثم اضغط أضف لقائمة الحصر.</p></div>${btn('go', 'ابدأ الحصر', 'plus', '', 'mat')}`;
  return `${H}<div class="two">${btn('matpdf', 'طباعة PDF', 'print')}${btn('matxls', 'ملف Excel', 'xls', 'l')}</div>${btn('prmat', 'أمر شراء من هذه القائمة', 'rep', 'l')}<section class="sec"><h2>مجموع المواد</h2>${mRows(mTotals(L))}</section>
    <div class="hd"><h2>البنود</h2><span>${L.length}</span></div>${L.map(a => { const T = MATS[a.it]; return `<section class="sec ml1" style="--k:${MW[T[0]][2]}"><div class="ln">${kic(T[0])}<b>${T[1]}</b><span class="mq"><b>${nf(a.qty)}</b> <span>${T[3]}</span></span></div>${a.loc ? `<p class="note">${esc(a.loc)}</p>` : ''}${who(a)}${mMine(a) || Sync1() ? `${btn('matpr', 'أضف إلى قائمة الشراء', 'rep', 'l s', a.id)}<div class="two">${btn('matedit', 'تعديل', 'set', 'l s', a.id)}<button class="x" data-a="matdel" data-v="${a.id}">${ic('del')}${armed === 'mat' + a.id ? 'اضغط للتأكيد' : 'حذف'}</button></div>` : ''}</section>`; }).join('')}${btn('go', 'أضف بنداً آخر', 'plus', 'l', 'mat')}`;
}
const Sync1 = () => typeof Sync !== 'undefined' && !!Sync.acc?.boss;
const route1 = route; route = function () {
  const [v, ...r] = (location.hash.slice(1) || 'home').split('-'); if (v !== 'mat') return route1();
  const id = r.join('-'); mPage = id === 'list' || MATS[id] || MW[id] && mCount(id) ? id : ''; if (MATS[mPage] && M.id !== mPage) mOpen(mPage);
  UP.mat = !mPage ? 'home' : MATS[mPage] ? 'mat-' + MATS[mPage][0] : 'mat'; hKind = ''; open1('mat', '', null);
};
document.addEventListener('input', e => {
  const k = e.target.dataset?.mf; if (V !== 'mat' || !k) return; const x = e.target.value;
  if (k === 'loc') { M.loc = x; return; } if (k === 'q') M.q = x; else { const [g, f] = k.split('.'); M[g][f] = x; if (g === 'p') { const A = mKept(), d = mDef(M.id); A[M.id] = Object.fromEntries(Object.entries(M.p).filter(([a, b]) => b !== d[a])); if (!Object.keys(A[M.id]).length) delete A[M.id]; try { localStorage.matp = JSON.stringify(A); } catch {} } }
  $('#mres').innerHTML = matBox();
});

/* ---- الملفات ---- */
const matTabs = () => {
  const L = mShown().reverse(), s = setup(), tail = [s.projectEn ? ' – ' + s.projectEn : '', s.project ? ' – ' + s.project : ''], sub = `${dmy(today())}`, sp = r => r[2] ? ' ' + r[2] : '', un = u => ({ 'رحلة': 'trips', 'كيس': 'bags', 'لوح': 'sheets', 'قطعة': 'pcs', 'سيخ': 'bars', 'رول': 'rolls', 'لتر': 'L', 'حمولة': 'loads' })[u] || enU(u);
  return [{ rowH: 40, title: `Material Take-off${tail[0]}  |  حصر المواد${tail[1]}`, sub, sheet: 'Materials', cols: [['No.', 'م', 6], ['Material', 'المادة', 46], ['Quantity', 'الكمية', 18], ['Unit', 'الوحدة', 14]],
    rows: mTotals(L).map((r, i) => ({ fill: i % 2 ? '#F1F1F1' : '', cells: [String(i + 1), [MT[r[0]][1] + sp(r), MT[r[0]][0] + (r[2] ? ' ' + ltr(r[2]) : '')], { t: mQ(r[0], r[1]).replace(/,/g, ''), bold: 1 }, un(MT[r[0]][2])] })), notes: [['Quantities include waste. To be checked against the approved drawings before ordering.', 'الكميات تشمل الهدر، وتُراجع مع المخططات المعتمدة قبل الطلب.']], sign: '' },
  { rowH: 40, title: `Take-off Details${tail[0]}  |  تفاصيل الحصر${tail[1]}`, sub, sheet: 'Details', cols: [['No.', 'م', 5], ['Location', 'المكان', 22], ['Item', 'البند', 24], ['Net qty', 'الكمية الصافية', 13], ['Materials incl. waste', 'المواد مع الهدر', 44]],
    rows: L.map((a, i) => ({ fill: i % 2 ? '#F1F1F1' : '', cells: [String(i + 1), a.loc || '–', [MATS[a.it][2], MATS[a.it][1]], `${nf(a.qty)} ${enU(MATS[a.it][3])}`, a.rows.map(r => `${MT[r[0]][1]}${sp(r)}: ${mQ(r[0], r[1])} ${un(MT[r[0]][2])}`).join(', ')] })), notes: [], sign: '' }];
};
Object.assign(ACT, {
  mmode(v) { M.mode = v; render(); },
  matall(v) { matAll = v === '1'; render(); },
  matadd() {
    const x = matCalc(M); if (!x) { scrollTo(0, 0); return toast(M.mode === 'q' ? 'اكتب الكمية أولاً' : 'اكتب المقاسات أولاً'); }
    const id = M.rec || uid(), old = M.rec && Store.get('acts', id);
    Store.put('acts', id, { ...(old || { kind: 'mat', no: nextNo('acts'), at: today() }), it: M.id, mode: M.mode, v: M.v, p: M.p, q: M.q, loc: M.loc.trim(), qty: x.Q, rows: x.R });
    toast(M.rec ? 'تم الحفظ' : 'أُضيف لقائمة الحصر'); if (M.rec) { M.rec = ''; return go('mat-list'); } render();
  },
  matedit(v) { const a = Store.get('acts', v); if (!a) return; M = { id: a.it, mode: a.mode, v: a.v, p: { ...mDef(a.it), ...a.p }, q: a.q, loc: a.loc, rec: v }; go('mat-' + a.it); },
  matdel(v) { if (armed !== 'mat' + v) { armed = 'mat' + v; return render(); } armed = ''; Store.del('acts', v); render(); },
  matreset() { const A = mKept(); delete A[M.id]; localStorage.matp = JSON.stringify(A); M.p = mDef(M.id); render(); toast('رجعت الأرقام الأصلية'); },
  async matpdf() { const L = await land(), [a, b] = matTabs(); L.draw(a, 20); L.draw(b, 17); await show(L, 'Material-Takeoff-' + today()); },
  async matxls() { await excel(matTabs(), 'Material-Takeoff-' + today()); }
});
