// Every sound is made here, no recordings: squelches, pops and a soft marimba tune.
const Snd = {
  on: true, music: true, c: null,
  start() { if (this.c) { if (this.c.state !== 'running') this.c.resume().catch(() => { }); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = this.c = new A(); this.out = c.createDynamicsCompressor(); this.out.connect(c.destination); this.m = c.createGain(); this.m.gain.value = .5; this.m.connect(this.out); const n = this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.next = c.currentTime + .1; this.beat = 0; setInterval(() => this.tune(), 60); },
  tone(f, f2, len, vol, type = 'sine', at = 0, out) { const c = this.c; if (!c) return; const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g).connect(out || this.out); o.start(t); o.stop(t + len + .02); },
  wet(f, f2, len, vol, at = 0) { const c = this.c; if (!c) return; const t = c.currentTime + at, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; b.type = 'bandpass'; b.Q.value = 5; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + len * .25); g.gain.linearRampToValueAtTime(0, t + len); s.connect(b).connect(g).connect(this.out); s.start(t, Math.random()); s.stop(t + len); },
  land(size, v) { if (!this.on) return; const f = 340 / (size + .6); this.tone(f, f * .55, .13, Math.min(.3, v * .02)); this.wet(900 / (size + .5) + 200, 240, .09, Math.min(.18, v * .012)); },
  join(t, combo) { if (!this.on) return; const s = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24], f = 262 * 2 ** (s[Math.min(10, combo)] / 12); this.wet(300 + 60 * t, 1300, .16, .3); this.tone(f * .5, f * 1.02, .11, .34); this.tone(f * 1.5, f * 1.5, .32, .13, 'triangle', .07); if (t > 5) this.tone(130 - t * 5, 60, .4, .42); },
  squelch(k) { if (!this.on) return; const u = Math.random(); this.wet(500 + 500 * u, 240 + 100 * u, .12 + .1 * u, .1 + .28 * k); if (k > .4) this.tone(180 + 60 * u, 95, .14, .14 * k); },
  // Each filling has its own voice while it is squeezed. k: how fast it moves, 0 to 1.
  feel(f, k) {
    if (!this.on || !this.c) return; const u = Math.random(), tick = (n, a, b, len, v, ty) => { for (let i = 0; i < n; i++) this.tone(a + (b - a) * Math.random(), a * .8, len, v * (.4 + k), ty, Math.random() * .1); };
    if (f === 1) { this.wet(5200, 7800, .1, .05 + .09 * k); this.wet(700, 300, .12, .12 * k); } else if (f === 2) this.tone(120 + 90 * u, 210 + 160 * u, .16, .1 + .13 * k); else if (f === 4) this.tone(330 + 220 * u, 350 + 230 * u, .22, .05 + .06 * k); else if (f === 5) { const n = [0, 4, 7, 12][u * 4 | 0]; this.tone(784 * 2 ** (n / 12), 784 * 2 ** (n / 12), .3, .05 + .05 * k, 'triangle'); this.wet(500, 260, .1, .1 * k); }
    else if (f === 6) { this.tone(90 + 30 * u, 62, .16, .16 + .14 * k); if (u > .5) this.tone(1250, 1240, .3, .025); } else if (f === 7) { tick(3 + k * 5, 1500, 3400, .022, .1, 'triangle'); this.wet(420, 260, .1, .1 * k); } else if (f === 8) { this.wet(260 + 420 * u, 130 + 120 * u, .22 + .16 * u, .16 + .28 * k); if (u > .6) this.tone(150, 420 + 200 * u, .07, .13); }
    else if (f === 9) { for (let i = 0; i < 4 + k * 8; i++) this.wet(2400 + 3200 * Math.random(), 1700, .016, .22 + .3 * k, Math.random() * .12); } else this.squelch(k);
  },
  fizz(n = 0) { if (!this.on) return; this.wet(3000 + n * 900, 5200, .1, .12); this.tone(300 + n * 140, 420 + n * 160, .1, .1, 'triangle'); },
  boom() { if (!this.on) return; this.tone(210, 44, .4, .5); this.wet(1800, 200, .35, .5); [0, 7, 12].forEach((n, i) => this.tone(523 * 2 ** (n / 12), 530 * 2 ** (n / 12), .2, .1, 'triangle', .05 + i * .05)); },
  fresh() { if (this.on) [0, 5, 9, 12].forEach((n, i) => { const f = 587 * 2 ** (n / 12); this.tone(f, f, .3, .1, 'triangle', .16 + i * .09); }); },
  warn(k) { if (this.on) this.tone(330 + k * 220, 300 + k * 220, .08, .07 + k * .05, 'triangle'); },
  hello() { if (this.on) [0, 4, 7, 9, 12].forEach((n, i) => { const f = 523 * 2 ** (n / 12); this.tone(f, f * 1.01, .24, .12, 'triangle', i * .1); this.tone(f * 2, f * 2, .12, .04, 'sine', i * .1); }); },
  sleep(q) { const c = this.c; if (!c) return; if (q) c.suspend?.().catch(() => { }); else c.resume?.().catch(() => { }); },
  rise() { if (!this.on) return; this.wet(260, 900, .34, .16); this.tone(110, 210, .22, .14); },
  drop() { if (this.on) this.tone(520, 260, .08, .12); },
  tick() { if (this.on) this.tone(700, 900, .05, .09, 'triangle'); },
  win() { if (this.on) [0, 4, 7, 12, 16].forEach((n, i) => this.tone(392 * 2 ** (n / 12), 392 * 2 ** (n / 12), .4, .16, 'triangle', i * .09)); },
  lose() { if (this.on) [7, 4, 0, -5].forEach((n, i) => this.tone(294 * 2 ** (n / 12), 290 * 2 ** (n / 12), .35, .15, 'triangle', i * .14)); },
  crack() { if (!this.on) return; this.wet(2600, 700, .12, .5); this.tone(160, 60, .16, .3, 'square'); },
  tune() { const c = this.c; if (!c) return; if (c.state !== 'running' || !this.music || document.hidden) { this.next = Math.max(this.next, c.currentTime + .05); return; } const L = .27, ch = [[0, 4, 7, 11], [9, 12, 16, 19], [5, 9, 12, 16], [7, 11, 14, 17]], pat = [0, 2, 1, 3, 2, 1, 3, 2];
    while (this.next < c.currentTime + .25) { const b = this.beat++, k = ch[(b >> 4) % 4], at = this.next - c.currentTime, r = Math.sin(b * 91.7 + (b >> 6)) * .5 + .5; if (b % 16 === 0 || b % 16 === 10) this.tone(98 * 2 ** (k[0] / 12), 98 * 2 ** (k[0] / 12), .7, .16, 'sine', at, this.m); if (r > .28) { const f = 392 * 2 ** (k[pat[b % 8]] / 12); this.tone(f, f, .34, .07, 'triangle', at, this.m); this.tone(f * 4, f * 4, .05, .02, 'sine', at, this.m); } this.next += L * (b % 2 ? .92 : 1.08); } },
};
