// ===== أصوات الأبطال: صوت الجهاز، أو تسجيل بصوتك =====
const LINES = {
  hamo: ['خد دي!', 'بركان حمودة!', 'رجعنا النور!'], loly: ['هوا!', 'إعصار لولي!', 'محدش أسرع مني!'], yassin: ['على فوق!', 'نيازك ياسين!', 'الجبل معانا!'], oday: ['في لمحة!', 'صواعق عدي!', 'أسرع من البرق!'], maria: ['هوبا!', 'زلزال ماريا!', 'فوق السحاب!'], farida: ['نور!', 'ليزر فريدة!', 'المدينة نوّرت!'],
  fayrouz: ['موجة!', 'تسونامي فيروز!', 'البحر بيغني!'], rayan: ['هوب!', 'قبضة ريان!', 'أنا قدها!'], hoor: ['برد!', 'عاصفة حور!', 'التلج داب!'], amouna: ['زززز!', 'سرب أمونة!', 'عسل يا جماعة!'], hana: ['واحد اتنين!', 'حفلة هنا!', 'غنّوا معايا!']
}, PIT = { hamo: [1.15, 1.1], loly: [1.7, 1.15], yassin: [1.05, 1], oday: [1.25, 1.3], maria: [1.6, 1.05], farida: [1.5, 1], fayrouz: [1.45, .95], rayan: [.75, .95], hoor: [1.55, .9], amouna: [1.8, 1.1], hana: [1.65, 1.1] }, LI = { hit: 0, ult: 1, win: 2 };
const Rec = {
  buf: {}, db: null,
  open() { return this.db || (this.db = new Promise((ok, no) => { const q = indexedDB.open('hamouda-voice', 1); q.onupgradeneeded = () => q.result.createObjectStore('v'); q.onsuccess = () => ok(q.result); q.onerror = no; })); },
  async tx(m, f) { const d = await this.open(); return new Promise((ok, no) => { const t = d.transaction('v', m), r = f(t.objectStore('v')); t.oncomplete = () => ok(r && r.result); t.onerror = no; }); },
  async all() { try { const k = await this.tx('readonly', s => s.getAllKeys()), v = await this.tx('readonly', s => s.getAll()); k.forEach((q, i) => { this.buf[q] = { raw: v[i] }; }); } catch (e) {} },
  async play(k) { const b = this.buf[k]; if (!b || !Snd.ctx) return false; if (!b.a) try { b.a = await Snd.ctx.decodeAudioData(b.raw.slice(0)); } catch (e) { return false; } const s = Snd.ctx.createBufferSource(), g = Snd.ctx.createGain(); g.gain.value = 1.6; s.buffer = b.a; s.connect(g); g.connect(Snd.sg); s.start(); return true; },
  async start(k, btn) {
    if (this.r) { this.r.stop(); return; } let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { UI.note('المتصفح محتاج إذن المايك. جرّب من اللينك في سفاري أو كروم'); return; }
    const c = [], r = this.r = new MediaRecorder(st); btn.textContent = 'وقّف'; btn.classList.add('on'); r.ondataavailable = e => c.push(e.data); const T0 = setTimeout(() => r.state === 'recording' && r.stop(), 2500);
    r.onstop = async () => { clearTimeout(T0); this.r = null; st.getTracks().forEach(t => t.stop()); const raw = await new Blob(c, { type: r.mimeType }).arrayBuffer(); this.buf[k] = { raw }; try { await this.tx('readwrite', s => s.put(raw, k)); } catch (e) {} UI.recs(); this.play(k); }; r.start();
  },
  async del(k) { delete this.buf[k]; try { await this.tx('readwrite', s => s.delete(k)); } catch (e) {} UI.recs(); }
}; Rec.all();
// ===== مشاهد القصة المتحركة =====
const Film = {
  on: 0,
  panels(w, end) {
    const t = TALE[w]; if (end) return [{ s: 'back', x: 'الفانوس رجع لمكانه...', d: 3 }, { s: 'win', x: t.e, d: 6.5 }]; const p = t.s.split(/(?<=[.!:])\s+/).filter(Boolean), a = Math.ceil(p.length / 2);
    return [{ s: 'calm', x: p.slice(0, a).join(' '), d: 4.6 }, { s: 'dark', x: p.slice(a).join(' ') || 'والضلمة نزلت على الوادي...', d: 4.6 }, { s: 'go', x: t.q[0], d: 4.6 }];
  },
  play(w, end, lv) {
    return new Promise(async done => {
      const box = $('#film'), cv = $('#film canvas'), cap = $('#film p'), P = this.panels(w, end), th = THEMES[LEVELS[lv].theme], art = LEVELS[lv].art ?? lv; await loadArt(['b' + art]); if (!UI.scene().textures.exists(SK(w))) await UI.dress(UI.scene()); const hero = game.textures.get(SK(w)).getSourceImage(); const boss = IMG['b' + art], r0 = rng(lv + 5), st = Array.from({ length: 60 }, () => [r0(), r0() * .6, r0()]), pets = [0, 1].map(i => game.textures.get('pet_' + w + i).getSourceImage()), lan = [0, 1].map(i => game.textures.get('goal' + i).getSourceImage());
      box.classList.add('on'); this.on = 1; let i = -1, t = 0, last = performance.now(), cx = null, W = 0, H = 0; const fit = () => { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cx = cv.getContext('2d'); cx.setTransform(d, 0, 0, d, 0, 0); }; fit(); addEventListener('resize', fit);
      const next = () => { i++; t = 0; if (i >= P.length) { this.on = 0; box.classList.remove('on'); removeEventListener('resize', fit); box.onclick = null; $('#film button').onclick = null; try { speechSynthesis.cancel(); } catch (e) {} return done(); } cap.textContent = P[i].x; cap.style.animation = 'none'; void cap.offsetWidth; cap.style.animation = ''; if (P[i].s === 'dark') Snd.fx('boss'); if (P[i].s === 'go') Snd.fx('ready'); if (P[i].s === 'win') { Snd.fx('win'); UI.say(w, 'win'); } }; next(); box.onclick = () => t > .4 && next(); $('#film button').onclick = e => { e.stopPropagation(); i = P.length; next(); };
      const fr = (n, x, y, h, a = 1) => { const k = HERO.indexOf(n), s = h / 116; cx.globalAlpha = a; cx.drawImage(hero, k % 8 * FW * HS, (k >> 3) * FH * HS, FW * HS, FH * HS, x - FW / 2 * s, y - 152 * s, FW * s, FH * s); cx.globalAlpha = 1; };
      const loop = now => {
        if (!this.on) return; const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now; t += dt; const p = P[i], q = Math.min(1, t / p.d), dark = p.s === 'dark' ? Math.min(1, t / 1.6) : p.s === 'back' ? 1 - Math.min(1, t / 2) : 0, c = cx, gy = H * .8, hh = Math.min(H * .46, W * .62), z = 1.06 + q * .1, pan = (q - .5) * W * .05;
        c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2 - pan, -H / 2); const g = c.createLinearGradient(0, 0, 0, H); th.sky.forEach((k, n) => g.addColorStop(n / 2, k)); c.fillStyle = g; c.fillRect(-W, -H, W * 3, H * 3); if (th.night || /cave|castle/.test(th.kind) || dark > .3) { c.fillStyle = '#fff'; for (const [x, y, a] of st) { c.globalAlpha = (.3 + .7 * Math.abs(Math.sin(t * 2 + a * 9))) * .8; c.beginPath(); c.arc(x * W, y * H, .8 + a * 1.4, 0, TAU); c.fill(); } c.globalAlpha = 1; }
        for (const [k, col, b, sp] of [[1, th.far, .52, .4], [2, th.mid, .62, .7], [3, th.near, .71, 1.1]]) { c.fillStyle = col; c.beginPath(); c.moveTo(-60, H * 2); for (let x = -60; x <= W + 60; x += 14) c.lineTo(x, H * b + Math.sin(x / W * 5 * k + k * 2 + pan * .01 * sp) * H * .045 + Math.sin(x / W * 11 + k) * H * .015); c.lineTo(W + 60, H * 2); c.fill(); }
        c.fillStyle = th.dirt; c.fillRect(-60, gy, W + 120, H); c.fillStyle = th.top; c.fillRect(-60, gy - 4, W + 120, 16); c.fillStyle = th.topD; c.fillRect(-60, gy + 12, W + 120, 4);
        const lx = W * .74, lit = p.s === 'calm' || p.s === 'win' || p.s === 'back' && t > 1.5 || p.s === 'dark' && t < .9, lh = hh * 1.05; c.drawImage(lan[lit ? 1 : 0], lx - lh * .24, gy - lh, lh * .474, lh); if (lit) { c.globalCompositeOperation = 'lighter'; const gl = c.createRadialGradient(lx, gy - lh * .75, 0, lx, gy - lh * .75, hh * (.9 + Math.sin(t * 5) * .05) * (p.s === 'win' ? 1.7 : 1)); gl.addColorStop(0, 'rgba(255,220,130,.75)'); gl.addColorStop(1, 'rgba(255,200,90,0)'); c.fillStyle = gl; c.fillRect(-W, -H, W * 3, H * 3); c.globalCompositeOperation = 'source-over'; }
        if (dark) { c.fillStyle = `rgba(14,4,34,${dark * .66})`; c.fillRect(-W, -H, W * 3, H * 3); }
        if (p.s === 'calm') fr('idle' + Math.floor(t * 6) % 5, W * .36, gy + 6, hh);
        if (p.s === 'dark') { const u = Math.min(1, Math.max(0, (t - .5) / .7)), y = gy + 8 - (1 - u * u) * H * .9, bh = hh * 1.35, sh = t > 1.2 && t < 1.6 ? Math.sin(t * 90) * 6 : 0; c.drawImage(boss, (t > 1.7 ? Math.floor(t * 4) % 2 : 0) * 500, t > 1.7 ? 450 : 0, 500, 450, W * .66 - bh * .56 + sh, y - bh * .97, bh * 1.11, bh); fr(t > 1.2 && t < 2.2 ? 'hurt' : 'idle0', W * .26 - (t > 1.2 ? Math.min(20, (t - 1.2) * 60) : 0), gy + 6, hh * .92); }
        if (p.s === 'go') { const u = Math.min(1, t / 1.5), run = t < 1.5; fr(run ? 'run' + Math.floor(t * 18) % 10 : t < 2.4 ? 'ult1' : 'act3', -40 + (W * .44 + 40) * u, gy + 6, hh * 1.12); if (!run) { c.save(); c.globalCompositeOperation = 'lighter'; c.translate(W * .44, gy - hh * .5); for (let k = 0; k < 14; k++) { c.rotate(TAU / 14); c.fillStyle = HEROES[w].c + '38'; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, -W * .06); c.lineTo(W, W * .06); c.fill(); } c.restore(); fr(t < 2.4 ? 'ult1' : 'act3', W * .44, gy + 6, hh * 1.12); } }
        if (p.s === 'back') fr('cast' + Math.min(2, Math.floor(t * 2)), W * .4, gy + 6, hh); if (p.s === 'win') { fr(Math.floor(t * 2) % 2 ? 'vic' : 'idle1', W * .4, gy + 6 - Math.abs(Math.sin(t * 5)) * 16, hh * 1.1); for (const [x, y, a] of st) { c.fillStyle = ['#ffc93c', '#ffffff', HEROES[w].c][Math.floor(a * 3)]; c.save(); c.translate((x * W + Math.sin(t * 2 + a * 9) * 20), (y * H * 1.6 + t * 90 * (.5 + a)) % H); c.rotate(t * 4 + a * 9); c.fillRect(-4, -2.5, 8, 5); c.restore(); } }
        if (p.s !== 'dark') { const im = pets[Math.floor(t * 8) % 2], ph = hh * .3, px = (p.s === 'go' ? -40 + (W * .44 + 40) * Math.min(1, t / 1.5) : W * .4) - hh * .52; c.drawImage(im, px - ph / 2, gy - hh * .95 + Math.sin(t * 4) * 8, ph, ph); }
        c.restore(); const f = Math.min(1, t / .35, (p.d - t) / .35 + (t < p.d ? 0 : 1)); if (f < 1) { c.fillStyle = `rgba(20,8,34,${1 - Math.max(0, f)})`; c.fillRect(0, 0, W, H); } if (t >= p.d) next(); requestAnimationFrame(loop);
      }; requestAnimationFrame(loop);
    });
  }
};
