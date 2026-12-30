// ===== الأبطال: رسومات تشيبي متفصّلة لمفاصل، والسلاح بيتركّب في الإيد =====
const HS = PHONE ? 1.8 : 2.4, HA = 2.4; // دقة صور الأبطال
const HEROES = {
  hamo: { n: 'أنس', c: '#ff7a2e', fits: ['بطل النار', 'بطل البحر', 'نجم الكرة', 'البطل الدهبي'], ult: { n: 'سيف العمالقة', k: 'sword', t: 'flame', c: ['#ffd25e', '#ff5a1f', '#b3122e'] } },
  hana: { n: 'سجدة', girl: 1, c: '#ff5aa8', fits: ['أميرة القمر', 'أميرة النيل', 'وردة الليل', 'الأميرة الدهبية'], ult: { n: 'عين الشمس', k: 'eye', t: 'novao', c: ['#ffd5f0', '#ff5aa8', '#6a2ac8'] } },
  oday: { n: 'زين', c: '#f2b61f', fits: ['صاحب البرق', 'فارس الليل', 'فارس التلج', 'برق بنفسجي'], ult: { n: 'عصر التلج', k: 'ice', t: 'shardi', c: ['#f0fbff', '#5fbcff', '#24409a'] } },
  farida: { n: 'ليانا', girl: 1, c: '#ffb52e', fits: ['بنت الشمس', 'بنت النار', 'بنت النجوم', 'ساحرة النور'], ult: { n: 'خسوف القمر', k: 'moon', t: 'orb', c: ['#fff3a8', '#ffb52e', '#e0562a'] } }
};
const HKEYS = Object.keys(HEROES), FITS = {}, HULT = {}; HKEYS.forEach(k => { Object.defineProperty(FITS, k, { get: () => HEROES[k].fits }); HULT[k] = HEROES[k].ult; });
// رقم رسمة اللبس. بطلك ليه نسختين: 0-3 ولد و4-7 بنت
const FT = w => (Save.d.fit[w] || 0) + (w === 'hero12' && Save.d.hg ? 4 : 0);
const GIRL = w => !!HEROES[w].girl, NEXT = w => HKEYS[(HKEYS.indexOf(w) + 1) % HKEYS.length], BASE = (w, f) => 'h_' + w + f;
// مهارات كل بطل: a = الضربة القريبة، p = الضربة البعيدة
// كل سلاح ليه ضربة قريبة وضربة بعيدة لوحده
const KIT = {
  hamo: [
    { a: 'combo', al: 'كومبو', p: 'wall', pl: 'حيطة نار', c: 0xffa030, ha: 'سيف اللهب: دوس 3 مرات ورا بعض، والتالتة بتولّع وتزق', hp: 'حيطة نار على الأرض تحرق اللي يعدّي' },
    { a: 'whirl', al: 'مروحة', p: 'falcon', pl: 'صقر', c: 0x8fd8ff, ha: 'رمح الصقر: بيلفّ الرمح، يصدّ الكور ويعلّقه في الهوا', hp: 'صقر دهب ينقضّ ويطيّر الوحوش' },
    { a: 'launch', al: 'تطيير', p: 'pyra', pl: 'هرم', c: 0xffc07a, ha: 'شاكوش الهرم: خبطة تطيّر الوحش في السما', hp: 'هرم يطلع من الأرض، واطلع فوقه كمان' }],
  hana: [
    { a: 'back', al: 'شقلبة', p: 'split', pl: 'سهم متفرّع', c: 0xffc0e0, ha: 'قوس الملكة: بتتشقلب لقدّام فوق الوحوش وبتضرب سهمين', hp: 'سهم بينفجر لـ8 سهام' },
    { a: 'pillar', al: 'عمود نور', p: 'sun', pl: 'شمس', c: 0xffd75e, ha: 'عصاية الشمس: عمود نور ينزل على أقرب وحش', hp: 'شمس صغيرة بتضرب الوحوش لوحدها' },
    { a: 'flurry', al: 'طعنات', p: 'poison', pl: 'سحابة سم', c: 0x8af07a, ha: 'خنجر السم: 6 طعنات سريعة ورا بعض', hp: 'سحابة سم بتخلّص على اللي جواها' }],
  oday: [
    { a: 'frost', al: 'تجميد', p: 'snow', pl: 'كورة تلج', c: 0xbfeaff, ha: 'سيف الجليد: نفخة بتجمّد كل اللي قدامه', hp: 'كورة تلج بتكبر وهي ماشية' },
    { a: 'guard', al: 'صدّة', p: 'roar', pl: 'زئير', c: 0xffa05a, ha: 'درع الأسد: بيصدّ، واللي يخبط فيه يطير', hp: 'زئير بيزق الوحوش ويدوّخهم' },
    { a: 'hook', al: 'سحبة', p: 'storm', pl: 'سحابة رعد', c: 0x9ff0e8, ha: 'بلطة العاصفة: بيسحب الوحش بالسلسلة لحد عنده', hp: 'سحابة بتمشي وتنزّل برق' }],
  farida: [
    { a: 'rays', al: 'طعنات نور', p: 'rain', pl: 'مطر رماح', c: 0xffd23a, ha: 'شوكة النيل: 3 طعنات نور طويلة قدامها', hp: 'رماح دهب تنزل من السما على الوحوش' },
    { a: 'stars', al: 'نجوم', p: 'hole', pl: 'دوّامة', c: 0xe08aff, ha: 'عصاية السحر: نجوم بتنفجر حواليها وتزق الوحوش', hp: 'دوّامة بتشفط الوحوش وتنفجر' },
    { a: 'orbit', al: 'لفّة', p: 'moon', pl: 'قمر', c: 0xffe08a, ha: 'منجل القمر: المنجل بيلفّ حواليها لوحده', hp: 'قمر كبير بيقع على الوحش وينفجر' }]
}, SPD = { hamo: 300, hana: 292, oday: 314, farida: 290 };
const WNOW = w => typeof Save === 'undefined' ? 0 : Math.min(2, Save.d.wep[w] || 0), SKL = {};
Object.keys(KIT).forEach(w => { KIT[w].forEach(k => { k.spd = SPD[w]; }); Object.defineProperty(SKL, w, { get: () => KIT[w][WNOW(w)], enumerable: true }); });
const WEP = {
  hamo: [{ n: 'سيف اللهب', r: 20, c: 0xff8a2e }, { n: 'رمح الصقر', r: 28, c: 0xbfe4ff }, { n: 'شاكوش الهرم', r: 16, c: 0xffc07a }],
  hana: [{ n: 'قوس الملكة', r: 12, c: 0xffc0e0 }, { n: 'عصاية الشمس', r: 18, c: 0xffe27a }, { n: 'خنجر السم', r: 8, c: 0x9ff07a }],
  oday: [{ n: 'سيف الجليد', r: 20, c: 0xa8e4ff }, { n: 'درع الأسد', r: 12, c: 0xff9a4a }, { n: 'بلطة العاصفة', r: 18, c: 0xc8f0ea }],
  farida: [{ n: 'شوكة النيل', r: 28, c: 0xffb84a }, { n: 'عصاية السحر', r: 16, c: 0xe08aff }, { n: 'منجل القمر', r: 24, c: 0xfff0b0 }]
};
// السلاح مرسوم ناحية اليمين والإيد عند (40، 50) من الصورة
function drawWeapon(c, w, i) { const m = IMG['w_' + w + i]; if (m) { if (w === 'hana' && !i) { c.translate(7, 0); c.scale(1.5, 1.35); } c.imageSmoothingQuality = 'high'; c.drawImage(m, -40, -50, 130, 100); } }
const WI = w => Math.min(2, Save.d.wep[w] || 0);
// بيحط السلاح على فريم: a = [x, y, زاوية, ورا؟]
function putWep(c, a, w, i, img, sx, sy, sw, sh, k) {
  const W = () => { c.save(); c.translate(a[0], a[1]); c.rotate(a[2] * Math.PI / 180); if (Math.cos(a[2] * Math.PI / 180) < 0) c.scale(1, -1); { const z = 1.06 * (a[4] || 1); c.scale(z, z); } drawWeapon(c, w, i); c.restore(); };
  if (a[3]) { W(); c.drawImage(img, sx, sy, sw, sh, 0, 0, FW, FH); return; }
  c.drawImage(img, sx, sy, sw, sh, 0, 0, FW, FH); W(); c.save(); el(c, a[0], a[1], 5.6); c.clip(); c.drawImage(img, sx, sy, sw, sh, 0, 0, FW, FH); c.restore();
}
function composeHero(w, f, wp) {
  const img = IMG[BASE(w, f)], cw = FW * HS, ch = FH * HS, cv = document.createElement('canvas'); cv.width = cw * 8; cv.height = ch * 4; const c = cv.getContext('2d'), A = HANCH[w][f];
  for (let i = 0; i < 32; i++) { c.save(); c.beginPath(); c.rect(i % 8 * cw, (i >> 3) * ch, cw, ch); c.clip(); c.translate(i % 8 * cw, (i >> 3) * ch); c.scale(HS, HS); putWep(c, A[i], w, Math.min(2, wp), img, i % 8 * FW * HA, (i >> 3) * FH * HA, FW * HA, FH * HA); c.restore(); }
  return cv;
}
// صورة صغيرة للاختيار
const TW = 150; function thumb(w, f, wp) { const im = IMG['t_' + w + f], cv = document.createElement('canvas'); cv.width = TW * 2; cv.height = FH * 2; if (!im) return cv; const c = cv.getContext('2d'); c.scale(2, 2); c.translate(-(FW - TW) / 2, 0); putWep(c, HANCH[w][f][0], w, Math.min(2, wp), im, 0, 0, im.width, im.height); return cv; }
const HNAME = w => HEROES[w].n;
