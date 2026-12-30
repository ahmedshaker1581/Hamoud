// ===== الأكل بيكبّر البطل زي ماريو: 0 عادي، 1 كبير، 2 خارق =====
Object.assign(Play.prototype, {
  growUp() {
    const p = this.p; if (this.gw >= 2) { this.hp = Math.min(this.mx, this.hp + 1); this.energy(40); this.pop(p.x, p.y - 60, '+♥'); UI.hud(this); return; }
    this.gw++; const g0 = this.gs, g1 = this.gw > 1 ? 1.3 : 1.24, o = { u: 0 }; this.inv = Math.max(this.inv, 1); Snd.fx('win'); this.ring(p.x, p.y, 2.6, this.gw > 1 ? 0xffd23a : 0x8aff7a, 480, 11); this.ring(p.x, p.y, 1.6, 0xffffff, 360, 11); this.fx.spark.explode(30, p.x, p.y); this.fx.gold.explode(20, p.x, p.y);
    this.tweens.add({ targets: o, u: 1, duration: 520, ease: 'back.out', onUpdate: () => { this.gs = g0 + (g1 - g0) * o.u; this.squash(1, 1); }, onComplete: () => { this.gs = g1; this.squash(1, 1); } });
    this.pop(p.x, p.y - 70, this.gw > 1 ? 'خارق!' : 'كبرت!'); UI.toast(this.gw > 1 ? 'بقيت خارق! نطّة تانية في الهوا وضربتك بقت أكبر' : 'كبرت! ضربتك أقوى، وانزل من نطّة عالية تهز الأرض');
    if (this.gw > 1) { this.gAura = this.gAura || this.im(p.x, p.y, 'light', 1.3).setTint(0xffc83a).setBlendMode('ADD').setDepth(8.3); this.gAura.setVisible(true); }
  },
  shrink(x) {
    const p = this.p, d = x === undefined ? -this.face : Math.sign(p.x - x) || 1, g0 = this.gs, g1 = this.gw > 1 ? 1.24 : 1, o = { u: 0 }; this.gw--; this.inv = 1.9; this.stun = .22; p.body.setVelocity(d * 210, -330); this.fx.dust.explode(12, p.x, p.y + 20); UI.toast(this.gw ? 'رجعت كبير عادي' : 'صغرت تاني! دوّر على أكل');
    this.tweens.add({ targets: o, u: 1, duration: 300, onUpdate: () => { this.gs = g0 + (g1 - g0) * o.u; this.squash(1, 1); }, onComplete: () => { this.gs = g1; this.squash(1, 1); } }); if (this.gw < 2 && this.gAura) this.gAura.setVisible(false);
  },
  gUpd() { if (this.gw > 1 && this.gAura && this.p) { this.gAura.setPosition(this.p.x, this.p.y).setScale((1.25 + Math.sin(this.time_ * 6) * .14) / S); if (Math.random() < .35) this.fx.gold.emitParticleAt(this.p.x + (Math.random() - .5) * 50, this.p.y + (Math.random() - .5) * 80, 1); } }
});
