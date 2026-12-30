// ===== طريق احتياطي: رسايل صغيرة عن طريق سيرفر MQTT عام لو الاتصال المباشر ماكملش =====
class Relay {
  constructor(url, code, me) { this.h = {}; this.open = false; this.ready = false; this.out = `ahram-g/${code}/${me ? 'g' : 'h'}`; this.inn = `ahram-g/${code}/${me ? 'h' : 'g'}`; this.buf = new Uint8Array(0); this.url = url; this.sn = 0; this.ex = 1; this.pd = new Map(); this.ooo = new Map(); this.rt = setInterval(() => this.again(), 200); this.dial(); }
  dial() { const w = this.w = new WebSocket(this.url, 'mqtt'); this.buf = new Uint8Array(0); w.binaryType = 'arraybuffer'; w.onopen = () => { const id = 'hm' + Math.random().toString(36).slice(2, 12); this.pk(0x10, [0, 4, 77, 81, 84, 84, 4, 2, 0, 40, ...this.str(id)]); }; w.onmessage = e => this.feed(new Uint8Array(e.data)); w.onclose = w.onerror = () => { if (this.w !== w) return; w.onclose = w.onerror = null; clearInterval(this.pt); this.ready = false; if (!this.open || this.end) { this.open = false; clearInterval(this.rt); return; } if ((this.tr = (this.tr || 0) + 1) > 8) { this.open = false; clearInterval(this.rt); return this.em('close'); } setTimeout(() => { if (!this.end) this.dial(); }, 1200); }; }
  again() { if (!this.ready) return; const n = Date.now(); for (const [k, v] of this.pd) if (n - v.at > 450) { v.at = n; this.raw(JSON.stringify({ t: '_r', n: k, d: v.d })); } }
  on(k, f) { (this.h[k] = this.h[k] || []).push(f); } em(k, d) { (this.h[k] || []).forEach(f => f(d)); }
  str(t) { const b = new TextEncoder().encode(t); return [b.length >> 8, b.length & 255, ...b]; }
  pk(h, b) { if (this.w.readyState !== 1) return; const n = []; let l = b.length; do { let q = l % 128; l = l >> 7; if (l) q |= 128; n.push(q); } while (l); this.w.send(new Uint8Array([h, ...n, ...b])); }
  raw(t) { if (window.DROP && Math.random() < window.DROP) return; this.pk(0x30, [...this.str(this.out), ...new TextEncoder().encode(t)]); }
  // حركة البطل بتتبعت كل لحظة فمش مهم لو ضاعت واحدة. أي حاجة تانية لازم توصل
  send(d) { if (!this.open) return; if (d.t === 'p' || this.plain) return this.raw(JSON.stringify(d)); const n = ++this.sn; this.pd.set(n, { d, at: Date.now() }); this.raw(JSON.stringify({ t: '_r', n, d })); }
  feed(a) {
    const j = new Uint8Array(this.buf.length + a.length); j.set(this.buf); j.set(a, this.buf.length); this.buf = j; for (;;) { const b = this.buf; let i = 1, l = 0, m = 1, q; do { if (i >= b.length) return; q = b[i++]; l += (q & 127) * m; m *= 128; } while (q & 128); if (b.length < i + l) return; const t = b[0] >> 4, p = b.slice(i, i + l); this.buf = b.slice(i + l);
      if (t === 2 && !p[1]) { this.pk(0x82, [0, 1, ...this.str(this.inn), 0]); this.pt = setInterval(() => this.pk(0xc0, []), 25000); } if (t === 9) { this.ready = true; this.tr = 0; this.em('ready'); }
      if (t === 3) { const n = p[0] * 256 + p[1]; try { const d = JSON.parse(new TextDecoder().decode(p.slice(2 + n))); if (d.t === '_hi' || d.t === '_ok') { if (d.t === '_hi') this.raw('{"t":"_ok"}'); if (!this.open) { this.open = true; this.em('open'); } } else if (d.t === '_by') { this.open = false; this.em('close', 1); } else if (d.t === '_a') this.pd.delete(d.n); else if (d.t === '_r') { this.raw(JSON.stringify({ t: '_a', n: d.n })); if (d.n >= this.ex) this.ooo.set(d.n, d.d); while (this.ooo.has(this.ex)) { const q = this.ooo.get(this.ex); this.ooo.delete(this.ex++); if (this.open) this.em('data', q); } } else if (this.open) this.em('data', d); } catch (e) {} } }
  }
  close() { this.end = 1; clearInterval(this.rt); try { if (this.open) this.raw('{"t":"_by"}'); this.open = false; clearInterval(this.pt); this.w.close(); } catch (e) {} }
}
const RELAYS = window.RELAY_OPT || ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
// ===== لعب الاتنين مع بعض: من موبايل لموبايل على طول (PeerJS / WebRTC) =====
window.Net = {
  ok: !!window.RTCPeerConnection && (/github\.io$|^localhost$|^127\./.test(location.hostname)), peer: null, c: null, host: false, on: false, rl: [], mute: 0, dead: null, st: 0, code: '',
  opt() { return window.PEER_OPT || {}; },
  say(t) { $('#cst').textContent = t; },
  make(n = 0) { this.stop(); this.host = true; this.code = String(10000 + Math.floor(Math.random() * 90000)); this.say('بجهّز الفريق...'); this.rl = RELAYS.map(u => { const q = new Relay(u, this.code, 0); q.on('open', () => { if (this.on) return; this.wire(q); this.opened(q); }); return q; }); const p = this.peer = new Peer('ahram-g-' + this.code, this.opt()); p.on('open', () => { $('#ccode').textContent = this.code; $('#cbox').hidden = false; this.say('ابعت الكود أو اللينك لصاحبك واستناه يدخل'); }); p.on('connection', c => { if (this.on) return c.close(); this.wire(c); }); p.on('error', e => { if (e.type === 'unavailable-id' && n < 4) return this.make(n + 1); this.fail(e); }); p.on('disconnected', () => { try { p.reconnect(); } catch (_) {} }); },
  join_(code) { code = String(code).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, ''); if (code.length !== 5) return this.say('الكود لازم يكون 5 أرقام'); this.stop(); this.host = false; this.code = code; this.say('بدوّر على الفريق...'); this.fb = setTimeout(() => this.relay(), 5000); const p = this.peer = new Peer(undefined, this.opt()); p.on('open', () => this.wire(p.connect('ahram-g-' + code, { reliable: true }))); p.on('error', e => { if (this.on || this.fbd) return; if (e.type === 'peer-unavailable') { clearTimeout(this.fb); return this.fail(e); } clearTimeout(this.fb); this.relay(); }); },
  relay() { if (this.on || this.fbd) return; this.fbd = 1; this.say('بجرّب طريق تاني...'); this.rl = RELAYS.map((u, i) => { const q = new Relay(u, this.code, 1); q.on('ready', () => { const go = () => { if (!this.on) q.raw('{"t":"_hi"}'); }; setTimeout(go, i * 1500); setTimeout(go, 2500 + i * 1500); }); q.on('open', () => { if (this.on) return; this.wire(q); this.opened(q); }); return q; }); setTimeout(() => { if (!this.on && this.fbd) this.say('الاتصال ماكملش. اتأكد إن صاحبك فاتح الفريق وجرّب تاني'); }, 13000); },
  fail(e) { this.say({ 'peer-unavailable': 'مفيش فريق بالكود ده. اتأكد من الكود', network: 'مفيش نت، أو الشبكة قافلة الاتصال', 'browser-incompatible': 'المتصفح ده مش بيدعم لعب الاتنين' }[e && e.type] || 'الاتصال ماكملش. جرّب تاني'); },
  wire(c) {
    if (!c.open || c instanceof Relay === false) c.on('open', () => this.opened(c)); c.on('data', d => { if (this.c !== c) return; try { this.got(d); } catch (e) { console.warn(e); } }); c.on('close', by => { if (this.c === c) by || this.byed ? this.lost() : this.recover(); }); if (c instanceof Relay === false) c.on('error', () => { if (this.c === c) this.recover(); });
  },
  opened(c) { if (this.on) return; this.run = 0; clearTimeout(this.fb); this.c = c; this.on = true; this.slow = c instanceof Relay; this.rl.forEach(q => { if (q !== c) q.close(); }); document.body.classList.add('co'); this.send({ t: 'hi', w: Save.d.who, f: FT(Save.d.who), p: WI(Save.d.who), n: HNAME(Save.d.who) }); Snd.fx('win'); this.say(this.host ? 'صاحبك دخل! اختار مرحلة وابدأوا' : 'دخلت! استنى صاحبك يختار المرحلة'); $('#cgo').hidden = !this.host; },
  // النت قطع فجأة: كمّل لعب، وإحنا بنرجّع صاحبك من الطريق التاني
  recover() {
    if (!this.on || this.rec) return; this.rec = 1; this.c = null; const s = UI.scene(); if (s && s.mate) s.mate.stale = 1; UI.toast('نت صاحبك قطع، كمّل وإحنا بنرجّعه'); this.rl.forEach(q => q.close());
    this.rl = RELAYS.map((u, i) => { const q = new Relay(u, this.code, this.host ? 0 : 1), hi = () => { if (this.rec && !q.end) { q.raw('{"t":"_hi"}'); setTimeout(hi, 1500); } }; q.on('ready', () => { if (!this.host) setTimeout(hi, i * 700); }); q.on('open', () => { if (!this.rec) return; this.rec = 0; clearTimeout(this.rcT); this.c = q; this.slow = 1; this.wire(q); this.rl.forEach(z => { if (z !== q) z.close(); }); this.send({ t: 'hi', w: Save.d.who, f: FT(Save.d.who), p: WI(Save.d.who), n: HNAME(Save.d.who) }); UI.toast('صاحبك رجع!'); }); return q; });
    clearTimeout(this.rcT); this.rcT = setTimeout(() => { if (this.rec) { this.rec = 0; this.rl.forEach(q => q.close()); this.lost(); } }, 20000);
  },
  lost() { if (!this.on) return; this.on = false; this.c = null; document.body.classList.remove('co'); const s = UI.scene(); if (s && s.mate) { s.mate.destroy(); s.mate = null; } UI.toast('صاحبك خرج. كمّل لوحدك'); this.say('صاحبك خرج'); $('#cgo').hidden = true; },
  stop() { if (this.on) this.send({ t: 'bye' }); this.on = false; this.fbd = 0; this.rec = 0; this.byed = 0; clearTimeout(this.rcT); clearTimeout(this.fb); this.rl.forEach(q => q.close()); this.rl = []; document.body.classList.remove('co'); try { const s = UI.scene(); if (s && s.mate) { s.mate.destroy(); s.mate = null; } const c0 = this.c, p0 = this.peer; setTimeout(() => { try { c0 && c0.close(); p0 && p0.destroy(); } catch (e) {} }, 150); } catch (e) {} this.c = this.peer = null; $('#cbox').hidden = true; $('#cgo').hidden = true; },
  // كل رسالة عليها رقم الجولة، عشان كلام جولة قديمة مايخلّصش الجديدة
  send(d) { if (this.c && this.c.open) this.c.send({ ...d, r: this.run | 0 }); }, ev(d) { if (this.on && !this.mute && UI.scene().run === (this.run | 0) && UI.scene().mate) this.send(d); },
  // بداية المرحلة عند الاتنين
  go(lv) { this.dead = new Set(); if (this.host) { this.rdy = 0; if (this.on) this.run = (this.run | 0) + 1; } if (this.on && this.host) this.send({ t: 'go', lv, df: Save.d.diff, day: LEVELS[MODE.day].key }); },
  // بنستنى الجهازين يجهزوا عشان الدخلة تشتغل عند الاتنين في نفس اللحظة
  async both() { this.send({ t: 'rd' }); for (let i = 0; i < 80 && this.on && !this.rdy; i++) await new Promise(q => setTimeout(q, 100)); this.rdy = 0; },
  join(s) { s.run = this.run | 0; s.mate = null; s.camt = null; s.lock = 0; s.wt2 = s.wtm = s.gw = s.lg = 0; s.down = 0; s.bkn = 0; s.gone = new Set(); s.goneC = new Set(); this.lt = performance.now(); this.ds = 0; if (!this.on) return; this.dead = this.dead || new Set(); this.sq = 0; this.shots = new WeakSet(); this.mkMate(s); },
  async mkMate(s) {
    const h = this.him || { w: 'hana', f: 0, p: 0 }, k = h.w + '_' + h.f + '_' + h.p; if (!s.textures.exists(k)) { const b = BASE(h.w, h.f), had = !!IMG[b]; await loadArt([b]); IMG[k] = composeHero(h.w, h.f, h.p); if (!had) delete IMG[b]; heroTex(s, k); UI.made = [...new Set([...(UI.made || []), k])]; } if (UI.scene() !== s || !this.on || !s.p) return;
    if (s.mate) s.mate.destroy(); const m = s.mate = s.physics.add.sprite(s.p.x - 30, s.p.y, k, 'idle0').setOrigin(.5, OY).setScale(1 / HS).setDepth(8.8); m.body.allowGravity = false; m.body.setSize(28 * HS, 64 * HS).setOffset(86 * HS, 88 * HS); Object.assign(m, { key: k, hw: h.w, wpi: h.p, tx: m.x, ty: m.y, face: 1, hp: 3, an: 'idle', seen: 0 }); m.tag = s.add.text(m.x, m.y - 90, this.name(h.w), { fontFamily: 'Lalezar', fontSize: '40px', color: HEROES[h.w].c, stroke: INK, strokeThickness: 9 }).setOrigin(.5).setScale(.58).setDepth(20); m.once('destroy', () => m.tag.destroy());
  },
  name(w) { return w === 'hero12' && this.hisName ? this.hisName : HEROES[w].n; },
  // بننفّذ حركة الصاحب بنفس كود البطل، بس من مكانه هو
  as(s, f) { const m = s.mate; if (!m) return; const o = [s.p, s.who, s.face, Save.d.wep, s.pcd, s.cast, s.act, s.cd, s.slam, s.shk]; this.mute = 1; s.p = m; s.who = m.hw; s.face = m.face; Save.d.wep = { ...o[3], [m.hw]: m.wpi }; try { f(); } finally { [s.p, s.who, s.face, Save.d.wep, s.pcd, s.cast, s.act, s.cd, s.slam, s.shk] = o; this.mute = 0; } },
  // مراجعة كل ثانية: اللي وقع أو اتكسر أو مات عند واحد لازم يبقى كده عند التاني
  digest(s) { this.send({ t: 'ds', l: s.lv, k: [...s.gone].slice(-90), c: [...s.goneC].slice(-90), b: s.bkn, o: s.over && !s.dead && s.goal && s.goal.lit ? 1 : 0, wv: s.wave || 0 }); },
  same(s, d) {
    if (d.l !== s.lv) return; this.bossDown(s, d.b | 0);
    for (const id of d.k || []) if (!s.gone.has(id)) { this.dead.add(id); const e = s.en.find(q => q.id === id); if (e && e.alive) { this.mute = 1; s.quiet = 1; try { s.kill(e, 1); } finally { this.mute = 0; s.quiet = 0; } } }
    for (const k of d.c || []) { const c = s.crates.get(k); if (c && c.active) { this.mute = 1; try { s.smash(c); } finally { this.mute = 0; } } }
    if (d.wv && s.mode === 'wave' && d.wv > s.wave) { s.wq = []; s.wt = 0; this.mute = 1; s.quiet = 1; try { s.en.slice().forEach(e => s.kill(e)); } finally { this.mute = 0; s.quiet = 0; } }
    if (d.o && !s.over) { if (!s.goal) s.mkGoal(s.mate ? s.mate.x : s.p.x, 11 * T); this.mute = 1; try { s.win(); } finally { this.mute = 0; } }
  },
  // الوحش مات عند صاحبك؟ يبقى يموت هنا كمان، حتى لو الرسالة ضاعت
  bossDown(s, n) {
    if (n <= (s.bkn || 0) || s.over) return; if (!s.boss) { if (!s.arena || s.goal || s.ld) return; s.arena.on = true; s.bossStart(); } const B = s.boss; if (!B) return; B.hp = 1; B.max = Math.max(100, B.max || 100); B.setVisible(true); this.force = 1; this.mute = 1; try { s.bossHit(); } finally { this.force = 0; this.mute = 0; } s.bkn = Math.max(s.bkn, n);
  },
  stale(s) { return !!(s.mate && s.mate.stale); },
  tick(s, dt) {
    if (this.on && s.run !== (this.run | 0)) return; // جولة خلصت، مابنبعتش منها حاجة
    if (this.on && s.mate) { const q = performance.now() - this.lt > 2600 || !!this.rec, m = s.mate; if (q && !m.stale) { m.stale = 1; if (!this.rec) UI.toast('صاحبك واقف لحظة. كمّل وهو هيلحقك'); } else if (!q && m.stale) m.stale = 0; if ((this.ds -= dt) <= 0) { this.ds = 1; this.digest(s); } }
    if (!this.on) { if (s.camt) { s.camt.destroy(); s.camt = null; s.cameras.main.startFollow(s.p, false, .12, .09); } return; } if (s.down > 0) { s.down -= dt; if (s.down <= 0) { s.p.body.reset(s.mate ? s.mate.tx : s.safe.x, (s.mate ? Math.min(s.mate.ty, 480) : s.safe.y - 60)); s.p.setVisible(true); s.hp = Math.max(3, dif().hp - 1); s.inv = 3; UI.hud(s); } }
    const m = s.mate; if (m && m.active) { const d = Math.hypot(m.tx - m.x, m.ty - m.y); if (d > 260) m.setPosition(m.tx, m.ty); else { const k = Math.min(1, dt * (this.slow ? 10 : 16)); m.x += (m.tx - m.x) * k; m.y += (m.ty - m.y) * k; } m.body.velocity.set(0, 0); m.setFlipX(m.face < 0); const an = m.key + '-' + m.an; if (s.anims.exists(an)) m.play(an, true); m.tag.setPosition(m.x, m.y - (m.hw === 'dersh' ? 110 : 94)); m.setVisible(true).setAlpha(m.gone || m.stale ? .35 : 1); if (!this.free(s)) { if (!s.camt) { s.camt = s.add.zone(s.p.x, s.p.y, 2, 2); s.cameras.main.startFollow(s.camt, false, .12, .09); } const me = s.down > 0 ? m : s.p, dx = Math.max(-1, Math.min(1, (m.x - me.x) / (this.gap(s) + 260))) * (this.gap(s) + 260); s.camt.setPosition(me.x + dx / 2, me.y * .65 + Math.max(me.y - 260, Math.min(me.y + 260, m.y)) * .35); } } else if (s.camt) { s.camt.destroy(); s.camt = null; s.cameras.main.startFollow(s.p, false, .12, .09); }
    this.sq -= dt; if (this.sq <= 0 && s.p && s.p.anims.currentAnim) { this.sq = this.slow ? .09 : .05; const B = s.boss, o = { t: 'p', x: Math.round(s.p.x), y: Math.round(s.p.y), f: s.face, a: s.p.anims.currentAnim.key.split('-')[1], h: s.hp, v: Math.round(s.vw), g: s.down > 0 ? 1 : 0, l: s.lv, bk: s.bkn, ar: s.arena && s.arena.on ? 1 : 0, wk: this.host && s.weak || undefined }; if (this.host && s.arena) o.b = B && B.active ? [Math.round(B.x), Math.round(B.y), Math.round(B.angle), B.st, B.hp, B.max, B.dir, +B.t.toFixed(2)] : 0; this.send(o); }
    if (this.host && s.boss) s.shots.getChildren().forEach(w => { if (!this.shots.has(w)) { this.shots.add(w); this.send({ t: 'sh', x: w.x, y: w.y, vx: w.body.velocity.x, vy: w.body.velocity.y, k: w.texture.key, b: w.ball ? 1 : 0, d: w.drop ? 1 : 0, l: w.life || 0, w: w.d || 0 }); } });
  },
  // الاتنين على نفس الشاشة: اللي قدّام بيستنى، ولو طوّل صاحبه بيتشد جنبه
  free(s) { const m = s.mate; return !m || !m.active || m.stale || /race|fly|lava/.test(s.mode || ''); },
  gap(s) { return Math.max(300, Math.min(s.vw, s.mate.v || 550) - 150); },
  tether(s, ground, dt) {
    if (this.free(s) || s.down > 0) return; const m = s.mate, b = s.p.body, d = s.p.x - m.tx, lim = this.gap(s), far = Math.abs(d) >= lim, sg = Math.sign(d); if (ground) s.lock = far ? sg : 0; if (s.lock && Math.sign(b.velocity.x) === s.lock) b.setVelocityX(0);
    if (far && d > 0 && !m.gone) { s.wt2 = (s.wt2 || 0) + dt; if (s.wt2 > .5 && !(s.wtm > s.time_)) { s.wtm = s.time_ + 5; UI.toast('استنى صاحبك!'); } if (s.wt2 > 7) { s.wt2 = 0; this.send({ t: 'pl', x: Math.round(s.safe.x), y: Math.round(s.safe.y) }); } } else s.wt2 = 0;
    if (Math.abs(d) > lim + 420 && d < 0) { s.lg = (s.lg || 0) + dt; if (s.lg > 1.2) { s.lg = 0; this.pull(s, m.tx, m.ty - 30); } } else s.lg = 0;
  },
  pull(s, x, y) { if (s.over || s.down > 0) return; s.fx.spark.explode(16, s.p.x, s.p.y); s.p.body.reset(x, Math.min(y, 480)); s.inv = Math.max(s.inv, 2); s.ring(x, y, 1.6, 0xffffff, 380); UI.toast('صاحبك شدّك جنبه'); },
  // المرحلة بتخلص لما الاتنين يوصلوا
  canWin(s) { if (!this.on || this.free(s)) return true; const m = s.mate, ok = !m.gone && s.down <= 0 && Math.abs(m.tx - s.goal.x) < 150; if (!ok && !(s.gw > s.time_)) { s.gw = s.time_ + 4; UI.toast('استنى صاحبك يوصل للمسلة عشان تخلصوا سوا'); } return ok; },
  // الموت مع صاحبك: بترجع جنبه بعد 3 ثواني
  down(s) { if (!this.on || !s.mate) return false; if (s.down > 0) return true; s.down = 3; s.hp = 0; s.inv = 99; s.p.setVisible(false); s.p.body.reset(s.safe.x, s.safe.y - 60); Snd.fx('die'); UI.toast('صاحبك بيكمّل، وهترجع جنبه حالًا'); return true; },
  near(s, x) { const m = s.mate; if (!this.on || !m || m.gone || m.stale) return s.p; if (s.down > 0) return m; return Math.abs(m.x - x) < Math.abs(s.p.x - x) ? m : s.p; },
  guestHit(s, big, n) { if (!this.on || this.host || this.force || this.stale(s) || !s.mate) return false; if (this.mute) return true; const B = s.boss; if (!B || B.st === 'ouch' && big) return true; if (big && B.hx > s.time_) return true; if (big) { B.hx = s.time_ + .8; s.act = 0; s.inv = Math.max(s.inv, .9); s.num(B.x, B.y - 80, 1000, 1); Snd.fx('smash'); } else s.num(B.x, B.y - 70, Math.round(n * 9)); this.send({ t: 'bh', b: big, n: n || 0 }); return true; },
  guestBoss(s, dt) { if (!this.on || this.host || !s.mate || this.stale(s)) return false; const B = s.boss, q = this.bs; if (!B) return true; if (!q) { if ((B.wq = (B.wq || 0) + dt) > 2.5) return false; return true; } B.wq = 0; B.t += dt; const k = Math.min(1, dt * 14); B.x += (q[0] - B.x) * k; B.y += (q[1] - B.y) * k; B.angle = q[2]; B.st = q[3]; B.hp = q[4]; B.max = q[5]; B.dir = q[6]; B.setVisible(B.st !== 'ouch' || Math.floor(s.time_ * 18) % 2 === 0).setFlipX(B.dir < 0).setFrame(B.st === 'dizzy' || B.st === 'ouch' ? 'z' : B.st === 'leap' ? 'a0' : /shoot|rain|tell/.test(B.st) ? 'a' + (s.art === 4 ? 0 : Math.floor(s.time_ * 6) % 2) : 'w' + (B.st === 'charge' ? Math.floor(s.time_ * 12) % 4 : 0)); UI.boss(B.hp / B.max, B.c.n); return true; },
  got(d) {
    const s = UI.scene(), m = s.mate, live = s.p && !s.demo && s.run === (this.run | 0); if (!d || typeof d !== 'object') return; if (d.t !== 'zz') this.lt = performance.now(); if (d.t === 'bye') { this.byed = 1; return this.lost(); } if (d.t === 'zz') { this.lt = d.v ? performance.now() : -1e9; return; }
    if (!/^(hi|go|c1)$/.test(d.t) && (d.r | 0) !== (this.run | 0)) return;
    if (d.t === 'hi') { if (!HEROES[d.w]) return; this.him = { w: d.w, f: Math.max(0, Math.min(d.w === 'hero12' ? 7 : 3, d.f | 0)), p: Math.max(0, Math.min(2, d.p | 0)) }; if (d.w === 'hero12') this.hisName = String(d.n || '').replace(/[<>]/g, '').slice(0, 12); if (live) this.mkMate(s); return; }
    if (d.t === 'go') { if (this.host || !LEVELS[d.lv]) return; Save.d.diff = Math.max(0, Math.min(3, d.df | 0)); this.run = d.r | 0; this.dead = new Set(); this.bs = null; this.rdy = 0; UI.lv = d.lv; if (Film.on) Film.end(); UI.start(d.lv, 1); return; } if (d.t === 'rd') { this.rdy = 1; return; }
    if (d.t === 'c1') { UI.toast('صاحبك جاهز'); return; } if (live && d.t === 'ds') return this.same(s, d); if (live && !m && this.on && !this.mk && d.t === 'p') { this.mk = 1; this.mkMate(s).finally(() => { this.mk = 0; }); } if (!live || !m) return; if (d.t === 'p' && d.l !== s.lv) return;
    if (d.t === 'p') { m.tx = +d.x || 0; m.ty = +d.y || 0; m.face = d.f < 0 ? -1 : 1; m.an = String(d.a); m.gone = d.g; m.v = Math.max(300, Math.min(2000, +d.v || 550)); if (d.wk && HEROES[d.wk]) s.weak = d.wk; if ((d.bk | 0) > (s.bkn || 0)) this.bossDown(s, d.bk | 0); else if (d.ar && s.arena && !s.arena.on && !s.goal && !s.over && (d.bk | 0) >= (s.bkn || 0)) { s.arena.on = true; if (!s.boss) s.bossStart(); } if (!this.host && d.b !== undefined) this.bs = (d.bk | 0) === (s.bkn || 0) ? d.b || null : null; return; }
    if (d.t === 'pl') { this.pull(s, +d.x || m.tx, (+d.y || 500) - 60); return; }
    if (d.t === 'k') { this.dead.add(d.id); const e = s.en.find(q => q.id === d.id); if (e && e.alive) { this.mute = 1; s.quiet = 1; try { s.kill(e, 1); } finally { this.mute = 0; s.quiet = 0; } } return; }
    if (d.t === 'c') { const c = s.crates.get(d.k); if (c && c.active) { this.mute = 1; try { s.smash(c); } finally { this.mute = 0; } } return; }
    if (d.t === 'f') return this.as(s, () => s.fire()); if (d.t === 'a') return this.as(s, () => { const K = SKL[s.who]; s.actStart(ACTS[K.a], true); s.ring(m.x, m.y, 1.1, K.c, 260, 11); });
    if (d.t === 'ult') { UI.say(m.hw, 'ult'); UI.cut(m.hw, HULT[m.hw]); s.time.delayedCall(700, () => this.as(s, () => { s.charge = []; s.dark = s.add.rectangle(0, 0, 1, 1, 0, 0); const j = [In.jp, In.ap, In.pp]; s.ultHit(); [In.jp, In.ap, In.pp] = j; s.uhit = 0; })); return; }
    if (d.t === 's3') { s.ring(m.x, m.y, 2.2, SKL[m.hw].c, 420, 11); return; }
    if (d.t === 'bh' && this.host) { if (!s.boss) return this.digest(s); s.hitBy = m.hw; try { if (d.b) { if (!/ouch|drop/.test(s.boss.st)) { s.boss.st = 'dizzy'; s.bossHit(); } } else s.hitB(Math.min(30, d.n | 0)); } finally { s.hitBy = null; } return; }
    if (d.t === 'bd') return this.bossDown(s, d.n | 0); if (d.t === 'bz') { if (!this.host && s.boss && s.arena && Object.hasOwn(BZ, d.k) && Array.isArray(d.a)) BZ[d.k](s, ...d.a.slice(0, 6).map(Number)); return; }
    if (d.t === 'sh' && !this.host) { if (!/^(ball|lava|wave)$/.test(d.k)) return; const w = s.im(d.x, d.y, d.k, d.k === 'lava' ? .8 : 1).setDepth(8); s.shots.add(w); w.body.allowGravity = false; if (d.b) { const L = d.k === 'lava'; w.body.setCircle((L ? 18 : 10) * S, (L ? 12 : 5) * S, (L ? 12 : 5) * S); } else w.body.setSize(24 * S, 26 * S).setOffset(8 * S, 12 * S); w.body.setVelocity(d.vx, d.vy); w.ball = !!d.b; w.drop = d.d; w.life = d.l || 4; w.d = d.w; return; }
    if (d.t === 'w' && !s.over) { if (!s.goal) s.mkGoal(m.x, 11 * T); this.mute = 1; try { s.win(); } finally { this.mute = 0; } }
  }
};
// ===== اللي فاتحين اللعبة على نفس الواي فاي: بنعرفهم من عنوان الشبكة، ودعوة لعب من جوه اللعبة =====
class Hall extends Relay {
  constructor(url, topic) { super(url, 'x', 0); this.plain = 1; this.out = this.inn = topic; this.on('ready', () => { this.open = true; this.em('up'); }); }
}
const Lan = {
  id: Math.random().toString(36).slice(2, 10), who: new Map(), q: [], mutes: new Map(), key: null, inv: null, ask: null, st: 0,
  ok: () => Net.ok && Save.d.lan !== false && !!(window.crypto && crypto.subtle),
  name: () => (Save.d.nm || '').trim().slice(0, 12) || HEROES[Save.d.who].n + ' ' + (parseInt(Lan.id.slice(0, 4), 36) % 90 + 10),
  list() { const n = Date.now(); for (const [k, v] of this.who) if (n - v.at > 13000) this.who.delete(k); return [...this.who.values()].sort((a, b) => a.n.localeCompare(b.n, 'ar')); },
  // عنوان الشبكة اللي كل أجهزة الواي فاي بتطلع بيه. بنستخدم بصمته مش هو
  net() {
    if (window.LAN_KEY) return Promise.resolve([window.LAN_KEY]); return new Promise(ok => { const S = new Set(), c = new RTCPeerConnection({ iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] }), end = () => { clearTimeout(z); try { c.close(); } catch (e) {} ok([...S]); }, z = setTimeout(end, 5000); c.createDataChannel('x'); c.onicecandidate = e => { if (!e.candidate) return end(); const p = e.candidate.candidate.split(' '); if (p[7] !== 'srflx') return; const a = p[4]; S.add(a.includes(':') ? '6:' + a.split(':').slice(0, 4).join(':') : a); }; c.createOffer().then(o => c.setLocalDescription(o)).catch(end); });
  },
  async start() {
    if (!this.ok() || this.run) return; this.run = 1; this.st = 0; const g = this.gen = (this.gen || 0) + 1; let k = await this.net(); if (this.gen !== g) return; k = k.sort().slice(0, 2); if (!k.length) { this.st = 2; this.run = 0; this.draw(); this.again = setTimeout(() => this.start(), 30000); return; }
    for (const a of k) { const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('ahram-hall|' + a))); if (this.gen !== g) return; const t = 'ahram-g/hall/' + [...h.slice(0, 12)].map(b => b.toString(16).padStart(2, '0')).join(''); RELAYS.forEach(u => this.link(u, t, g)); }
    this.tm = setInterval(() => { this.beat(); this.draw(); }, 4000);
  },
  link(u, t, g) { if (this.gen !== g) return; const q = new Hall(u, t); this.q.push(q); q.on('up', () => { this.st = 1; q.up = 1; this.beat(); this.draw(); }); q.on('data', d => { try { this.got(d); } catch (e) {} }); q.on('close', () => { this.q = this.q.filter(x => x !== q); if (!q.end) setTimeout(() => this.link(u, t, g), 6000); }); q.w.addEventListener('close', () => setTimeout(() => { if (!q.open && !q.up && this.q.includes(q)) { q.end = 1; this.q = this.q.filter(x => x !== q); setTimeout(() => this.link(u, t, g), 6000); } }, 50)); },
  stop() { this.tell({ t: 'off' }); this.gen = (this.gen || 0) + 1; this.run = 0; this.st = 0; clearInterval(this.tm); clearTimeout(this.again); const o = this.q; this.q = []; setTimeout(() => o.forEach(q => { q.end = 1; try { q.w.close(); } catch (e) {} }), 200); this.who.clear(); this.draw(); },
  toggle() { this.ok() ? this.start() : this.stop(); },
  tell(d) { this.sn = (this.sn || 0) + 1; for (const q of this.q) if (q.open) q.send({ ...d, i: this.id, k: this.sn }); },
  beat() { this.tell({ t: 'on', n: this.name(), w: Save.d.who, b: Net.on ? 1 : 0 }); },
  got(d) {
    if (!d || typeof d.i !== 'string' || d.i === this.id || d.i.length > 12) return; if (d.t === 'off') { this.who.delete(d.i); return this.draw(); }
    const o = this.who.get(d.i); if (d.t !== 'on') { if (d.to !== this.id) return; const s = d.i + d.k; if (this.seen === s) return; this.seen = s; }
    if (d.t === 'on') { if (!HEROES[d.w] || !o && this.who.size >= 30) return; const n = String(d.n || '').replace(/[<>]/g, '').slice(0, 14).trim() || HEROES[d.w].n, ch = !o || o.n !== n || o.w !== d.w || o.b !== !!d.b; this.who.set(d.i, { i: d.i, n, w: d.w, b: !!d.b, at: Date.now() }); if (!o) this.beat(); if (ch) this.draw(); return; }
    if (!o) return;
    if (d.t === 'inv') { if (Net.on || this.ask || (this.mutes.get(d.i) || 0) > Date.now()) return this.tell({ t: 'no', to: d.i, b: 1 }); this.ask = d.i; $('#call b').textContent = o.n + ' بيدعوك تلعبوا سوا'; $('#call').classList.add('on'); Snd.fx('kahk'); buzz(80); clearTimeout(this.at); this.at = setTimeout(() => this.shut(), 25000); }
    if (d.t === 'can' && this.ask === d.i) this.shut();
    if (d.t === 'no' && this.inv === d.i) { this.inv = null; clearTimeout(this.it); this.draw(); Net.say(o.n + (d.b ? ' مشغول دلوقتي' : ' مش فاضي دلوقتي')); }
    if (d.t === 'yes' && this.inv === d.i) { this.inv = null; clearTimeout(this.it); this.room().then(() => { Net.make(); const go = (n = 0) => { if (Net.on || n > 24) return; if ($('#cbox').hidden) return setTimeout(() => go(n + 1), 400); this.tell({ t: 'code', to: d.i, c: Net.code }); }; go(); setTimeout(go, 9000); }); }
    if (d.t === 'code' && this.wait === d.i) { this.wait = null; Net.join_(String(d.c)); }
  },
  async room() { if (!UI.scene().demo) await UI.home(); UI.show('coop'); $('#coff').hidden = true; $('#cin').hidden = false; },
  invite(i) { const o = this.who.get(i); if (!o || this.inv || o.b) return; this.inv = i; this.tell({ t: 'inv', to: i }); Net.say('بعت دعوة لـ ' + o.n + '، استناه يوافق'); clearTimeout(this.it); this.it = setTimeout(() => { if (this.inv === i) { this.inv = null; this.tell({ t: 'can', to: i }); Net.say(o.n + ' ما ردّش'); this.draw(); } }, 26000); this.draw(); },
  shut() { clearTimeout(this.at); this.ask = null; $('#call').classList.remove('on'); },
  answer(y) { const i = this.ask; if (!i) return; this.shut(); if (!y) { this.mutes.set(i, Date.now() + 60000); return this.tell({ t: 'no', to: i }); } this.wait = i; this.room().then(() => { Net.say('داخل مع صاحبك...'); this.tell({ t: 'yes', to: i }); }); },
  draw() {
    if (!$('#coop').classList.contains('on')) return; const L = this.list(), on = this.ok(); $('#lan').hidden = !Net.ok; if (document.activeElement !== $('#lnm')) $('#lnm').value = Save.d.nm || '';
    $('#lst').textContent = !on ? 'مقفول من الإعدادات' : L.length ? '' : this.st === 2 ? 'مش عارف أوصل للشبكة. العبوا بالكود من تحت' : this.st ? 'مفيش حد دلوقتي. خلّي صاحبك يفتح اللعبة على نفس الواي فاي' : 'بدوّر على صحابك...';
    $('#ll').replaceChildren(...L.map(o => { const l = document.createElement('li'), s = document.createElement('span'), m = document.createElement('small'), b = document.createElement('button'); s.textContent = o.n; m.textContent = o.b ? 'بيلعب مع حد' : 'بيلعب بـ ' + HEROES[o.w].n; s.append(m); b.className = 'btn'; b.dataset.inv = o.i; b.textContent = this.inv === o.i ? 'مستني...' : 'ادعيه'; b.disabled = !!this.inv || o.b || Net.on; l.append(s, b); return l; }));
  }
};
const cDist = s => Math.max(0, Math.floor(((s.p ? s.p.x : 0) - (s.x0 || 0)) / T));
{ const go = () => { if (!UI.ok) return setTimeout(go, 700); if (Save.d.lan === undefined) Save.d.lan = true; Lan.start(); $('#lnm').addEventListener('change', e => { Save.d.nm = e.target.value.trim().slice(0, 12); Save.put(); Lan.beat(); }); }; setTimeout(go, 1500); addEventListener('pagehide', () => Lan.tell({ t: 'off' })); addEventListener('pageshow', e => { if (e.persisted) { Lan.stop(); Lan.start(); } }); }
