// The toys: their 3D shapes, colours, painted patterns and faces.
// A shape is a radius for every direction (x right, y up, z towards you).
const bump = (x, y, z, a, b, c, w) => { const l = Math.hypot(a, b, c); return Math.exp(((x * a + y * b + z * c) / l - 1) / w); };
const ell = (x, y, z, a, b, c) => 1 / Math.hypot(x / a, y / b, z / c);
const box = (x, y, z, a, b, c, n) => (Math.abs(x / a) ** n + Math.abs(y / b) ** n + Math.abs(z / c) ** n) ** (-1 / n);

// A shape from a rounded box or ball plus lumps: [x, y, z, height, width]
const lump = (a, b, c, n, ...L) => (x, y, z) => { let r = n === 2 ? ell(x, y, z, a, b, c) : box(x, y, z, a, b, c, n); for (const l of L) r += l[3] * bump(x, y, z, l[0], l[1], l[2], l[4]); return r; };
const two = (x, y, z, h, w) => [[x, y, z, h, w], [-x, y, z, h, w]];

// id 0-10 toy shop, 11 pebble, 12 rainbow, 13 popper, 14 sticky, 15 Lilibert, 16 banana, 17 pizza, 20-63 the other sets (sets.js), 70-93 your own, 94 the one being made
const STONE = 11, WILD = 12, POP = 13, STICKY = 14, LILI = 15, BANANA = 16, PIZZA = 17, OWN = 70, DRAFT = 94, MAKES = 24;
const RAD = [.46, .62, .82, 1.02, 1.24, 1.5, 1.76, 2.02, 2.3, 2.62, 2.78], NPT = [14, 16, 22, 22, 24, 30, 36, 34, 40, 40, 40];
let SET = 0; const kind = t => t > 10 || !SET ? t : 9 + SET * 11 + t; // which toy a step of the chain is, in the chosen set
// r: size in the jar (the jar is 10 wide). n: points around the edge. face: height and size.
const TOYS = [ // ids 0 to 10: the toy shop set
  { name: 'Cherry', r: .46, n: 14, col: '#ff3f55', alt: '#ffd0d6', face: [-.08, 1.05],
    shape: (x, y, z) => 1 - .15 * bump(x, y, z, 0, 1, .15, .03) },
  { name: 'Blueberry', r: .62, n: 16, col: '#5a6cff', alt: '#bfe3ff', face: [-.14, 1],
    shape: (x, y, z) => { const c = (y * .9 + z * .43), t = Math.acos(Math.min(1, Math.max(-1, c))), f = Math.atan2(x, z * .9 - y * .43);
      return .98 + .1 * Math.exp(-(((t - .42) / .13) ** 2)) * (.7 + .3 * Math.cos(5 * f)) - .07 * Math.exp(-((t / .24) ** 2)); } },
  { name: 'Lemon', r: .82, n: 20, col: '#ffdf3a', alt: '#ff9f1c', face: [-.02, .95],
    shape: (x, y, z) => ell(x, y, z, 1.1, .92, .92) + .17 * (bump(x, y, z, 1, 0, 0, .022) + bump(x, y, z, -1, 0, 0, .022)) },
  { name: 'Mochi', r: 1.02, n: 20, col: '#ff9ccb', alt: '#fff2f8', face: [-.05, 1],
    shape: (x, y, z) => box(x, y, z, 1.14, .84, 1.05, 2.7) },
  { name: 'Tangerine', r: 1.24, n: 22, col: '#ff8a26', alt: '#ffe08a', face: [-.12, 1],
    shape: (x, y, z) => ell(x, y, z, 1.06, .93, 1.06) - .12 * bump(x, y, z, 0, 1, .2, .02) + .012 * Math.cos(10 * Math.atan2(x, z)) * (1 - y * y) },
  { name: 'Dumpling', r: 1.5, n: 30, col: '#fff0d8', alt: '#ffb48a', face: [-.25, .95],
    shape: (x, y, z) => { const t = Math.acos(Math.min(1, Math.max(-1, y)));
      return box(x, y, z, 1.12, .8, 1.05, 2.5) + .34 * bump(x, y, z, 0, 1, 0, .05) + .05 * Math.cos(9 * Math.atan2(x, z)) * Math.exp(-(((t - .6) / .28) ** 2)); } },
  { name: 'Frog', r: 1.76, n: 36, col: '#74d84a', alt: '#e9ffb0', face: [-.1, 1.05], frog: 1,
    shape: (x, y, z) => ell(x, y, z, 1.12, .84, .98) + .3 * (bump(x, y, z, .56, .8, .3, .035) + bump(x, y, z, -.56, .8, .3, .035)) },
  { name: 'Toast', r: 2.02, n: 32, col: '#f6c77c', alt: '#a65a24', face: [-.1, 1],
    shape: (x, y, z) => box(x, y, z, .98, .94, .56, 5) + .1 * (bump(x, y, z, .8, .62, 0, .05) + bump(x, y, z, -.8, .62, 0, .05)) },
  { name: 'Cat', r: 2.3, n: 40, col: '#b7a3f7', alt: '#fff3ff', face: [-.12, 1], cat: 1,
    shape: (x, y, z) => ell(x, y, z, 1.1, .9, .96) + .36 * (bump(x, y, z, .64, .78, .05, .028) + bump(x, y, z, -.64, .78, .05, .028)) },
  { name: 'Octopus', r: 2.62, n: 40, col: '#ff6f56', alt: '#ffd3a8', face: [.02, 1],
    shape: (x, y, z) => { let r = ell(x, y, z, .98, 1.02, .98) - .05 * Math.max(0, -y);
      for (let i = 0; i < 8; i++) { const a = (i + .5) * Math.PI / 4; r += .2 * bump(x, y, z, Math.cos(a), -.72, Math.sin(a), .022); } return r; } },
  { name: 'Whale', r: 2.78, n: 40, col: '#4cb8ff', alt: '#f1fbff', face: [-.02, 1.05],
    shape: (x, y, z) => ell(x, y, z, 1.12, .9, 1) + .3 * bump(x, y, z, 1, .62, -.1, .016) + .24 * bump(x, y, z, .72, .85, -.1, .012) + .12 * (bump(x, y, z, .75, -.6, .6, .02) + bump(x, y, z, -.75, -.6, .6, .02)) },
  // Not a squishy: hard, never joins, cracks when something squidges beside it.
  { name: 'Pebble', r: .95, n: 18, col: '#8f97a3', alt: '#c9d0d9', face: [-.05, 1.05], stone: 1,
    shape: (x, y, z) => ell(x, y, z, 1.08, .92, 1) + .03 * Math.sin(5 * x + 2) * Math.cos(4 * y) },
  { name: 'Rainbow', r: .95, n: 30, col: '#ff5d8f', alt: '#fff6c9', face: [-.04, 1], shape: (x, y, z) => { const f = Math.atan2(y, x); return ell(x, y, z, 1, 1, .85) + .11 * Math.cos(6 * f) * (1 - z * z); } },
  { name: 'Popper', r: .9, n: 24, col: '#ff4a3d', alt: '#ffe14d', face: [-.1, 1.05], shape: lump(1, .96, 1, 2, [0, 1, .1, .26, .018]) },
  { name: 'Sticky', r: .92, n: 26, col: '#9be23f', alt: '#e9ff9a', face: [.02, 1.05], shape: (x, y, z) => ell(x, y, z, 1.12, .82, 1) + .1 * Math.cos(5 * Math.atan2(x, z) + 1) * Math.max(0, -y) + .07 * Math.sin(4 * x + 1) },
  // Lilibert: a squishy doll of a little girl, with a big head, hair in bunches, a bow and a dress. Hair, skin and dress can be changed.
  { name: 'Lilibert', r: 1.3, n: 44, col: '#ffd3b5', alt: '#ffd23f', face: [-.05, .84], girl: 1, hair: '#7a4326', skin: '#ffd3b5', dress: '#ff5f9e',
    shape: (x, y, z) => { const up = 1 / Math.hypot(x / .94, y / 1.0, z / .92), dn = 1 / Math.hypot(x / .98, y / 1.24, z / .9), k = 1 / (1 + Math.exp(-(y + .5) * 10)), f = Math.exp(-(((y + .56) / .13) ** 2));
      return up * k + dn * (1 - k) - .1 * f + .42 * (bump(x, y, z, .96, .02, -.12, .036) + bump(x, y, z, -.96, .02, -.12, .036)); } },
  // Banana: a smile shape with turned-up ends. Two of them split.
  { name: 'Banana', r: 1.02, n: 40, col: '#ffdc3c', alt: '#fff3b0', face: [-.2, .86],
    shape: (x, y, z) => ell(x, y, z, 1.12, .66, .62) + .52 * bump(x, y, z, 1, .62, 0, .035) + .46 * bump(x, y, z, -1, .62, 0, .035) - .12 * bump(x, y, z, 0, 1, 0, .1),
    paint: (g, p) => { p.soft(0, -.9, .8, '#f5b81fcc'); g.strokeStyle = '#eeb52a'; g.lineWidth = .045; g.beginPath(); g.moveTo(-1.16, .62); g.quadraticCurveTo(0, -.12, 1.16, .62); g.stroke(); p.blob(1.32, .86, .24, .2, '#7a5226'); p.blob(-1.26, .82, .15, .13, '#7a5226'); for (const [x, y] of [[-.62, -.34], [.7, -.22], [.5, -.46]]) p.blob(x, y, .045, .03, '#b98323'); } },
  // Pizza: a fat slice, point down, with a puffy crust. Two of them make a pizza party.
  { name: 'Pizza', r: 1.06, n: 44, col: '#ffcb45', alt: '#e2572f', face: [.04, .86],
    shape: (x, y, z) => { const q = v => Math.max(0, v) ** 5, r = Math.pow(q((x * .9 - y * .436) / .66) + q((-x * .9 - y * .436) / .66) + q(y / .86) + q(Math.abs(z) / .56), -.2); return Math.min(1.4, r) + .1 * Math.exp(-(((y * r - .78) / .2) ** 2)); },
    paint: (g, p) => { p.soft(0, -1.2, .8, '#f5a020bb'); for (const [x, y, r] of [[-.62, .4, .2], [.64, .36, .19], [.05, -.66, .2], [.02, .5, .13]]) { p.blob(x, y, r, r, '#b8321f'); p.blob(x, y + .012, r * .86, r * .86, '#e2573a'); p.blob(x - r * .3, y + r * .3, r * .22, r * .16, '#f58a68'); }
      p.leaf(.3, -.42, .5, .2); p.leaf(-.3, -.36, 2.5, .2); g.fillStyle = '#c9772c'; g.beginPath(); g.moveTo(-1.6, 1.6); g.lineTo(-1.6, .66); for (let i = 0; i <= 8; i++) g.quadraticCurveTo(-1.5 + i * .36, .58 + (i % 2) * .05, -1.3 + i * .36, .68); g.lineTo(1.6, 1.6); g.fill(); g.fillStyle = '#e59a48'; g.fillRect(-1.6, .74, 3.2, 1); p.soft(-.5, 1, .4, '#f7c27acc'); p.soft(.5, .98, .4, '#b8641fbb'); } },
];
const HAIR = ['#7a4326', '#3a2320', '#c98a3c', '#f2cf6b', '#d9582e', '#ff8fc0'], SKIN = ['#ffd3b5', '#f6b98f', '#dc9465', '#b06c43', '#804a2d', '#5b3320'], DRESS = ['#ff5f9e', '#9b6bff', '#38b6ff', '#ffc62e', '#41c98a', '#ff6d4d'];
// back: seconds to rise again. wob: how fast wobbling stops. k: firmness. pull: how far it stretches.
const FIN = [
  { name: 'Classic', say: 'Soft dough. It rises back slowly.', back: 1.1, wob: .75 },
  { name: 'Glitter', say: 'Packed with sparkles.', back: .5, wob: .5 },
  { name: 'Jelly', say: 'See-through and very wobbly.', back: .04, wob: .13, k: 130 },
  { name: 'Marble', say: 'Two colours swirled together.', back: .8, wob: .6 },
  { name: 'Glow', say: 'It shines all by itself.', back: .3, wob: .3 },
  { name: 'Pearl', say: 'It shimmers like a soap bubble.', back: .6, wob: .4 },
  { name: 'Gold', say: 'The heavy, shiny one.', back: 1.8, wob: .9, k: 230 },
  { name: 'Beads', say: 'Full of beads that roll and rattle.', back: .35, wob: .55, k: 120 },
  { name: 'Slime', say: 'Gooey. Pull it as far as you can!', back: 1.5, wob: 1, k: 62, pull: 2.3 },
  { name: 'Crunch', say: 'Tiny foam balls that crackle.', back: 2.4, wob: 1.1, k: 210, pull: .8 },
  { name: 'Butter', say: 'Smooth and creamy. It keeps the shape you squash.', back: 7, wob: 1.2, k: 95, pull: 1.4 },
  { name: 'Foam', say: 'It sinks in deep, then slowly fills up again.', back: 3.6, wob: 1.4, k: 105, pull: .9 },
  { name: 'Water', say: 'Slosh! It never stops wobbling.', back: .03, wob: .07, k: 88 },
  { name: 'Fizzy', say: 'Full of candy that pops when you squeeze it.', back: .8, wob: .6, k: 170 },
];
const ICE = 20, FINS = FIN.length;

// ---- ball-shaped mesh, split into ever smaller triangles
const spheres = {};
function sphere(sub) {
  if (spheres[sub]) return spheres[sub];
  const g = (1 + Math.sqrt(5)) / 2;
  let v = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]].map(p => { const l = Math.hypot(...p); return p.map(q => q / l); });
  let f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  for (let s = 0; s < sub; s++) {
    const m = new Map(), out = [];
    const mid = (a, b) => { const k = a < b ? a * 1e5 + b : b * 1e5 + a; if (m.has(k)) return m.get(k); const p = v[a].map((q, i) => q + v[b][i]), l = Math.hypot(...p); v.push(p.map(q => q / l)); m.set(k, v.length - 1); return v.length - 1; };
    for (const [a, b, c] of f) { const x = mid(a, b), y = mid(b, c), z = mid(c, a); out.push([a, x, z], [b, y, x], [c, z, y], [x, y, z]); }
    f = out;
  }
  const nb = v.map(() => new Set());
  for (const [a, b, c] of f) { nb[a].add(b).add(c); nb[b].add(a).add(c); nb[c].add(a).add(b); }
  const start = new Uint32Array(v.length + 1), list = [];
  nb.forEach((s, i) => { list.push(...s); start[i + 1] = list.length; });
  return spheres[sub] = { v, idx: new Uint16Array(f.flat()), start, list: new Uint16Array(list) };
}
const meshes = {};
function toyMesh(t, sub) {
  const k = t + '_' + sub; if (meshes[k]) return meshes[k];
  const s = sphere(sub), p = new Float32Array(s.v.length * 3);
  s.v.forEach(([x, y, z], i) => { const r = TOYS[t].shape(x, y, z); p[i * 3] = x * r; p[i * 3 + 1] = y * r; p[i * 3 + 2] = z * r; });
  return meshes[k] = { p, n: normals(p, s.idx, new Float32Array(p.length)), idx: s.idx, start: s.start, list: s.list };
}
function normals(p, idx, n) {
  n.fill(0);
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3;
    const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    n[a] += x; n[a + 1] += y; n[a + 2] += z; n[b] += x; n[b + 1] += y; n[b + 2] += z; n[c] += x; n[c + 1] += y; n[c + 2] += z;
  }
  for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; }
  return n;
}
// The outline seen from the front: n points, plus the scale that gives it the area of a unit circle.
function outline(id) {
  const T = TOYS[id]; if (T.ring) return T; const p = toyMesh(id, 4).p, B = 180, far = new Float32Array(B);
  for (let i = 0; i < p.length; i += 3) { const a = Math.atan2(p[i + 1], p[i]), k = Math.round((a / (2 * Math.PI) + 1) * B) % B; far[k] = Math.max(far[k], Math.hypot(p[i], p[i + 1])); }
  for (let k = 0; k < B; k++) if (!far[k]) far[k] = far[(k + B - 1) % B];
  T.ring = []; let area = 0;
  for (let i = 0; i < T.n; i++) { const a = i / T.n, k = Math.round(a * B) % B, r = Math.max(far[k], (far[(k + 1) % B] + far[(k + B - 1) % B]) / 2); T.ring.push([Math.cos(a * 2 * Math.PI) * r, Math.sin(a * 2 * Math.PI) * r]); }
  T.ring.forEach(([x, y], i) => { const [u, v] = T.ring[(i + 1) % T.n]; area += (x * v - y * u) / 2; });
  let cx = 0, cy = 0; for (const [x, y] of T.ring) { cx += x / T.n; cy += y / T.n; }
  T.cx = cx; T.cy = cy; T.k = Math.sqrt(Math.PI / area); return T;
}
const forget = id => { delete TOYS[id]?.ring; delete meshes[id + '_4']; delete meshes[id + '_5']; };

// ---- paint. Both pictures cover -1.5 to 1.5 of the toy, seen from the front.
const cnv = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function paintPattern(t, S, bare) {
  const c = cnv(S), g = c.getContext('2d'), T = outline(t); g.fillStyle = T.col; g.fillRect(0, 0, S, S);
  g.translate(S / 2, S / 2); g.scale(S / 3, -S / 3); g.lineCap = g.lineJoin = 'round';
  const blob = (x, y, a, b, f, r = 0) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); };
  const soft = (x, y, r, f) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, f); q.addColorStop(1, f.slice(0, 7) + '00'); g.fillStyle = q; g.fillRect(-2, -2, 4, 4); };
  const leaf = (x, y, a, l) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#3f9d3c'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .5, l * .42, l, 0); g.quadraticCurveTo(l * .5, -l * .42, 0, 0); g.fill(); g.strokeStyle = '#8fd66a'; g.lineWidth = .025; g.beginPath(); g.moveTo(.04, 0); g.lineTo(l * .8, 0); g.stroke(); g.restore(); };
  if (t === 0) { soft(0, -.9, 1, '#c4133c99'); leaf(0, .78, .5, .62); blob(0, .8, .09, .06, '#7a4a22'); }
  if (t === 1) { soft(0, -1, 1.1, '#3a3fd0aa'); blob(0, .78, .36, .16, '#3b45c4'); blob(0, .78, .2, .08, '#2c3399'); }
  if (t === 2) { soft(-1.1, 0, .5, '#ffb01fcc'); soft(1.1, 0, .5, '#ffb01fcc'); leaf(.55, .62, .6, .42); }
  if (t === 3) { soft(0, -1, 1.1, '#ff6faecc'); g.globalAlpha = .55; for (let i = 0; i < 60; i++) blob(Math.sin(i * 12.9) * .9, .3 + Math.abs(Math.sin(i * 7.3)) * .5, .02 + .02 * Math.abs(Math.sin(i)), .02, '#fff'); g.globalAlpha = 1; }
  if (t === 4) { soft(0, -1, 1.1, '#f2630fcc'); g.fillStyle = '#ffb35c'; for (let i = 0; i < 90; i++) { const a = i * 2.4, r = Math.sqrt(i / 90) * 1.05; blob(Math.cos(a) * r, Math.sin(a) * r, .016, .016, '#ffac50'); } leaf(.02, .74, .35, .6); leaf(-.02, .74, 2.75, .45); blob(0, .75, .07, .05, '#5c7d2a'); }
  if (t === 5) { soft(0, -1, 1.2, '#f5c99acc'); g.strokeStyle = '#e7bd8b'; g.lineWidth = .035; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(i * .035, 1.02); g.quadraticCurveTo(i * .1, .72, i * .2, .42 - Math.abs(i) * .015); g.stroke(); } blob(0, 1.05, .1, .06, '#f2cb9a'); }
  if (t === 6) { soft(0, -.95, 1, '#d9f58acc'); blob(-.72, .25, .09, .07, '#58bb35'); blob(.8, .1, .07, .06, '#58bb35'); blob(.2, .62, .08, .05, '#58bb35'); }
  if (t === 7) { g.strokeStyle = '#b8692c'; g.lineWidth = .3; const p = T.ring; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.stroke(); g.strokeStyle = '#8c4a1b'; g.lineWidth = .12; g.stroke(); blob(-.42, .48, .05, .03, '#e2a457'); blob(.35, .6, .04, .03, '#e2a457'); blob(.62, -.5, .05, .04, '#e2a457'); blob(-.6, -.42, .04, .05, '#e2a457'); }
  if (t === 8) { blob(0, -.62, .52, .5, '#efe6ff'); for (const s of [-1, 1]) { g.fillStyle = '#ff9fc4'; g.beginPath(); g.moveTo(s * .62, 1.0); g.lineTo(s * .5, .68); g.lineTo(s * .8, .66); g.fill(); } g.strokeStyle = '#8b72dc'; g.lineWidth = .075; for (const i of [-1, 0, 1]) { g.beginPath(); g.moveTo(i * .16, .84); g.lineTo(i * .13, .58); g.stroke(); } for (const s of [-1, 1]) for (const y of [-.05, -.24]) { g.beginPath(); g.moveTo(s * 1.1, y); g.lineTo(s * .86, y * .9); g.stroke(); } }
  if (t === 9) { soft(0, 1, .9, '#ff9a6ecc'); for (let i = 0; i < 9; i++) blob(-.95 + i * .238, -.72 - .12 * (i % 2), .07, .06, '#ffc9a0'); blob(-.4, .72, .12, .08, '#ff9378', .5); blob(-.12, .84, .06, .04, '#ff9378', .3); blob(.5, .66, .08, .06, '#ff9378', -.5); }
  if (t === 10) { g.fillStyle = '#eefaff'; g.beginPath(); g.moveTo(-1.5, -.42); g.quadraticCurveTo(0, -.24, 1.5, -.42); g.lineTo(1.5, -1.5); g.lineTo(-1.5, -1.5); g.fill(); g.strokeStyle = '#a9d9f2'; g.lineWidth = .03; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(i * .2, -.42); g.quadraticCurveTo(i * .19, -.65, i * .13, -.9); g.stroke(); } soft(0, 1, .8, '#2f8fe6cc'); blob(0, .8, .1, .03, '#1f6db8'); }
  if (t === WILD) { ['#ff4d6d', '#ff9f33', '#ffe24a', '#5ed17a', '#49a8ff', '#a277ff'].forEach((c, i) => blob(0, -1.15, 2.3 - i * .36, 2.3 - i * .36, c)); soft(0, .1, .62, '#fffbe8ee'); }
  if (t === POP) { soft(0, -1, 1.1, '#c81f2fcc'); g.fillStyle = '#ffe14d'; g.beginPath(); for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10, r = i & 1 ? .56 : .82; g.lineTo(Math.cos(a) * r, Math.sin(a) * r - .06); } g.fill(); blob(0, 1.12, .2, .16, '#7a3d1d'); }
  if (t === STICKY) { for (let i = 0; i < 9; i++) blob(Math.sin(i * 4.1) * .9, -.2 + Math.cos(i * 2.7) * .6, .07, .06, '#c8f57a'); }
  if (T.girl) {
    const hair = T.hair, dr = T.dress, arc = (c, w, x, y, r, a, b) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); };
    g.fillStyle = hair; g.fillRect(-2, -.7, 4, 3); // hair, with bunches at the sides
    g.fillStyle = dr; g.beginPath(); g.moveTo(-.62, -.62); g.lineTo(.62, -.62); g.lineTo(1.5, -1.5); g.lineTo(-1.5, -1.5); g.fill(); soft(0, -1.35, .7, '#00000026'); for (let i = 0; i < 14; i++) blob(-.7 + (i % 5) * .35 + (i / 5 | 0) % 2 * .17, -.86 - (i / 5 | 0) * .14, .035, .035, '#ffffffdd');
    blob(0, -.06, .76, .66, T.skin); for (const q of [-1, 1]) blob(q * .2, -.735, .21, .085, '#fff7f0', q * .3); blob(0, -.74, .06, .06, '#ffd23f');
    g.fillStyle = hair; g.beginPath(); g.moveTo(-1.02, 1.4); g.lineTo(-1.02, -.2); g.quadraticCurveTo(-.86, -.34, -.76, -.24); g.quadraticCurveTo(-.78, .2, -.6, .34); g.quadraticCurveTo(-.3, .27, .12, .52); g.quadraticCurveTo(.3, .3, .6, .32); g.quadraticCurveTo(.78, .2, .76, -.24); g.quadraticCurveTo(.86, -.34, 1.02, -.2); g.lineTo(1.02, 1.4); g.fill();
    arc('#ffffff38', .055, 0, .06, .8, 1.8, 2.5); for (const [x, y, u, v] of [[.12, .98, .13, .56], [.05, .98, -.32, .36], [.3, .95, .5, .4]]) { g.strokeStyle = '#00000022'; g.lineWidth = .03; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + u) / 2 + (u - .1) * .3, (y + v) / 2 + .1, u, v); g.stroke(); }
    for (const q of [-1, 1]) { g.fillStyle = '#ffd23f'; g.beginPath(); g.ellipse(q * 1.0, .03, .06, .19, 0, 0, 7); g.fill(); g.strokeStyle = '#00000022'; g.lineWidth = .03; for (const r of [-.12, .02, .14]) { g.beginPath(); g.moveTo(q * 1.07, .03 + r * .5); g.quadraticCurveTo(q * 1.25, .05 + r, q * 1.42, r * .6 - .02); g.stroke(); } }
    g.fillStyle = dr; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(-.42, .76); g.quadraticCurveTo(-.42 + q * .16, .98, -.42 + q * .29, .88); g.quadraticCurveTo(-.42 + q * .33, .72, -.42 + q * .25, .62); g.quadraticCurveTo(-.42 + q * .1, .62, -.42, .76); g.fill(); } blob(-.42, .76, .08, .08, '#fff'); blob(-.42, .76, .055, .055, dr);
  }
  T.paint?.(g, { blob, soft, leaf, ring: T.ring }); if (T.d?.length && !bare) { const l = cnv(S), q = l.getContext('2d'); T.d.forEach(s => scribble(q, s, S)); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(l, 0, 0); }
  if (t === 11) { for (let i = 0; i < 70; i++) blob(Math.sin(i * 5.1) * 1.05, Math.cos(i * 3.7) * 1.05, .03 + .03 * Math.abs(Math.sin(i)), .025, i % 2 ? '#7d8592' : '#a5adb8'); }
  return c;
}
// One line drawn with a finger: [colour or -1 for the rubber, size, x, y, x, y...], places in hundredths. from: only the newest part.
const INK = ['#ff4d6d', '#ff8a3c', '#ffd23f', '#7ed957', '#35c9a0', '#49b6ff', '#6a78ff', '#b47cff', '#ff8fc8', '#ffffff', '#a86a3d', '#2a1a2e'], NIB = [.05, .1, .2];
function scribble(g, s, S, from = 2) { const X = v => S / 2 + v / 100 * S / 3, Y = v => S / 2 - v / 100 * S / 3; g.save(); g.globalCompositeOperation = s[0] < 0 ? 'destination-out' : 'source-over'; g.strokeStyle = INK[s[0]] || '#000'; g.lineWidth = (NIB[s[1]] || .1) * S / 3; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(X(s[from]), Y(s[from + 1])); if (s.length <= from + 2) g.lineTo(X(s[from]) + .1, Y(s[from + 1])); for (let i = from + 2; i < s.length; i += 2) g.lineTo(X(s[i]), Y(s[i + 1])); g.stroke(); g.restore(); }
// mood 0 awake, 1 squeezed, 2 delighted
function paintFace(t, mood, S) {
  const c = cnv(S), g = c.getContext('2d'), T = TOYS[t]; if (T.mug === 10) return c; g.translate(S / 2, S / 2); g.scale(S / 3, -S / 3); g.lineCap = g.lineJoin = 'round';
  const [fy, k, wide = 1] = T.face, ink = '#3a1c33', ex = .34 * k * wide, sty = T.mug || 0; g.translate(0, fy); g.strokeStyle = g.fillStyle = ink; g.lineWidth = .06;
  const el = (x, y, a, b, f) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); };
  const line = (...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
  for (const s of [-1, 1]) {
    let x = s * ex, y = .08;
    if (T.frog) { x = s * .6; y = .86; el(x, y, .21, .21, '#f8ffe8'); g.fillStyle = ink; }
    if (T.girl) { g.lineWidth = .035; if (mood === 0) for (const q of [0, 1, 2]) line(x + s * (.07 + q * .015), y + .07 - q * .045, x + s * (.17 + q * .015), y + .13 - q * .06); g.lineWidth = .06; }
    if (mood === 0 && sty === 1) { g.beginPath(); g.arc(x, y + .06, .11, Math.PI + .2, -.2); g.stroke(); }
    else if (mood === 0 && sty === 2 && s > 0) { g.beginPath(); g.arc(x, y - .05, .11, .2, Math.PI - .2); g.stroke(); }
    else if (mood === 0 && sty === 5) { g.fillStyle = '#ff3f80'; g.beginPath(); g.moveTo(x, y - .14); g.bezierCurveTo(x - .26, y + .06, x - .1, y + .2, x, y + .08); g.bezierCurveTo(x + .1, y + .2, x + .26, y + .06, x, y - .14); g.fill(); }
    else if (mood === 0 && sty === 7) { g.fillStyle = '#ffb81f'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * .6283 + Math.PI / 2, r = i & 1 ? .075 : .17; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); el(x, y, .05, .05, '#fff'); }
    else if (mood === 0 && sty === 8) { el(x, y - .02, .1, .11, ink); el(x - .03, y + .02, .035, .035, '#fff'); g.strokeStyle = ink; g.lineWidth = .055; line(x + s * .15, y + .2, x - s * .1, y + .1); g.lineWidth = .06; }
    else if (mood === 0) { el(x, y, .1, .135, ink); el(x - .03, y + .05, .042, .048, '#fff'); el(x + .035, y - .055, .02, .022, '#fff'); }
    if (mood === 1) line(x + s * .1, y + .1, x - s * .07, y, x + s * .1, y - .1);
    if (mood === 2) { g.beginPath(); g.arc(x, y - .05, .11, .2, Math.PI - .2); g.stroke(); }
    el(s * (T.frog ? .55 : ex + .2), T.frog ? .02 : -.12, .12, .075, T.stone ? '#6d758288' : '#ff4f7d66');
  }
  g.strokeStyle = ink; g.lineWidth = .05;
  const y = T.frog ? .0 : -.08;
  const cat = T.cat || sty === 4; if (cat) { g.fillStyle = '#ff6d9a'; g.beginPath(); g.moveTo(-.05, y + .05); g.lineTo(.05, y + .05); g.lineTo(0, y - .01); g.fill(); }
  if (T.stone) line(-.1, y - .08, .1, y - .08);
  else if (mood === 1) { g.beginPath(); g.moveTo(-.14, y - .06); g.quadraticCurveTo(-.07, y + .03, 0, y - .06); g.quadraticCurveTo(.07, y - .15, .14, y - .06); g.stroke(); }
  else if (mood === 2) { g.fillStyle = '#8c1f45'; g.beginPath(); g.moveTo(-.14, y - .02); g.quadraticCurveTo(0, y - .34, .14, y - .02); g.closePath(); g.fill(); g.fillStyle = '#ff7d9d'; g.beginPath(); g.ellipse(0, y - .14, .065, .035, 0, 0, 7); g.fill(); }
  else if (cat) { g.beginPath(); g.arc(-.07, y - .03, .07, Math.PI, 0); g.stroke(); g.beginPath(); g.arc(.07, y - .03, .07, Math.PI, 0); g.stroke(); }
  else if (sty === 3) { g.fillStyle = '#8c1f45'; g.beginPath(); g.ellipse(0, y - .1, .07, .085, 0, 0, 7); g.fill(); }
  else if (sty === 8) { g.beginPath(); g.arc(0, y - .13, .09, .3, Math.PI - .3); g.stroke(); }
  else if (sty === 9) { g.beginPath(); g.moveTo(-.15, y - .02); g.quadraticCurveTo(0, y - .16, .15, y - .02); g.stroke(); g.fillStyle = '#fff'; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(q * .1 - .035, y - .06); g.lineTo(q * .1 + .035, y - .05); g.lineTo(q * .1, y - .17); g.fill(); } }
  else if (sty === 6) { g.beginPath(); g.moveTo(-.11, y - .02); g.quadraticCurveTo(0, y - .13, .11, y - .02); g.stroke(); g.fillStyle = '#ff7d9d'; g.beginPath(); g.ellipse(.04, y - .12, .05, .07, 0, 0, 7); g.fill(); }
  else { const w = T.frog ? .26 : .09; g.beginPath(); g.moveTo(-w, y - .02); g.quadraticCurveTo(0, y - .04 - w * .9, w, y - .02); g.stroke(); }
  return c;
}
