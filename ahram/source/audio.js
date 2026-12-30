// ===== موسيقى ومؤثرات أصلية متولدة لحظيًا =====
const Snd = {
  ctx: null, on: true, tune: null, step: 0, next: 0,
  init() { if (!this.ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; this.ctx = new A(); this.m = this.ctx.createGain(); this.m.gain.value = this.on ? .5 : 0; const cp = this.ctx.createDynamicsCompressor(); this.m.connect(cp); cp.connect(this.ctx.destination); this.mus = this.ctx.createGain(); this.mus.connect(this.m); this.sg = this.ctx.createGain(); this.sg.connect(this.m); this.vol(); const n = this.ctx.sampleRate * .4, b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; this.nb = b; setInterval(() => this.tick(), 40); } if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {}); },
  vm: 1, vs: 1, vol(m = this.vm, s = this.vs) { this.vm = m; this.vs = s; if (this.mus) { this.mus.gain.value = .5 * m; this.sg.gain.value = s; } },
  set(on) { this.on = on; if (this.m) this.m.gain.value = on ? .5 : 0; },
  tone(f, t, d, type, v, f2, out) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(out || this.sg); o.start(t); o.stop(t + d + .02); },
  noise(t, d, v, hz, out, q = 1) { const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nb; f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(f); f.connect(g); g.connect(out || this.sg); s.start(t); s.stop(t + d); },
  fx(n) {
    if (!this.ctx || !this.on || this.ctx.state !== 'running') return; const t = this.ctx.currentTime, T = (...a) => this.tone(...a), N = (...a) => this.noise(...a);
    ({ jump: () => T(260, t, .17, 'triangle', .35, 560), coin: () => { this.cs = t - (this.ct || 0) < .5 ? Math.min((this.cs || 0) + 1, 7) : 0; this.ct = t; const f = 880 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16][this.cs] / 12); T(f, t, .22, 'sine', .28); T(f * 2.01, t, .12, 'sine', .1); },
      stomp: () => { N(t, .14, .7, 900); T(210, t, .14, 'square', .16, 70); }, smash: () => { N(t, .22, .8, 1500); N(t + .03, .16, .5, 3200); }, hurt: () => T(420, t, .32, 'sawtooth', .22, 110), dash: () => N(t, .2, .6, 1800, null, .6), spin: () => { N(t, .24, .4, 2600, null, 2); T(500, t, .2, 'sine', .12, 1100); },
      drum: () => { T(150, t, .3, 'sine', .7, 60); T(300, t, .26, 'triangle', .28, 980); }, power: () => [0, 4, 7, 12, 16].forEach((k, i) => T(392 * Math.pow(2, k / 12), t + i * .06, .2, 'triangle', .26)), kahk: () => [0, 5, 9, 12, 17].forEach((k, i) => T(587 * Math.pow(2, k / 12), t + i * .075, .3, 'sine', .26)),
      check: () => [0, 7, 12].forEach((k, i) => T(440 * Math.pow(2, k / 12), t + i * .09, .28, 'triangle', .26)), die: () => [0, -2, -5, -9].forEach((k, i) => T(392 * Math.pow(2, k / 12), t + i * .13, .22, 'triangle', .3)), win: () => [0, 4, 7, 5, 9, 12, 16, 12, 19].forEach((k, i) => T(440 * Math.pow(2, k / 12), t + i * .12, .34, 'triangle', .3)),
      boss: () => { T(90, t, .5, 'sawtooth', .35, 45); N(t, .4, .7, 260); }, fist: () => { N(t, .3, .8, 700, null, .7); T(160, t, .3, 'sawtooth', .3, 520); }, whirl: () => { N(t, .5, .7, 1500, null, 2.5); T(300, t, .45, 'sine', .22, 900); }, ready: () => [0, 7, 12, 19].forEach((k, i) => T(523 * Math.pow(2, k / 12), t + i * .05, .25, 'square', .1)), charge: () => { T(80, t, .75, 'sawtooth', .3, 640); N(t, .7, .35, 3000); }, ult: () => { T(70, t, .9, 'sine', .9, 30); N(t, .9, 1, 320); N(t + .08, .5, .7, 1600); [0, 4, 7, 12].forEach((k, i) => T(392 * Math.pow(2, k / 12), t + .1 + i * .07, .5, 'triangle', .25)); }, bonk: () => { T(190, t, .12, 'square', .2, 120); [0, 5, 12].forEach((k, i) => T(660 * Math.pow(2, k / 12), t + .05 + i * .06, .16, 'triangle', .22)); }, click: () => T(620, t, .07, 'sine', .22, 820) })[n]?.();
  },
  // نغمة، إيقاع، ومقام لكل عالم
  tunes: [
    { bpm: 118, root: 62, sc: [0, 2, 3, 5, 7, 9, 10], mel: '0.2.4.42 3.1.0... 4.5.6.54 3.4.2... 7.6.4.56 4.3.1... 2.3.4.31 0.0.....', bass: '0040 3030 5040 0010', w: 'triangle' },
    { bpm: 126, root: 60, sc: [0, 1, 4, 5, 7, 8, 11], mel: '0.1.2.32 1.0.1... 4.3.2.34 5.4.2... 4.5.7.54 3.2.1... 2.1.0.12 1.0.....', bass: '0040 1010 3040 1000', w: 'square' },
    { bpm: 96, root: 57, sc: [0, 2, 3, 5, 7, 8, 11], mel: '0...4... 3.2...1. 2...5... 4.3...2. 7...4.5. 3...2... 1..2.3.1 0.......', bass: '0400 3000 5200 4000', w: 'sine' },
    { bpm: 104, root: 59, sc: [0, 1, 4, 5, 7, 8, 10], mel: '4..5.4.3 2...1... 2..3.4.2 1...0... 7..6.5.4 5...3... 4..3.2.1 0.......', bass: '0040 1000 3000 0040', w: 'triangle' },
    { bpm: 134, root: 65, sc: [0, 2, 4, 5, 7, 9, 11], mel: '4.2.4.7. 5.3.5... 4.2.0.2. 3.1.4... 7.8.7.5. 4.5.2... 3.4.3.1. 0.0.....', bass: '0040 3050 5020 4040', w: 'triangle' },
    { bpm: 140, root: 55, sc: [0, 1, 4, 5, 7, 8, 11], mel: '0.0.1.0. 4.3.1... 0.0.1.0. 5.4.3... 7.7.6.5. 4.5.4.3. 2.1.2.3. 1.0.....', bass: '0000 1010 0050 4010', w: 'sawtooth' },
    { bpm: 122, root: 64, sc: [0, 2, 3, 5, 7, 9, 10], mel: '4..4.3.2 0.2.3... 4..5.7.6 4.......  7..6.5.4 3.4.2... 3..2.1.2 0.......', bass: '0040 5020 3040 1000', w: 'triangle' },
    { bpm: 108, root: 66, sc: [0, 2, 4, 5, 7, 9, 11], mel: '7.4.2.4. 5.2.0... 4.2.1.2. 3...1... 7.8.9.7. 5.4.2... 1.2.3.1. 0.......', bass: '0000 3030 1040 4000', w: 'sine' },
    { bpm: 146, root: 57, sc: [0, 1, 4, 5, 7, 8, 11], mel: '7.7.8.7. 5.4.5... 4.4.5.4. 2.1.0... 0.2.4.5. 7.8.7.5. 4.5.4.2. 1.0.....', bass: '0010 3010 0050 4010', w: 'square' }
  ],
  play(i) { this.tune = i; this.step = 0; if (this.ctx) this.next = this.ctx.currentTime + .08; }, stop() { this.tune = null; },
  tick() {
    const c = this.ctx; if (this.tune === null || !c || c.state !== 'running' || !this.on) { if (c) this.next = c.currentTime + .05; return; }
    if (this.next < c.currentTime - .3) this.next = c.currentTime + .05;
    const u = this.tunes[this.tune], m = u.m || (u.m = u.mel.replace(/ /g, '')), b = u.b || (u.b = u.bass.replace(/ /g, '')), dt = 30 / u.bpm, hz = d => 440 * Math.pow(2, (u.root + u.sc[d % 7] + 12 * Math.floor(d / 7) - 69) / 12);
    while (this.next < c.currentTime + .14) {
      const s = this.step, t = this.next, n = m[s % 64], g = this.mus, half = Math.floor(s / 64) % 2;
      if (n !== '.') { const v = u.w === 'square' || u.w === 'sawtooth' ? .1 : .26; this.tone(hz(+n) * (half ? 2 : 1), t, dt * 1.9, u.w, v, 0, g); if (half) this.tone(hz(+n), t, dt * 1.5, 'triangle', .1, 0, g); }
      if (s % 2 === 0) this.tone(hz(+b[(s >> 1) % 16 >> 0] || 0) / 4, t, dt * 1.7, 'triangle', .42, 0, g);
      const k = 'DT.TD.T.'[s % 8]; if (k === 'D') this.tone(135, t, .2, 'sine', .75, 58, g); if (k === 'T') { this.noise(t, .06, .35, 2600, g); this.tone(420, t, .05, 'triangle', .16, 300, g); } if (k === '.' && half) this.noise(t, .03, .16, 6500, g);
      this.step++; this.next += dt;
    }
  }
};
