// ===== المراحل: كل مرحلة متصممة قطعة قطعة (وحدة = مربع 48px) =====
class LB {
  constructor() { this.x = 0; this.o = []; this.segs = []; this.sg = null; this.pend = []; }
  add(k, dx, up, r = {}) { this.o.push({ k, x: this.sg.x + dx, y: this.sg.top - up, seg: this.sg, ...r }); return this; }
  g(w, top = 11) { this.sg = { x: this.x, w, top }; this.segs.push(this.sg); this.x += w; this.pend.forEach(f => this.add('carpet', ...f)); this.pend = []; return this; }
  gap(n) { this.x += n; return this; }
  c(dx, up, n = 1) { for (let i = 0; i < n; i++) this.add('coin', dx + i, up); return this; }
  arc(dx, up, n, h = 1.4) { for (let i = 0; i < n; i++) this.add('coin', dx + i, up + Math.sin(i / (n - 1) * Math.PI) * h); return this; }
  p(dx, up, w) { return this.add('plat', dx, up, { w }); }
  b(dx, up, n = 1, h = 1) { for (let i = 0; i < n; i++) for (let j = 0; j < h; j++) this.add('crate', dx + i, up + j); return this; }
  e(t, dx, up = 0, r = 3) { return this.add(t, dx, up, { r }); }
  d(dx, up = 0) { return this.add('drum', dx, up); }
  s(dx, w) { return this.add('spike', dx, 0, { w }); }
  ck(dx) { return this.add('check', dx, 0); }
  goal(dx) { return this.add('goal', dx, 0); }
  it(k, dx, up) { return this.add(k, dx, up); }
  fly(dx, up, mx, my, ms, ph = 0) { this.pend.push([dx, up, { mx, my, ms, ph }]); return this; } // المكان بالنسبة للأرض الجاية
  hint(dx, t) { return this.add('hint', dx, 0, { t }); }
}
// وحش نهاية كل مرحلة: go = بيجري ويخبط، up = بينطّ، fire = بيضرب
const BOSS = [
  { n: 'قائد الهياكل', go: 1 }, { n: 'ديب المقبرة', go: 1, up: 1 }, { n: 'ساحر المعبد', go: 1, fire: 1 }, { n: 'تنين وادي الملوك', up: 1, rain: 1 }, { n: 'العملاق', go: 1, up: 1 }, { n: 'الفرعون', go: 1, up: 1, fire: 1, rain: 1 }
];
const LEVELS = [];
// ===== مراحل متولدة من قطع متجربة: كل قفزة فيها محسوبة =====
function gen(seed, o) {
  return L => {
    const r = rng(seed), pick = a => a[Math.floor(r() * a.length)], G = o.en, F = o.fl, shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    let top = 11, kh = 0, ck = 0; const at = t => (top = Math.max(8, Math.min(11, t))), low = () => at(top + (r() > .5 ? 1 : -1) * (r() > .5 ? 2 : 1)), foe = (dx, up = 0, rr = 3) => L.e(pick(G), dx, up, rr), fly = (dx, up) => L.e(pick(F), dx, up);
    const X = {
      steps() { const a = at(top >= 10 ? top - 2 : top), b = Math.max(6, a - 2); L.gap(3).g(4, a).c(0, 0, 4).gap(3).g(4, b).c(0, 0, 4); fly(2, 3.4); L.gap(3).g(4, a).c(0, 0, 4); },
      carpet() { L.gap(6).fly(-5.2, 0, 2, 0, 3100).g(12, top).c(-4, 1.4, 3); foe(7); fly(9, 3.2); },
      carpets() { if (top < 10) { at(11); L.gap(3).g(6, top).c(1, 0, 4); } const t = at(top - 2); L.gap(8).fly(-6.8, -1, 1, 0, 3000).fly(-3.2, -.4, .6, .8, 3000, .5).g(11, t).c(-6, 2, 5); foe(7); },
      spikes() { L.gap(3).g(15, low()).s(5, 2).p(4, 2, 4).c(4, 2, 4); foe(11); L.it(pick(['chili', 'heart', 'juice']), 13, 0); }
    };
    const K = {
      drum() { at(11); L.gap(3).g(13, 11); if (kh) L.ck(1); L.d(4).p(6, 5, 5).c(6, 5, 5).it('kahk', 9, 6.2); foe(9); },
      wall() { L.gap(3).g(15, low()); if (kh) L.ck(1); L.b(6, 0, 1, 3).it('kahk', 6, 4.6).c(8, 0, 5); foe(11); },
      plank() { L.gap(3).g(15, low()); if (kh) L.ck(1); L.p(5, 2, 4).c(5, 2, 4).it('kahk', 7, 4.2); foe(8); fly(11, 3.2); }
    };
    const plain = () => { const w = 15 + Math.floor(r() * 5); L.gap(3).g(w, low()).arc(-3, 2, 4).c(4, 0, 6); foe(6); foe(9); if (r() > .4) fly(12, 3.2); if (w > 16) L.b(w - 3, 0, 1, 2); };
    const crowd = () => { at(11); L.gap(3).g(24, 11).it('chili', 3, 0).c(5, 0, 12); foe(7); foe(10); foe(13); foe(17); fly(9, 3.2); fly(15, 3.4); };
    L.g(15).c(5, 0, 5); if (o.first) L.hint(2, 'move').hint(6, 'jump').hint(9, 'act').hint(12, 'power'); foe(12, 0, 2);
    const xs = shuf(Object.keys(X)), ks = shuf(Object.keys(K)), run = [plain, X[xs[0]], K[ks[0]], plain, X[xs[1]], crowd, K[ks[1]], X[xs[2]], plain, K[ks[2]], X[xs[3]], crowd];
    if (o.first) run.splice(8, 2, K[ks[2]]), run.splice(3, 1); run.forEach(f => { const k = Object.values(K).includes(f); f(); if (k) kh++; });
    L.gap(3).g(34, 11).ck(2).it('heart', 4, 0).it('chili', 6, 0).hint(5, 'boss').add('arena', 8, 0, { w: 21 });
  };
}

const E1 = { en: ['qolla', 'slipper', 'qolla', 'pop'], fl: ['kite', 'bee'] }, E2 = { en: ['ram', 'qolla', 'cactus', 'slipper', 'pop'], fl: ['ghost', 'bee', 'kite'] }, E3 = { en: ['ram', 'cactus', 'cannon', 'slipper', 'pop', 'qolla'], fl: ['bomb', 'ghost', 'bee'] };
[['هضبة الأهرامات', { en: ['qolla', 'slipper', 'qolla'], fl: ['kite'], first: 1 }, 1021], ['جوه الهرم الأكبر', { en: ['qolla', 'ram', 'pop', 'cactus'], fl: ['kite', 'ghost'] }, 1033], ['معبد الكرنك', { en: ['qolla', 'cactus', 'pop', 'slipper'], fl: ['bee', 'kite', 'bomb'] }, 1049], ['وادي الملوك', { en: ['ram', 'pop', 'qolla', 'slipper'], fl: ['ghost', 'bee'] }, 1061], ['معبد أبو سمبل', { en: ['ram', 'cactus', 'cannon', 'qolla'], fl: ['bomb', 'kite', 'bee'] }, 1087], ['قاعة الفرعون', E3, 1103]].forEach(([name, o, seed], i) => LEVELS.push({ name, theme: i, art: i, build: gen(seed, o) }));
const A0 = 6; // عدد الثيمات والوحوش
// ===== الحكاية: 6 مراحل بنفس الترتيب لكل الأبطال =====
const TLV = [0, 1, 2, 3, 4, 5], TQ = [
  'الرملة حوالين الأهرامات اتحركت، وطلع منها جيش هياكل. قائدهم واقف قدام باب الهرم.',
  'الباب اتفتح والضلمة جوه. امشي على نور المشاعل، وخلي بالك من ديب المقبرة.',
  'النقوش على العواميد بتنوّر لوحدها. ساحر المعبد هو اللي بيصحّي الجيش.',
  'الليل نزل على وادي الملوك، وفي السما تنين بيحرس المقابر.',
  'التماثيل الكبيرة بتتهز. العملاق صحي من نومه وقافل السكة.',
  'آخر باب. الفرعون قاعد على عرش الدهب ومعاه مفتاح الشمس. رجّعه.'], TE = 'الفرعون رجع لتابوته، ومفتاح الشمس نوّر الأهرامات كلها. ومن يومها محدش بينسى أبطال الأهرامات.';
const TALE = {
  hamo: { t: 'أبطال الأهرامات', s: 'الفرعون صحي من نومه وخد مفتاح الشمس، والأهرامات ضلمت. آنس مسك سيف اللهب وقال: أنا اللي هدخل الأول.' },
  hana: { t: 'أبطال الأهرامات', s: 'الفرعون صحي من نومه وخد مفتاح الشمس، والأهرامات ضلمت. سجدة شدّت قوسها وقالت: السهم ده عارف طريقه.' },
  oday: { t: 'أبطال الأهرامات', s: 'الفرعون صحي من نومه وخد مفتاح الشمس، والأهرامات ضلمت. زين لبس درعه وقال: محدش هيعدّي من ورايا.' },
  farida: { t: 'أبطال الأهرامات', s: 'الفرعون صحي من نومه وخد مفتاح الشمس، والأهرامات ضلمت. ليانا رفعت عصايتها وقالت: النور هيرجع الليلة.' }
}; for (const k in TALE) Object.assign(TALE[k], { lv: TLV, q: TQ, e: TE });
const OWN = new Proxy([], { get: (t, p) => typeof p === 'string' && +p >= 0 && +p < 6 ? [Save.d.who, +p] : undefined });
const openLv = l => { if (!OWN[l]) return LEVELS[l].mode !== 'final' || talesDone() >= HKEYS.length || !!Save.d.fin; return !l || !!Save.d.st[l - 1]; };
// سلال الهدايا: بتتحط لوحدها فوق المساحات الفاضية
function placeBaskets(b, lv) {
  const kinds = ['grow', 'coins', 'grow', 'heart', 'coins', 'grow', 'chili', 'coins', 'grow', 'shieldp', 'juice']; let n = lv * 3;
  b.segs.slice().forEach(s => { if (s.w < 9) return; let last = -9; for (let x = 4; x <= s.w - 5; x++) { if (x - last < 6) continue; const bad = b.o.some(o => !['hint', 'coin', 'qolla', 'slipper'].includes(o.k) && o.x + (o.w || 1) + 1 >= s.x + x && o.x - 2 <= s.x + x && !(o.k === 'arena')) || b.o.some(o => o.k === 'coin' && Math.abs(o.x - s.x - x) < 2 && s.top - o.y > 1) || b.o.some(o => o.k === 'arena' && s.x + x > o.x - 2); if (bad) continue; b.o.push({ k: 'basket', x: s.x + x, y: s.top - 3, seg: s, c: kinds[n++ % kinds.length] }); last = x; } });
}
