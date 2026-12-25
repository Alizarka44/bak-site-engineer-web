'use strict';
/* الإنتاجيات: المكتبة من ملفات المشروع، وحساب المدة والعمالة والمعدات لأي عمل، ومقارنتها بالمنفذ في التقارير */
Object.assign(ICON, { rate: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>' });
Object.assign(WORKS, { fill: ['ردم ودك', 'Backfill & Compaction', '#A0522D'], demo: ['تكسير', 'Breaking', '#5C5C5C'], pile: ['خوازيق', 'Piling', '#3B5B7A'], san: ['سباكة وصرف', 'Plumbing & Drainage', '#0E7C86'], plas: ['بياض ومحارة', 'Plaster', '#B07D48'], tile: ['بلاط ورخام', 'Tiles & Marble', '#7A4E9E'], paint: ['دهانات', 'Painting', '#3F8F5B'], ceil: ['أسقف وألمنيوم', 'Ceilings & Aluminium', '#4A6FA5'], wood: ['أرضيات خشب', 'Wood Flooring', '#99621E'], road: ['طرق', 'Road Works', '#444B54'] });
{ const o = WORKS.other; delete WORKS.other; WORKS.other = o; }
const MEN = { carp: ['نجار', 'Carpenter'], steel: ['حداد', 'Steel fixer'], labor: ['عامل / مساعد', 'Labor / Helper'], mason: ['بنّاء / ميسون', 'Mason'], plast: ['مبيّض', 'Plasterer'], tiler: ['مبلّط / مرخماتي', 'Tiler / Marble mason'], paint: ['نقاش', 'Painter'], plumb: ['سباك', 'Plumber'], elec: ['كهربائي', 'Electrician'], mep: ['فريق MEP', 'MEP team'], tech: ['فني', 'Technician'], chip: ['نحّات', 'Chipper'], weld: ['لحّام', 'Welder'], oper: ['مشغل / سائق', 'Operator / Driver'], surv: ['مساح', 'Surveyor'], fin: ['تشطيب خرسانة', 'Concrete finisher'], fore: ['مشرف / فورمان', 'Foreman'], safe: ['سلامة', 'Safety'], eng: ['مهندس', 'Engineer'] };
const MACH = { exc: ['حفار', 'Excavator'], truck: ['قلاب', 'Dump truck'], load: ['لودر', 'Loader'], doz: ['بلدوزر', 'Bulldozer'], brk: ['روك بريكر', 'Rock breaker'], roll: ['هراس', 'Roller'], grad: ['جريدر', 'Grader'], pav: ['فنشر', 'Asphalt paver'], boil: ['غلاية بيتومين', 'Bitumen boiler'], tank: ['صهريج مياه', 'Water tanker'], mix: ['خلاطة ثابتة', 'Static mixer'], tm: ['خلاطة نقل', 'Truck mixer'], plant: ['محطة خلط', 'Batching plant'], pump: ['مضخة خرسانة', 'Concrete pump'], rig: ['ماكينة خوازيق', 'Piling rig'] };
const SRC = { M: 'قاعدة مدير المشروع 24-12-2026', T: 'برنامج مشروع التحلية 19-4-2026', S: 'جدول معدلات الأداء القياسية', O: 'جدول المكتب الفني (م. مصطفى عفيفي)', P: 'خطة صب لبشة التحلية', A: 'دليل ACI 309R لدمك الخرسانة', I: 'دراسة IAARC لتنفيذ البلاطات', C: 'تقدير مؤقت من Claude يحتاج رقمك' };
// المفتاح|النوع|عربي|إنجليزي|الوحدة|إنتاج الفرقة في وردية 8 ساعات|الفرقة|المعدات|المصدر|ملاحظة أو رقم المراجع الأخرى
const RATES = `
excT|exc|حفر وتسوية وترحيل|Excavation & levelling|م³|350||exc1|T|المنطقة A كانت 250 م³ بسبب المياه الجوفية. الجدول القياسي 300 في الرمل و150 في الطفلة. برنامج التحلية لا يذكر عمال الفرقة.
excS|exc|حفر قواعد مع نقل، تربة رملية|Foundation excavation & haul, sand|م³|300|surv.5|exc1 truck2|S|المياه الجوفية تقلل الإنتاج 50%. المكتب الفني: 30 م³ في الساعة للحفر فقط.
excC|exc|حفر قواعد مع نقل، طفلة متماسكة|Foundation excavation & haul, shale|م³|150|surv.5|exc1 truck2|S|المياه الجوفية تقلل الإنتاج 50%. المكتب الفني: 20 م³ في الساعة للحفر فقط.
excK|exc|حفر قواعد مع نقل، تربة طينية|Foundation excavation & haul, clay|م³|120|surv.5|exc1 truck2|S|المياه الجوفية تقلل الإنتاج 50%.
excR|exc|حفر قواعد مع نقل، تربة صخرية|Foundation excavation & haul, rock|م³|15|surv.5|brk1 exc1 truck2|S|المكتب الفني: 5 م³ في الساعة بالشاكوش.
trS|exc|حفر خطوط بالحفار، رمل|Trench excavation, sand|م³|400|surv.5|exc1|S|المياه الجوفية تقلل الإنتاج 50%.
trC|exc|حفر خطوط بالحفار، طفلة|Trench excavation, shale|م³|300|surv.5|exc1|S|المياه الجوفية تقلل الإنتاج 50%.
trR|exc|حفر خطوط، صخر|Trench excavation, rock|م³|150|surv.5|brk1|S|
hexS|exc|حفر يدوي، رمل|Manual excavation, sand|م³|5|labor3||S|الطينية 3 م³، الطفلة 4 م³، المشبعة بالزيت 2 م³. المياه الجوفية تقلل 50%.
filT|fill|طبقة فلتر مع الدك واختبار الصفيحة|Filter layer, compaction & plate load test|م²|140|||T|سماكة 1.5 متر على 5 طبقات. البرنامج لا يذكر عمال الفرقة ومعداتها.
filM|fill|ردم ميكانيكي للمباني|Mechanical backfill, buildings|م³|200|fore1|load1 truck1|S|المكتب الفني: 100 م³ في الساعة باللودر.
filP|fill|ردم ميكانيكي للخطوط|Mechanical backfill, trenches|م³|400|fore1|doz1|S|
filC|fill|دك وتسوية|Compaction & levelling|م²|450|labor5 fore1|load1|S|
filH|fill|ردم يدوي|Manual backfill|م³|6.5|labor2 tech1||S|
dmC|demo|تكسير خرسانة يدوي|Manual concrete breaking|م³|0.25|chip1||S|
dmM|demo|تكسير خرسانة بالشاكوش|Mechanical concrete breaking|م³|10|labor2 fore.5|brk1|S|
dmB|demo|تكسير مبانٍ يدوي|Manual masonry breaking|م³|2|chip1||S|
dmP|demo|تكسير رؤوس خوازيق|Pile head breaking|عدد|4|chip2||S|
dmR|demo|تكسير صخور|Rock breaking|م³|15||brk1|S|
blF|form|شدة خرسانة عادية، قواعد|Plain concrete formwork, footings|م³|4|carp1 labor1||S|المكتب الفني: 10 م³ للقواعد و50 م³ للبشة العادية.
raF|form|شدة لبشة|Raft formwork|م³|50|carp1 labor1||O|
foF|form|شدة قواعد وسملات|Footings formwork|م³|3|carp1 labor1||S|المكتب الفني: 3 م³ (متطابق).
fbF|form|شدة قواعد مع تركيب جوايط|Footings formwork with anchor bolts|م³|2.5|carp1 labor1 weld.5 surv.5||S|
wcF|form|شدة أعمدة وجدران|Columns & walls formwork|م³|2.5|carp1 labor1||T|القياسي: أعمدة 25×40 سم 1.2 وجدران 2.25 (وإذا زاد الارتفاع عن 3 م: 1.75). المكتب الفني: أعمدة 1.5 وجدران 3. الفرقة من المكتب الفني.
beF|form|شدة كمرات|Beams formwork|م³|1|carp1 labor1||S|
slF|form|سقالات وشدة بلاطات|Slab scaffolding & formwork|م²|7.5|carp1 labor1||T|القياسي 7.5 م² مع نصف عامل إضافي (متطابق). المكتب الفني بالحجم: سوليد 3 م³ وفلات 5 م³.
raR|rebar|حديد لبشة|Raft rebar|م³|5|steel1 labor1||T|م³ خرسانة. المكتب الفني 5 م³ (متطابق)، والفرقة منه.
foR|rebar|حديد قواعد وسملات|Footings rebar|م³|3|steel1 labor2||S|م³ خرسانة. المكتب الفني 3 م³ بحداد ومساعد واحد.
fbR|rebar|حديد قواعد مع جوايط|Footings rebar with anchor bolts|م³|2.5|steel1 labor2||S|م³ خرسانة.
wcR|rebar|حديد أعمدة وجدران|Columns & walls rebar|م³|2.5|steel1 labor1||T|م³ خرسانة. القياسي: أعمدة 1.2 وجدران 2.25. المكتب الفني: أعمدة 2.5 وجدران 3. الفرقة من المكتب الفني.
beR|rebar|حديد كمرات|Beams rebar|م³|2|steel.5 labor1||S|م³ خرسانة.
slR|rebar|حديد بلاطات|Slab rebar|م³|3|steel1 labor1||T|م³ خرسانة. الجدول القياسي يكتبها 3 م²، لكن برنامج التحلية والمكتب الفني يعتمدانها 3 م³، فاعتمدت م³.
tnR|rebar|حديد بالطن (توضيب وتركيب)|Rebar by weight, cut, bend & fix|طن|1|steel4 labor2||O|2 حداد توضيب و2 حداد تركيب و2 مساعد لكل طن في اليوم.
wpM|wp|عزل ميمبرين أفقي|Membrane waterproofing, horizontal|م²|100|tech1 labor1||O|
wpV|wp|عزل ميمبرين رأسي|Membrane waterproofing, vertical|م²|30|tech1 labor1||O|
wpB|wp|دهان بيتومين للأساسات (وجهان)|Bitumen coating, 2 coats|م²|75|labor2||S|المكتب الفني: 100 م².
wpT|wp|ماستيك مستودعات|Mastic damp proofing|م²|100|carp1 labor5 fore.5||S|
wpR|wp|عزل رطوبة للأسقف|Roof waterproofing|م²|200|labor5||S|
wpF|wp|عزل فوم حراري|Foam thermal insulation|م²|150|paint2 labor1||S|
wpS|wp|عزل سيليتون 5 إلى 7 سم|Celton insulation 5–7 cm|م²|100|fore1 oper1 labor7||S|
pcT|wp|صب خرسانة نظافة|Blinding concrete|م³|200|labor19||T|19 عاملاً لكل 200 م³ في اليوم.
bkS|block|بلوك أو طوب مصمت|Solid blockwork|م³|2.5|mason1 labor2||S|المكتب الفني: 4 م³ أو 27 م².
bkH|block|بلوك أو طوب مفرغ|Hollow blockwork|م²|25|mason1 labor3||S|
bkR|block|مبانٍ على السيخ|Reinforced masonry|م³|3|mason2 labor3||S|
bkV|block|دبش رأسي|Rubble masonry, vertical|م³|5|mason1 labor3||S|المائل 6.5 م³ والمخوص 2 م³.
plW|plas|بياض حوائط داخلي|Internal wall plaster|م²|37|plast1 labor2||S|المكتب الفني: 40 م².
plC|plas|بياض أسقف داخلي|Internal ceiling plaster|م²|30|plast1 labor3||S|المكتب الفني: 30 م² (متطابق).
plS|plas|طرطشة|Spatter dash|م²|140|plast2 labor3||S|المكتب الفني: 200 م² بمبيض ومساعد.
plB|plas|بؤج|Plaster dots & screeds|م²|150|plast2 labor1||O|
plE|plas|بياض خارجي، بطانة|External plaster, base coat|م²|20|plast1 labor3 carp1||S|المكتب الفني: 25 م² للخارجي.
plF|plas|بياض خارجي، ضهارة|External plaster, finish coat|م²|32|plast1 labor3||S|
plL|plas|شبك ممدد، حدادة|Metal lath fixing|م²|5|steel1 labor2 chip.5 carp.5||S|بياض الشبك 10 م² بمبيض وعاملين.
tlF|tile|سيراميك أرضيات|Floor ceramic tiles|م²|15|tiler1 labor2||S|المكتب الفني: 25 م².
tlW|tile|سيراميك حوائط|Wall ceramic tiles|م²|12|tiler1 labor2||S|المكتب الفني: 15 م².
tlC|tile|بلاط أسمنتي|Cement tiles|م²|40|tiler1 labor2||S|
tlZ|tile|بلاط موزايكو|Terrazzo tiles|م²|25|tiler1 labor2||S|
tlP|tile|بلاط أرصفة|Paving tiles|م²|30|tiler1 labor3||S|
mbF|tile|رخام أرضيات|Marble flooring|م²|15|tiler1 labor2||S|المكتب الفني: 15 م² (متطابق).
mbS|tile|درج رخام|Marble stairs|م.ط|25|tiler1 labor2 chip.5||S|المكتب الفني: 12 م.ط.
mbI|tile|كسوة رخام داخلية|Internal marble cladding|م²|5|tiler1 labor2 chip.5||S|المكتب الفني: 5 م² (متطابق).
mbE|tile|كسوة رخام خارجية|External marble cladding|م²|7|tiler2 labor3 chip.5 carp.5||S|
ptP|paint|معجون (الوجه الواحد)|Putty, per coat|م²|100|paint2 labor1||S|المكتب الفني: 60 م² للسكينة مع الصنفرة.
ptS|paint|صنفرة|Sanding|م²|100|labor2||S|
ptU|paint|بطانة|Primer|م²|100|paint1 labor1||S|
ptT|paint|تلقيط ومعالجة|Touch-up|م²|100|paint.5||S|
ptC|paint|دهان (الوجه الواحد)|Paint, per coat|م²|100|paint1 labor1||S|المكتب الفني: 200 م² للوجه البلاستيك.
clT|ceil|أسقف معلقة 60×60|Suspended ceiling 60×60|م²|7|tech2 labor2||S|
alA|ceil|ألمنيوم، تشغيل وتجميع|Aluminium fabrication|م.ط|900|tech10 labor9||S|نسخة PDF تكتب 12 فنياً ومساعداً واحداً.
alF|ceil|ألمنيوم، تركيب|Aluminium installation|م.ط|900|tech4 labor4||S|
wdB|wood|أرضيات خشب، علفة|Wood floor battens|م²|20|carp1 labor1||S|
wdF|wood|أرضيات خشب، ردم|Wood floor filling|م²|20|labor1||S|
wdL|wood|أرضيات خشب، تطبيق|Wood floor laying|م²|20|carp1 labor1||S|
wdS|wood|أرضيات خشب، قشط ووزرة|Wood floor planing & skirting|م²|20|carp2 labor1||S|
wdP|wood|أرضيات خشب، دهان|Wood floor coating|م²|20|paint.5 labor.5||S|
snC|san|مواسير زهر داخلية|Internal cast iron pipes|حمام|0.5|plumb1 labor2||S|
snS|san|مواسير تغذية داخلية|Internal supply pipes|حمام|0.33|plumb1 labor2||S|المصدر: ثلث حمام في اليوم.
snF|san|تركيب أجهزة صحية|Sanitary fixtures|حمام|0.5|plumb1 labor2||S|
snE|san|مد خطوط خارجية|External pipelines|م.ط|15|plumb1 labor5 surv.5||S|
snM|san|غرف تفتيش|Manholes|عدد|3|mason1 plast1 labor5 fore.5||S|
piV|pile|خوازيق دق، بخار (فيبرو)|Driven piles, steam (Vibro)|عدد|4|oper13 labor5|rig1|S|قطر 20 إلى 24 بوصة وطول 12 إلى 15 م.
piA|pile|خوازيق دق، ضغط هواء|Driven piles, compressed air|عدد|4|oper5 labor9|rig1|S|قطر 20 إلى 24 بوصة وطول 12 إلى 15 م.
piN|pile|خوازيق دق، ماكينة حديثة|Driven piles, modern rig|عدد|8|oper5 labor9|rig1|S|
piR|pile|خوازيق حفر دوار|Rotary bored piles|عدد|5|oper8 labor9|rig1|S|قطر 20 بوصة وطول 18 م.
piS|pile|خوازيق ستراوس|Strauss piles|عدد|1|oper8 labor5|rig1|S|قطر 16 بوصة وطول 18 م.
rdX|road|حفر وتسوية طرق|Road excavation & grading|م³|70|surv1 labor1|exc1 truck2|S|
rdF|road|ردم طرق|Road fill|م³|115|surv1 labor2|load1 truck3 roll1|S|
rdB|road|طبقة أساس 25 سم|Base course 25 cm|م²|550|surv1 labor1|load1 truck4 roll1 tank1|S|
rdM|road|طبقة مكدام أسفلت 6 سم|Asphalt macadam 6 cm|م²|500|surv1 labor1|grad1 roll1 truck4|S|
rdC|road|رش MC / RC|Prime / tack coat|م²|1000|labor3|boil1|S|مكتوبة في الجدول M25 وRC2.
rdI|road|طبقة رابطة أسفلت 5 سم|Asphalt binder 5 cm|م²|1500|surv1 labor1|pav1 roll1 truck4|S|المصدر 1500 إلى 3000 من غير وحدة. أخذت الرقم الأقل واعتبرته م².
rdW|road|طبقة سطحية أسفلت 4 سم|Asphalt wearing 4 cm|م²|700|surv1 labor2|pav1 roll1 truck4|S|المصدر يكتبها 700 م³، وهي غير منطقية لطبقة 4 سم فاعتبرتها م². راجعها.
puB|pump|مضخة، بلاطات|Pump rate, slabs|م³/ساعة|50|||M|
puS|pump|مضخة، لبشة ورامب وقواعد|Pump rate, raft, ramp & footings|م³/ساعة|30|||P|المكتب الفني: 40 م³ في الساعة. برنامج التحلية: 800 م³ لوردية 8 ساعات للبشة كاملة.
puC|pump|مضخة، أعمدة وجدران|Pump rate, columns & walls|م³/ساعة|15|||C|لا يوجد رقم للأعمدة والجدران في الملفات.
trk|pump|سعة الخلاطة|Truck mixer capacity|م³ لكل رحلة|10|||M|من جدول التوريد الذي أرسله مدير المشروع في 25-12-2026.
hlH|crew|عمال اللي|Hose labor|عامل لكل مضخة|2|||M|
hlV|crew|عمال الهزاز|Vibrator labor|عامل لكل هزاز|1|||C|خُفض من 2 في 25-12-2026.
hlP|crew|عمال تركيب الوصلات|Pipe connection labor|عامل لكل مضخة|1|||C|يُحسب فقط عند استعمال المواسير، ويساعده عاملا اللي. خُفض من 3 في 25-12-2026.
hlF|crew|عامل البنزين|Fuel labor|عامل لكل مضختين|1|||M|
vbN|crew|أقل عدد هزازات|Minimum vibrators|هزاز لكل مضخة|2|||M|
vbX|crew|أكبر عدد هزازات|Maximum vibrators|هزاز لكل مضخة|3|||M|
vbS|crew|إنتاج الهزاز، بلاطات ولبشة|Vibrator output, slabs & raft|م³/ساعة لكل هزاز|25|||C|دليل ACI يعطي 5 إلى 15 لكل هزاز. رفعته ليبقى العدد هزازين حتى 50 م³ في الساعة.
vbC|crew|إنتاج الهزاز، أعمدة وجدران|Vibrator output, columns & walls|م³/ساعة لكل هزاز|8|||A|المدى في المرجع 2 إلى 8 لرأس 30 إلى 65 مم.
fwC|crew|نجار تشييك أسفل الشدة|Carpenter checking under formwork|م² لكل نجار|1000|||C|لا يقل عن نجارين، ونجار واحد حتى 300 م².
trs|crew|بداية الفرمجة|Troweling start|% من مدة الصب|30|||M|من مدير المشروع في 25-12-2026. تُقرّب لأول ساعة.
tre|crew|نهاية الفرمجة بعد الصب|Troweling end after pour|ساعة|2|||C|مدير المشروع طلب مدة أقصر في 25-12-2026.
trw|crew|إنتاج الهليكوبتر|Power trowel output|م²/ساعة لكل ماكينة|185|||I|المدى في المرجع 185 إلى 250 لكل مرور في ظروف مثالية، وأخذت الأقل. الحساب على مرورين.
`.trim().split('\n').map(l => { const [id, kind, ar, en, unit, out, crew, eq, src, note] = l.split('|'), o = s => Object.fromEntries((s || '').split(' ').filter(Boolean).map(x => { const [, k, n] = x.match(/^([a-z]+)(.+)$/); return [k, +n]; })); return { id, kind, ar, en, unit, out: +out, crew: o(crew), eq: o(eq), src, note, base: true }; });
const RMAP = new Map(RATES.map(r => [r.id, r]));
const enU = u => ({ 'م³': 'm³', 'م²': 'm²', 'م.ط': 'l.m', 'طن': 'ton', 'كجم': 'kg', 'عدد': 'no.', 'حمام': 'bath' })[u] || u;
const RKIND = k => k === 'pump' ? 'مضخات' : k === 'crew' ? 'عمالة الصب' : WORKS[k]?.[0] || '';
function rateGet(id) { const b = RMAP.get(id), o = Store.get('rates', id); return !b && !o ? null : { ...b, ...o, edited: !!(b && o) }; }
const rateAll = () => [...RATES.map(r => rateGet(r.id)), ...Store.list('rates').filter(r => !RMAP.has(r.id))];
const ratesOf = kind => rateAll().filter(r => r.kind === kind);
const daysAr = n => n === 1 ? 'يوم واحد' : n === 2 ? 'يومان' : `${n} ${n > 10 ? 'يوماً' : 'أيام'}`, crewsAr = n => n === 1 ? 'فرقة واحدة' : n === 2 ? 'فرقتين' : `${n} ${n > 10 ? 'فرقة' : 'فرق'}`;
const half = n => n === .5 ? '½' : nf(n);
const crewTxt = (o, L, m = 1) => Object.entries(o || {}).filter(([, n]) => num(n) > 0).map(([k, n]) => `${half(num(n) * m)} ${L[k][0]}`).join(' + ');
const srcTxt = r => r.edited ? 'رقمك المعدّل' : r.base ? SRC[r.src] : 'أضفته أنت';

/* ---- الحساب: المدة = الكمية ÷ (إنتاج الفرقة × الفرق × الورديات × الكفاءة)، والجمعة إجازة ---- */
const isFri = d => day(d).getDay() === 5;
const addWork = (s, n) => { while (isFri(s)) s = shift(s, 1); for (let i = 1; i < n; i++) do s = shift(s, 1); while (isFri(s)); return s; };
const workDays = (a, b) => { let n = 0; for (let d = a; d <= b && n < 999; d = shift(d, 1)) n += !isFri(d); return n; };
function calc(x) {                      // x: {r, qty, crews, shifts, eff}
  const r = x.r && rateGet(x.r); if (!r || !num(r.out)) return null;
  const shifts = num(x.shifts) || 1, eff = (num(x.eff) || 100) / 100, crews = num(x.crews), qty = num(x.qty), per = num(r.out) * shifts * eff;
  return { r, qty, crews, shifts, eff, per, daily: per * crews, exact: crews && qty ? qty / (per * crews) : 0, days: crews && qty ? Math.max(1, Math.ceil(qty / (per * crews) - 1e-6)) : 0, need: n => qty && n ? Math.ceil(qty / (per * n) - 1e-6) : 0 };
}
const scaleAll = (o, m) => Object.fromEntries(Object.entries(o || {}).filter(([, n]) => num(n) > 0).map(([k, n]) => [k, num(n) * m]));
const resRow = c => c && c.crews ? { men: scaleAll(c.r.crew, c.crews * c.shifts), eq: scaleAll(c.r.eq, c.crews), calc: c } : {};
const sumMen = o => Math.ceil(Object.values(o).reduce((a, b) => a + b, 0) - 1e-6);
// الأعمال قبل الصب: كمية الحديد والشدة من كمية الصبة نفسها (م³)، وشدة البلاطات من المساحة
const PREP = { slab: ['slF', 'slR'], ramp: ['slF', 'slR'], raft: ['raF', 'raR'], colw: ['wcF', 'wcR'], col: ['wcF', 'wcR'], wall: ['wcF', 'wcR'], foot: ['foF', 'foR'], beam: ['beF', 'beR'], blind: ['blF', ''] };
function prepCalc(p, k) { const id = PREP[p.type]?.[{ form: 0, rebar: 1 }[k]]; if (!id) return null; const r = rateGet(id); return calc({ r: id, qty: r.unit === 'م²' ? p.area : qMax(p), crews: p.pc?.[k], shifts: p.psh }); }
const prepDays = (p, k) => Math.min(60, Math.round(num(p.prep?.[k])) || prepCalc(p, k)?.days || 0);
const POSMEN = { eng: 'eng', fore: 'fore', so: 'safe', labor: 'labor', mason: 'mason', carp: 'carp', safe: 'safe', mep: 'mep', fin: 'fin', drv: 'oper', elec: 'elec' };
function pourMen(p) {                   // عمالة الصب من بوزشنات الخطة، كل وردية في يومها
  const pl = plan(p), out = {}; if (!pl) return out;
  for (let s = 0; s < pl.n; s++) { const o = out[dayAt(p, s * 12)] ??= { men: {}, eq: {} }; for (const x of POS) if (POSMEN[x.k]) { const n = staff(pl, s, x); if (n) o.men[POSMEN[x.k]] = (o.men[POSMEN[x.k]] || 0) + n; } o.eq.pump = pl.pumps; }
  return out;
}
function loadOf(D) {                    // المطلوب في كل يوم حسب المهنة والمعدة
  const men = {}, eq = {}, add = (t, i, o) => { for (const [k, n] of Object.entries(o || {})) (t[k] ??= D.map(() => 0))[i] += n; };
  for (const r of lookRange(D[0], D[D.length - 1])) if (!r.others && r.men) D.forEach((d, i) => { if (d >= r.start && d <= r.finish && (!isFri(d) || r.start === r.finish)) { add(men, i, r.men); add(eq, i, r.eq); } });
  for (const p of Store.list('pours').filter(p => p.date)) for (const [d, o] of Object.entries(pourMen(p))) { const i = D.indexOf(d); if (i >= 0) { add(men, i, o.men); add(eq, i, o.eq); } }
  const up = t => Object.fromEntries(Object.entries(t).map(([k, a]) => [k, a.map(n => Math.ceil(n - 1e-6))])), M = up(men);
  return { men: M, eq: up(eq), tot: D.map((_, i) => Object.values(M).reduce((a, x) => a + x[i], 0)) };
}
// المنفذ فعلياً من التقارير اليومية: كمية ÷ (فرق × ورديات)
function actual(id) { if (['puB', 'puS', 'puC'].includes(id)) { let q = 0, h = 0, n = 0; for (const p of Store.list('pours')) if (rateId(p) === id && realRate(p)) { q += num(p.done.q); h += num(p.done.h) * Math.max(1, lens(p).length); n++; } return n ? { out: q / h, n } : null; } let q = 0, c = 0, n = 0; for (const r of Store.list('reports')) for (const w of r.works || []) if (w.r === id && num(w.qty) && num(w.crews)) { q += num(w.qty); c += num(w.crews); n++; } return n ? { out: q / c, n } : null; }

/* ---- جداول الموارد (للاستخدام الداخلي) ---- */
function tMen(w) {
  const D = weekDays(w), L = loadOf(D), s = setup(), rows = (T, t, fill) => Object.keys(T).filter(k => t[k]).map(k => ({ fill, cells: [`${T[k][1]} / ${T[k][0]}`, ...t[k].map(n => n ? String(n) : ''), { t: String(Math.max(...t[k])), bold: 1 }] })), W = 7;
  return {
    rowH: 38,
    title: `Weekly Manpower & Equipment${s.projectEn ? ' – ' + s.projectEn : ''}  |  عمالة ومعدات الأسبوع${s.project ? ' – ' + s.project : ''}`, sub: `${dmy(D[0])} to ${dmy(D[6])}`, sheet: 'Manpower',
    cols: [['Trade / Equipment', 'المهنة / المعدة', 25], ...D.map(d => [`${enDay(d, 'short')} ${+d.slice(8)}`, arDay(d), W]), ['Peak', 'الأعلى', 8]],
    rows: [...rows(MEN, L.men, ''), { fill: '#F6E6E9', cells: [{ t: ['Total manpower', 'مجموع العمالة'], bold: 1 }, ...L.tot.map(n => ({ t: String(n), bold: 1 })), { t: String(Math.max(...L.tot)), bold: 1 }] }, ...rows(MACH, L.eq, '#EEF3F8')],
    notes: [['Calculated from quantities, productivity rates and crew numbers. Pour days use the pouring plan positions.', 'محسوبة من الكميات والإنتاجيات وعدد الفرق، وأيام الصب من بوزشنات خطة الصب.']], sign: ''
  };
}
function tCalc(w) {
  const R = lookRows(w).filter(r => r.calc), s = setup();
  return {
    title: `Duration Calculation${s.projectEn ? ' – ' + s.projectEn : ''}  |  حساب مدد الأنشطة${s.project ? ' – ' + s.project : ''}`, sub: `${dmy(w)} to ${dmy(shift(w, 6))}`, sheet: 'Durations',
    cols: [['Zone', 'المنطقة', 7], ['Activity', 'النشاط', 30], ['Qty', 'الكمية', 11], ['Output / crew / 8 h', 'إنتاج الفرقة', 13], ['Crews', 'الفرق', 7], ['Shifts', 'ورديات', 7], ['Eff. %', 'الكفاءة', 8], ['Days', 'الأيام', 7], ['Crew', 'الفرقة', 22], ['Start', 'البداية', 11], ['Finish', 'النهاية', 11]],
    rows: R.map((r, i) => { const c = r.calc; return { fill: i % 2 ? '#F1F1F1' : '', cells: [r.zone || '–', [`${WORKS[r.kind][1]}${r.en ? ': ' + r.en : ''}`, `${WORKS[r.kind][0]}${r.ar ? ': ' + r.ar : ''}`], `${nf(c.qty)} ${enU(c.r.unit)}`, `${nf(num(c.r.out))} ${enU(c.r.unit)}`, nf(c.crews), nf(c.shifts), nf(c.eff * 100), { t: String(workDays(r.start, r.finish)), bold: 1 }, crewTxt(c.r.crew, MEN) || crewTxt(c.r.eq, MACH) || '–', dmy(r.start), dmy(r.finish)] }; }),
    notes: [['Days = Qty / (output x crews x shifts x efficiency), rounded up. Friday off.', 'المدة = الكمية على (إنتاج الفرقة × الفرق × الورديات × الكفاءة) مع التقريب للأعلى، والجمعة إجازة.']], sign: ''
  };
}

/* ---- الشاشات ---- */
let rKind = 'form';
const sel2 = (l, path, val, opts) => `<label>${l}<select id="f-${path}" data-m="${path}"><option value="">بدون</option>${opts.map(([k, n]) => `<option value="${esc(k)}" ${k === val ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>`;
const perTxt = r => r.kind === 'crew' ? r.unit : r.kind === 'pump' ? 'م³ في الساعة' : `${r.unit} لكل فرقة في وردية 8 ساعات`;
const rItem = r => { const a = actual(r.id); return `<button class="it" data-a="go" data-v="rate-${r.id}"><span><b>${esc(r.ar)}</b><small>${esc(crewTxt(r.crew, MEN) || '')}${crewTxt(r.eq, MACH) ? `${crewTxt(r.crew, MEN) ? '، ' : ''}${esc(crewTxt(r.eq, MACH))}` : ''}</small><small>${esc(srcTxt(r))}</small>${a ? `<small class="gx">المنفذ فعلياً في تقاريرك: ${nf(a.out)} ${esc(r.unit)}</small>` : ''}</span><span class="rv ${r.src === 'C' && !r.edited ? 'est' : ''}"><b>${(r.kind === 'crew' ? num(r.out) : nf(num(r.out)))}</b>${esc(r.unit)}</span></button>`; };
function actBox() {
  const c = calc(E); if (!c) return `<p class="note">اختر بند الإنتاجية واكتب الكمية وعدد الفرق، ويحسب التطبيق المدة والعمالة.</p>`;
  const wd = E.start && E.finish && E.finish >= E.start ? workDays(E.start, E.finish) : 0, need = c.need(wd), men = resRow(c), L = [];
  if (!c.qty) return `<p class="note">إنتاج الفرقة ${nf(c.per)} ${esc(c.r.unit)} في اليوم. اكتب الكمية.</p>`;
  if (c.crews) L.push(['المدة', daysAr(c.days)], ['المستهدف في اليوم', `${nf(c.daily)} ${esc(c.r.unit)}`]);
  if (c.crews && sumMen(men.men)) L.push(['العمالة في اليوم', `${sumMen(men.men)}: ${esc(crewTxt(c.r.crew, MEN, c.crews * c.shifts))}`]);
  if (c.crews && Object.keys(men.eq).length) L.push(['المعدات', esc(crewTxt(c.r.eq, MACH, c.crews))]);
  if (need && need !== c.crews) L.push([`لإنهائه في ${fmt(E.finish, { day: 'numeric', month: 'long' })}`, 'تحتاج ' + crewsAr(need)]);
  return `<dl class="res">${L.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p class="note">إنتاج الفرقة ${nf(num(c.r.out))} ${esc(c.r.unit)} في الوردية. المصدر: ${esc(srcTxt(c.r))}.${!sumMen(c.r.crew) ? ' المصدر لا يذكر عمال هذه الفرقة، أضفهم من شاشة الإنتاجيات.' : ''}</p>`;
}
function actCalc(p) {                    // تغيير الكمية أو الفرق يحدّث النهاية، وتغيير النهاية يحسب الفرق المطلوبة
  const c = calc(E);
  if (c?.days && E.start && p !== 'finish') { E.finish = addWork(E.start, c.days); const f = $('#f-finish'); if (f) f.value = E.finish; }
  const b = $('#calc'); if (b) b.innerHTML = actBox();
}
const prepBox = p => prepOrder(p).map(k => {
  const id = PREP[p.type]?.[{ form: 0, rebar: 1 }[k]], r = id && rateGet(id), c = r && prepCalc(p, k), n = c?.days;
  if (!r) return `<div class="row"><div class="two">${inp(`${WORKS[k][0]}، أيام`, 'prep.' + k, p.prep?.[k], 'inputmode="numeric" placeholder="0"')}</div></div>`;
  return `<div class="row"><div class="two">${inp(`${WORKS[k][0]}، فرق`, 'pc.' + k, p.pc?.[k], 'inputmode="numeric" placeholder="0"')}${inp('الأيام', 'prep.' + k, p.prep?.[k], `inputmode="numeric" placeholder="${n || 0}"`)}</div><p class="note" id="pn-${k}">${prepNote(p, k)}</p></div>`;
}).join('');
function prepNote(p, k) {
  const c = prepCalc(p, k), r = c?.r; if (!c) return '';
  const u = `إنتاج الفرقة ${nf(num(r.out))} ${r.unit} في الوردية`;
  if (!c.qty) return u + (r.unit === 'م²' ? '. اكتب مساحة الشدة.' : '. اكتب كمية الصبة.');
  if (!c.crews) return `${u}، والكمية ${nf(c.qty)} ${r.unit}. اكتب عدد الفرق لحساب الأيام.`;
  return `${nf(c.qty)} ${r.unit} على ${nf(c.daily)} في اليوم = ${daysAr(c.days)}، والعمالة ${sumMen(resRow(c).men)}.`;
}
function prepRefresh() { for (const k of ['form', 'rebar']) { const n = $('#pn-' + k), f = $(`[id="f-prep.${k}"]`); if (n) n.innerHTML = prepNote(E, k); if (n && f) f.placeholder = prepCalc(E, k)?.days || 0; } }
function weekLoad(w) {
  const D = weekDays(w), L = loadOf(D), top = Math.max(...L.tot); if (!top) return '';
  const line = (T, t) => Object.keys(T).filter(k => t[k]).map(k => `<div class="gr ml"><b>${T[k][0]}</b><span class="gn">${t[k].map((n, i) => `<i class="${isFri(D[i]) ? 'fri' : ''}">${n || ''}</i>`).join('')}</span></div>`).join('');
  return `<section class="sec"><div class="hd"><h2>العمالة والمعدات المطلوبة</h2><span>الأعلى ${top}</span></div><div class="gn bars">${L.tot.map((n, i) => `<span><b>${n || ''}</b><i style="height:${Math.round(n / top * 70)}px"></i>${fmt(D[i], { weekday: 'short' }).replace(/^ال(?!اثن)/, '')}</span>`).join('')}</div><details><summary>التفصيل حسب المهنة والمعدة</summary>${line(MEN, L.men)}${line(MACH, L.eq)}</details>${btn('respdf', 'العمالة والمدد PDF', 'pdf', 'l')}${btn('resxls', 'العمالة والمدد Excel', 'xls', 'l')}<p class="note">هذا الملف للاستخدام الداخلي ومنفصل عن ملفات الأسبوع.</p></section>`;
}
const workRate = (w, i) => {
  const r = w.r && rateGet(w.r); if (!r) return '';
  return `<div class="two">${inp('عدد الفرق المنفذة', `works.${i}.crews`, w.crews, 'inputmode="decimal"')}<p class="note prod" id="pr-${i}">${prodTxt(w)}</p></div>`;
};
function prodTxt(w) { const r = rateGet(w.r); if (!r) return ''; const a = num(w.crews) && num(w.qty) ? num(w.qty) / num(w.crews) : 0; return a ? `إنتاج الفرقة ${nf(a)} ${r.unit}، والمرجع ${nf(num(r.out))} (${Math.round(a / num(r.out) * 100)}%)` : `المرجع ${nf(num(r.out))} ${r.unit} لكل فرقة في الوردية`; }
const planOf = d => lookRange(d, d).filter(r => r.kind !== 'insp' && !r.others && (!isFri(d) || r.start === r.finish)).map(r => ({ key: r.act ? 'a:' + r.act : r.kind === 'conc' ? 'p:' + r.pour : `p:${r.pour}:${r.kind}`, r }));
Object.assign(TITLES, { rates: 'الإنتاجيات', rate: 'بند إنتاجية' }); Object.assign(UP, { rates: 'week', rate: 'rates' });
Object.assign(VIEWS, {
  rates() {
    const K = [...new Set(rateAll().map(r => r.kind))], n = q.trim(), R = n ? rateAll().filter(r => [r.ar, r.en, RKIND(r.kind)].join(' ').toLowerCase().includes(n.toLowerCase())) : ratesOf(rKind);
    return `<input id="search" type="search" placeholder="ابحث عن عمل، مثال: حديد" aria-label="بحث" value="${esc(q)}"><div class="chips">${K.map(k => `<button data-a="rkind" data-v="${k}" aria-pressed="${rKind === k}">${RKIND(k)}</button>`).join('')}</div>
      <section class="sec" id="res">${R.map(rItem).join('') || '<p class="msg">لا يوجد بند بهذا الاسم.</p>'}</section>${btn('go', 'إضافة بند جديد', 'plus', 'l', 'rate-new')}<p class="note">الأرقام لوردية 8 ساعات. اضغط أي بند لتعديله، وتُحسب به كل المدد بعد ذلك.</p>`;
  },
  rate() {
    const r = E, b = RMAP.get(r.id), a = r.id && actual(r.id), pump = ['pump', 'crew'].includes(r.kind), grid = (t, T, o) => `<div class="pos">${Object.entries(T).map(([k, n]) => `<label>${n[0]}<input id="f-${t}-${k}" data-m="${t}.${k}" inputmode="decimal" value="${num(o?.[k]) || ''}" placeholder="0"></label>`).join('')}</div>`;
    return `${b ? `<section class="sec"><h2>${esc(r.ar)}</h2><p class="note">المصدر: ${esc(SRC[b.src])}، ${b.out} ${esc(b.unit)}.</p>${b.note ? `<p class="note">${esc(b.note)}</p>` : ''}</section>`
      : `<section class="sec"><h2>البند</h2>${sel2('نوع العمل', 'kind', r.kind, Object.entries(WORKS).filter(([k]) => !['conc', 'insp'].includes(k)).map(([k, v]) => [k, v[0]]))}${inp('الاسم بالعربي', 'ar', r.ar)}${inp('الاسم بالإنجليزي', 'en', r.en, 'dir="ltr"')}${sel('الوحدة', 'unit', r.unit, UNITS)}</section>`}
      <section class="sec">${inp(r.kind === 'crew' ? esc(r.unit) : pump ? 'م³ في الساعة لكل مضخة' : 'إنتاج الفرقة في وردية 8 ساعات' + (r.unit ? ` (${esc(r.unit)})` : ''), 'out', r.out, 'inputmode="decimal"')}${a ? `<p class="note">المنفذ فعلياً في تقاريرك: ${nf(a.out)} ${esc(r.unit)} من ${a.n} تسجيل.</p>${btn('useactual', 'اعتمد الرقم المنفذ', 'ok', 'l s')}` : ''}</section>
      ${pump ? '' : `<section class="sec"><h2>الفرقة الواحدة</h2>${grid('crew', MEN, r.crew)}</section><section class="sec"><h2>معدات الفرقة</h2>${grid('eq', MACH, r.eq)}</section>`}
      ${!r.id ? btn('create', 'حفظ البند', 'ok') : b ? (Store.get('rates', r.id) ? btn('resetrate', 'إرجاع الرقم الأصلي', '', 'l') : '') : delBtn()}`;
  }
});
Object.assign(ACT, {
  rkind(v) { rKind = v; q = ''; render(); },
  useactual() { E.out = Math.round(actual(E.id).out * 100) / 100; saveNow(); render(); toast('اعتُمد الرقم المنفذ'); },
  resetrate() { const id = E.id; clearTimeout(saveT); saveT = 0; Store.del('rates', id); route(); toast('رجع الرقم الأصلي'); },
  async respdf() { const L = await land(); L.draw(tMen(curWeek), 20); const c = tCalc(curWeek); if (c.rows.length) L.draw(c, 19); await show(L, 'عمالة-ومدد-' + curWeek); },
  async resxls() { const c = tCalc(curWeek); await excel([tMen(curWeek), ...(c.rows.length ? [c] : [])], 'عمالة-ومدد-' + curWeek); },
  addplan() {
    for (const { key, r } of planOf(E.id)) if (!E.works.some(w => w.k === key || r.kind === 'conc' && w.p === r.pour)) { const p = r.pour && Store.get('pours', r.pour), rt = r.calc?.r; E.works.push({ k: key, ...(r.kind === 'conc' ? { p: r.pour } : {}), act: r.kind === 'conc' ? 'صب ' + ptype(p)[1] : r.act && r.ar ? r.ar : [WORKS[r.kind][0], r.ar].filter(Boolean).join(': '), loc: [r.zone && 'منطقة ' + r.zone, r.kind === 'conc' && p.locAr].filter(Boolean).join('، '), unit: r.kind === 'conc' ? 'م³' : rt?.unit || '', ...(rt ? { r: rt.id, crews: r.calc.crews * r.calc.shifts } : {}) }); }
    touch(); render(); toast('أُضيفت أعمال البرنامج. اكتب الكمية الفعلية.');
  }
});
