// ===== طريق احتياطي: رسايل صغيرة عن طريق سيرفر MQTT عام لو الاتصال المباشر ماكملش =====
class Relay {
  constructor(url, code, me) { this.h = {}; this.open = false; this.ready = false; this.out = `hamouda-g/${code}/${me ? 'g' : 'h'}`; this.inn = `hamouda-g/${code}/${me ? 'h' : 'g'}`; this.buf = new Uint8Array(0); const w = this.w = new WebSocket(url, 'mqtt'); w.binaryType = 'arraybuffer'; w.onopen = () => { const id = 'hm' + Math.random().toString(36).slice(2, 12); this.pk(0x10, [0, 4, 77, 81, 84, 84, 4, 2, 0, 40, ...this.str(id)]); }; w.onmessage = e => this.feed(new Uint8Array(e.data)); w.onclose = w.onerror = () => { const o = this.open; this.open = this.ready = false; clearInterval(this.pt); if (o) this.em('close'); }; }
  on(k, f) { (this.h[k] = this.h[k] || []).push(f); } em(k, d) { (this.h[k] || []).forEach(f => f(d)); }
  str(t) { const b = new TextEncoder().encode(t); return [b.length >> 8, b.length & 255, ...b]; }
  pk(h, b) { if (this.w.readyState !== 1) return; const n = []; let l = b.length; do { let q = l % 128; l = l >> 7; if (l) q |= 128; n.push(q); } while (l); this.w.send(new Uint8Array([h, ...n, ...b])); }
  raw(t) { this.pk(0x30, [...this.str(this.out), ...new TextEncoder().encode(t)]); }
  send(d) { if (this.open) this.raw(JSON.stringify(d)); }
  feed(a) {
    const j = new Uint8Array(this.buf.length + a.length); j.set(this.buf); j.set(a, this.buf.length); this.buf = j; for (;;) { const b = this.buf; let i = 1, l = 0, m = 1, q; do { if (i >= b.length) return; q = b[i++]; l += (q & 127) * m; m *= 128; } while (q & 128); if (b.length < i + l) return; const t = b[0] >> 4, p = b.slice(i, i + l); this.buf = b.slice(i + l);
      if (t === 2 && !p[1]) { this.pk(0x82, [0, 1, ...this.str(this.inn), 0]); this.pt = setInterval(() => this.pk(0xc0, []), 25000); } if (t === 9) { this.ready = true; this.em('ready'); }
      if (t === 3) { const n = p[0] * 256 + p[1]; try { const d = JSON.parse(new TextDecoder().decode(p.slice(2 + n))); if (d.t === '_hi' || d.t === '_ok') { if (d.t === '_hi') this.raw('{"t":"_ok"}'); if (!this.open) { this.open = true; this.em('open'); } } else if (d.t === '_by') { this.open = false; this.em('close'); } else if (this.open) this.em('data', d); } catch (e) {} } }
  }
  close() { try { if (this.open) this.raw('{"t":"_by"}'); this.open = false; clearInterval(this.pt); this.w.close(); } catch (e) {} }
}
const RELAYS = window.RELAY_OPT || ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
// ===== لعب الاتنين مع بعض: من موبايل لموبايل على طول (PeerJS / WebRTC) =====
window.Net = {
  ok: !!window.RTCPeerConnection && (/github\.io$|^localhost$|^127\./.test(location.hostname)), peer: null, c: null, host: false, on: false, rl: [], mute: 0, dead: null, st: 0, code: '',
  opt() { return window.PEER_OPT || {}; },
  say(t) { $('#cst').textContent = t; },
  make(n = 0) { this.stop(); this.host = true; this.code = String(10000 + Math.floor(Math.random() * 90000)); this.say('بجهّز الفريق...'); this.rl = RELAYS.map(u => { const q = new Relay(u, this.code, 0); q.on('open', () => { if (this.on) return; this.wire(q); this.opened(q); }); return q; }); const p = this.peer = new Peer('hamouda-g-' + this.code, this.opt()); p.on('open', () => { $('#ccode').textContent = this.code; $('#cbox').hidden = false; this.say('ابعت الكود أو اللينك لصاحبك واستناه يدخل'); }); p.on('connection', c => { if (this.on) return c.close(); this.wire(c); }); p.on('error', e => { if (e.type === 'unavailable-id' && n < 4) return this.make(n + 1); this.fail(e); }); p.on('disconnected', () => { try { p.reconnect(); } catch (_) {} }); },
  join_(code) { code = String(code).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, ''); if (code.length !== 5) return this.say('الكود لازم يكون 5 أرقام'); this.stop(); this.host = false; this.code = code; this.say('بدوّر على الفريق...'); this.fb = setTimeout(() => this.relay(), 5000); const p = this.peer = new Peer(undefined, this.opt()); p.on('open', () => this.wire(p.connect('hamouda-g-' + code, { reliable: true }))); p.on('error', e => { if (this.on || this.fbd) return; if (e.type === 'peer-unavailable') { clearTimeout(this.fb); return this.fail(e); } clearTimeout(this.fb); this.relay(); }); },
  relay() { if (this.on || this.fbd) return; this.fbd = 1; this.say('بجرّب طريق تاني...'); this.rl = RELAYS.map((u, i) => { const q = new Relay(u, this.code, 1); q.on('ready', () => { const go = () => { if (!this.on) q.raw('{"t":"_hi"}'); }; setTimeout(go, i * 1500); setTimeout(go, 2500 + i * 1500); }); q.on('open', () => { if (this.on) return; this.wire(q); this.opened(q); }); return q; }); setTimeout(() => { if (!this.on && this.fbd) this.say('الاتصال ماكملش. اتأكد إن صاحبك فاتح الفريق وجرّب تاني'); }, 13000); },
  fail(e) { this.say({ 'peer-unavailable': 'مفيش فريق بالكود ده. اتأكد من الكود', network: 'مفيش نت، أو الشبكة قافلة الاتصال', 'browser-incompatible': 'المتصفح ده مش بيدعم لعب الاتنين' }[e && e.type] || 'الاتصال ماكملش. جرّب تاني'); },
  wire(c) {
    if (!c.open || c instanceof Relay === false) c.on('open', () => this.opened(c)); c.on('data', d => { if (this.c !== c) return; try { this.got(d); } catch (e) { console.warn(e); } }); c.on('close', () => { if (this.c === c) this.lost(); }); if (c instanceof Relay === false) c.on('error', () => { if (this.c === c) this.lost(); });
  },
  opened(c) { if (this.on) return; clearTimeout(this.fb); this.c = c; this.on = true; this.slow = c instanceof Relay; this.rl.forEach(q => { if (q !== c) q.close(); }); document.body.classList.add('co'); this.send({ t: 'hi', w: Save.d.who, f: Save.d.fit[Save.d.who] || 0, p: WI(Save.d.who) }); Snd.fx('win'); this.say(this.host ? 'صاحبك دخل! اختار مرحلة وابدأوا' : 'دخلت! استنى صاحبك يختار المرحلة'); $('#cgo').hidden = !this.host; },
  lost() { if (!this.on) return; this.on = false; this.c = null; document.body.classList.remove('co'); const s = UI.scene(); if (s && s.mate) { s.mate.destroy(); s.mate = null; } UI.toast('صاحبك خرج. كمّل لوحدك'); this.say('صاحبك خرج'); $('#cgo').hidden = true; },
  stop() { this.on = false; this.fbd = 0; clearTimeout(this.fb); this.rl.forEach(q => q.close()); this.rl = []; document.body.classList.remove('co'); try { const s = UI.scene(); if (s && s.mate) { s.mate.destroy(); s.mate = null; } this.c && this.c.close(); this.peer && this.peer.destroy(); } catch (e) {} this.c = this.peer = null; $('#cbox').hidden = true; $('#cgo').hidden = true; },
  send(d) { if (this.c && this.c.open) this.c.send(d); }, ev(d) { if (this.on && !this.mute && UI.scene().mate) this.send(d); },
  // بداية المرحلة عند الاتنين
  go(lv) { this.dead = new Set(); if (this.host) this.rdy = 0; if (this.on && this.host) this.send({ t: 'go', lv, df: Save.d.diff, day: LEVELS[MODE.day].key }); },
  // بنستنى الجهازين يجهزوا عشان الدخلة تشتغل عند الاتنين في نفس اللحظة
  async both() { this.send({ t: 'rd' }); for (let i = 0; i < 80 && this.on && !this.rdy; i++) await new Promise(q => setTimeout(q, 100)); this.rdy = 0; },
  join(s) { s.mate = null; s.camt = null; s.lock = 0; s.wt2 = s.wtm = s.gw = s.lg = 0; s.down = 0; if (!this.on) return; this.dead = this.dead || new Set(); this.sq = 0; this.shots = new WeakSet(); this.mkMate(s); },
  async mkMate(s) {
    const h = this.him || { w: 'loly', f: 0, p: 0 }, k = h.w + '_' + h.f + '_' + h.p; if (!s.textures.exists(k)) { const b = BASE(h.w, h.f), had = !!IMG[b]; await loadArt([b]); IMG[k] = composeHero(h.w, h.f, h.p); if (!had) delete IMG[b]; heroTex(s, k); UI.made = [...new Set([...(UI.made || []), k])]; } if (UI.scene() !== s || !this.on || !s.p) return;
    if (s.mate) s.mate.destroy(); const m = s.mate = s.physics.add.sprite(s.p.x - 30, s.p.y, k, 'idle0').setOrigin(.5, OY).setScale(1 / HS).setDepth(8.8); m.body.allowGravity = false; m.body.setSize(28 * HS, 64 * HS).setOffset(86 * HS, 88 * HS); Object.assign(m, { key: k, hw: h.w, wpi: h.p, tx: m.x, ty: m.y, face: 1, hp: 3, an: 'idle', seen: 0 }); m.tag = s.add.text(m.x, m.y - 90, HEROES[h.w].n, { fontFamily: 'Lalezar', fontSize: '40px', color: HEROES[h.w].c, stroke: INK, strokeThickness: 9 }).setOrigin(.5).setScale(.42).setDepth(20); m.once('destroy', () => m.tag.destroy());
  },
  // بننفّذ حركة الصاحب بنفس كود البطل، بس من مكانه هو
  as(s, f) { const m = s.mate; if (!m) return; const o = [s.p, s.who, s.face, Save.d.wep, s.pcd, s.cast, s.act, s.cd, s.slam, s.shk]; this.mute = 1; s.p = m; s.who = m.hw; s.face = m.face; Save.d.wep = { ...o[3], [m.hw]: m.wpi }; try { f(); } finally { [s.p, s.who, s.face, Save.d.wep, s.pcd, s.cast, s.act, s.cd, s.slam, s.shk] = o; this.mute = 0; } },
  tick(s, dt) {
    if (!this.on) { if (s.camt) { s.camt.destroy(); s.camt = null; s.cameras.main.startFollow(s.p, false, .12, .09); } return; } if (s.down > 0) { s.down -= dt; if (s.down <= 0) { s.p.body.reset(s.mate ? s.mate.tx : s.safe.x, (s.mate ? Math.min(s.mate.ty, 480) : s.safe.y - 60)); s.p.setVisible(true); s.hp = Math.max(3, dif().hp - 1); s.inv = 3; UI.hud(s); } }
    const m = s.mate; if (m && m.active) { const d = Math.hypot(m.tx - m.x, m.ty - m.y); if (d > 260) m.setPosition(m.tx, m.ty); else { const k = Math.min(1, dt * (this.slow ? 10 : 16)); m.x += (m.tx - m.x) * k; m.y += (m.ty - m.y) * k; } m.body.velocity.set(0, 0); m.setFlipX(m.face < 0); const an = m.key + '-' + m.an; if (s.anims.exists(an)) m.play(an, true); m.tag.setPosition(m.x, m.y - 92); m.setVisible(true).setAlpha(m.gone ? .35 : 1); if (!this.free(s)) { if (!s.camt) { s.camt = s.add.zone(s.p.x, s.p.y, 2, 2); s.cameras.main.startFollow(s.camt, false, .12, .09); } const me = s.down > 0 ? m : s.p, dx = Math.max(-1, Math.min(1, (m.x - me.x) / (this.gap(s) + 260))) * (this.gap(s) + 260); s.camt.setPosition(me.x + dx / 2, me.y * .65 + Math.max(me.y - 260, Math.min(me.y + 260, m.y)) * .35); } } else if (s.camt) { s.camt.destroy(); s.camt = null; s.cameras.main.startFollow(s.p, false, .12, .09); }
    this.sq -= dt; if (this.sq <= 0 && s.p && s.p.anims.currentAnim) { this.sq = this.slow ? .09 : .05; const B = s.boss, o = { t: 'p', x: Math.round(s.p.x), y: Math.round(s.p.y), f: s.face, a: s.p.anims.currentAnim.key.split('-')[1], h: s.hp, v: Math.round(s.vw), g: s.down > 0 ? 1 : 0 }; if (this.host && s.arena) o.b = B && B.active ? [Math.round(B.x), Math.round(B.y), Math.round(B.angle), B.st, B.hp, B.max, B.dir, +B.t.toFixed(2)] : 0; this.send(o); }
    if (this.host && s.boss) s.shots.getChildren().forEach(w => { if (!this.shots.has(w)) { this.shots.add(w); this.send({ t: 'sh', x: w.x, y: w.y, vx: w.body.velocity.x, vy: w.body.velocity.y, k: w.texture.key, b: w.ball ? 1 : 0, d: w.drop ? 1 : 0, l: w.life || 0, w: w.d || 0 }); } });
  },
  // الاتنين على نفس الشاشة: اللي قدّام بيستنى، ولو طوّل صاحبه بيتشد جنبه
  free(s) { const m = s.mate; return !m || !m.active || /race|fly|lava/.test(s.mode || ''); },
  gap(s) { return Math.max(300, Math.min(s.vw, s.mate.v || 550) - 150); },
  tether(s, ground, dt) {
    if (this.free(s) || s.down > 0) return; const m = s.mate, b = s.p.body, d = s.p.x - m.tx, lim = this.gap(s), far = Math.abs(d) >= lim, sg = Math.sign(d); if (ground) s.lock = far ? sg : 0; if (s.lock && Math.sign(b.velocity.x) === s.lock) b.setVelocityX(0);
    if (far && d > 0 && !m.gone) { s.wt2 = (s.wt2 || 0) + dt; if (s.wt2 > .5 && !(s.wtm > s.time_)) { s.wtm = s.time_ + 5; UI.toast('استنى صاحبك!'); } if (s.wt2 > 7) { s.wt2 = 0; this.send({ t: 'pl', x: Math.round(s.safe.x), y: Math.round(s.safe.y) }); } } else s.wt2 = 0;
    if (Math.abs(d) > lim + 420 && d < 0) { s.lg = (s.lg || 0) + dt; if (s.lg > 1.2) { s.lg = 0; this.pull(s, m.tx, m.ty - 30); } } else s.lg = 0;
  },
  pull(s, x, y) { if (s.over || s.down > 0) return; s.fx.spark.explode(16, s.p.x, s.p.y); s.p.body.reset(x, Math.min(y, 480)); s.inv = Math.max(s.inv, 2); s.ring(x, y, 1.6, 0xffffff, 380); UI.toast('صاحبك شدّك جنبه'); },
  // المرحلة بتخلص لما الاتنين يوصلوا
  canWin(s) { if (!this.on || this.free(s)) return true; const m = s.mate, ok = !m.gone && s.down <= 0 && Math.abs(m.tx - s.goal.x) < 150; if (!ok && !(s.gw > s.time_)) { s.gw = s.time_ + 4; UI.toast('استنى صاحبك يوصل للفانوس عشان تخلصوا سوا'); } return ok; },
  // الموت مع صاحبك: بترجع جنبه بعد 3 ثواني
  down(s) { if (!this.on || !s.mate) return false; if (s.down > 0) return true; s.down = 3; s.hp = 0; s.inv = 99; s.p.setVisible(false); s.p.body.reset(s.safe.x, s.safe.y - 60); Snd.fx('die'); UI.toast('صاحبك بيكمّل، وهترجع جنبه حالًا'); return true; },
  near(s, x) { const m = s.mate; if (!this.on || !m || m.gone) return s.p; if (s.down > 0) return m; return Math.abs(m.x - x) < Math.abs(s.p.x - x) ? m : s.p; },
  guestHit(s, big, n) { if (!this.on || this.host || this.force) return false; if (this.mute) return true; const B = s.boss; if (!B || B.st === 'ouch' && big) return true; if (big && B.hx > s.time_) return true; if (big) { B.hx = s.time_ + .8; s.act = 0; s.inv = Math.max(s.inv, .9); s.num(B.x, B.y - 80, 1000, 1); Snd.fx('smash'); } else s.num(B.x, B.y - 70, Math.round(n * 9)); this.send({ t: 'bh', b: big, n: n || 0 }); return true; },
  guestBoss(s, dt) { if (!this.on || this.host) return false; const B = s.boss, q = this.bs; if (!B || !q) return true; B.t += dt; const k = Math.min(1, dt * 14); B.x += (q[0] - B.x) * k; B.y += (q[1] - B.y) * k; B.angle = q[2]; B.st = q[3]; B.hp = q[4]; B.max = q[5]; B.dir = q[6]; B.setVisible(B.st !== 'ouch' || Math.floor(s.time_ * 18) % 2 === 0).setFlipX(B.dir < 0).setFrame(B.st === 'dizzy' || B.st === 'ouch' ? 'z' : B.st === 'leap' ? 'a0' : /shoot|rain|tell/.test(B.st) ? 'a' + Math.floor(s.time_ * 6) % 2 : 'w' + (B.st === 'charge' ? Math.floor(s.time_ * 12) % 4 : 0)); UI.boss(B.hp / B.max, B.c.n); return true; },
  got(d) {
    const s = UI.scene(), m = s.mate, live = s.p && !s.demo; if (!d || typeof d !== 'object') return;
    if (d.t === 'hi') { if (!HEROES[d.w]) return; this.him = { w: d.w, f: Math.max(0, Math.min(4, d.f | 0)), p: Math.max(0, Math.min(2, d.p | 0)) }; if (live) this.mkMate(s); return; }
    if (d.t === 'go') { if (this.host || !LEVELS[d.lv]) return; Save.d.diff = Math.max(0, Math.min(3, d.df | 0)); this.dead = new Set(); this.bs = null; this.rdy = 0; UI.lv = d.lv; if (Film.on) Film.end(); UI.start(d.lv, 1); return; } if (d.t === 'rd') { this.rdy = 1; return; }
    if (d.t === 'c1') { UI.toast('صاحبك جاهز'); return; } if (!live || !m) return;
    if (d.t === 'p') { m.tx = +d.x || 0; m.ty = +d.y || 0; m.face = d.f < 0 ? -1 : 1; m.an = String(d.a); m.gone = d.g; m.v = Math.max(300, Math.min(2000, +d.v || 550)); if (!this.host && d.b !== undefined) { if (d.b && !s.boss && s.arena && !s.goal) { s.arena.on = true; s.bossStart(); } this.bs = d.b || null; } return; }
    if (d.t === 'pl') { this.pull(s, +d.x || m.tx, (+d.y || 500) - 60); return; }
    if (d.t === 'k') { this.dead.add(d.id); const e = s.en.find(q => q.id === d.id); if (e && e.alive) { this.mute = 1; s.quiet = 1; try { s.kill(e, 1); } finally { this.mute = 0; s.quiet = 0; } } return; }
    if (d.t === 'c') { const c = s.crates.get(d.k); if (c && c.active) { this.mute = 1; try { s.smash(c); } finally { this.mute = 0; } } return; }
    if (d.t === 'f') return this.as(s, () => s.fire()); if (d.t === 'a') return this.as(s, () => { const K = SKL[s.who]; if (ACTS[K.a].arc !== 0) s.slash(WEP[s.who][m.wpi].c); s.ring(m.x, m.y, 1.1, K.c, 260, 11); });
    if (d.t === 'ult') { UI.say(m.hw, 'ult'); UI.cut(m.hw, HULT[m.hw]); s.time.delayedCall(700, () => this.as(s, () => { s.charge = []; s.dark = s.add.rectangle(0, 0, 1, 1, 0, 0); const j = [In.jp, In.ap, In.pp]; s.ultHit(); [In.jp, In.ap, In.pp] = j; s.uhit = 0; })); return; }
    if (d.t === 's3') { s.ring(m.x, m.y, 2.2, SKL[m.hw].c, 420, 11); return; }
    if (d.t === 'bh' && this.host) { if (!s.boss) return; if (d.b) { if (s.boss.st === 'dizzy') s.bossHit(); } else s.hitB(Math.min(30, d.n | 0)); return; }
    if (d.t === 'bd' && !this.host) { if (!s.boss) return; this.force = 1; s.boss.hp = 1; try { s.bossHit(); } finally { this.force = 0; } return; }
    if (d.t === 'sh' && !this.host) { if (!/^(ball|lava|wave)$/.test(d.k)) return; const w = s.im(d.x, d.y, d.k, d.k === 'lava' ? .8 : 1).setDepth(8); s.shots.add(w); w.body.allowGravity = false; if (d.b) { const L = d.k === 'lava'; w.body.setCircle((L ? 18 : 10) * S, (L ? 12 : 5) * S, (L ? 12 : 5) * S); } else w.body.setSize(24 * S, 26 * S).setOffset(8 * S, 12 * S); w.body.setVelocity(d.vx, d.vy); w.ball = !!d.b; w.drop = d.d; w.life = d.l || 4; w.d = d.w; return; }
    if (d.t === 'w' && !s.over) { if (!s.goal) s.mkGoal(m.x, 11 * T); this.mute = 1; try { s.win(); } finally { this.mute = 0; } }
  }
};
// ===== اللي فاتحين اللعبة على نفس الواي فاي: بنعرفهم من عنوان الشبكة، ودعوة لعب من جوه اللعبة =====
class Hall extends Relay {
  constructor(url, topic) { super(url, 'x', 0); this.out = this.inn = topic; this.on('ready', () => { this.open = true; this.em('up'); }); }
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
    for (const a of k) { const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('hamouda-hall|' + a))); if (this.gen !== g) return; const t = 'hamouda-g/hall/' + [...h.slice(0, 12)].map(b => b.toString(16).padStart(2, '0')).join(''); RELAYS.forEach(u => this.link(u, t, g)); }
    this.tm = setInterval(() => { this.beat(); this.draw(); }, 4000);
  },
  link(u, t, g) { if (this.gen !== g) return; const q = new Hall(u, t); this.q.push(q); q.on('up', () => { this.st = 1; q.up = 1; this.beat(); this.draw(); }); q.on('data', d => { try { this.got(d); } catch (e) {} }); q.w.addEventListener('close', () => { this.q = this.q.filter(x => x !== q); setTimeout(() => this.link(u, t, g), 6000); }); },
  stop() { this.tell({ t: 'off' }); this.gen = (this.gen || 0) + 1; this.run = 0; this.st = 0; clearInterval(this.tm); clearTimeout(this.again); const o = this.q; this.q = []; setTimeout(() => o.forEach(q => { try { q.w.close(); } catch (e) {} }), 200); this.who.clear(); this.draw(); },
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
