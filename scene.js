// The painted room, the jar and the table top. World units, y up; drawn once per size.
function jarPath(g, W, H, k = 0) { const L = W / 2 + k, C = 1.3 + k; g.beginPath(); g.moveTo(-L, H); g.lineTo(-L, C - k); g.arcTo(-L, -k, -L + C, -k, C); g.lineTo(L - C, -k); g.arcTo(L, -k, L, C - k, C); g.lineTo(L, H); }
function paintRoom(c, V, W) {
  const g = c.getContext('2d'), { w, h, S, ox, oy, d } = V; g.setTransform(d, 0, 0, d, 0, 0);
  const sky = g.createLinearGradient(0, 0, 0, oy); sky.addColorStop(0, '#67d1cb'); sky.addColorStop(1, '#a5ebdf'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
  const s = Math.max(34, S * 1.7); g.lineWidth = 2.5; for (let y = -1; y * s * .5 < oy + s; y++) for (let x = -1; x * s < w + s; x++) { const X = x * s + (y & 1 ? s / 2 : 0), Y = y * s * .5; g.beginPath(); g.arc(X, Y, s * .5, 0, Math.PI); g.fillStyle = (x * 7 + y * 3) % 5 === 0 ? '#ffffff2b' : '#ffffff0d'; g.fill(); g.strokeStyle = '#ffffff40'; g.stroke(); }
  // sun through the window
  g.save(); g.transform(1, .22, -.32, 1, w * .3, 0); g.fillStyle = '#fff6c94d'; const q = Math.max(w, 480) * .17; for (const a of [0, 1]) for (const b of [0, 1]) g.fillRect(a * q * 1.12, h * .1 + b * q * 1.32, q, q * 1.2); g.restore();
  // bunting
  const flags = V.wide || V.home; const n = Math.max(6, Math.round(w / 78)), cols = ['#ff3f80', '#ffd23f', '#fff7e8', '#ff8a3c', '#5a6cff'], by = t => -6 + Math.sin(t * Math.PI) * 34 + V.top * .0; if (flags) { g.strokeStyle = '#c81f60'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 40; i++) g.lineTo(w * i / 40, by(i / 40)); g.stroke(); for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = t * w, y = by(t); g.fillStyle = cols[i % 5]; g.beginPath(); g.moveTo(x - 17, y); g.lineTo(x + 17, y); g.lineTo(x, y + 34); g.fill(); g.fillStyle = '#0000001c'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 17, y); g.lineTo(x, y + 34); g.fill(); } }
  // shelf
  const sy = oy + S * .12; g.fillStyle = '#ff9dbd'; g.fillRect(0, sy - S * .55, w, S * .95); g.fillStyle = '#ffb6cf'; g.fillRect(0, sy - S * .55, w, S * .16); g.fillStyle = '#f0467f'; g.fillRect(0, sy + S * .4, w, h); g.fillStyle = '#ff6a9b'; g.fillRect(0, sy + S * .4, w, 6); g.fillStyle = '#d9306a'; for (let x = 0; x < w + 60; x += 46) { g.beginPath(); g.arc(x, sy + S * .4 + 52, 9, 0, 7); g.fill(); }
  const side = (w / 2 - Math.abs(ox - w / 2) - W / 2 * S) / S; g.save(); g.translate(ox, oy); g.scale(S, -S);
  const L = W / 2, el = (x, y, a, b, f) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); }, rr = (x, y, a, b, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, a, b, r); g.fill(); };
  if (side > 4.2) {
    const x = L + 1.6; el(x + 1.5, .05, 2, .3, '#c81f6055'); // capsule machine
    rr(x, 0, 3, 2.9, .3, '#ffd23f'); rr(x, 0, .5, 2.9, .3, '#ffe68a'); rr(x + 2.55, 0, .45, 2.9, .3, '#eaa91c'); rr(x + .75, .35, 1.5, .8, .2, '#a86a08'); el(x + 1.5, 1.95, .55, .55, '#fff7e8'); rr(x + 1.05, 1.85, .9, .2, .1, '#c81f60');
    g.save(); g.beginPath(); g.arc(x + 1.5, 4.35, 1.62, 0, 7); g.fillStyle = '#d6fbf6'; g.fill(); g.clip(); for (let i = 0; i < 26; i++) { const X = x + .1 + (i % 6) * .56 + (i / 6 | 0) % 2 * .28, Y = 3.1 + (i / 6 | 0) * .47; g.fillStyle = cols[i % 5]; g.beginPath(); g.arc(X, Y, .3, 0, Math.PI); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(X, Y, .3, Math.PI, Math.PI * 2); g.fill(); } g.restore(); g.strokeStyle = '#ffffffaa'; g.lineWidth = .16; g.beginPath(); g.arc(x + 1.5, 4.35, 1.4, 1.9, 2.8); g.stroke(); rr(x + .6, 5.7, 1.8, .45, .2, '#ff3f80');
  }
  if (side > 3) { const x = -L - 2.6; el(x, .05, 1.4, .25, '#c81f6055'); for (const [a, l, f] of [[-.9, 2.6, '#3aa655'], [.8, 2.8, '#3aa655'], [-.45, 3.4, '#58c46d'], [.4, 3.5, '#58c46d'], [0, 4, '#7bdc7f']]) { g.save(); g.translate(x, 1.5); g.rotate(-a); g.fillStyle = f; g.beginPath(); g.moveTo(-.12, 0); g.quadraticCurveTo(-.75, l * .55, 0, l); g.quadraticCurveTo(.75, l * .55, .12, 0); g.fill(); g.restore(); } g.fillStyle = '#5a6cff'; g.beginPath(); g.moveTo(x - 1, 1.75); g.lineTo(x + 1, 1.75); g.lineTo(x + .72, 0); g.lineTo(x - .72, 0); g.fill(); rr(x - 1.12, 1.5, 2.24, .42, .15, '#7b8aff'); }
  // jar, back half
  el(.5, -.12, L + 1, .45, '#a5185055'); jarPath(g, W, 13.1, .28); g.fillStyle = '#d9fffa66'; g.fill();
  jarPath(g, W, 13.1); const q2 = g.createLinearGradient(-L, 0, L, 0); q2.addColorStop(0, '#0c5665'); q2.addColorStop(.25, '#1b8290'); q2.addColorStop(.75, '#17788a'); q2.addColorStop(1, '#094b5a'); g.fillStyle = q2; g.fill(); const q3 = g.createLinearGradient(0, 0, 0, 13); q3.addColorStop(0, '#05384699'); q3.addColorStop(.5, '#05384600'); g.fillStyle = q3; g.fill();
  g.restore();
}
function paintTable(c, V) {
  const g = c.getContext('2d'), { w, h, d } = V; g.setTransform(d, 0, 0, d, 0, 0); const y = h * .36; g.fillStyle = '#e8407a'; g.fillRect(0, 0, w, h);
  for (let i = -1; i < w / 60 + 1; i++) { g.fillStyle = i & 1 ? '#e23671' : '#ee4a83'; g.fillRect(i * 60, 0, 60, y); }
  g.fillStyle = '#ffd9b0'; g.fillRect(0, y, w, h); g.fillStyle = '#ffe9cd'; g.fillRect(0, y, w, 10); g.fillStyle = '#c21f5a55'; g.fillRect(0, y - 8, w, 8);
  const cx = w / 2, cy = (V.top + h - V.bot) / 2 + (h - V.top - V.bot) * .3, r = Math.min(w * .62, (h - V.top - V.bot) * .8); for (const [k, f] of [[1.0, '#ff9dbd'], [.92, '#ffd1df'], [.84, '#ffb3cb']]) { g.fillStyle = f; g.beginPath(); g.ellipse(cx, cy, r * k, r * .4 * k, 0, 0, 7); g.fill(); }
  g.fillStyle = '#ffffff30'; g.beginPath(); g.moveTo(w * .05, h); g.lineTo(w * .45, y + 10); g.lineTo(w * .62, y + 10); g.lineTo(w * .3, h); g.fill();
}
// glass in front of the toys
function glassFront(g, W, T) {
  const L = W / 2; g.lineCap = 'round'; g.strokeStyle = '#ffffff70'; g.lineWidth = .3; g.beginPath(); g.moveTo(-L + .55, 11.6); g.lineTo(-L + .55, 4.2); g.stroke(); g.lineWidth = .22; g.beginPath(); g.moveTo(-L + .55, 3.4); g.lineTo(-L + .55, 2.6); g.stroke(); g.strokeStyle = '#ffffff30'; g.lineWidth = .5; g.beginPath(); g.moveTo(L - .7, 10.6); g.lineTo(L - .7, 2.4); g.stroke();
  g.strokeStyle = '#e8fffb'; g.lineWidth = .2; jarPath(g, W, 13.1, .14); g.stroke();
  g.fillStyle = '#f2fffd'; for (const s of [-1, 1]) { g.beginPath(); g.roundRect(s * (L + .2) - .42, 12.75, .84, .62, .3); g.fill(); } g.fillStyle = '#9fe4dc'; for (const s of [-1, 1]) { g.beginPath(); g.roundRect(s * (L + .2) - .42, 12.75, .84, .2, .1); g.fill(); }
}
