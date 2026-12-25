// ===== منطق اللعبة =====
const WH = 720, GRAV = 1700, JUMP = 760;
const Save = { d: { open: 1, kahk: {}, best: {}, who: 'hamo', mute: false, bank: 0, up: {}, st: {}, diff: 1, fit: {}, wep: {}, vm: 100, vs: 100, vib: true, bs: 100, bo: 100, flip: false, q: 0 }, load() { try { Object.assign(this.d, JSON.parse(localStorage.getItem('hamloly') || '{}')); } catch (e) {} }, put() { try { localStorage.setItem('hamloly', JSON.stringify(this.d)); } catch (e) {} } };
const UPG = [
  { k: 'heart', n: 'قلب زيادة', d: 'تبدأ كل مرحلة بقلب أكتر', c: [80, 160], i: 'heart' }, { k: 'dj', n: 'نطّة مزدوجة', d: 'نطّ تاني وانت في الهوا', c: [150], i: 'drum' },
  { k: 'power', n: 'ضربة أقوى', d: 'ضربتك البعيدة أكبر وأسرع', c: [100, 180], i: 'chili' }, { k: 'magnet', n: 'مغناطيس', d: 'الفوانيس القريبة تيجي لوحدها', c: [120], i: 'coin' }, { k: 'energy', n: 'قاضية أسرع', d: 'الطاقة تتملي أسرع', c: [90, 170], i: 'juice' }
]; const lvl = k => Save.d.up[k] || 0, buzz = n => { if (Save.d.vib) try { navigator.vibrate && navigator.vibrate(n); } catch (e) {} };
// سهل، عادي، صعب، صعب جدًا
const DIFF = [{ n: 'سهل', hp: 6, sp: .75, b: 3 }, { n: 'عادي', hp: 4, sp: .95, b: 4 }, { n: 'صعب', hp: 3, sp: 1.25, b: 6 }, { n: 'صعب جدًا', hp: 2, sp: 1.5, b: 8 }], dif = () => DIFF[Save.d.diff] || DIFF[1];
const SK = w => w + '_' + (Save.d.fit[w] || 0) + '_' + Math.min(2, Save.d.wep[w] || 0); // اللبس والسلاح المختارين
const In = { ax: 0, l: 0, r: 0, j: 0, a: 0, p: 0, u: 0, jp: 0, ap: 0, pp: 0, up: 0 }; // حالة التحكم
// جودة الرسومات: 0 تلقائي، 1 خفيفة، 2 متوسطة، 3 عالية
let AQ = 2; const QL = () => Save.d.q ? Save.d.q - 1 : AQ;
// الضربة القريبة: t مدة، cd راحة، v سرعة، fly من غير جاذبية، im محدش يقدر يأذيك، box = [قدام، ورا، فوق، تحت]
const ACTS = { dash: { t: .24, cd: .55, v: 640, fly: 1, box: [54, 12, 34, 34] }, spin: { t: .36, cd: .52, rad: 1, box: [60, 60, 34, 36] }, upper: { t: .36, cd: .6, v: 190, im: 1, box: [48, 16, 84, 20] }, blink: { t: .18, cd: .62, v: 880, fly: 1, im: 1, arc: 0, box: [50, 34, 34, 34] }, flip: { t: .42, cd: .62, v: 370, im: 1, rad: 1, box: [42, 42, 46, 38] }, halo: { t: .36, cd: .66, rad: 1, im: 1, arc: 0, box: [92, 92, 74, 38] }, surf: { t: .44, cd: .68, v: 470, im: 1, arc: 0, box: [52, 26, 24, 38] }, slam: { t: .32, cd: .6, im: 1, box: [52, 24, 34, 40] }, slide: { t: .38, cd: .62, v: 550, im: 1, box: [54, 14, 14, 38] } };
// الضربة البعيدة: راحة، صوت، جزيئات
const SHOT = { fist: { cd: .7, s: 'fist', fx: 'fire' }, twister: { cd: .95, s: 'whirl', fx: 'petal' }, rock: { cd: .85, s: 'fist', fx: 'fire' }, stars: { cd: .62, s: 'dash', fx: 'spark' }, disc: { cd: .9, s: 'whirl', fx: 'gold' }, laser: { cd: .95, s: 'charge', fx: 'gold' }, bubbles: { cd: .8, s: 'jump', fx: 'drop' }, quake: { cd: .85, s: 'smash', fx: 'dust' }, shards: { cd: .8, s: 'kahk', fx: 'snow' } };
const HINTS = {
  move: () => document.body.classList.contains('touch') || matchMedia('(pointer:coarse)').matches ? 'حرّك الجويستيك يمين وشمال عشان تمشي' : 'امشي يمين وشمال بالأسهم', jump: 'دوس نطّ، وطوّل على الزرار عشان تنطّ أعلى', stomp: 'نطّ فوق العدو عشان تهزمه',
  act: w => SKL[w].ha,
  power: w => SKL[w].hp,
  basket: 'انطح السلة من تحت، فيها مفاجأة!',
  drum: 'اطلع على الطبلة وهي تطيّرك', cactus: 'اللي عليه شوك ما تنطّش عليه، اضربه أو عدّيه', carpet: 'اركب البساط واستنى اللحظة الصح',
  juice: 'عصير القصب: سرعة وقوة 8 ثواني!', shield: 'الكركديه: فقاعة تحميك من ضربة', boss: 'الزعيم قدامك! اهرب منه، ولما يدوخ نطّ فوقه أو اضربه بكل قوتك', bee: 'الطاير ده بينقضّ عليك، نطّ عليه وهو نازل', cannon: 'المدفع بيضرب كور، نطّ من فوقها أو اضربها', ice: 'الأرض تلج وبتزحلق! فرمل بدري'
};

class Boot extends Phaser.Scene { constructor() { super('boot'); } create() { this.add.text(0, 0, ''); loadArt().then(() => this.go()); } async go() { makeTextures(this); UI.ok = 1; await monsters(this, 0); this.scene.start('play', { lv: 0, demo: true }); UI.show('title'); UI.portraits(); } }

class Play extends Phaser.Scene {
  constructor() { super('play'); }
  init(d) { this.lv = d.lv || 0; this.demo = !!d.demo; this.cp = d.cp === undefined ? -1 : d.cp; this.coins = d.coins || 0; this.kahk = d.kahk ? d.kahk.slice() : []; this.t0 = d.time || 0; this.falls = d.falls || 0; this.deaths = d.deaths || 0; this.en100 = d.en100 === undefined ? 40 : d.en100; }
  im(x, y, k, o = 1) { return this.add.image(x, y, k).setScale(o / S); }
  create() {
    const L = LEVELS[this.lv], b = new LB(); L.build(b); placeBaskets(b, this.lv); if (this.lv === 0) { b.o.push({ k: 'hint', x: 27, y: 11, t: 'power' }); } const fb = b.o.filter(o => o.k === 'basket')[0]; if (this.lv === 0 && fb) b.o.push({ k: 'hint', x: fb.x - 4, y: 11, t: 'basket' }); this.L = L; this.pshots = []; this.ult = 0; this.pcd = 0; this.cast = 0; this.sweeps = []; this.th = THEMES[L.theme]; const tn = L.theme, ti = this.th.b === undefined ? tn : this.th.b; themeTextures(this, tn); dropMonsters(this, this.lv); this.own = OWN[this.lv]; this.gl_ = this.th.gl || [0xffd98a, 0xffc070, 0x6af0e8, 0xffd98a, 0xffc8a0, 0xff7a3a, 0x9affd0, 0xbfe4ff, 0xff8ad0][ti];
    this.W = b.x * T; this.segs = b.segs; this.time_ = 0; this.over = false; this.boss = null; this.carp = []; this.en = []; this.hints = []; this.checks = []; this.crates = new Map(); this.arena = null; this.goal = null; this.hs = 0; this.combo = 0; this.comboT = 0; this.mx = Math.max(5, dif().hp) + lvl('heart'); this.sp = dif().sp; this.ice = this.th.kind === 'snow' && tn === 7 || !!this.th.ice; this.ucd = 0; this.chipT = 0; this.uhit = 0; this.sqY = 1;
    this.physics.world.setBounds(0, -400, this.W, WH + 800); this.physics.world.gravity.y = GRAV * (this.th.low ? .72 : 1); this.physics.world.timeScale = 1;
    // خلفية
    this.bg = this.add.image(0, 0, 'sky' + tn).setScrollFactor(0).setDepth(-50);
    this.stars = null; if (!this.th.sun && (ti === 3 || ti === 2 || ti === 8 || this.th.night)) { const g = this.add.graphics().setScrollFactor(0).setDepth(-49), r = rng(9); for (let i = 0; i < 90; i++) { g.fillStyle(0xffffff, .25 + r() * .7); g.fillCircle((r() - .5) * 1500, (r() - .7) * 560, .7 + r() * 1.5); } if (ti !== 2) { g.fillStyle(0xfff3c9, .12); g.fillCircle(230, -150, 78); g.fillStyle(0xfff3c9, 1); g.fillCircle(230, -150, 46); g.fillStyle(0xe9d8a0, 1); g.fillCircle(216, -162, 9); g.fillCircle(246, -138, 12); g.fillCircle(240, -170, 5); } this.stars = g; }
    if (!this.stars && !this.th.ice && !this.th.fx?.match(/rain|bub/) && (ti === 0 || ti === 1 || ti === 6 || ti === 7 || this.th.sun)) { this.sun = this.add.graphics().setScrollFactor(0).setDepth(-49); for (const [r, a] of [[110, .12], [80, .18], [50, 1]]) { this.sun.fillStyle(ti === 1 ? 0xffe08a : 0xfff6cf, a); this.sun.fillCircle(ti === 1 ? -180 : 240, ti === 1 ? 10 : -140, r); } this.stars = this.sun; }
    this.par = [['far', .12, -48], ['near', .32, -47]].map(([k, f, d]) => { const s = this.add.tileSprite(0, 0, 100, 420, k + tn).setScrollFactor(0).setDepth(d).setOrigin(.5, 1); s.tileScaleX = s.tileScaleY = 1 / BS; s.f = f; return s; });
    this.clouds = ti === 2 || ti === 5 ? [] : [0, 1, 2, 3].map(i => { const q = this.im(0, 0, 'puffcloud', [1, .7, .85, .6][i]).setScrollFactor(0).setDepth(-48.5).setAlpha([.9, .4, 0, .16, .8, 0, .7, .85, .2][ti]); q.o = i; return q; });
    this.roof = ti === 2 ? this.add.rectangle(0, 0, 10, 10, parseInt(this.th.far.slice(1), 16)).setScrollFactor(0).setDepth(-48).setOrigin(.5, 0) : null;
    // أرض
    this.solid = this.physics.add.staticGroup(); this.plats = this.physics.add.staticGroup(); this.crateG = this.physics.add.staticGroup(); this.baskG = this.physics.add.staticGroup();
    const pit = this.add.tileSprite(this.W / 2, WH - 18, this.W + 1200, 60, 'pit' + tn).setDepth(12).setAlpha(.92); pit.tileScaleX = pit.tileScaleY = 1 / S; this.pit = pit; this.add.rectangle(this.W / 2, WH + 9, this.W + 1200, 420, parseInt(this.th.pit.slice(1), 16)).setOrigin(.5, 0).setDepth(12);
    const gfx = this.add.graphics().setDepth(3);
    b.segs.forEach((s, si) => {
      const x = s.x * T, y = s.top * T, w = s.w * T, h = WH - y + 40, r = this.add.rectangle(x + w / 2, y + h / 2, w, h).setVisible(false); this.physics.add.existing(r, true); r.seg = s; this.solid.add(r);
      const hv = h + 420, d = this.add.tileSprite(x, y, w, hv, 'dirt' + tn).setOrigin(0).setDepth(1); d.tileScaleX = d.tileScaleY = 1 / S;
      this.add.image(x, y, 'deep').setOrigin(0).setDisplaySize(w, h).setDepth(2); this.add.rectangle(x, y + h, w, 420, 0x1e0532, .55).setOrigin(0).setDepth(2);
      gfx.fillStyle(0x000000, .12); gfx.fillRect(x, y, 7, hv); gfx.fillRect(x + w - 7, y, 7, hv); gfx.lineStyle(2.4, 0x2a1a3e, 1); gfx.lineBetween(x, y, x, y + hv); gfx.lineBetween(x + w, y, x + w, y + hv);
      const t = this.add.tileSprite(x - 3, y - 2, w + 6, 30, 'top' + tn).setOrigin(0).setDepth(4); t.tileScaleX = t.tileScaleY = 1 / S;
      this.decor(s, si, ti);
    });
    // عناصر
    this.items = this.physics.add.staticGroup(); this.eg = this.physics.add.group({ allowGravity: false }); this.hz = this.physics.add.staticGroup(); this.cg = this.physics.add.group({ allowGravity: false, immovable: true }); this.shots = this.physics.add.group({ allowGravity: false });
    let kn = 0, cn = 0; this.coinTotal = 0;
    b.o.forEach(o => {
      const x = o.x * T + T / 2, y = o.y * T, gy = y - T / 2;
      switch (o.k) {
        case 'coin': { this.coinTotal++; const c = this.item(x, gy, 'coin', 'coin', 30, 38); c.ph = o.x * .5; break; }
        case 'plat': { const w = o.w * T, px = o.x * T, ts = this.add.tileSprite(px, y, w, 22, ti === 4 || ti === 7 ? 'plankc' : 'plank').setOrigin(0).setDepth(4); ts.tileScaleX = ts.tileScaleY = 1 / S; const r = this.add.rectangle(px + w / 2, y + 8, w, 16).setVisible(false); this.physics.add.existing(r, true); r.body.checkCollision.down = r.body.checkCollision.left = r.body.checkCollision.right = false; this.plats.add(r); r.body.checkCollision.down = r.body.checkCollision.left = r.body.checkCollision.right = false; break; }
        case 'crate': { const c = this.im(x, gy, 'crate').setDepth(5); this.physics.add.existing(c, true); c.body.setSize(T, T); c.body.reset(x, gy); this.crateG.add(c); c.body.setSize(T, T); c.body.position.set(x - 24, gy - 24); c.body.updateCenter(); this.physics.world.staticTree.remove(c.body); this.physics.world.staticTree.insert(c.body); c.gx = o.x; c.gy = o.y; this.crates.set(o.x + ',' + o.y, c); break; }
        case 'basket': { const c = this.im(x, y - 24 + 26 - 75, 'basket0').setDepth(5); const q = this.add.rectangle(x, y - 24, 50, 46).setVisible(false); this.physics.add.existing(q, true); this.baskG.add(q); q.im = c; q.c = o.c; c.y0 = c.y; this.tweens.add({ targets: c, angle: { from: -2, to: 2 }, duration: 1500, yoyo: true, repeat: -1, ease: 'sine.inOut' }); break; }
        case 'spike': { for (let i = 0; i < o.w * 2; i++) this.im(o.x * T + 12 + i * 24, y - 12, 'spike').setDepth(2); const r = this.add.rectangle(o.x * T + o.w * T / 2, y - 9, o.w * T - 14, 16).setVisible(false); this.physics.add.existing(r, true); this.hz.add(r); (o.seg.sp = o.seg.sp || []).push([o.x * T, (o.x + o.w) * T]); break; }
        case 'drum': { const d = this.item(x, y - 20, 'drum', 'drum', 52, 30); d.y0 = y - 20; break; }
        case 'check': { const c = this.im(x, y, 'check0').setOrigin(.5, 1).setDepth(4); c.i = cn++; c.on = false; this.checks.push(c); break; }
        case 'goal': this.mkGoal(x, y); break;
        case 'kahk': { const i = kn++; if (!this.kahk.includes(i)) { const c = this.item(x, gy, 'kahk', 'kahk', 44, 44); c.i = i; c.ph = i; } break; }
        case 'heart': case 'juice': case 'shieldp': case 'chili': { const c = this.item(x, gy, o.k, o.k, 40, 44); c.ph = o.x; break; }
        case 'hint': this.hints.push({ x: o.x * T, t: o.t }); break;
        case 'arena': this.arena = { x0: o.x * T, x1: (o.x + o.w) * T, y, on: false }; break;
        case 'carpet': { const s = this.im(x + T, y + 10, 'carpet').setDepth(5); this.cg.add(s); s.body.setSize(132 * S, 14 * S).setOffset(6 * S, 5 * S); s.body.checkCollision.down = s.body.checkCollision.left = s.body.checkCollision.right = false; s.body.immovable = true; s.body.allowGravity = false; Object.assign(s, { bx: x + T, by: y + 10, mx: o.mx * T, my: o.my * T, ms: o.ms, ph: o.ph }); this.carp.push(s); break; }
        default: this.spawn(o.k, x, y, o);
      }
    });
    this.crates.forEach(c => this.crateFaces(c));
    // اللاعب
    let sx = 2.5 * T, sy = b.segs[0].top * T; const cs = this.checks[this.cp]; if (cs) { sx = cs.x; sy = cs.y; this.checks.forEach(c => { if (c.i <= this.cp) { c.on = true; c.setTexture('check1'); } }); }
    this.who = Save.d.who; const p = this.p = this.physics.add.sprite(sx, sy - 44, SK(this.who), 'idle0').setOrigin(.5, OY).setScale(1 / HS).setDepth(9);
    p.body.setSize(28 * HS, 64 * HS).setOffset(86 * HS, 88 * HS); p.body.setMaxVelocity(900, 1100); p.body.setCollideWorldBounds(true);
    Object.assign(this, { hp: dif().hp + lvl('heart'), dj: 0, inv: 0, coy: 0, buf: 0, act: 0, cd: 0, turbo: 0, shield: false, safe: { x: sx, y: sy }, face: 1, stun: 0, jumping: false, air: 0, ride: null, look: 0, dead: false });
    this.bub = this.im(sx, sy, 'bubble').setDepth(10).setVisible(false); this.spin = this.im(sx, sy, 'spin').setDepth(10).setVisible(false); this.sh = this.add.ellipse(sx, sy, 34, 8, 0x000000, .22).setDepth(6);
    // جزيئات
    const E = (k, cfg) => this.add.particles(0, 0, k, { emitting: false, ...cfg }).setDepth(11);
    this.fx = { hit: E('ray', { speed: { min: 90, max: 260 }, scale: { start: .5 / S, end: 0 }, lifespan: 240, rotate: { min: 0, max: 360 }, tint: [0xffffff, 0xffe27a], blendMode: 'ADD' }), drop: E('dot', { speed: { min: 40, max: 190 }, angle: { min: 200, max: 340 }, gravityY: 700, scale: { start: 1, end: .2 }, lifespan: 460, tint: [0xd5fbff, 0x5fd8ff, 0x28a9d8], blendMode: 'ADD' }), snow: E('dot', { speed: { min: 20, max: 150 }, scale: { start: 1, end: 0 }, lifespan: 480, tint: [0xffffff, 0xbfe6ff, 0x8fd0ff], blendMode: 'ADD' }), gold: E('dot', { speed: { min: 20, max: 160 }, scale: { start: 1, end: 0 }, lifespan: 420, tint: [0xffffff, 0xffe27a, 0xc9a2ff], blendMode: 'ADD' }), dust: E('puff', { speed: { min: 10, max: 70 }, angle: { min: 200, max: 340 }, scale: { start: .45, end: 0 }, alpha: { start: .7, end: 0 }, lifespan: 380 }), spark: E('dot', { speed: { min: 40, max: 170 }, scale: { start: .7, end: 0 }, lifespan: 420, tint: [0xffe27a, 0xffffff, 0xffb347], blendMode: 'ADD' }), shard: E('shard', { speed: { min: 120, max: 330 }, angle: { min: 200, max: 340 }, gravityY: 1000, rotate: { start: 0, end: 540 }, scale: { start: .7, end: .35 }, lifespan: 700 }), chip: E('chip', { speed: { min: 100, max: 320 }, angle: { min: 190, max: 350 }, gravityY: 1000, rotate: { start: 0, end: 500 }, scale: { start: .8, end: .3 }, lifespan: 650 }), fire: E('dot', { speed: { min: 20, max: 130 }, scale: { start: 1.5, end: 0 }, lifespan: 380, tint: [0xffe37a, 0xff9d2e, 0xff4d1f], blendMode: 'ADD' }), petal: E('conf', { speed: { min: 60, max: 240 }, rotate: { start: 0, end: 720 }, scale: { start: .8, end: .2 }, lifespan: 600, tint: [0xffffff, 0x9ff3ff] }), conf: E('conf', { speed: { min: 120, max: 460 }, angle: { min: 220, max: 320 }, gravityY: 500, rotate: { start: 0, end: 720 }, scale: { start: .8, end: .4 }, lifespan: 1600, tint: [0xffd25e, 0xffffff, 0xffb347] }) };
    if (tn === 7) this.add.particles(0, 0, 'puff', { x: { min: 0, max: this.W }, y: { min: 60, max: 260 }, speedX: { min: -46, max: -12 }, speedY: { min: 40, max: 95 }, scale: { min: .1, max: .3 }, alpha: { start: .95, end: 0 }, lifespan: 6500, quantity: 2, frequency: 45000 / this.W * 3, advance: 6500 }).setDepth(11);
    if (ti >= 2) this.add.particles(0, 0, 'dot', { x: { min: 0, max: this.W }, y: { min: 100, max: 620 }, speedX: { min: -14, max: 14 }, speedY: { min: -26, max: -6 }, scale: { min: .12, max: .34 }, alpha: { start: .7, end: 0 }, lifespan: 5000, quantity: 1, frequency: 55000 / this.W * 2.5, tint: [0xffd25e, 0x7af2ea, 0xffffff, 0xffb27a, 0xffffff, 0xff8a2a, 0xe8ffb0, 0xffffff, 0xffd25e][ti], blendMode: 'ADD', advance: 5000 }).setDepth(8);
    // تصادم
    const ph = this.physics.add; ph.collider(p, this.solid, (a, g) => { if (p.body.blocked.down && g.seg) this.onSeg(g.seg); }); ph.collider(p, this.plats); ph.collider(p, this.crateG); ph.collider(p, this.baskG, (a, q) => { if (p.body.blocked.up && p.y > q.y) this.bonk(q); }); ph.collider(p, this.cg, (a, c) => { if (p.body.touching.down) this.ride = c; });
    ph.overlap(p, this.items, (a, i) => this.take(i)); ph.overlap(p, this.eg, (a, e) => this.touch(e)); ph.overlap(p, this.hz, () => this.hurt()); ph.overlap(p, this.shots, (a, w) => { if (w.ball ? w.active : this.p.y > w.y - 40) this.hurt(w.x); });
    // كاميرا
    this.fit(); this.cameras.main.startFollow(p, false, .12, .09); this.cameras.main.centerOn(sx, sy); this.cameras.main.fadeIn(350, 20, 10, 30);
    this.events.once('shutdown', () => { this.checks = []; });
    if (this.demo) { p.setVisible(false); this.sh.setVisible(false); this.cameras.main.stopFollow(); this.camx = 500; }
    else { UI.hud(this); Snd.play(ti); if (this.cp < 0 && !this.t0) UI.banner(L.name, TALE[this.own[0]].t + ' · ' + (this.own[1] + 1) + ' من 3'); }
    this.scenery(tn);
  }
  // إضاءة المشهد: كريستال بينوّر، شعاع نور، ضباب، ونباتات في المقدمة
  scenery(tn) {
    const th = this.th, col = this.gl_, hi = QL() > 0, r = rng(tn * 53 + 9), day = !/cave|castle/.test(th.kind) && !th.night && th.fx !== 'rain'; this.shafts = []; this.fgs = [];
    this.segs.forEach((s, i) => { if (s.w < 6) return; for (let x = s.x * T + 60 + r() * 120; x < (s.x + s.w) * T - 50; x += 260 + r() * 330) { const y = s.top * T, k = .5 + r() * .5, m = this.im(x, y + 4, 'gcry', k).setOrigin(.5, 1).setDepth(.2).setTint(col).setAngle((r() - .5) * 14), g = this.im(x, y - 40 * k, 'light', .85 * k).setTint(col).setBlendMode('ADD').setDepth(.3).setAlpha(.65); this.tweens.add({ targets: g, alpha: .3, duration: 1100 + r() * 900, yoyo: true, repeat: -1, ease: 'sine.inOut' }); if (r() > .5) m.setFlipX(true); } });
    if (hi) { for (let i = 0; i < 4; i++) { const q = this.im(0, 0, 'shaft', 1.7).setScrollFactor(0).setDepth(-46).setOrigin(.5, 0).setBlendMode('ADD').setTint(day ? 0xfff0c0 : col).setAngle(18).setAlpha(day ? .5 : .28); q.o = i; this.shafts.push(q); } this.mist = [0, 1, 2, 3].map(i => { const q = this.im(0, 0, 'mist', 2.2).setScrollFactor(0).setDepth(-45).setTint(Phaser.Display.Color.HexStringToColor(th.sky[2]).color).setAlpha(.32); q.o = i; return q; }); } else this.mist = [];
    const W = this.W, em = (k, c) => this.add.particles(0, 0, k, { x: { min: 0, max: W }, advance: 4000, ...c }).setDepth(11);
    if (th.fx === 'ember') em('dot', { y: { min: 300, max: 760 }, speedY: { min: -90, max: -30 }, speedX: { min: -20, max: 30 }, scale: { min: .15, max: .5 }, alpha: { start: 1, end: 0 }, lifespan: 4000, frequency: 70000 / W, tint: [0xffd25e, 0xff7a2e, 0xff4d1f], blendMode: 'ADD' });
    if (th.fx === 'bubbles') em('bub', { y: { min: 200, max: 760 }, speedY: { min: -70, max: -24 }, scale: { min: .02, max: .08 }, alpha: { start: .9, end: 0 }, lifespan: 5000, frequency: 90000 / W });
    if (th.fx === 'leaf') em('conf', { y: { min: -60, max: 400 }, speedY: { min: 22, max: 50 }, speedX: { min: -50, max: -10 }, rotate: { start: 0, end: 360 }, scale: { min: .12, max: .26 }, alpha: { start: 1, end: 0 }, lifespan: 6000, frequency: 160000 / W, tint: [col, 0xffe08a, 0xa8e07a] });
    if (th.fx === 'rain') { em('ray', { y: { min: -200, max: 200 }, speedY: { min: 700, max: 900 }, speedX: -120, scaleX: .05, scaleY: .16, rotate: 9, alpha: .45, lifespan: 900, frequency: 9000 / W, tint: 0xa8c8ff }); this.time.addEvent({ delay: 5200, loop: true, callback: () => { if (!this.over) this.soft(0xc8d4ff, .2); } }); }
    this.hlight = this.im(0, 0, 'light', 1.25).setTint(0xfff0d0).setBlendMode('ADD').setDepth(5.5).setAlpha(day ? .22 : .42).setVisible(!this.demo);
    this.post();
  }
  // معالج الصورة: توهّج وألوان أغنى
  soft(c, a) { const m = this.cameras.main.midPoint, q = this.add.rectangle(m.x, m.y, 4000, 3000, c, 1).setDepth(12.5).setAlpha(a); this.tweens.add({ targets: q, alpha: 0, duration: 260, onComplete: () => q.destroy() }); }
  post() { const cam = this.cameras.main, F = cam.postFX; if (!F) return; F.clear(); this.hasFX = 0; if (QL() < 1) return; const m = F.addColorMatrix(); m.saturate(.16); m.contrast(.07, true); if (QL() > 1) F.addBloom(0xffffff, 1, 1, .9, 1.12, 3); this.hasFX = 1; }
  item(x, y, k, kind, w, h) { const c = this.im(x, y, k).setDepth(5); this.physics.add.existing(c, true); this.items.add(c); c.body.setSize(w, h); c.body.position.set(x - w / 2, y - h / 2); c.body.updateCenter(); const t = this.physics.world.staticTree; t.remove(c.body); t.insert(c.body); c.kind = kind; c.y0 = y; return c; }
  decor(s, si, ti) {
    if (ti === 0 || ti === 6) { const q = rng(si * 17 + 2); for (let x = s.x * T + 16; x < (s.x + s.w) * T - 16; x += 26 + q() * 74) { const f = q() > .78, m = this.im(x, s.top * T + 3, f ? 'flower' : 'tuft', .75 + q() * .5).setOrigin(.5, 1).setDepth(q() > .55 ? 10 : 0); if (q() > .5) m.setFlipX(true); } }
    const r = rng(si * 31 + ti * 7 + 3), y = s.top * T + 2, kinds = [['palm', 'bush', 'bush', 'rock'], ['stall', 'rock', 'rock', 'bush'], ['crystal', 'crystal', 'crystal'], ['bones', 'palm', 'rock', 'bones'], ['cloudd', 'rock', 'cloudd'], ['torch', 'torch', 'rock'], ['bush', 'palm', 'bush', 'rock'], ['pine', 'pine', 'snowman'], ['torch', 'stall', 'rock', 'torch']][ti];
    for (let x = s.x * T + 50 + r() * 60; x < (s.x + s.w) * T - 60; x += 150 + r() * 210) { const k = kinds[Math.floor(r() * kinds.length)], tw = this.textures.get(k).source[0].width / S; if (x - tw / 2 < s.x * T + 4 || x + tw / 2 > (s.x + s.w) * T - 4) continue; const m = this.im(x, y, k, .85 + r() * .3).setOrigin(.5, 1).setDepth(0); if (r() > .5) m.setFlipX(true); if (k === 'torch') this.add.image(x, y - 70, 'glow').setScale(.6).setDepth(0).setBlendMode('ADD'); if (k === 'palm') this.tweens.add({ targets: m, angle: { from: -1.2, to: 1.2 }, duration: 2200 + r() * 900, yoyo: true, repeat: -1, ease: 'sine.inOut' }); }
  }
  mkGoal(x, y) { const g = this.goal = this.im(x, y + 2, 'goal0').setOrigin(.5, 1).setDepth(4); g.lit = false; }
  spawn(k, x, y, o) {
    const def = { qolla: [36, 46, 'w0', 52, 35], cactus: [44, 38, 's0', 34, 35], slipper: [44, 32, 'h0', 60, 35], kite: [38, 36, 'f0', 70, 36], bee: [36, 34, 'd0', 0, 24], ram: [44, 48, 'r0', 60, 35], ghost: [38, 42, 'g0', 0, 60], bomb: [38, 32, 'd0', 0, 30], pop: [38, 44, 'p0', 0, 35], cannon: [46, 40, '', 0, 26] }[k]; if (!def) return; const cn = k === 'cannon';
    const e = this.im(x, y - def[4], cn ? 'cannon' : 'e' + this.lv).setDepth(7); if (!cn) e.setFrame(def[2]); this.eg.add(e); e.body.setSize(def[0] * S, def[1] * S); e.body.allowGravity = false; if (!cn) e.body.setOffset((EW - def[0]) / 2 * S, (k === 'kite' || k === 'bee' || k === 'bomb' ? 60 : k === 'ghost' ? 68 : 73) * S - def[1] * S);
    let a = x - o.r * T, b = x + o.r * T; if (o.seg && !/kite|bee|ghost|bomb/.test(k)) { a = Math.max(a, o.seg.x * T + 24); b = Math.min(b, (o.seg.x + o.seg.w) * T - 24); }
    Object.assign(e, { k, a, b, v: def[3], dir: -1, y0: e.y, ph: x * .013, hopT: 0, sw: 0, cdw: 1, ct: 1.2, alive: true, row: o.y, bx: x, hp: k === 'ram' ? 3 : k === 'ghost' || k === 'cactus' ? 2 : 1, st: 0, tt: 0 }); e.mhp = e.hp; if (k === 'pop') { e.hid = 1; e.setDepth(.5); e.y = e.y0 + 74; } if (k === 'ghost') e.setAlpha(.82); if (!cn && !/kite|bee|bomb|ghost|pop/.test(k)) e.sh = this.add.ellipse(x, y + 2, 44, 9, 0x000000, .28).setDepth(6); this.en.push(e); return e;
  }
  crateFaces(c) { const n = (dx, dy) => { const q = this.crates.get((c.gx + dx) + ',' + (c.gy + dy)); return q && q.active; }; const k = c.body.checkCollision; k.left = !n(-1, 0); k.right = !n(1, 0); k.up = !n(0, -1); k.down = !n(0, 1); }
  fit() {
    const cam = this.cameras.main, w = this.scale.width, h = this.scale.height; cam.setSize(w, h); const as = w / h, port = as < 1.2;
    // بالعرض: ارتفاع ثابت. بالطول: عرض مناسب، والزيادة بتبقى سما فوق وأرض تحت الزراير
    const vwT = port ? 405 + Math.max(0, as - .46) * 250 : 445 * as; cam.setZoom(w / vwT);
    { const v = h / cam.zoom, ex = Math.max(0, v - WH), css = cam.zoom / dpr(); this.exB = Math.min(ex, Math.max(0, 245 * (Save.d.bs || 100) / 100 / css - 150)); this.exT = ex - this.exB; }
    const vw = this.vw = w / cam.zoom, vh = this.vh = h / cam.zoom, cx = w / 2, cy = h / 2;
    this.bg.setPosition(cx, cy).setDisplaySize(vw + 4, vh + 4); if (this.stars) this.stars.setPosition(cx, cy);
    this.par.forEach(s => { s.setPosition(cx, cy + vh / 2 - this.exB).setSize(vw + 4, 414); });
    if (this.roof) this.roof.setPosition(cx, cy - vh / 2).setSize(vw + 4, Math.max(0, vh - this.exB - 413));
    this.bounds();
  }
  bounds() { const A = this.arena, on = A && A.on && !this.goal, w = on ? Math.max(A.x1 - A.x0, this.vw) : this.W; this.cameras.main.setBounds(on ? (A.x0 + A.x1) / 2 - w / 2 : 0, -this.exT, w, WH + this.exT + this.exB); }
  onSeg(s) { const b = this.p.body, x = this.p.x; if (x > s.x * T + 44 && x < (s.x + s.w) * T - 44 && !(s.sp || []).some(q => x > q[0] - 60 && x < q[1] + 60)) { this.safe.x = x; this.safe.y = s.top * T; } }

  update(_, dms) {
    const dt = Math.min(dms, 50) / 1000, cam = this.cameras.main; this.time_ += dt; const t = this.time_;
    this.par.forEach(s => { s.tilePositionX = (cam.scrollX * s.f + (this.th.kind === 'clouds' && s.f < .2 ? t * 6 : 0)) * BS; s.tilePositionY = 3 * BS; }); this.pit.tilePositionX = t * 50; this.pit.y = WH - 18 + Math.sin(t * 1.6) * 3;
    if (this.shafts) { const w = this.vw + 400; this.shafts.forEach(q => { q.x = this.scale.width / 2 - w / 2 + ((q.o * w / 4 - cam.scrollX * .2) % w + w) % w; q.y = this.scale.height / 2 - this.vh / 2 - 30; }); this.mist.forEach(q => { q.x = this.scale.width / 2 - w / 2 + ((q.o * w / 4 + t * 9 - cam.scrollX * .45) % w + w) % w; q.y = this.scale.height / 2 + this.vh / 2 - this.exB - 120 - (q.o % 2) * 60; }); }
    // لو الجهاز تعب، الجودة بتنزل لوحدها
    if (!Save.d.q && !this.demo && t > 2) { this.fa = (this.fa || dms) * .97 + dms * .03; if (this.fa > 27 && AQ > 0) { AQ--; this.fa = 16; this.post(); } }
    this.clouds.forEach(q => { const w = this.vw + 320; q.x = this.scale.width / 2 - w / 2 + ((q.o * w / 3.7 + t * (7 + q.o * 3) - cam.scrollX * (.05 + q.o * .012)) % w + w) % w; q.y = this.scale.height / 2 - this.vh / 2 + [70, 150, 215, 40][q.o]; });
    if (this.demo) { this.camx += dt * 38; if (this.camx > this.W - this.vw) this.camx = 400; cam.centerOn(this.camx, 420); }
    const vx0 = cam.midPoint.x - this.vw / 2 - 150, vx1 = cam.midPoint.x + this.vw / 2 + 150;
    this.items.getChildren().slice().forEach(i => { if (i.x > vx0 && i.x < vx1 && i.kind !== 'drum') { i.y = i.y0 + Math.sin(t * 3 + i.ph) * 3.5; if (i.kind === 'coin' && lvl('magnet') && !this.demo && !this.over && Math.hypot(i.x - this.p.x, i.y0 - this.p.y) < 115) { i.y = i.y0; return this.take(i); } if (i.kind === 'coin') i.angle = Math.sin(t * 2.6 + i.ph) * 9; } });
    this.carp.forEach(c => { const a = (t * 1000 / c.ms + c.ph) * TAU / 2, tx = c.bx + Math.sin(a) * c.mx, ty = c.by - (1 - Math.cos(a)) / 2 * c.my; const k = 1 / Math.max(dt, .008); c.body.velocity.set((tx - c.x) * k * .5, (ty - c.y) * k * .5); });
    if (this.hs > 0 && this.ult <= 0) { this.hs -= dt; if (this.hs <= 0) this.physics.resume(); return; }
    if (this.ult > 0) { this.ult -= dt; this.p.play(SK(this.who) + '-ultc', true); this.p.setTint(Math.floor(this.ult * 22) % 2 ? this.hex(0) : 0xffffff); this.gather(this.p.x, this.p.y, this.hex(Math.random() < .5 ? 0 : 1), 210); if (Math.random() < .25) (/flame|meteor|fist|beam/.test(HULT[this.who].t) ? this.fx.fire : this.fx.petal).explode(1, this.p.x + (Math.random() - .5) * 70, this.p.y + (Math.random() - .5) * 90); if (this.ult <= 0) this.ultHit(); return; }
    this.enemies(t, dt); if (this.demo) return; if (this.over) { this.pose(); return; }
    this.player(dt); this.pose(); this.powers(dt); this.shots.getChildren().slice().forEach(w => { if (w.ball && ((w.life -= dt) < 0 || this.segs.some(s => w.x > s.x * T && w.x < (s.x + s.w) * T && w.y > s.top * T))) { this.fx.dust.explode(w.drop ? 12 : 5, w.x, w.y); if (w.drop) { this.fx.fire.explode(14, w.x, w.y); this.cameras.main.shake(80, .005); } w.destroy(); } }); if (this.comboT > 0 && (this.comboT -= dt) <= 0) this.combo = 0; if (this.arena) this.bossUpd(dt);
    this.hints.forEach(h => { if (!h.d && this.p.x > h.x) { h.d = 1; if (this.cp < 0 || h.t === 'boss') { const s = HINTS[h.t]; UI.toast(typeof s === 'function' ? s(this.who) : s); } } });
    this.checks.forEach(c => { if (!c.on && Math.abs(this.p.x - c.x) < 40 && Math.abs(this.p.y - c.y + 30) < 110) { c.on = true; this.cp = c.i; c.setTexture('check1'); Snd.fx('check'); this.fx.spark.explode(14, c.x, c.y - 72); if (this.hp < 3) { this.hp++; UI.hud(this); } } });
    if (this.goal && !this.goal.lit && Math.abs(this.p.x - this.goal.x) < 38 && this.p.y > this.goal.y - 230) this.win();
  }
  player(dt) {
    const p = this.p, b = p.body, K = SKL[this.who], A = ACTS[K.a], ground = b.blocked.down || b.touching.down; if (!ground || !b.touching.down) this.ride = null;
    for (const k of ['inv', 'cd', 'stun', 'uhit']) this[k] = Math.max(0, this[k] - dt); if (this.turbo > 0) { this.turbo -= dt; if (Math.random() < .5) this.fx.spark.emitParticleAt(p.x + (Math.random() - .5) * 30, p.y + 10 + (Math.random() - .5) * 40, 1); if (this.turbo <= 0) UI.hud(this); }
    if (ground) { if (this.air > .28) { this.fx.dust.explode(6, p.x, p.y + 38); this.squash(1.16, .86); } this.air = 0; this.coy = .1; this.jumping = false; this.upU = 0; } else { this.coy -= dt; this.air += dt; }
    if (ground) this.dj = 0; else if (In.jp && this.coy <= 0 && lvl('dj') && !this.dj && this.stun <= 0) { this.dj = 1; In.jp = 0; b.setVelocityY(-JUMP * .86); this.jumping = true; this.air = .1; Snd.fx('spin'); this.ring(p.x, p.y + 30, .75, 0xffffff, 300, 8); this.fx.petal.explode(10, p.x, p.y + 34); this.squash(.85, 1.18); }
    if (In.jp) { this.buf = .13; In.jp = 0; } else this.buf -= dt;
    const spd = K.spd * (this.turbo > 0 ? 1.35 : 1), dir = (In.r ? 1 : 0) - (In.l ? 1 : 0);
    // الضربة القريبة: لكل بطل حركته
    if (In.ap) { In.ap = 0; if (this.cd <= 0 && this.stun <= 0) this.actGo(K, A, ground, dir); }
    if (this.act > 0) { this.act -= dt; this.strike(A); this.actFx(K, A, dt, ground); }
    this.pcd = Math.max(0, this.pcd - dt); this.cast = Math.max(0, this.cast - dt);
    if (In.pp) { In.pp = 0; if (this.pcd <= 0 && this.stun <= 0) { if (dir) this.face = dir; this.fire(); } }
    if (In.up) { In.up = 0; if (this.en100 >= 100 && this.stun <= 0) return this.ultGo(); }
    const on = this.act > 0, fly = on && A.fly, slam = on && this.slam;
    if (this.stun > 0) {} else if (fly) { b.setVelocityX(this.face * A.v); b.velocity.y = Math.min(b.velocity.y, 0) * .5; }
    else if (slam) b.setVelocity(0, 860);
    else if (on && A.v) b.setVelocityX(this.face * A.v);
    else { const tv = dir * spd * (In.ax ? Math.max(.4, Math.min(1, Math.abs(In.ax) * 1.15)) : 1), ac = ground ? (dir ? 2200 : 2800) : (dir ? 1700 : 900); let v = b.velocity.x; if (Math.abs(v) > 640) v = Math.sign(v) * 640; const st = ac * dt * (this.ice && ground ? (dir ? .55 : .22) : 1); v = Math.abs(tv - v) <= st ? tv : v + Math.sign(tv - v) * st; b.setVelocityX(v); if (dir) this.face = dir; }
    b.setAllowGravity(!fly);
    if (this.buf > 0 && this.coy > 0 && this.stun <= 0) { b.setVelocityY(-JUMP); this.buf = this.coy = 0; this.jumping = true; if (A.fly) this.act = 0; Snd.fx('jump'); this.fx.dust.explode(4, p.x, p.y + 38); this.squash(.86, 1.16); }
    if (this.jumping && !In.j && b.velocity.y < -240) { b.velocity.y = -240; this.jumping = false; }
    this.gl = GIRL(this.who) && !ground && In.j && b.velocity.y > 60 && !on; const mf = this.gl ? 120 : slam ? 900 : 850; if (b.velocity.y > mf) b.velocity.y = mf;
    if (p.y > WH + 60) this.pitfall();
    this.look += (this.face * Math.min(110, this.vw * .13) - this.look) * Math.min(1, dt * 2.2); this.cameras.main.setFollowOffset(-this.look, this.vh > 600 ? 0 : 40);
  }
  actGo(K, A, ground, dir) {
    const p = this.p, b = p.body, w = WEP[this.who][WI(this.who)]; this.act = A.t; this.cd = A.cd; this.slam = 0; this.shk = 0; if (dir) this.face = dir; Snd.fx(A.fly || A.v ? 'dash' : 'spin'); this.squash(1.12, .92); if (A.arc !== 0) this.slash(w.c);
    if (K.a === 'upper') { if (ground || !this.upU) { b.setVelocityY(-600); this.upU = 1; this.jumping = false; } this.ring(p.x, p.y + 30, .9, K.c, 300, 8); }
    if (K.a === 'flip' && ground) { b.setVelocityY(-430); this.jumping = false; }
    if (K.a === 'halo') { this.ring(p.x, p.y, 2.1, K.c, 360, 11); this.ring(p.x, p.y, 1.4, 0xffffff, 280, 11); const g = this.im(p.x, p.y, 'light', .3).setTint(K.c).setBlendMode('ADD').setDepth(8); this.tweens.add({ targets: g, scale: 1 / S, alpha: 0, duration: 420, onUpdate: () => g.setPosition(p.x, p.y), onComplete: () => g.destroy() }); }
    if (K.a === 'spin') for (const d of [0, 90, 180]) this.time.delayedCall(d, () => this.ring(p.x, p.y + 6, 1.25, K.c, 240, 11));
    if (K.a === 'slam' && !ground) { this.slam = 1; this.act = 1.2; }
    if (K.a === 'blink') { this.fx.spark.explode(12, p.x, p.y); this.ring(p.x, p.y, 1, K.c, 260, 11); }
    if (ground) this.fx.dust.explode(5, p.x - this.face * 14, p.y + 30);
  }
  actFx(K, A, dt, ground) {
    const p = this.p; if ((A.fly || A.v) && Math.random() < .8) this.ghost();
    if (K.a === 'surf') { this.fx.drop.emitParticleAt(p.x - this.face * 20, p.y + 34, 3); } if (K.a === 'slide') this.fx.snow.emitParticleAt(p.x - this.face * 20, p.y + 34, 2);
    if (K.a === 'slam' && !this.shk && (this.slam ? ground : this.act < .16)) { this.shk = 1; if (this.slam) { this.slam = 0; this.act = .2; } this.shock(p.x + this.face * 20, p.y + 34, 150); }
  }
  // موجة ضرب على الأرض
  shock(x, y, r) { Snd.fx('smash'); this.cameras.main.shake(170, .011); this.ring(x, y - 10, r / 62, SKL[this.who].c, 340, 11); this.fx.dust.explode(16, x, y); this.fx.shard.explode(10, x, y - 6); for (const d of [-1, 1]) { const q = this.im(x + d * 24, y + 4, 'shock', .7).setOrigin(.5, 1).setDepth(10).setFlipX(d < 0); this.tweens.add({ targets: q, x: x + d * r * .85, alpha: { from: 1, to: 0 }, duration: 300, onComplete: () => q.destroy() }); }
    this.en.slice().forEach(e => { if (e.alive && Math.abs(e.x - x) < r && Math.abs(e.y - y) < 95) this.hitE(e, Math.sign(e.x - x) || 1, 2); }); this.crates.forEach(c => { if (c.active && Math.abs(c.x - x) < r && Math.abs(c.y - y) < 95) this.smash(c); }); const B = this.boss; if (B && Math.abs(B.x - x) < r + 40 && Math.abs(B.y - y) < 160) this.hitB(20); }
  stop(s) { if (this.ult > 0 || this.over) return; this.hs = s; this.physics.pause(); }
  // موجة دايرية، وقوس سيف، وشرار بيتجمع
  ring(x, y, z, col, ms = 380, dep = 11) { const q = this.im(x, y, 'ring', .15).setTint(col).setBlendMode('ADD').setDepth(dep); this.tweens.add({ targets: q, scale: z / S, alpha: { from: 1, to: 0 }, duration: ms, ease: 'quad.out', onComplete: () => q.destroy() }); }
  slash(col) { const p = this.p, f = this.face, q = this.im(p.x, p.y, 'slash', .7).setTint(col).setBlendMode('ADD').setDepth(10).setFlipX(f < 0).setAngle(f * -75), o = { t: 0 }; this.tweens.add({ targets: o, t: 1, duration: 210, ease: 'quad.out', onUpdate: () => { q.setPosition(p.x + f * 26, p.y + 4).setAngle(f * (-75 + o.t * 120)).setScale((.7 + o.t * .55) / S).setAlpha(1 - o.t * o.t); }, onComplete: () => q.destroy() }); }
  gather(x, y, col, R) { const a = Math.random() * TAU, d = R * (.6 + Math.random() * .6), q = this.im(x + Math.cos(a) * d, y + Math.sin(a) * d, 'ray', .26).setTint(col).setBlendMode('ADD').setDepth(10).setAngle(a * 180 / Math.PI + 90); this.tweens.add({ targets: q, x, y, scale: .05 / S, duration: 260 + Math.random() * 120, ease: 'quad.in', onComplete: () => q.destroy() }); }
  // الشكل بيتمط والرجل ثابتة على الأرض
  squash(x, y) { const p = this.p, set = (a, b) => { p.y += (this.sqY - b) * 38; this.sqY = b; p.setScale(a / HS, b / HS); }, o = this.sqO = { u: 0 }; set(x, y); this.tweens.add({ targets: o, u: 1, duration: 160, ease: 'quad.out', onUpdate: () => { if (this.sqO === o && p.active) set(x + (1 - x) * o.u, y + (1 - y) * o.u); }, onComplete: () => { if (this.sqO === o && p.active) set(1, 1); } }); }
  ghost() { const p = this.p, g = this.add.image(p.x, p.y, p.texture.key, p.frame.name).setOrigin(.5, OY).setScale(1 / HS).setFlipX(p.flipX).setAlpha(.45).setTintFill(SKL[this.who].c).setDepth(8); this.tweens.add({ targets: g, alpha: 0, duration: 220, onComplete: () => g.destroy() }); }
  pose() {
    const p = this.p, b = p.body, gr = b.blocked.down || b.touching.down, k = this.who; let a = 'idle';
    if (this.over) a = gr ? 'win' : 'fall'; else if (this.stun > 0) a = 'hurt'; else if (this.uhit > 0) a = 'ultr'; else if (this.cast > 0) a = 'cast'; else if (this.act > 0) a = 'act'; else if (this.gl) a = 'glide'; else if (!gr && this.air > .05) a = b.velocity.y < 0 ? 'jump' : 'fall'; else if (Math.abs(b.velocity.x - (this.ride ? this.ride.body.velocity.x : 0) * 0) > 40) a = 'run';
    p.play(SK(k) + '-' + a, true); p.setFlipX(this.face < 0); p.anims.timeScale = a === 'run' ? Math.max(.5, Math.abs(b.velocity.x) / 280) : a === 'act' ? .25 / ACTS[SKL[k].a].t : 1;
    p.setAlpha(this.inv > 0 && this.stun <= 0 ? (Math.floor(this.time_ * 16) % 2 ? .35 : 1) : 1); p.setTint(this.turbo > 0 ? [0xffffff, 0xeaffb0][Math.floor(this.time_ * 12) % 2] : 0xffffff);
    if (this.hlight) this.hlight.setPosition(p.x, p.y); this.bub.setVisible(this.shield).setPosition(p.x, p.y + 6).setScale((1 + Math.sin(this.time_ * 5) * .03) / S);
    const sp = false; this.spin.setVisible(sp); if (sp) { this.spin.setPosition(p.x, p.y + 10).setFlipX(Math.floor(this.time_ * 22) % 2 === 0).setFlipY(Math.floor(this.time_ * 11) % 2 === 0); }
    let gy = 9999; for (const s of this.segs) if (p.x > s.x * T && p.x < (s.x + s.w) * T && s.top * T >= p.y + 30) gy = s.top * T; const d = gy - p.y - 38; this.sh.setVisible(gy < 9999).setPosition(p.x, gy + 3).setScale(Math.max(.35, 1 - d / 420));
  }
  strike(A) {
    const p = this.p, z = WEP[this.who][WI(this.who)].r, f = this.face, [fr, bk, up, dn] = A.box, x0 = f > 0 ? p.x - bk - (A.rad ? z : 0) : p.x - fr - z, r = { x: x0, y: p.y - up, w: fr + bk + z * (A.rad ? 2 : 1), h: up + dn }, hit = b => b.x < r.x + r.w && b.right > r.x && b.y < r.y + r.h && b.bottom > r.y;
    this.crates.forEach(c => { if (c.active && hit(c.body)) this.smash(c); }); this.en.slice().forEach(e => { if (e.alive && !e.hid && hit(e.body)) { if (this.hitE(e, f, 2)) this.stop(.045); } });
    this.shots.getChildren().slice().forEach(w => { if (w.ball && hit(w.body)) { this.fx.spark.explode(8, w.x, w.y); Snd.fx('stomp'); w.destroy(); } });
    if (this.boss && hit(this.boss.body)) { if (this.boss.st === 'dizzy') this.bossHit(); else if (A.im) this.hitB(14); }
  }
  // ضرر: اللي له أكتر من نقطة بيبان عليه شريط دم
  num(x, y, n, big) { const q = this.add.text(x + (Math.random() - .5) * 30, y, '-' + n, { fontFamily: 'Lalezar', fontSize: big ? '66px' : '46px', color: big ? '#ffe14a' : '#ff6a5a', stroke: '#2a0a1e', strokeThickness: 10 }).setOrigin(.5).setScale(.15).setDepth(21); this.tweens.add({ targets: q, scale: .5, duration: 130, ease: 'back.out' }); this.tweens.add({ targets: q, y: y - 58, alpha: { from: 1, to: 0 }, duration: 800, ease: 'quad.in', onComplete: () => q.destroy() }); }
  hitE(e, dir, dmg = 1) {
    if (!e.alive || e.hid || this.time_ < (e.hitT || 0)) return false; e.hitT = this.time_ + .28; if (e.fz) dmg = 9; e.hp -= dmg; this.num(e.x, e.y - 30, Math.round((90 + Math.random() * 60) * dmg), e.hp <= 0 && dmg > 1);
    this.fx.hit.explode(7, e.x, e.y); if (e.hp <= 0) { this.kill(e, dir); return true; }
    e.setTintFill(0xffffff); this.time.delayedCall(90, () => { if (e.active) e.clearTint(); }); Snd.fx('stomp'); e.x = Phaser.Math.Clamp(e.x + (dir || 0) * 22, e.a, e.b); this.barE(e); return true;
  }
  barE(e) { if (!e.bar) { e.bar = [this.add.rectangle(e.x, e.y, 44, 7, 0x2a0a1e).setDepth(12), this.add.rectangle(e.x, e.y, 40, 4, 0xff4a4a).setDepth(12.1).setOrigin(0, .5)]; e.once('destroy', () => e.bar.forEach(q => q.destroy())); } e.bar[1].width = 40 * Math.max(0, e.hp / e.mhp); }
  freeze(e) { if (e.fz || !e.alive) return; e.fz = 1.15; e.setTint(0x9fdcff); const q = e.cube = this.im(e.x, e.y + 4, 'icecube', .8).setDepth(8); e.once('destroy', () => q.destroy()); Snd.fx('kahk'); }
  // ===== الضربات البعيدة والقاضية =====
  energy(n) { const o = this.en100; this.en100 = Math.min(100, o + n); if (o < 100 && this.en100 >= 100) { Snd.fx('ready'); UI.toast('القاضية جاهزة! دوس «قاضية»'); } UI.en(this.en100); }
  fire() {
    const p = this.p, f = this.face, K = SKL[this.who], T_ = SHOT[K.p], pw = lvl('power'), z = 1 + pw * .2; this.pcd = T_.cd * (1 - pw * .18); this.cast = .26; Snd.fx(T_.s); this.ring(p.x + f * 34, p.y, .8, K.c, 300); this.squash(.92, 1.07); if (K.p !== 'quake' && p.body.blocked.down) p.body.velocity.x -= f * 40;
    const flash = this.im(p.x + f * 40, p.y, 'light', .12).setTint(K.c).setBlendMode('ADD').setDepth(11); this.tweens.add({ targets: flash, scale: .8 / S, alpha: 0, duration: 240, onComplete: () => flash.destroy() });
    const add = (o, x, y, tx, sc) => { const q = this.im(x, y, tx, sc * z).setDepth(10).setFlipX(f < 0 && tx !== 'star' && tx !== 'bub'); Object.assign(q, { k: K.p, f, vx: 0, vy: 0, t: 0, life: 1, n: 99, z, w: 26, h: 22, sc: sc * z, dmg: 2, col: K.c, hs: new Set() }, o); q.lt = this.im(x, y, 'light', .5 * z).setTint(K.c).setBlendMode('ADD').setDepth(9.5).setAlpha(.5); this.pshots.push(q); return q; };
    const x = p.x + f * 34, y = p.y;
    if (K.p === 'fist') add({ vx: f * 620, life: .78 + pw * .1, n: 3 + pw, w: 30, h: 22 }, x, y + 6, 'fist', .7);
    if (K.p === 'twister') add({ vx: f * 380, life: 1.15 + pw * .15, w: 34, h: 46, gnd: 48 }, x, y - 6, 'twister', .8);
    if (K.p === 'rock') add({ vx: f * 430 + p.body.velocity.x * .3, vy: -340, g: 1300, life: 2, n: 1, boom: 105 * z, w: 22, h: 22 }, x, y - 24, 'lava', .8);
    if (K.p === 'stars') for (const d of [-1, 0, 1]) add({ vx: f * 720, vy: d * 135, life: .62, n: 1 + pw, w: 18, h: 18 }, x, y + d * 7, 'star', .75);
    if (K.p === 'disc') add({ vx: f * 610, life: 2.4, w: 28, h: 28, back: .42 }, x, y, 'disc', .95);
    if (K.p === 'bubbles') for (let i = 0; i < 4; i++) add({ vx: f * (300 + i * 62), vy: [-40, 46, -88, 10][i], life: .95 + i * .05, n: 1, w: 24, h: 24, ph: i }, x, y + [0, 8, -10, 4][i], 'bub', .62 + (i % 2) * .16);
    if (K.p === 'quake') for (const d of [-1, 1]) add({ f: d, vx: d * 440, life: .72 + pw * .1, w: 30, h: 38, gnd: 0, base: 1 }, p.x + d * 30, p.y + 38, 'shock', .85).setOrigin(.5, 1).setFlipX(d < 0);
    if (K.p === 'quake') { this.cameras.main.shake(130, .008); this.fx.dust.explode(10, p.x, p.y + 36); }
    if (K.p === 'shards') for (let i = 0; i < 3; i++) this.time.delayedCall(i * 75, () => { if (this.over) return; add({ f, vx: f * 660, vy: (i - 1) * 50, life: .7, n: 1, w: 26, h: 14, ice: 1 }, p.x + f * 34, p.y - 8 + i * 9, 'shardi', .85).setAngle((i - 1) * 5 * f); });
    if (K.p === 'laser') { const L = Math.min(560, this.vw * .8) * (1 + pw * .1), q = this.im(p.x + f * 30, p.y - 8, 'beam').setOrigin(f > 0 ? 0 : 1, .5).setDepth(11).setBlendMode('ADD'), o = { v: 0 }; const zap = () => { const x0 = f > 0 ? p.x + 20 : p.x - L, hit = b => b.x < x0 + L && b.right > x0 && b.y < p.y + 22 && b.bottom > p.y - 40; this.en.slice().forEach(e => { if (e.alive && hit(e.body)) this.hitE(e, f, 2); }); this.crates.forEach(c => { if (c.active && hit(c.body)) this.smash(c); }); const B = this.boss; if (B && hit(B.body)) { if (B.st === 'dizzy') this.bossHit(); else this.hitB(26); } }; zap(); this.time.delayedCall(140, () => { if (!this.over) zap(); }); this.cameras.main.shake(160, .004);
      this.tweens.add({ targets: o, v: 1, duration: 320, onUpdate: () => { q.setPosition(p.x + f * 30, p.y - 8).setDisplaySize(L * Math.min(1, o.v * 5), (o.v < .6 ? 34 + Math.sin(o.v * 60) * 6 : (1 - o.v) * 85) * z); this.fx.gold.emitParticleAt(p.x + f * (30 + Math.random() * L), p.y - 8 + (Math.random() - .5) * 26, 2); }, onComplete: () => q.destroy() }); }
  }
  powers(dt) {
    const p = this.p, A = this.pshots; this.chipT = Math.max(0, this.chipT - dt);
    for (const q of A) {
      q.t += dt; if (q.g) q.vy += q.g * dt; if (q.back && q.t > q.back) { const a = Math.atan2(p.y - q.y, p.x - q.x); q.vx = Math.cos(a) * 720; q.vy = Math.sin(a) * 720; if (!q.ret) { q.ret = 1; q.hs.clear(); } } q.x += q.vx * dt; q.y += q.vy * dt; const w = q.w * q.z, h = q.h * q.z, cy = q.base ? q.y - h : q.y;
      const T_ = SHOT[q.k]; if (Math.random() < .85) this.fx[T_.fx].emitParticleAt(q.x - q.f * 18, cy + (Math.random() - .5) * h, 1); q.lt.setPosition(q.x, cy);
      if (q.k === 'fist') q.setScale((q.sc + Math.sin(q.t * 40) * .05) / S); if (q.k === 'star' || q.k === 'stars' || q.k === 'disc' || q.k === 'rock') q.angle += q.f * dt * (q.k === 'rock' ? 420 : 1100); if (q.k === 'bubbles') { q.y += Math.sin(q.t * 9 + q.ph) * 34 * dt; q.vx *= 1 - dt * .9; q.setScale(q.sc * (1 + Math.sin(q.t * 12 + q.ph) * .06) / S); }
      let off = false; if (q.gnd !== undefined) { let gy = 9999; for (const s of this.segs) if (q.x > s.x * T && q.x < (s.x + s.w) * T && s.top * T > q.y - (q.base ? 30 : 20)) gy = s.top * T; if (gy < 9999) q.y += Phaser.Math.Clamp(gy - q.gnd - q.y, -300 * dt, 420 * dt); else if (q.base) off = true; }
      if (q.k === 'twister') { q.setFlipX(Math.floor(q.t * 18) % 2 === 0); q.setAngle(Math.sin(q.t * 14) * 5); } if (q.k === 'twister' || q.k === 'disc') this.items.getChildren().slice().forEach(i => { if (i.kind === 'coin' && Math.abs(i.x - q.x) < 60 && Math.abs(i.y - q.y) < 75) this.take(i); });
      let end = off || q.t > q.life; const hit = b => b.x < q.x + w && b.right > q.x - w && b.y < cy + h && b.bottom > cy - h;
      this.en.slice().forEach(e => { if (q.n > 0 && e.alive && !e.hid && !q.hs.has(e) && hit(e.body)) { q.hs.add(e); q.n--; if (q.ice && !e.fz && e.hp > 0) this.freeze(e); else if (q.k === 'bubbles') this.trap(e); else if (!q.boom) this.hitE(e, q.f, q.dmg); } }); this.crates.forEach(c => { if (q.n > 0 && c.active && hit(c.body)) { this.smash(c); if (q.n < 90) q.n--; } });
      this.shots.getChildren().slice().forEach(v => { if (v.ball && hit(v.body)) { this.fx.spark.explode(8, v.x, v.y); v.destroy(); } });
      const B = this.boss; if (B && !q.hs.has(B) && B.st !== 'ouch' && B.st !== 'drop' && hit(B.body)) { q.hs.add(B); if (q.n < 90) q.n = 0; if (B.st === 'dizzy') this.bossHit(); else this.hitB(28); }
      if (q.n <= 0) end = true; if (q.ret && Math.hypot(p.x - q.x, p.y - q.y) < 34) end = true; if (!q.base && this.segs.some(s => q.x > s.x * T && q.x < (s.x + s.w) * T && q.y > s.top * T + 4)) end = true;
      if (end) { q.dead = true; if (!q.ret) { this.ring(q.x, cy, 1.1, q.col, 340); this.fx[T_.fx].explode(20, q.x, cy); } if (q.boom) { Snd.fx('smash'); this.cameras.main.shake(180, .01); this.ring(q.x, q.y, 2.6, 0xff8a3a, 420, 12); this.ring(q.x, q.y, 1.6, 0xffffff, 300, 12); this.fx.fire.explode(36, q.x, q.y); this.fx.chip.explode(14, q.x, q.y); const lt = this.im(q.x, q.y, 'light', 1.4).setTint(0xffb060).setBlendMode('ADD').setDepth(11); this.tweens.add({ targets: lt, alpha: 0, scale: 2 / S, duration: 320, onComplete: () => lt.destroy() }); this.en.slice().forEach(e => { if (e.alive && Math.hypot(e.x - q.x, e.y - q.y) < q.boom) this.hitE(e, Math.sign(e.x - q.x) || q.f, 2); }); this.crates.forEach(c => { if (c.active && Math.hypot(c.x - q.x, c.y - q.y) < q.boom) this.smash(c); }); if (B && !q.hs.has(B) && Math.hypot(B.x - q.x, B.y - q.y) < q.boom + 60) { if (B.st === 'dizzy') this.bossHit(); else this.hitB(20); } } else if (q.k === 'fist' && q.t < q.life) { Snd.fx('stomp'); this.cameras.main.shake(90, .004); } q.lt.destroy(); q.destroy(); }
    }
    this.pshots = this.pshots.filter(q => !q.dead);
    this.sweeps = this.sweeps.filter(w => { w.r += w.v * dt; const lim = w.max, inn = o => Math.abs(o.x - w.x) < w.r && Math.abs(o.x - w.x) < lim; this.en.slice().forEach(e => { if (e.alive && inn(e)) { e.hid = 0; e.hitT = 0; this.hitE(e, Math.sign(e.x - w.x), 9); } }); this.crates.forEach(c => { if (c.active && inn(c)) this.smash(c); }); return w.r < lim; });
  }
  // فقاعة بتحبس الوحش وترفعه
  trap(e) { if (!e.alive) return; const q = this.im(e.x, e.y, 'bub', 1.25).setDepth(8); this.num(e.x, e.y - 30, 180 + Math.round(Math.random() * 60)); e.alive = false; e.body.enable = false; this.en = this.en.filter(v => v !== e); Snd.fx('jump'); this.tweens.add({ targets: [e, q], y: '-=150', duration: 760, ease: 'sine.out', onComplete: () => { if (!this.sys.isActive()) return; q.destroy(); e.y = Math.min(e.y, this.p.y + 200); this.fx.drop.explode(18, e.x, e.y); this.kill(e, 0); } }); }
  // خدش في الزعيم وهو صاحي: ضرر صغير، والضربة الكبيرة لما يدوخ
  hitB(n) { const B = this.boss; if (!B || this.chipT > 0 || B.st === 'drop' || B.st === 'ouch') return; this.chipT = .3; n = Math.min(n, B.hp - 10); this.num(B.x, B.y - 70, Math.round(n * 9 + Math.random() * 20)); this.fx.hit.explode(8, B.x + (Math.random() - .5) * 60, B.y - 20); B.setTint(0xffa0a0); this.time.delayedCall(80, () => { if (B.active) B.clearTint(); }); if (n > 0) B.hp -= n; UI.boss(B.hp / B.max, B.c.n); this.energy(2); }
  ultGo() { this.en100 = 0; UI.en(0); this.ult = 1.1; this.act = 0; this.inv = 2.9; this.ultFx(); this.physics.pause(); Snd.fx('charge'); UI.cut(this.who, HULT[this.who]); this.cameras.main.zoomTo(this.cameras.main.zoom * 1.3, 950, 'Sine.easeInOut'); }
  hex(i) { return parseInt(HULT[this.who].c[i].slice(1), 16); }
  ultFx() {
    const p = this.p, m = this.cameras.main.midPoint, c1 = this.hex(1), c0 = this.hex(0), add = (q, d) => q.setBlendMode('ADD').setDepth(d); let gy = p.y + 38;
    this.dark = this.add.rectangle(m.x, m.y, 4000, 3000, 0x0a0418, 1).setDepth(8.2).setAlpha(0); this.tweens.add({ targets: this.dark, alpha: .72, duration: 260 });
    const g = this.charge = [add(this.im(p.x, gy, 'magic', .1).setTint(c1), 8.5), add(this.im(p.x, gy, 'magic', .1).setTint(c0), 8.5), add(this.im(p.x, p.y, 'orb', .1), 8.8)];
    this.tweens.add({ targets: g[0], scaleX: 1.25 / S, scaleY: .4 / S, duration: 380, ease: 'back.out' }); this.tweens.add({ targets: g[1], scaleX: .8 / S, scaleY: .26 / S, duration: 480, ease: 'back.out' }); this.tweens.add({ targets: g[2], scale: 2.1 / S, duration: 1050, ease: 'quad.in' });
    for (let i = 0; i < 4; i++) this.time.delayedCall(120 + i * 210, () => { if (this.ult > 0) { this.ring(p.x, p.y, 1.1 + i * .5, i % 2 ? c0 : c1, 420, 8.7); this.cameras.main.shake(90, .002 + i * .0015); } });
    for (let i = 0; i < 7; i++) { const q = add(this.im(p.x + (i - 3) * 15, gy, 'ray', .2).setTint(c1).setOrigin(.5, 1).setAlpha(.8), 8.6); g.push(q); this.tweens.add({ targets: q, scaleY: (.55 + Math.random() * .6) / S, scaleX: .4 / S, duration: 260 + i * 50, yoyo: true, repeat: -1 }); }
  }
  ultHit() {
    const p = this.p, H = /flame|meteor|fist|beam/.test(HULT[this.who].t), cam = this.cameras.main, mx = this.vw * .62; this.uhit = .5; this.physics.resume(); cam.zoomEffect.reset(); this.fit(); this.p.clearTint(); this.charge.forEach(q => { this.tweens.killTweensOf(q); q.destroy(); }); this.tweens.killTweensOf(this.dark); this.dark.setAlpha(.5); this.tweens.add({ targets: this.dark, alpha: 0, delay: 650, duration: 500, onComplete: () => this.dark.destroy() }); for (let i = 0; i < 4; i++) this.time.delayedCall(i * 90, () => this.ring(p.x, p.y, 3 + i * 1.9, this.hex(i % 2), 620, 12)); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, q = this.im(p.x, p.y, 'ray', .4).setTint(this.hex(i % 2)).setBlendMode('ADD').setDepth(12).setAngle(a * 180 / Math.PI - 90); this.tweens.add({ targets: q, x: p.x + Math.cos(a) * 430, y: p.y + Math.sin(a) * 430, scaleY: 1.6 / S, alpha: { from: 1, to: 0 }, duration: 460, ease: 'quad.out', onComplete: () => q.destroy() }); } cam.shake(520, .016); cam.flash(200, 255, H ? 190 : 240, H ? 90 : 255); Snd.fx('ult'); buzz([40, 30, 90]); In.jp = In.ap = In.pp = 0;
    const ground = x => { let y = 9999; for (const s of this.segs) if (x > s.x * T && x < (s.x + s.w) * T) y = Math.min(y, s.top * T); return y > 9000 ? WH - 10 : y; };
    const U = HULT[this.who], vw = this.vw, top = cam.midPoint.y - this.vh / 2, pt = /flame|meteor|fist|beam/.test(U.t) ? this.fx.fire : this.fx.petal, f = this.face;
    const boom = (x, y) => { pt.explode(16, x, y); this.ring(x, y, 1.9, this.hex(0), 380, 12); this.ring(x, y, 1.1, this.hex(1), 260, 12); this.fx.dust.explode(5, x, y); cam.shake(90, .007); };
    if (U.k === 'rise') for (let i = 0; i < 8; i++) for (const d of i ? [-1, 1] : [1]) this.time.delayedCall(i * 62, () => { const x = p.x + d * i * 88; if (Math.abs(x - cam.midPoint.x) > vw) return; const q = this.im(x, ground(x) + 6, U.t, .3).setOrigin(.5, 1).setDepth(11).setFlipX(i % 2 > 0); pt.explode(12, x, q.y - 60); this.ring(x, q.y - 10, 1.2, this.hex(0), 420, 12); const gl = this.add.image(x, q.y - 60, 'glow').setTint(this.hex(1)).setBlendMode('ADD').setDepth(10.5).setScale(.5); this.tweens.add({ targets: gl, scale: 2, alpha: 0, duration: 620, onComplete: () => gl.destroy() }); this.tweens.add({ targets: q, scaleX: 1.15 / S, scaleY: 1.4 / S, duration: 150, ease: 'back.out', yoyo: true, hold: U.t === 'flame' ? 230 : 420, onComplete: () => q.destroy() }); });
    if (U.k === 'spin') for (const d of [-1, 1]) { const w = this.im(p.x, ground(p.x) + 8, U.t).setOrigin(.5, 1).setDepth(11); this.tweens.add({ targets: w, scaleX: 3 / S, scaleY: 3.2 / S, duration: 260 }); this.tweens.add({ targets: w, x: p.x + d * vw * .8, duration: 900, ease: 'sine.in', onUpdate: () => { w.setFlipX(Math.floor(this.time.now / 50) % 2 === 0); pt.emitParticleAt(w.x + (Math.random() - .5) * 160, w.y - Math.random() * 330, 2); }, onComplete: () => w.destroy() }); }
    if (U.k === 'fall') for (let i = 0; i < 14; i++) this.time.delayedCall(i * 75, () => { const x = cam.midPoint.x + ((i * 5 % 14) / 13 - .5) * vw * 1.05, gy = ground(x), q = this.im(x + 130, top - 90, U.t, .9 + Math.random() * .5).setOrigin(.5, .76).setDepth(11).setAngle(20); this.tweens.add({ targets: q, x, y: gy - 20, duration: 330, ease: 'quad.in', onComplete: () => { boom(x, gy - 20); Snd.fx('stomp'); q.destroy(); } }); });
    if (U.k === 'bolt') for (let i = 0; i < 11; i++) this.time.delayedCall(i * 80, () => { const x = cam.midPoint.x + ((i * 4 % 11) / 10 - .5) * vw, gy = ground(x), q = this.im(x, gy, U.t).setOrigin(.45, 1).setDepth(11).setFlipX(i % 2 > 0); q.setDisplaySize(90, Math.max(120, gy - top + 20)); if (i % 3 === 0) this.soft(0xfff8d0, .22); boom(x, gy - 10); Snd.fx('smash'); this.tweens.add({ targets: q, alpha: { from: 1, to: 0 }, duration: 260, onComplete: () => q.destroy() }); });
    if (U.k === 'fist') for (const d of [-1, 1]) { const q = this.im(p.x + d * 40, p.y - 40, U.t, 2.6).setDepth(11).setFlipX(d < 0); this.tweens.add({ targets: q, x: p.x + d * vw, duration: 700, ease: 'quad.in', onUpdate: () => pt.emitParticleAt(q.x - d * 90, q.y + (Math.random() - .5) * 110, 3), onComplete: () => q.destroy() }); }
    if (U.k === 'wave') for (const d of [-1, 1]) { const q = this.im(p.x, WH + 40, U.t, 1.7).setOrigin(.5, 1).setDepth(11).setFlipX(d < 0); this.tweens.add({ targets: q, y: ground(p.x) + 30, duration: 160 }); this.tweens.add({ targets: q, x: p.x + d * vw * .95, duration: 950, ease: 'sine.in', onUpdate: () => pt.emitParticleAt(q.x + d * 90, q.y - 150 - Math.random() * 180, 2), onComplete: () => q.destroy() }); }
    if (U.k === 'beam') { const o = this.im(p.x, p.y - 10, 'orb', 1.6).setDepth(12).setBlendMode('ADD'); this.tweens.add({ targets: o, angle: 200, alpha: { from: 1, to: 0 }, duration: 1000, onComplete: () => o.destroy() }); for (const d of [-1, 1]) { const q = this.im(p.x, p.y - 10, U.t).setOrigin(d > 0 ? 0 : 1, .5).setDepth(11); q.setDisplaySize(20, 100); const w = { v: 0 }; this.tweens.add({ targets: w, v: 1, duration: 950, onUpdate: () => { q.setDisplaySize(Math.min(1, w.v * 3) * vw, (w.v < .7 ? 105 + Math.sin(w.v * 70) * 12 : (1 - w.v) * 350)); pt.emitParticleAt(p.x + d * Math.random() * vw * .6, p.y - 10 + (Math.random() - .5) * 80, 2); }, onComplete: () => q.destroy() }); } }
    this.sweeps.push({ x: p.x, r: 0, v: 1300, max: mx }); const B = this.boss; if (B && B.st !== 'ouch' && B.st !== 'drop' && B.hp > 0) this.time.delayedCall(260, () => { if (this.boss === B) { B.y = this.arena.y - 84; B.angle = 0; this.bossHit(); } });
  }
  bonk(q) {
    if (q.used) return; q.used = true; Snd.fx('bonk'); const c = q.im, x = q.x, y = q.y - 40; this.tweens.killTweensOf(c); c.setAngle(0).setTexture('basket1'); this.tweens.add({ targets: c, y: c.y0 - 16, duration: 90, yoyo: true, ease: 'quad.out' }); this.fx.petal.explode(14, x, y - 40); this.fx.conf.explode(8, x, y); this.p.body.velocity.y = 60; this.jumping = false;
    if (q.c === 'coins') { for (let i = 0; i < 6; i++) { const k = this.im(x, y, 'coin').setDepth(10); this.tweens.add({ targets: k, x: x + (i - 2.5) * 20, y: y - 70 - (i % 2) * 22, duration: 260, delay: i * 55, ease: 'quad.out', yoyo: true, onComplete: () => { k.destroy(); if (!this.dead) { Snd.fx('coin'); this.addCoins(1); } } }); } return; }
    const k = this.im(x, y, q.c).setDepth(10); this.tweens.add({ targets: k, y: y - 62, duration: 320, ease: 'back.out', onComplete: () => { const t0 = { u: 0 }, sx = k.x, sy = k.y; this.tweens.add({ targets: t0, u: 1, delay: 180, duration: 330, ease: 'quad.in', onUpdate: () => { k.x = sx + (this.p.x - sx) * t0.u; k.y = sy + (this.p.y - sy) * t0.u; }, onComplete: () => { k.destroy(); if (!this.dead) this.gain(q.c); } }); } });
  }
  gain(k) { Snd.fx('power'); if (k === 'chili') { this.pop(this.p.x, this.p.y - 50, 'شطّة!'); this.fx.fire.explode(20, this.p.x, this.p.y); this.energy(60); } if (k === 'heart') this.hp = Math.min(this.mx, this.hp + 1); if (k === 'juice') this.turbo = 8; if (k === 'shieldp') this.shield = true; UI.hud(this); }
  smash(c) { c.setActive(false).setVisible(false); c.body.enable = false; this.fx.chip.explode(10, c.x, c.y); Snd.fx('smash'); this.cameras.main.shake(70, .003); this.crates.forEach(q => { if (q.active) this.crateFaces(q); }); this.addCoins(2); this.energy(4); this.pop(c.x, c.y - 20, '+2'); c.destroy(); this.crates.delete(c.gx + ',' + c.gy); }
  pop(x, y, s) { const q = this.add.text(x, y, s, { fontFamily: 'Lalezar', fontSize: '44px', color: '#fff', stroke: INK, strokeThickness: 9 }).setOrigin(.5).setScale(.5).setDepth(20); this.tweens.add({ targets: q, y: y - 42, alpha: { from: 1, to: 0 }, duration: 750, ease: 'quad.in', onComplete: () => q.destroy() }); this.tweens.add({ targets: q, scale: { from: .15, to: .5 }, duration: 200, ease: 'back.out' }); }
  addCoins(n) { const a = Math.floor(this.coins / 50); this.coins += n; if (Math.floor(this.coins / 50) > a && this.hp < this.mx) { this.hp++; Snd.fx('power'); this.pop(this.p.x, this.p.y - 50, '+♥'); } UI.hud(this); }
  take(i) {
    if (!i.active || this.dead || this.demo) return;
    if (i.kind === 'drum') { const b = this.p.body; if (b.velocity.y > 40 && b.bottom < i.y + 14) { b.setVelocityY(-1060); this.jumping = false; this.coy = 0; this.air = .1; this.act = 0; Snd.fx('drum'); this.tweens.add({ targets: i, scaleY: { from: .55 / S, to: 1 / S }, duration: 260, ease: 'back.out' }); this.fx.spark.explode(8, i.x, i.y - 10); } return; }
    i.setActive(false); i.body.enable = false; const x = i.x, y = i.y; this.fx.spark.explode(i.kind === 'coin' ? 5 : 16, x, y); this.ring(x, y, i.kind === 'coin' ? .38 : 1.1, 0xffe08a, i.kind === 'coin' ? 220 : 420, 6);
    if (i.kind === 'coin') { Snd.fx('coin'); this.addCoins(1); this.energy(2); }
    if (i.kind === 'kahk') { this.kahk.push(i.i); Snd.fx('kahk'); this.pop(x, y - 20, 'كحكة!'); UI.hud(this); }
    if (i.kind === 'heart') { this.hp = Math.min(this.mx, this.hp + 1); Snd.fx('power'); UI.hud(this); }
    if (i.kind === 'juice') { this.turbo = 8; Snd.fx('power'); UI.hud(this); }
    if (i.kind === 'shieldp') { this.shield = true; Snd.fx('power'); } if (i.kind === 'chili') this.gain('chili');
    i.destroy();
  }
  touch(e) {
    if (!e.alive || this.dead || this.over || this.demo) return; if (e === this.boss) return this.bossTouch();
    const b = this.p.body; if (e.hid) return; if (e.fz) { this.hitE(e, this.face, 9); return; } if (this.turbo > 0 || (this.act > 0)) { this.hitE(e, this.face, 2); return; }
    if (e.k !== 'cactus' && b.velocity.y > 30 && b.bottom < e.body.center.y + 10) { this.hitE(e, 0, 2); this.stop(.05); this.squash(1.12, .88); b.setVelocityY(In.j ? -640 : -430); this.jumping = false; this.air = .1; return; }
    this.hurt(e.x);
  }
  kill(e, dir) { e.alive = false; if (e.cube) e.cube.destroy(); if (e.sh) e.sh.destroy(); if (e.bar) e.bar.forEach(q => q.setVisible(false)); e.setAlpha(1); const kl = this.im(e.x, e.y, 'light', .7).setTint(0xffd27a).setBlendMode('ADD').setDepth(9); this.tweens.add({ targets: kl, alpha: 0, scale: 1.3 / S, duration: 280, onComplete: () => kl.destroy() }); e.body.enable = false; Snd.fx('stomp'); this.fx.shard.explode(10, e.x, e.y); this.fx.dust.explode(6, e.x, e.y); this.ring(e.x, e.y, .9, 0xffe08a, 320); e.setTintFill(0xffffff); this.time.delayedCall(80, () => { if (e.active) e.clearTint(); });  this.combo++; this.comboT = 2.6; const bonus = Math.min(5, this.combo - 1); if (bonus) this.pop(this.p.x, this.p.y - 64, 'كومبو ×' + this.combo); this.addCoins(3 + bonus); this.energy(12 * (1 + lvl('energy') * .35)); buzz(18); this.cameras.main.shake(60, .0025); this.tweens.add({ targets: e, x: e.x + (dir || 0) * 190, y: { value: e.y + 260, ease: dir ? 'back.in' : 'quad.in' }, angle: 200 * (dir || 1), alpha: 0, duration: 650, ease: 'quad.in', onComplete: () => e.destroy() }); this.en = this.en.filter(q => q !== e); }
  hurt(x) {
    if (this.inv > 0 || this.turbo > 0 || this.dead || this.over || this.demo) return; const p = this.p; if (this.act > 0 && (ACTS[SKL[this.who].a].im || ACTS[SKL[this.who].a].fly && x === undefined)) return;
    Snd.fx('hurt'); buzz(60); this.combo = 0; this.cameras.main.shake(140, .007); this.act = 0; this.slam = 0; if (this.shield) { this.shield = false; this.inv = 1.3; this.fx.spark.explode(20, p.x, p.y); return; }
    this.hp--; UI.hud(this); if (this.hp <= 0) return this.die(); this.inv = 1.7; this.stun = .3; const d = x === undefined ? -this.face : Math.sign(p.x - x) || 1; p.body.setVelocity(d * 230, -360);
  }
  pitfall() { if (this.dead) return; this.hp--; this.falls++; UI.hud(this); if (this.hp <= 0) return this.die(); Snd.fx('hurt'); this.p.body.reset(this.safe.x, this.safe.y - 60); this.p.body.setVelocity(0, 0); this.inv = 2; this.stun = 0; this.act = 0; In.jp = 0; this.cameras.main.flash(220, 255, 255, 255); }
  die() { this.dead = this.over = true; Snd.fx('die'); const p = this.p; p.body.checkCollision.none = true; p.body.setCollideWorldBounds(false); p.body.setAllowGravity(true); p.body.setVelocity(0, -520); this.cameras.main.stopFollow(); this.time.delayedCall(850, () => { UI.toast('ولا يهمك، جرّب تاني!'); this.cameras.main.fadeOut(260, 20, 10, 30); }); this.time.delayedCall(1150, () => this.scene.restart({ lv: this.lv, cp: this.cp, coins: this.coins, kahk: this.kahk, en100: this.en100, deaths: this.deaths + 1, time: this.t0 + this.time_, falls: this.falls })); }
  win() {
    const g = this.goal; g.lit = this.over = true; g.setTexture('goal1'); this.p.body.setVelocityX(0); this.p.body.setAllowGravity(true); this.turbo = 0; Snd.stop(); Snd.fx('win'); const gl = this.add.image(g.x, g.y - 140, 'glow').setBlendMode('ADD').setScale(.3).setDepth(3); this.tweens.add({ targets: gl, scale: 3.2, duration: 900, ease: 'quad.out' });
    for (let i = 0; i < 6; i++) this.time.delayedCall(i * 230, () => this.fx.conf.explode(26, g.x + (Math.random() - .5) * 360, g.y - 120 - Math.random() * 100));
    const d = Save.d; d.kahk[this.lv] = [...new Set([...(d.kahk[this.lv] || []), ...this.kahk])]; d.best[this.lv] = Math.max(d.best[this.lv] || 0, this.coins); this.stars = [true, this.kahk.length >= kc(this.lv), !this.deaths && !this.falls]; const o = d.st[this.lv] || [0, 0, 0]; d.st[this.lv] = this.stars.map((v, i) => v || o[i] ? 1 : 0); d.bank += this.coins; Save.put();
    this.time.delayedCall(1900, () => UI.done(this));
  }
  enemies(t, dt0) {
    for (const e of this.en) { let dt = dt0;
      if (!e.alive) continue; if (Math.abs(e.x - this.p.x) > 1300 && !this.demo) continue;
      if (e.sh) e.sh.x = e.x; if (e.bar) { e.bar[0].setPosition(e.x, e.y - 44); e.bar[1].setPosition(e.x - 20, e.y - 44); }
      if (e.fz) { e.fz -= dt; if (e.cube) e.cube.setPosition(e.x, e.y + 4); if (e.fz <= 0) { e.fz = .01; e.hitT = 0; this.fx.snow.explode(18, e.x, e.y); Snd.fx('smash'); this.hitE(e, 0, 9); } continue; }
      const P = this.p, dx = P.x - e.x, dy = P.y - e.y, sp = this.sp;
      if (e.k === 'ram') { e.tt -= dt; const run = e.st === 2; if (e.st === 0) { if (!this.demo && Math.abs(dx) < 320 && Math.abs(dy) < 80 && e.tt <= 0) { e.st = 1; e.tt = .5; e.dir = Math.sign(dx) || 1; Snd.fx('hurt'); } } else if (e.st === 1) { e.setFrame('r0'); e.angle = Math.sin(t * 70) * 5; e.setTint(0xff9a8a); if (Math.random() < .3) this.fx.dust.emitParticleAt(e.x - e.dir * 16, e.y + 30, 1); if (e.tt <= 0) { e.st = 2; e.tt = 1.05; e.angle = 0; } e.setFlipX(e.dir < 0); continue; } else if (e.tt <= 0) { e.st = 0; e.tt = 1.3; e.clearTint(); } const nx = e.x + e.dir * (run ? 280 : e.v) * sp * dt; if (nx < e.a || nx > e.b || this.crates.get(Math.floor((nx + e.dir * 22) / T) + ',' + Math.round(e.row))) { e.dir *= -1; if (run) { e.st = 0; e.tt = 1.3; e.clearTint(); } } else e.x = nx; if (run) this.fx.dust.emitParticleAt(e.x, e.y + 32, 1); e.setFrame('r' + (Math.floor(t * (run ? 16 : 7) + e.ph) % 2)); e.setFlipX(e.dir < 0); continue; }
      if (e.k === 'ghost') { e.setFrame('g' + (Math.floor(t * 5 + e.ph) % 2)); const d = Math.hypot(dx, dy); if (!this.demo && d < 480 && d > 1) { e.x += dx / d * 66 * sp * dt; e.y0 += (dy - 6) / d * 52 * sp * dt; e.dir = Math.sign(dx) || 1; } else e.x += (e.bx - e.x) * dt * .5; e.y = e.y0 + Math.sin(t * 2.6 + e.ph) * 10; e.setFlipX(e.dir < 0); continue; }
      if (e.k === 'bomb') { e.setFrame('d' + (Math.floor(t * 14 + e.ph) % 2)); const ox = e.x; e.x = e.bx + Math.sin(t * .8 * sp + e.ph) * 170; e.y = e.y0 + Math.sin(t * 3 + e.ph) * 8; e.setFlipX(e.x < ox); e.cdw -= dt; if (!this.demo && e.cdw <= 0 && Math.abs(dx) < 150 && dy > 40) { e.cdw = 1.9 / sp; const w = this.im(e.x, e.y + 20, 'ball').setDepth(6); this.shots.add(w); w.body.allowGravity = true; w.body.setGravityY(-900); w.body.setCircle(10 * S, 5 * S, 5 * S); w.ball = true; w.life = 3; w.drop = 1; } continue; }
      if (e.k === 'pop') { e.tt -= dt; if (e.st === 0) { e.body.enable = false; if (!this.demo && Math.abs(dx) < 170 && e.tt <= 0) { e.st = 1; e.tt = .5; } } else if (e.st === 1) { this.fx.dust.emitParticleAt(e.bx + (Math.random() - .5) * 34, e.y0 + 34, 1); if (e.tt <= 0) { e.st = 2; e.tt = 1.7; e.hid = 0; e.body.enable = true; Snd.fx('jump'); } } else if (e.tt <= 0) { e.st = 0; e.tt = 1.1; e.hid = 1; } const up = e.st === 2 ? 0 : 74; e.y += (e.y0 + up - e.y) * Math.min(1, dt * 14); e.setFrame(e.st === 2 && Math.floor(t * 6) % 2 ? 'p1' : 'p0'); e.setFlipX(dx < 0); continue; }
      if (e.k === 'kite') { e.setFrame('f' + (Math.floor(t * 12 + e.ph) % 2)); e.setFlipX(!this.demo && this.p.x < e.x); e.x = e.bx + Math.sin(t * .9 + e.ph) * 90; e.y = e.y0 + Math.sin(t * 2.1 + e.ph) * 46; e.angle = Math.cos(t * .9 + e.ph) * 7; continue; }
      if (e.k === 'bee') { e.setFrame('d' + (Math.floor(t * 14 + e.ph) % 2)); dt *= this.sp; const near = !this.demo && Math.abs(this.p.x - e.bx) < 270 && this.p.y > e.y0 - 40; if (e.sw > 0) { e.sw += dt / 1.55; const q = Math.sin(Math.min(1, e.sw) * Math.PI); e.x = e.bx + (e.tx - e.bx) * q; e.y = e.y0 + (e.ty - e.y0) * q; e.angle = e.dir * (e.sw < .5 ? 24 : -18); if (e.sw >= 1) { e.sw = 0; e.cdw = 1.5; } } else { e.cdw -= dt; e.angle = 0; e.x = e.bx + Math.sin(t * 2 + e.ph) * 14; e.y = e.y0 + Math.sin(t * 3.4 + e.ph) * 9; if (near && e.cdw < .45) e.x += Math.sin(t * 60) * 3; if (near && e.cdw <= 0) { e.sw = .01; e.tx = this.p.x + this.p.body.velocity.x * .35; e.ty = this.p.y + 6; e.bx = e.bx; } } if (!this.demo) e.dir = Math.sign(this.p.x - e.x) || 1; e.setFlipX(e.dir < 0); continue; }
      if (e.k === 'cannon') { if (this.demo) continue; const d = this.p.x - e.x; e.setFlipX(d > 0); if (Math.abs(d) < 520 && Math.abs(this.p.y - e.y) < 230) { e.ct -= dt * this.sp; e.setScale((e.ct < .3 ? 1 + (.3 - e.ct) * .5 : 1) / S, 1 / S); if (e.ct <= 0) { e.ct = 2.3; const s = Math.sign(d) || -1, w = this.im(e.x + s * 34, e.y + 0, 'ball').setDepth(6); this.shots.add(w); w.body.allowGravity = false; w.body.setCircle(10 * S, 5 * S, 5 * S); w.body.setVelocityX(s * 215); w.ball = true; w.life = 3; Snd.fx('smash'); this.fx.dust.explode(7, e.x + s * 38, e.y); } } continue; }
      let mv = e.v * this.sp; if (e.k === 'slipper') { const c = (t * .85 + e.ph) % 1.3; mv = c < .8 ? 130 * this.sp : 0; e.setFrame(c < .8 ? 'h0' : 'h1'); e.y = e.y0 - (c < .8 ? Math.sin(c / .8 * Math.PI) * 84 : 0); e.angle = c < .8 ? Math.cos(c / .8 * Math.PI) * -16 * e.dir : 0; if (c >= .8 && !this.demo && Math.abs(this.p.x - e.x) < 380) e.dir = Math.sign(this.p.x - e.x) || 1; }
      const nx = e.x + e.dir * mv * dt, gx = Math.floor((nx + e.dir * 22) / T), row = Math.round(e.row); let blk = this.crates.get(gx + ',' + row) !== undefined; if (e.sp === undefined) { e.sp = []; this.segs.forEach(s => (s.sp || []).forEach(q => { if (s.top === row) e.sp.push(q); })); } for (const q of e.sp) if (nx + 22 > q[0] && nx - 22 < q[1] && Math.sign((q[0] + q[1]) / 2 - e.x) === e.dir) blk = true;
      if (nx < e.a || nx > e.b || blk) e.dir *= -1; else e.x = nx;
      if (e.k === 'qolla') { e.setFrame('w' + (Math.floor(t * 8 + e.ph) % 4)); e.setScale(1 / S, (1 + Math.sin(t * 16 + e.ph) * .035) / S); e.setFlipX(e.dir < 0); } else if (e.k === 'cactus') { e.setFrame('s' + (Math.floor(t * 4 + e.ph) % 2)); e.setFlipX(e.dir < 0); } else e.setFlipX(e.dir < 0);
    }
  }
  // ===== الزعيم =====
  bossUpd(dt) {
    const A = this.arena, p = this.p; if (!A.on) { if (p.x > A.x0 + 170) { A.on = true; this.bossStart(); } return; }
    if (p.x < A.x0 + 16) { p.x = A.x0 + 16; p.body.velocity.x = Math.max(0, p.body.velocity.x); } if (!this.goal && p.x > A.x1 - 16) { p.x = A.x1 - 16; p.body.velocity.x = Math.min(0, p.body.velocity.x); }
    const B = this.boss; if (!B) return; B.t += dt; const gy = A.y - 84, fury = (B.max - B.hp) / B.max * 3, sp = this.sp;
    const to = s => { B.st = s; B.t = 0; };
    if (B.st === 'drop') { B.vy += 1500 * dt; B.y += B.vy * dt; if (B.y >= gy) { B.y = gy; Snd.fx('boss'); this.cameras.main.shake(260, .012); this.fx.dust.explode(24, B.x, A.y); to('tell'); } }
    else if (B.st === 'tell') { B.dir = Math.sign(p.x - B.x) || 1; B.angle = Math.sin(B.t * 40) * 3; if (B.t > (1.1 - fury * .1) / sp) { B.angle = 0; B.n++; const c = B.c; if (c.rain && B.n % 4 === 2) { to('rain'); B.sn = 0; } else if (c.fire && B.n % 3 === 0) { to('shoot'); B.sn = 0; } else if (B.lp > 0 || c.up && (!c.go || B.n % 2 === 0)) { to('leap'); B.vy = -860; B.lx = p.x; } else to('charge'); } }
    else if (B.st === 'charge') { B.x += B.dir * (330 + fury * 45) * sp * dt; B.angle = Math.sin(B.t * 22) * 6; if (Math.random() < .4) this.fx.dust.emitParticleAt(B.x - B.dir * 40, A.y - 6, 1); if (B.x < A.x0 + 66 || B.x > A.x1 - 66) { B.x = Phaser.Math.Clamp(B.x, A.x0 + 66, A.x1 - 66); B.angle = 0; Snd.fx('boss'); this.cameras.main.shake(220, .012); this.fx.shard.explode(12, B.x + B.dir * 50, B.y); to('dizzy'); } }
    else if (B.st === 'leap') { B.vy += 1500 * dt; B.y += B.vy * dt; B.x += Phaser.Math.Clamp(B.lx - B.x, -240 * sp * dt, 240 * sp * dt); B.x = Phaser.Math.Clamp(B.x, A.x0 + 66, A.x1 - 66); if (B.y >= gy) { B.y = gy; Snd.fx('boss'); this.cameras.main.shake(240, .012); if (this.own[1] > 0 || fury > 1) for (const d of [-1, 1]) { const w = this.im(B.x + d * 50, A.y - 18, 'wave').setDepth(6).setFlipX(d < 0); this.shots.add(w); w.body.allowGravity = false; w.body.setSize(24 * S, 26 * S).setOffset(8 * S, 12 * S); w.body.setVelocityX(d * (230 + 40 * sp)); w.d = d; } if (++B.lp >= 3) { B.lp = 0; to('dizzy'); } else to('tell'); } }
    else if (B.st === 'dizzy') { B.angle = Math.sin(B.t * 5) * 7; if (Math.random() < .3) this.fx.spark.emitParticleAt(B.x + Math.cos(B.t * 6) * 50, B.y - 92, 1); if (B.t > 3.9 - fury * .2) { B.angle = 0; to('tell'); } }
    else if (B.st === 'ouch') { B.setVisible(Math.floor(B.t * 18) % 2 === 0); if (B.t > .8) { B.setVisible(true); if (this.en.length < 1 + Math.min(3, fury)) { const x = B.x < (A.x0 + A.x1) / 2 ? B.x + 150 : B.x - 150; const e = this.spawn(this.lv % 2 ? 'slipper' : 'qolla', x, A.y, { r: 30, y: A.y / T }); e.a = A.x0 + 30; e.b = A.x1 - 30; e.dir = Math.sign(p.x - x) || 1; e.v = 70; this.fx.dust.explode(8, x, A.y - 10); } to('leap'); B.vy = -820; B.lx = (A.x0 + A.x1) / 2; } }
    else if (B.st === 'rain') { B.angle = Math.sin(B.t * 30) * 4; if (B.t > .35 + B.sn * .42 / sp && B.sn < 4 + Math.min(2, fury)) { B.sn++; const x = Phaser.Math.Clamp(p.x + (B.sn % 2 ? 0 : (Math.random() - .5) * 320), A.x0 + 40, A.x1 - 40), m = this.add.ellipse(x, A.y - 3, 60, 12, 0xff4a2a, .5).setDepth(6); this.tweens.add({ targets: m, alpha: { from: .15, to: .8 }, scale: { from: .5, to: 1 }, duration: 620, onComplete: () => { m.destroy(); if (this.over || !this.boss) return; const w = this.im(x, A.y - 520, 'lava', .8).setDepth(8); this.shots.add(w); w.body.allowGravity = false; w.body.setCircle(18 * S, 12 * S, 12 * S); w.body.setVelocityY(470); w.ball = true; w.life = 2; w.drop = 1; } }); } if (B.t > 3.2 / sp + .4) { B.angle = 0; to('tell'); } }
    else if (B.st === 'shoot') { B.dir = Math.sign(p.x - B.x) || 1; if (B.t > .5 + B.sn * .8 / sp) { B.sn++; const w = this.im(B.x + B.dir * 60, A.y - 26, 'ball').setDepth(8); this.shots.add(w); w.body.allowGravity = false; w.body.setCircle(10 * S, 5 * S, 5 * S); w.body.setVelocityX(B.dir * 205 * sp); w.ball = true; w.life = 5; Snd.fx('smash'); this.fx.fire.explode(8, w.x, w.y); } if (B.sn >= 2 && B.t > 1.9 / sp + .3) to('tell'); }
    if (B.active) { B.setFlipX(B.dir < 0); B.setFrame(B.st === 'dizzy' || B.st === 'ouch' ? 'z' : B.st === 'leap' ? 'a0' : B.st === 'shoot' || B.st === 'rain' ? 'a' + (Math.floor(B.t * 4) % 2) : B.st === 'tell' && B.t > .45 ? 'a' + (Math.floor(B.t * 8) % 2) : 'w' + (B.st === 'charge' ? Math.floor(B.t * 12) % 4 : 0)); }
    this.shots.getChildren().slice().forEach(w => { if (!w.ball && (w.x < A.x0 || w.x > A.x1)) w.destroy(); });
  }
  bossStart() { const A = this.arena, cam = this.cameras.main; this.bounds(); const B = this.boss = this.add.image((A.x0 + A.x1) / 2 + 180, -120, 'b' + this.lv, 'w0').setScale(1 / BSC).setDepth(7); this.eg.add(B); B.body.allowGravity = false; B.body.setSize(96 * BSC, 118 * BSC).setOffset(52 * BSC, 56 * BSC); Object.assign(B, { c: BOSS[this.lv], kg: !!BOSS[this.lv].up, max: 100 * (dif().b + (this.own[1] === 2 ? 1 : 0)), hp: 100 * (dif().b + (this.own[1] === 2 ? 1 : 0)), lp: 0, st: 'drop', t: 0, vy: 0, dir: -1, n: 0, alive: true }); UI.boss(1, B.c.n); Snd.fx('boss'); }
  bossTouch() { const B = this.boss, b = this.p.body; if (B.st === 'ouch') return; if (B.st === 'dizzy') { if (b.velocity.y > 30 && b.bottom < B.y - 5) { b.setVelocity(-B.dir * 260, -620); this.air = .1; this.bossHit(); } return; } this.hurt(B.x); }
  bossHit() { const B = this.boss; B.hp -= 100; this.num(B.x, B.y - 80, 900 + Math.round(Math.random() * 300), 1); B.st = 'ouch'; B.t = 0; this.inv = Math.max(this.inv, .9); this.act = 0; Snd.fx('smash'); Snd.fx('stomp'); this.fx.shard.explode(22, B.x, B.y - 50); this.ring(B.x, B.y - 20, 2.4, 0xffffff, 420, 12); this.ring(B.x, B.y - 20, 1.6, 0xffc93c, 300, 12); B.setTintFill(0xffffff); this.time.delayedCall(110, () => { if (B.active) B.clearTint(); }); this.cameras.main.shake(200, .01); UI.boss(B.hp / B.max, B.c.n);
    if (B.hp <= 0) { B.alive = false; B.body.enable = false; this.boss = null; this.shots.clear(true, true); this.en.slice().forEach(e => this.kill(e)); Snd.fx('boss'); for (let i = 0; i < 8; i++) this.time.delayedCall(i * 150, () => { this.fx.shard.explode(16, B.x + (Math.random() - .5) * 110, B.y + (Math.random() - .5) * 120); Snd.fx('smash'); this.cameras.main.shake(140, .012); }); this.time.delayedCall(1250, () => { B.destroy(); this.fx.conf.explode(80, B.x, B.y); UI.boss(-1); const A = this.arena; const gx = A.x1 + 3 * T; this.mkGoal(gx, A.y); this.bounds(); this.hp = Math.min(this.mx, this.hp + 1); UI.hud(this); this.fx.spark.explode(40, gx, A.y - 130); UI.toast('هزمت ' + BOSS[this.lv].n + '! ولّع الفانوس الكبير'); }); } }
}
