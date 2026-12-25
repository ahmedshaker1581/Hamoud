// ===== تحديات زيادة: صيد الفوانيس، زعيم ورا زعيم، مطر النيازك، قلب واحد، الضلمة، الجري =====
const CH = ['rush', 'bosses', 'rain', 'heart', 'dark', 'run'], ARENA = /^(wave|rush|bosses|rain|heart|run)$/, SOLO = /^(rush|bosses|rain|heart|run)$/;
CH.forEach((k, i) => { MODE[k] = LEVELS.length + i; });
// مرحلة عادية من غير زعيم: الفانوس الكبير مكانه
const calm = (seed, o, ck) => L => { gen(seed, o)(L); L.o = L.o.filter(q => !(q.k === 'hint' || q.k === 'check' && !ck)); const a = L.o.find(q => q.k === 'arena'); a.k = 'goal'; a.x += 6; };
const field = L => L.g(38, 11).p(5, 3, 6).p(15.5, 3, 7).p(27, 3, 6).p(10.5, 5.4, 4).p(23, 5.4, 4);
LEVELS.push(
  { name: 'صيد الفوانيس', theme: 3, art: 3, mode: 'rush', t: 'صيد الفوانيس', s: 'معاك 60 ثانية. لمّ أكبر عدد فوانيس، وخد بالك من الوحوش.', build: field },
  { name: 'زعيم ورا زعيم', theme: 5, art: 5, mode: 'bosses', t: 'زعيم ورا زعيم', s: 'الزعما كلهم جايين واحد ورا التاني، وكل واحد أقوى من اللي قبله. هتهزم كام؟', build: L => L.g(26, 11).p(4, 3, 5).p(17, 3, 5) },
  { name: 'مطر النيازك', theme: 20, art: 20, mode: 'rain', t: 'مطر النيازك', s: 'السما بتمطر نيازك! ابعد عن الدواير الحمرا واصمد أطول وقت.', build: L => L.g(30, 11).c(6, 0, 3) },
  { name: 'قلب واحد', theme: 10, art: 10, mode: 'heart', t: 'قلب واحد', s: 'قلب واحد بس. كل ما توصل للفانوس تيجي مرحلة أصعب، ولو اتلمست ترجع من الأول.', build: L => calm(Save.d.hs * 131 + 11, [E1, E2, E3][Math.min(2, Save.d.hs >> 1)])(L) },
  { name: 'وادي الضلمة', theme: 2, art: 2, mode: 'dark', t: 'الضلمة', s: 'النور كله راح إلا اللي حواليك. الفوانيس بتنوّرلك الطريق، امشي وراها.', build: calm(77, E1, 1) },
  { name: 'الجري من غير وقوف', theme: 12, art: 12, mode: 'run', t: 'الجري من غير وقوف', s: 'رجلك بتجري لوحدها وبتسرّع كل شوية. نطّ واضرب واوصل لأبعد مكان.', build: pillars(91, 70, (L, r, n) => { L.g(20).c(8, 0, 6); let top = 11; for (let i = 0; i < n; i++) { const k = Math.floor(r() * 5), w = 13 + Math.floor(r() * 7); top = Math.max(9, Math.min(11, top + [-1, 0, 1][Math.floor(r() * 3)])); L.gap(3 + (i > 12 && r() > .5 ? 1 : 0)).g(w, top).arc(-3, 2, 4); if (k === 0) L.s(7, i > 20 ? 2 : 1).arc(5, 2, 5); if (k === 1) L.b(8, 0).c(8, 2, 1); if (k === 2) L.e('qolla', 9, 0, 1).c(4, 0, 3); if (k === 3) L.c(4, 0, 7); if (k === 4) L.e('slipper', 9, 0, 1).c(3, 0, 3); if (i % 9 === 8) L.it('heart', 5, 1.2); } L.gap(3).g(24, 11).c(3, 0, 6).goal(12); }) }
);
if (Save.d.hs === undefined) Save.d.hs = 0;
for (const k of CH) Object.defineProperty(BOSS, MODE[k], { get: () => BOSS[LEVELS[MODE[k]].art], enumerable: true });
Object.assign(Play.prototype, {
  cCreate() {
    const M = this.mode || '', p = this.p; if (!SOLO.test(M) && M !== 'dark') return;
    if (/^(rush|bosses|rain)$/.test(M)) { this.goal = null; this.arenaW = { x0: 24, x1: this.W - 24, y: 11 * T }; p.body.reset(this.W / 2, 11 * T - 60); this.safe.x = this.W / 2; this.cameras.main.centerOn(this.W / 2, p.y); }
    if (M === 'rush') { this.left = 60; this.cq = 0; this.eq = 5; } if (M === 'bosses') { this.nb = 0; this.wt = 1.6; this.ld = 0; } if (M === 'rain') { this.rq = 2; this.surv = 0; }
    if (M === 'heart') { this.hp = this.mx = 1; UI.hud(this); } if (M === 'run') this.x0 = p.x;
    if (M === 'dark') { this.night = this.add.image(p.x, p.y, 'hole').setDepth(12.1); const up = q => q && q.setDepth(12.15); this.items.getChildren().forEach(up); this.checks.forEach(up); up(this.goal); }
    UI.modeHud(this);
  },
  // اللي بيحصل كل فريم في التحديات الجديدة
  cUpd(dt, t) {
    const M = this.mode, p = this.p, A = this.arenaW; if (this.over) return;
    if (M === 'rush') {
      this.left -= dt; UI.modeHud(this); if (this.left <= 0) return this.cStop();
      const C = this.items.getChildren().filter(i => i.kind === 'coin' && i.active); this.cq -= dt; if (this.cq <= 0 && C.length < 16) { this.cq = .28; const r = Math.random(), [top, P] = r < .4 ? [11, [[2, 36]]] : r < .75 ? [8, [[5, 11], [15.5, 22.5], [27, 33]]] : [5.6, [[10.5, 14.5], [23, 27]]], g = P[Math.floor(Math.random() * P.length)], x = (g[0] + .5 + Math.random() * (g[1] - g[0] - 1)) * T, c = this.item(x, top * T - 26, 'coin', 'coin', 30, 38); c.ph = x; this.ring(x, c.y, .5, 0xffe08a, 260, 5); }
      this.eq -= dt; if (this.eq <= 0 && this.en.length < 5) { this.eq = 4.5; this.drop1(['qolla', 'slipper', 'kite', 'bee', 'ram'][Math.floor(Math.random() * 5)]); }
    }
    if (M === 'bosses' && !this.boss && !this.ld) { this.wt -= dt; if (this.wt <= 0) { this.ld = 1; const a = this.nb ? (this.art + 7) % A0 : this.art; loadArt(['b' + a]).then(() => { if (UI.scene().mode !== 'bosses' || this.over || !this.p || !this.p.active || this.nb === undefined) return; if (!this.textures.exists('b' + a)) cutTex(this.textures, 'b' + a, IMG['b' + a], 200 * BSC, 180 * BSC, 4, ['w0', 'w1', 'w2', 'w3', 'a0', 'a1', 'z']); this.art = a; this.nb++; this.arena = { ...A, on: true }; this.bossStart(); const B = this.boss; B.c = BOSS[a]; B.hp = B.max = 100 * (1 + Math.ceil(this.nb / 2)); UI.banner(BOSS[a].n, 'الزعيم رقم ' + this.nb); UI.boss(1, B.c.n); UI.modeHud(this); }).finally(() => { this.ld = 0; if (!this.boss) this.wt = 1.5; }); } }
    if (M === 'rain') { this.surv += dt; UI.modeHud(this); this.rq -= dt; if (this.rq <= 0) { const h = Math.min(1, this.surv / 70); this.rq = 1.05 - h * .68; const n = 1 + (this.surv > 25 ? 1 : 0) + (this.surv > 60 ? 1 : 0); for (let i = 0; i < n; i++) this.meteor(i || Math.random() > .55 ? A.x0 + 40 + Math.random() * (A.x1 - A.x0 - 80) : p.x + p.body.velocity.x * .4, 1.05 - h * .4); } }
    if (M === 'run') UI.modeHud(this);
    if (M === 'dark') { this.night.setPosition(p.x, p.y - 10).setScale(3.4 * (1 + Math.sin(t * 5) * .015)); if (this.pet) this.pet.setDepth(12.2); }
  },
  drop1(k) { const A = this.arenaW, fl = /kite|bee/.test(k); let x = 0; for (let i = 0; i < 9; i++) { x = 120 + Math.random() * (this.W - 240); if (Math.abs(x - this.p.x) > 280) break; } const e = this.spawn(k, x, A.y - (fl ? 190 + Math.random() * 60 : 0), { r: 40, y: 11 }); e.a = 40; e.b = this.W - 40; e.dir = Math.sign(this.p.x - x) || 1; this.ring(x, e.y, 1.2, 0xb060ff, 380); this.fx.dust.explode(10, x, e.y); },
  meteor(x, d) {
    const A = this.arenaW; x = Phaser.Math.Clamp(x, A.x0 + 40, A.x1 - 40); const m = this.add.ellipse(x, A.y - 3, 76, 14, 0xff2a2a, .6).setDepth(6);
    this.tweens.add({ targets: m, alpha: { from: .2, to: .95 }, scale: { from: .4, to: 1 }, duration: d * 1000, onComplete: () => { m.destroy(); if (this.over) return; const w = this.im(x, A.y - 620, 'lava', 1).setDepth(8); this.shots.add(w); w.body.allowGravity = false; w.body.setCircle(18 * S, 12 * S, 12 * S); w.body.setVelocityY(780); w.ball = true; w.life = 2; w.drop = 1; } });
  },
  // نهاية تحدي من غير فانوس
  cStop() { if (this.over) return; this.over = true; this.p.body.setVelocityX(0); Snd.stop(); Snd.fx('win'); UI.say(this.who, 'win'); this.fx.conf.explode(80, this.p.x, this.p.y - 120); this.time.delayedCall(1500, () => UI.done(this)); }
});
function cTextures(sc) {
  mkTex(sc.textures, 'hole', 1024, 1024, 1, c => { const g = c.createRadialGradient(512, 512, 44, 512, 512, 96); g.addColorStop(0, 'rgba(6,2,20,0)'); g.addColorStop(.55, 'rgba(6,2,20,.55)'); g.addColorStop(1, 'rgba(6,2,20,.965)'); c.fillStyle = g; c.fillRect(0, 0, 1024, 1024); }, false);
  // جدار اللافا: موج سخن وقشرة سودا
  mkTex(sc.textures, 'lavaw', 300, 700, 1, c => { c.beginPath(); c.moveTo(0, 0); for (let y = 0; y <= 700; y += 10) c.lineTo(262 + Math.sin(y / 700 * TAU * 3) * 20 + Math.sin(y / 700 * TAU * 7) * 9, y); c.lineTo(0, 700); c.closePath(); c.fillStyle = lg(c, 0, 0, 290, 0, '#a01808', '#e8380e', '#ff7a14', '#ffd23a'); c.fill(); c.beginPath(); for (let y = 0; y <= 700; y += 10) c[y ? 'lineTo' : 'moveTo'](262 + Math.sin(y / 700 * TAU * 3) * 20 + Math.sin(y / 700 * TAU * 7) * 9, y); c.lineWidth = 9; c.strokeStyle = '#fff2a0'; c.stroke(); const r = rng(5); for (let i = 0; i < 26; i++) { const x = r() * 180 + 10, y = 30 + r() * 640, w = 16 + r() * 34; c.beginPath(); for (let q = 0; q < 8; q++) { const a = q / 8 * TAU, k = w * (.6 + r() * .4); c[q ? 'lineTo' : 'moveTo'](x + Math.cos(a) * k, y + Math.sin(a) * k * .6); } c.closePath(); c.fillStyle = '#4a1010'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#ffa52e'; c.stroke(); } }, false);
}
