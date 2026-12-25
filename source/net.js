// ===== لعب الاتنين مع بعض: من موبايل لموبايل على طول (PeerJS / WebRTC) =====
window.Net = {
  ok: !!window.RTCPeerConnection && (/github\.io$|^localhost$|^127\./.test(location.hostname)), peer: null, c: null, host: false, on: false, mute: 0, dead: null, st: 0, code: '',
  opt() { return window.PEER_OPT || {}; },
  say(t) { $('#cst').textContent = t; },
  make(n = 0) { this.stop(); this.host = true; this.code = String(10000 + Math.floor(Math.random() * 90000)); this.say('بجهّز الأوضة...'); const p = this.peer = new Peer('hamouda-g-' + this.code, this.opt()); p.on('open', () => { $('#ccode').textContent = this.code; $('#cbox').hidden = false; this.say('ابعت الرقم أو اللينك لصاحبك واستناه يدخل'); }); p.on('connection', c => { if (this.c && this.c.open) return c.close(); this.wire(c); }); p.on('error', e => { if (e.type === 'unavailable-id' && n < 4) return this.make(n + 1); this.fail(e); }); p.on('disconnected', () => { try { p.reconnect(); } catch (_) {} }); },
  join_(code) { code = String(code).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, ''); if (code.length !== 5) return this.say('الرقم لازم يكون 5 أرقام'); this.stop(); this.host = false; this.code = code; this.say('بدوّر على الأوضة...'); const p = this.peer = new Peer(undefined, this.opt()); p.on('open', () => this.wire(p.connect('hamouda-g-' + code, { reliable: true }))); p.on('error', e => this.fail(e)); },
  fail(e) { this.say({ 'peer-unavailable': 'مفيش أوضة بالرقم ده. اتأكد من الرقم', network: 'مفيش نت، أو الشبكة قافلة الاتصال', 'browser-incompatible': 'المتصفح ده مش بيدعم لعب الاتنين' }[e && e.type] || 'الاتصال ماكملش. جرّب تاني'); },
  wire(c) {
    this.c = c; const T0 = setTimeout(() => { if (!c.open) this.say('الاتصال واخد وقت. لو طوّل، خلّوا الموبايلين على نفس الواي فاي'); }, 9000);
    c.on('open', () => { clearTimeout(T0); this.on = true; document.body.classList.add('co'); this.send({ t: 'hi', w: Save.d.who, f: Save.d.fit[Save.d.who] || 0, p: WI(Save.d.who) }); Snd.fx('win'); this.say(this.host ? 'صاحبك دخل! اختار مرحلة وابدأوا' : 'دخلت! استنى صاحبك يختار المرحلة'); $('#cgo').hidden = !this.host; });
    c.on('data', d => { try { this.got(d); } catch (e) { console.warn(e); } }); c.on('close', () => this.lost()); c.on('error', () => this.lost());
  },
  lost() { if (!this.on) return; this.on = false; this.c = null; document.body.classList.remove('co'); const s = UI.scene(); if (s && s.mate) { s.mate.destroy(); s.mate = null; } UI.toast('صاحبك خرج. كمّل لوحدك'); this.say('صاحبك خرج'); $('#cgo').hidden = true; },
  stop() { this.on = false; document.body.classList.remove('co'); try { this.c && this.c.close(); this.peer && this.peer.destroy(); } catch (e) {} this.c = this.peer = null; $('#cbox').hidden = true; $('#cgo').hidden = true; },
  send(d) { if (this.c && this.c.open) this.c.send(d); }, ev(d) { if (this.on && !this.mute && UI.scene().mate) this.send(d); },
  // بداية المرحلة عند الاتنين
  go(lv) { this.dead = new Set(); if (this.on && this.host) this.send({ t: 'go', lv, df: Save.d.diff, day: LEVELS[MODE.day].key }); },
  join(s) { s.mate = null; s.down = 0; if (!this.on) return; this.dead = this.dead || new Set(); this.sq = 0; this.shots = new WeakSet(); this.mkMate(s); },
  async mkMate(s) {
    const h = this.him || { w: 'loly', f: 0, p: 0 }, k = h.w + '_' + h.f + '_' + h.p; if (!s.textures.exists(k)) { const b = BASE(h.w, h.f), had = !!IMG[b]; await loadArt([b]); IMG[k] = composeHero(h.w, h.f, h.p); if (!had) delete IMG[b]; heroTex(s, k); UI.made = [...new Set([...(UI.made || []), k])]; } if (UI.scene() !== s || !this.on || !s.p) return;
    if (s.mate) s.mate.destroy(); const m = s.mate = s.physics.add.sprite(s.p.x - 30, s.p.y, k, 'idle0').setOrigin(.5, OY).setScale(1 / HS).setDepth(8.8); m.body.allowGravity = false; m.body.setSize(28 * HS, 64 * HS).setOffset(86 * HS, 88 * HS); Object.assign(m, { key: k, hw: h.w, wpi: h.p, tx: m.x, ty: m.y, face: 1, hp: 3, an: 'idle', seen: 0 }); m.tag = s.add.text(m.x, m.y - 90, HEROES[h.w].n, { fontFamily: 'Lalezar', fontSize: '40px', color: HEROES[h.w].c, stroke: INK, strokeThickness: 9 }).setOrigin(.5).setScale(.42).setDepth(20); m.once('destroy', () => m.tag.destroy());
  },
  // بننفّذ حركة الصاحب بنفس كود البطل، بس من مكانه هو
  as(s, f) { const m = s.mate; if (!m) return; const o = [s.p, s.who, s.face, Save.d.wep, s.pcd, s.cast, s.act, s.cd, s.slam, s.shk]; this.mute = 1; s.p = m; s.who = m.hw; s.face = m.face; Save.d.wep = { ...o[3], [m.hw]: m.wpi }; try { f(); } finally { [s.p, s.who, s.face, Save.d.wep, s.pcd, s.cast, s.act, s.cd, s.slam, s.shk] = o; this.mute = 0; } },
  tick(s, dt) {
    if (!this.on) return; if (s.down > 0) { s.down -= dt; if (s.down <= 0) { s.p.body.reset(s.mate ? s.mate.tx : s.safe.x, (s.mate ? Math.min(s.mate.ty, 480) : s.safe.y - 60)); s.p.setVisible(true); s.hp = Math.max(3, dif().hp - 1); s.inv = 3; UI.hud(s); } }
    const m = s.mate; if (m && m.active) { const d = Math.hypot(m.tx - m.x, m.ty - m.y); if (d > 260) m.setPosition(m.tx, m.ty); else { const k = Math.min(1, dt * 16); m.x += (m.tx - m.x) * k; m.y += (m.ty - m.y) * k; } m.body.velocity.set(0, 0); m.setFlipX(m.face < 0); const an = m.key + '-' + m.an; if (s.anims.exists(an)) m.play(an, true); m.tag.setPosition(m.x, m.y - 92); m.setAlpha(m.gone ? .35 : 1); }
    this.sq -= dt; if (this.sq <= 0 && s.p && s.p.anims.currentAnim) { this.sq = .05; const B = s.boss, o = { t: 'p', x: Math.round(s.p.x), y: Math.round(s.p.y), f: s.face, a: s.p.anims.currentAnim.key.split('-')[1], h: s.hp, g: s.down > 0 ? 1 : 0 }; if (this.host && s.arena) o.b = B && B.active ? [Math.round(B.x), Math.round(B.y), Math.round(B.angle), B.st, B.hp, B.max, B.dir, +B.t.toFixed(2)] : 0; this.send(o); }
    if (this.host && s.boss) s.shots.getChildren().forEach(w => { if (!this.shots.has(w)) { this.shots.add(w); this.send({ t: 'sh', x: w.x, y: w.y, vx: w.body.velocity.x, vy: w.body.velocity.y, k: w.texture.key, b: w.ball ? 1 : 0, d: w.drop ? 1 : 0, l: w.life || 0, w: w.d || 0 }); } });
  },
  // الموت مع صاحبك: بترجع جنبه بعد 3 ثواني
  down(s) { if (!this.on || !s.mate) return false; if (s.down > 0) return true; s.down = 3; s.hp = 0; s.inv = 99; s.p.setVisible(false); s.p.body.reset(s.safe.x, s.safe.y - 60); Snd.fx('die'); UI.toast('صاحبك بيكمّل، وهترجع جنبه حالًا'); return true; },
  near(s, x) { const m = s.mate; if (!this.on || !m || m.gone) return s.p; if (s.down > 0) return m; return Math.abs(m.x - x) < Math.abs(s.p.x - x) ? m : s.p; },
  guestHit(s, big, n) { if (!this.on || this.host || this.force) return false; if (this.mute) return true; const B = s.boss; if (!B || B.st === 'ouch' && big) return true; if (big && B.hx > s.time_) return true; if (big) { B.hx = s.time_ + .8; s.act = 0; s.inv = Math.max(s.inv, .9); s.num(B.x, B.y - 80, 1000, 1); Snd.fx('smash'); } else s.num(B.x, B.y - 70, Math.round(n * 9)); this.send({ t: 'bh', b: big, n: n || 0 }); return true; },
  guestBoss(s, dt) { if (!this.on || this.host) return false; const B = s.boss, q = this.bs; if (!B || !q) return true; B.t += dt; const k = Math.min(1, dt * 14); B.x += (q[0] - B.x) * k; B.y += (q[1] - B.y) * k; B.angle = q[2]; B.st = q[3]; B.hp = q[4]; B.max = q[5]; B.dir = q[6]; B.setVisible(B.st !== 'ouch' || Math.floor(s.time_ * 18) % 2 === 0).setFlipX(B.dir < 0).setFrame(B.st === 'dizzy' || B.st === 'ouch' ? 'z' : B.st === 'leap' ? 'a0' : /shoot|rain|tell/.test(B.st) ? 'a' + Math.floor(s.time_ * 6) % 2 : 'w' + (B.st === 'charge' ? Math.floor(s.time_ * 12) % 4 : 0)); UI.boss(B.hp / B.max, B.c.n); return true; },
  got(d) {
    const s = UI.scene(), m = s.mate, live = s.p && !s.demo; if (!d || typeof d !== 'object') return;
    if (d.t === 'hi') { if (!HEROES[d.w]) return; this.him = { w: d.w, f: Math.max(0, Math.min(4, d.f | 0)), p: Math.max(0, Math.min(2, d.p | 0)) }; if (live) this.mkMate(s); return; }
    if (d.t === 'go') { if (this.host || !LEVELS[d.lv]) return; Save.d.diff = Math.max(0, Math.min(3, d.df | 0)); this.dead = new Set(); this.bs = null; UI.lv = d.lv; UI.start(d.lv); return; }
    if (d.t === 'c1') { UI.toast('صاحبك جاهز'); return; } if (!live || !m) return;
    if (d.t === 'p') { m.tx = +d.x || 0; m.ty = +d.y || 0; m.face = d.f < 0 ? -1 : 1; m.an = String(d.a); m.gone = d.g; if (!this.host && d.b !== undefined) { if (d.b && !s.boss && s.arena && !s.goal) { s.arena.on = true; s.bossStart(); } this.bs = d.b || null; } return; }
    if (d.t === 'k') { this.dead.add(d.id); const e = s.en.find(q => q.id === d.id); if (e && e.alive) { this.mute = 1; s.quiet = 1; try { s.kill(e, 1); } finally { this.mute = 0; s.quiet = 0; } } return; }
    if (d.t === 'c') { const c = s.crates.get(d.k); if (c && c.active) { this.mute = 1; try { s.smash(c); } finally { this.mute = 0; } } return; }
    if (d.t === 'f') return this.as(s, () => s.fire()); if (d.t === 'a') return this.as(s, () => { const K = SKL[s.who]; if (ACTS[K.a].arc !== 0) s.slash(WEP[s.who][m.wpi].c); s.ring(m.x, m.y, 1.1, K.c, 260, 11); });
    if (d.t === 'ult') { UI.cut(m.hw, HULT[m.hw]); s.time.delayedCall(700, () => this.as(s, () => { s.charge = []; s.dark = s.add.rectangle(0, 0, 1, 1, 0, 0); const j = [In.jp, In.ap, In.pp]; s.ultHit(); [In.jp, In.ap, In.pp] = j; s.uhit = 0; })); return; }
    if (d.t === 's3') { s.ring(m.x, m.y, 2.2, SKL[m.hw].c, 420, 11); return; }
    if (d.t === 'bh' && this.host) { if (!s.boss) return; if (d.b) { if (s.boss.st === 'dizzy') s.bossHit(); } else s.hitB(Math.min(30, d.n | 0)); return; }
    if (d.t === 'bd' && !this.host) { if (!s.boss) return; this.force = 1; s.boss.hp = 1; try { s.bossHit(); } finally { this.force = 0; } return; }
    if (d.t === 'sh' && !this.host) { if (!/^(ball|lava|wave)$/.test(d.k)) return; const w = s.im(d.x, d.y, d.k, d.k === 'lava' ? .8 : 1).setDepth(8); s.shots.add(w); w.body.allowGravity = false; if (d.b) { const L = d.k === 'lava'; w.body.setCircle((L ? 18 : 10) * S, (L ? 12 : 5) * S, (L ? 12 : 5) * S); } else w.body.setSize(24 * S, 26 * S).setOffset(8 * S, 12 * S); w.body.setVelocity(d.vx, d.vy); w.ball = !!d.b; w.drop = d.d; w.life = d.l || 4; w.d = d.w; return; }
    if (d.t === 'w' && !s.over) { if (!s.goal) s.mkGoal(m.x, 11 * T); this.mute = 1; try { s.win(); } finally { this.mute = 0; } }
  }
};
