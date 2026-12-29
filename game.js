'use strict';
const VERSION = '1.7'; // shown on the home screen and in Settings: raise it with every release
const $ = s => document.querySelector(s), cl = (v, a, b) => v < a ? a : v > b ? b : v, still = matchMedia('(prefers-reduced-motion:reduce)').matches, num = n => n.toLocaleString('en-GB'), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const KEY = 'squidgepot', CAPSULE = 60, FULL = 60, SITE = !!window.SQ_SITE;
let save = { v: 2, best: 0, coins: 60, own: {}, wear: {}, met: { 0: 4 }, sp: {}, stars: {}, daily: { day: '', best: 0, days: 0 }, loved: {}, n: { joins: 0, whales: 0, squeezes: 0, combo: 0, caps: 0, cracks: 0, pops: 0 }, got: {}, sound: true, music: true, buzz: true, tilt: true, run: null, seen: {},
  set: 0, sets: { 0: 1 }, lili: [0, 0, 0], makes: [], mine: -1, den: { paper: 0, wood: 0, deco: [0], slots: [] }, denOwn: {}, hat: -1, hats: {}, jar: 'jar', jars: { jar: 1 }, quests: [], qn: 0, secret: {}, pages: {} };
try { // an older save is carried over: nothing already earned is lost
  const s = JSON.parse(localStorage.getItem(KEY) || '{}'); if (typeof s.met === 'number') s.met = { 0: s.met }; if (Array.isArray(s.wear)) s.wear = { ...s.wear }; if (s.daily && s.daily.days == null) s.daily.days = s.daily.streak || 0;
  save = { ...save, ...s, v: 2, n: { ...save.n, ...s.n }, daily: { ...save.daily, ...s.daily }, met: { ...save.met, ...s.met }, den: { ...save.den, ...s.den } };
} catch { }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { } };
const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate() + ''; };
const setOf = id => id < 11 ? 0 : id >= 20 && id < 64 ? (id - 20) / 11 + 1 | 0 : -1, stepOf = id => id < 11 ? id : (id - 20) % 11;
const knows = id => id === LILI || id === BANANA || (id >= OWN ? !!save.makes[id - OWN] : id >= 64 ? !!save.secret[id] : setOf(id) >= 0 ? !!save.sets[setOf(id)] && (save.met[setOf(id)] ?? -1) >= stepOf(id) : !!save.sp[id]);
const owned = (id, f) => knows(id) && (f === 0 || !!save.own[id + '_' + f]), fit = id => id >= OWN ? save.makes[id - OWN]?.f || 0 : id >= 64 ? [6, 4, 9, 5, 1, 3][id - 64] : save.wear[id] || 0;
const styleLili = () => { const T = TOYS[LILI], [h, s, d] = save.lili; T.hair = HAIR[h] || HAIR[0]; T.skin = T.col = SKIN[s] || SKIN[0]; T.dress = DRESS[d] || DRESS[0]; }, loadMakes = () => save.makes.forEach((o, i) => { TOYS[OWN + i] = ownToy(o); });
SET = save.sets[save.set] ? save.set : 0; styleLili(); loadMakes();
const buzz = p => { if (save.buzz && navigator.vibrate && navigator.userActivation?.hasBeenActive !== false) try { navigator.vibrate(p); } catch { } };
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ---- screen and size
const cb = $('#bg'), cg = $('#gl'), cf = $('#fx'), fx = cf.getContext('2d');
let P = null; try { P = new Painter(cg); if (!P.ok) P = null; } catch (e) { console.warn(e); P = null; }
const V = { w: 0, h: 0, S: 30, ox: 0, oy: 0, d: 1, top: 0, bot: 0 }; let res = Math.min(devicePixelRatio || 1, 2.5), screen_ = 'home', world = new World(10), table = null;
let lost = false; cg.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; }); cg.addEventListener('webglcontextrestored', () => { if (!P) return; P.setup(); lost = false; layout(); if (G) hud(); });
const flatIcons = {}, icon = (id, f = fit(id), m = 0) => { if (P && !lost) return P.icon(id, f, m); return flatIcons[id + '_' + m] ||= (() => { const c = cnv(120), g = c.getContext('2d'), b = new Body(0, 0, 0, 0, id), w = Math.max(b.x1 - b.x0, b.y1 - b.y0); g.translate(60, 60); g.scale(116 / w, 116 / w); for (let i = 0; i < b.n; i++) b.y[i] *= -1; b.cx = b.cy = 0; b.mood = m; flatToy(g, b, 1); return c.toDataURL(); })(); };
const restyle = id => { P?.stale(id); for (const m of [0, 1, 2]) { delete flatIcons[id + '_' + m]; delete flatPic[id + '_' + m]; } delete flatPic[id]; };
function layout() {
  const w = V.w = innerWidth, h = V.h = innerHeight, st = getComputedStyle($('#ui')), sT = parseFloat(st.paddingTop) || 0, sB = parseFloat(st.paddingBottom) || 0, wide = w > h && (w >= 720 || h <= 520), home = screen_ === 'home', duel = G?.mode === 'duel'; V.wide = wide; V.home = home; V.d = Math.min(devicePixelRatio || 1, 2);
  if (home) { V.top = sT + (wide ? 20 : 84 + Math.min(84, w * .145)); V.bot = sB + (wide ? 60 : 292); } else if (screen_ === 'play') { V.top = sT + (wide ? 8 : 74); V.bot = sB + (wide ? 38 : 92); } else if (screen_ === 'den') { V.top = sT + 84; V.bot = sB + 96; } else { V.top = sT + 76; V.bot = $('#tray').offsetHeight || 170; }
  const rw = wide ? (home ? w * .46 : w - 440) : w - 16, tall = home ? 13.8 : 15.9; V.S = Math.max(8, Math.min(rw / 10.9, (h - V.top - V.bot) / tall)); V.ox = wide && home ? w * .73 : w / 2; V.oy = h - V.bot - Math.max(0, (h - V.top - V.bot - tall * V.S) * .35) - V.S * .3;
  for (const [c, d] of [[cb, V.d], [cf, V.d], [cg, res]]) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
  document.body.dataset.dark = SCENES[SET].dark && screen_ !== 'table' && screen_ !== 'den' ? 1 : 0;
  if (screen_ === 'table') { paintTable(cb, V); table.view(w, h, V.top, V.bot); } else if (screen_ === 'den') { Den.place(); paintDen(cb, V, save.den, Den); } else paintRoom(cb, V, world, SET);
}
addEventListener('resize', () => layout());
function go(s) { screen_ = document.body.dataset.screen = s; bits.length = words.length = rings.length = 0; layout(); }

// ---- a round
let G = null; const bits = [], words = [], rings = [];
// Each day has its own twist. The day's number picks it.
const TWISTS = [['Moon day', 'Everything floats like on the moon!', { moon: 1 }], ['Fishbowl day', 'The jar is a big round fishbowl!', { shape: 'bowl' }], ['Rainbow day', 'Lots of rainbow toys. They join with anything!', { wild: 7 }], ['Popper party', 'Poppers everywhere. Bang!', { pop: 25 }], ['Ice day', 'Some toys are frozen. Squidge a pair beside them!', { i: 5 }], ['Hourglass day', 'The jar is thin in the middle!', { shape: 'waist' }], ['Bubble day', 'Toys are stuck in bubbles. Pop them!', { b: 5 }], ['Peg day', 'Toys bounce off the pegs!', { p: 2 }], ['Slime day', 'Sticky toys are about. Yuck!', { goo: 4 }], ['My favourite day', 'I will visit your jar lots today!', { lili: 14 }]];
const dayNo = () => { const d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }, twist = () => TWISTS[dayNo() % TWISTS.length];
const make = (t, x, y) => { const id = t === WILD && save.mine >= 0 && save.makes[save.mine] ? OWN + save.mine : kind(t); return new Body(t, x, y, t < STONE || id >= OWN || t === LILI ? fit(id) : 0, id); };
function begin(mode, o = {}) {
  const run = mode === 'endless' && !o.fresh && o.seed == null ? save.run : null, tw = mode === 'daily' ? twist()[2] : {}, q = mode === 'order' ? ORDERS[o.i] : {};
  const seed = run?.seed ?? o.seed ?? (mode === 'daily' ? +today() * 7 : mode === 'order' ? 991 + o.i * 77 : Math.random() * 16777216 | 0);
  G = { mode, o, tw, q, seed, score: 0, combo: 0, comboT: 0, charge: FULL, squeeze: 0, cool: 0, drops: 0, picks: 0, lastPop: 0, left: Infinity, aim: 0, end: 0, won: false, fly: [], hugged: 0, made: Array(12).fill(0), r: rng(seed), whale: 0, over: 0, top: 0, chain: 0, stop: 0, warn: 0, joins: 0, t: 0, kick: 0, beat: o.beat || 0 };
  world = new World(q.W || 10, tw.shape || q.shape || (run ? run.jar || 'jar' : o.jar || (mode === 'endless' && save.jars[save.jar] ? save.jar : 'jar')), PEGS[q.p ?? tw.p] || []); if (tw.moon) world.g = 11;
  if (mode === 'order') G.left = q.drops; if (mode === 'daily') G.left = 70; if (mode === 'duel') G.left = Infinity;
  junk({ s: q.s, i: q.i || tw.i, b: q.b || tw.b, g: q.g });
  if (run) { G.score = run.score; G.charge = run.charge; G.whale = run.whale || 0; for (const b of run.b) put(world, ...b); G.sw = run.sw; const n = run.picks ?? 20; for (let i = 0; i < n - 2; i++) pick(); G.drops = Math.max(0, n - 2); }
  G.cur = pick(); G.next = pick(); aiming = null; fingers.clear(); go('play'); hold(); if (!still) { document.body.classList.remove('jarin'); void document.body.offsetWidth; document.body.classList.add('jarin'); } hud(); hints();
  if (run?.to) swapJar(run.to);
  if (P) for (let t = 0; t < 11; t++) P.slot(kind(t)); if (mode === 'order' && o.i % 10 === 0 && GROUPS[o.i / 10][2]) toast(GROUPS[o.i / 10][2]);
}
// Put a toy that is already settled into a jar
function put(w, t, x, y, a, hug) { const b = make(t, x, y), c = Math.cos(a), s = Math.sin(a); for (let i = 0; i < b.n; i++) { b.x[i] = x + b.qx[i] * c - b.qy[i] * s; b.y[i] = y + b.qx[i] * s + b.qy[i] * c; } b.age = 1; b.landed = 1; b.hug = hug || 0; if (t === POP) b.fuse = 1; w.add(b); }
// Move all the toys to another jar in the middle of a game. It is tried out first: if they do not fit, nothing changes.
// Ten toys must drop between two swaps, or it would be a free shake.
function swapJar(j) {
  if (!G || G.mode !== 'endless' || G.end || j === world.shape_) return false; const wait = 10 - (G.drops - (G.sw ?? -99)); if (wait > 0) { toast(`You can swap jars again after ${wait} more ${wait === 1 ? 'toy' : 'toys'}`); return false; } if (G.carry) { toast('Lilibert is busy. Try again in a moment'); return false; }
  const w = new World(10, j); for (const b of world.b) { const y = cl(b.cy, 0, 12), k = Math.max(.1, w.half(y) - b.R) / Math.max(.1, world.half(y) - b.R); put(w, b.t, b.cx * Math.min(1, k), b.cy, b.a, b.hug); }
  for (let i = 0; i < 150; i++) w.step(1 / 60); if (w.b.some(b => !(b.y1 < w.H - .3) || b.y0 < -.5 || Math.abs(b.cx) > w.half(b.cy))) { toast('Your toys do not fit in that one yet. It will be your next new jar'); return false; }
  for (const b of w.b) { b.over = 0; b.push(0, 2); } world = w; G.fly = []; G.sw = G.drops; aiming = null; fingers.clear(); G.squeeze = 0; Snd.squelch(1); buzz(25); layout(); hud(); hints(); store(); return true;
}
// Things already in the jar when an order starts
function junk({ s = 0, i = 0, b = 0, g = 0 }) {
  const L = []; for (let k = 0; k < s; k++) L.push([STONE]); for (let k = 0; k < i; k++) L.push([2 + k % 3, 'ice']); for (let k = 0; k < g; k++) L.push([STICKY]); if (!L.length && !b) return; let x = 0, y = 1.4, n = 0;
  for (const [t, m] of L) { const c = n % 4, w = Math.min(3.6, world.half(y) - 1.3); const o = make(t, (c - 1.5) / 1.5 * w, y); if (m) o.ice = 1; o.landed = 1; world.add(o); if (++n % 4 === 0) y += 2.2; } for (let k = 0; k < b; k++) { const o = make(1 + k % 3, (k - (b - 1) / 2) * 1.9, 8 + k % 2); o.bub = 1; o.landed = 1; world.add(o); } for (let k = 0; k < 70; k++) world.step(1 / 60); for (const o of world.b) o.age = 1;
}
function pick() {
  const a = G.r(), b = G.r(), n = G.picks++, w = G.tw, late = G.mode !== 'order' || G.o.i >= 30; if (late && n % (w.lili || 48) === 7) return LILI; if (G.mode !== 'order' && G.mode !== 'duel' && (n % 45 === 18 || n % 45 === 25)) return BANANA; /* bananas come in twos */ const t = b * 5 | 0; if (n < 3) return Math.min(t, 2);
  if (late && n >= 10) { let p = .02 * (w.wild || 1); if (a < p) return WILD; if (a < (p += .004 * (w.pop || 1)) || n - G.lastPop >= 300) { G.lastPop = n; return POP; } if (a < (p += .018 * (w.goo || 1))) return STICKY; } return t;
}
function hold() { G.toy = make(G.cur, 0, 14.4); }
function store() { if (G?.mode === 'endless' && !G.end) save.run = { seed: G.seed, picks: G.picks, jar: world.shape_, sw: G.sw, score: G.score, charge: G.charge, whale: G.whale, b: [...world.b, ...(G.carry ? [G.carry] : [])].map(b => [b.t, +b.cx.toFixed(2), +b.cy.toFixed(2), +b.a.toFixed(2), b.hug || 0]) }; keep(); }
const edge = r => world.half(13.1) - r * 1.05;
function drop() {
  if (!G || G.end || G.cool > 0 || G.squeeze > 0 || G.left <= 0) return; const b = make(G.cur, 0, 14.4), L = edge(b.R), x = cl(G.aim, -L, L) + (Math.random() - .5) * .02; for (let i = 0; i < b.n; i++) b.x[i] += x; b.box(); b.push(0, -5); world.add(b); Snd.drop();
  G.drops++; G.left--; G.cur = G.next; G.next = pick(); G.cool = .5; hold(); hud(); hints(); if (G.mode === 'endless') store(); else keep();
}
const SAY = { [WILD]: 'A rainbow toy! It joins with anything', [POP]: 'A popper! It pops the two toys closest to it, even whales', [STICKY]: 'Sticky slime! Two joins beside it wash it away', [LILI]: 'It’s Lilibert! She gives your toys a big hug', [BANANA]: 'A banana! Put two together for a banana split' };
function hints() { const h = $('#hint'); let t = ''; if (G.end) { h.textContent = ''; return; } if (!save.seen.drop) t = G.drops < 1 ? 'Slide to aim, let go to drop' : G.drops < 4 ? 'Two the same squidge into a bigger one' : ''; if (G.drops >= 4 && !save.seen.drop) save.seen.drop = 1; if (save.seen.drop && !save.seen.sq && G.drops >= 8 && G.charge >= FULL) t = 'Stuck? Tap Squeeze, then grab the toys'; if (SAY[G.cur] && !save.seen['s' + G.cur]) t = SAY[G.cur]; if (G.squeeze > 0) t = 'Grab, squash and drag the toys'; h.textContent = t; }
let imgs = {}; const pic = (el, id, m) => { const s = icon(id, undefined, m); if (el.src !== s) el.src = s; };
function hud() {
  tease();
  const od = G.mode === 'order', best = G.beat || save.best, gap = best - G.score; document.body.dataset.mode = G.mode; $('#score b').textContent = num(od ? G.left : G.score);
  $('#score span').textContent = od ? (G.left === 1 ? 'toy left' : 'toys left') : G.mode === 'daily' ? twist()[0] + '\n' + G.left + (G.left === 1 ? ' toy left' : ' toys left') : G.mode === 'duel' ? Duel.clock() : gap > 0 ? (gap < best * .3 ? `${num(gap)} to beat ${G.beat ? 'your friend' : 'your best'}!` : (G.beat ? 'Friend ' : 'Best ') + num(best)) : G.beat ? 'You beat your friend!' : G.score ? 'New best!' : 'Good luck!';
  pic($('#next img'), make(G.next, 0, 0).id); if (od) $('#want').innerHTML = G.q.want.map(([t, c]) => { const l = Math.max(0, c - G.made[t]), id = kind(t); return `<div class="${l ? '' : 'ok'}"><img alt="${TOYS[id].name}" src="${icon(id, undefined, l ? 0 : 2)}">${l ? '×' + l : 'Done'}</div>`; }).join(''); else $('#want').textContent = '';
  document.querySelectorAll('#charge i').forEach((e, i) => e.style.setProperty('--f', cl(G.charge / FULL - i, 0, 1))); const no = G.charge < FULL || G.squeeze > 0; $('#b-shake').disabled = no; $('#b-squeeze').disabled = no && !(G.squeeze > 0);
}
// One join away from something big: say so, once for each toy
function tease() { if (G.end || G.mode === 'duel') return; const n = {}; let m = 0; for (const b of world.b) if (normal(b)) { n[b.t] = (n[b.t] || 0) + 1; m = Math.max(m, b.t); } if (m >= 6 && m < 10 && n[m] > 1 && !(G.told > m)) { G.told = m + 1; toast(`One more join to ${an(kind(m + 1))}!`); } }
const an = id => (/^[aeiou]/i.test(TOYS[id].name) ? 'an ' : 'a ') + TOYS[id].name.toLowerCase();
function meet(t) { if (t <= 10 && t > (save.met[SET] ?? -1)) { save.met[SET] = t; toast(`New sticker: ${TOYS[kind(t)].name}!`); Snd.fresh(); } }
const say = (x, y, t, s = .8, c) => words.push({ x, y, t, s, a: 0, c }), gone = b => { const i = world.b.indexOf(b); if (i >= 0) world.b.splice(i, 1); }, col = b => TOYS[b.id].col;
// What a squidge or a bang does to its neighbours
function nearby(x, y, R) {
  for (const p of [...world.b]) { if (Math.hypot(p.cx - x, p.cy - y) > R + p.R) continue;
    if (p.t === STONE) { gone(p); splat(p.cx, p.cy, '#8f97a3', 1, 16); Snd.crack(); save.n.cracks++; G.score += 25; say(p.cx, p.cy, 'Crack! +25'); } else if (p.ice) { p.ice = 0; p.flash = 1; p.moodT = 1; p.mood = 2; splat(p.cx, p.cy, '#c8ecff', p.R, 14); Snd.crack(); say(p.cx, p.cy, 'Melted!'); } else if (p.bub) burst(p);
    else if (p.t === STICKY && ++p.hug >= 2) { gone(p); splat(p.cx, p.cy, col(p), 1, 20); Snd.squelch(1); G.score += 40; say(p.cx, p.cy, 'Washed away! +40'); } }
}
function split(a, b) { const x = (a.cx + b.cx) / 2, y = (a.cy + b.cy) / 2; gone(a); gone(b); for (const c of ['#ffdc3c', '#fff6d8', '#ff9ccb']) splat(x, y, c, 1.1, 14, 3); if (!still) rings.push({ x, y, r: 1, a: 0, c: '#ffdc3c' }); G.score += 60; say(x, y, '+60', 1); say(x, y + 1.3, 'Banana split!', 1.2, '#ffe14d'); Snd.join(5, 3); Snd.fizz(3); buzz([20, 30, 40]); nearby(x, y, 1.5); hud(); }
function burst(b) { b.bub = 0; b.age = 0; splat(b.cx, b.cy, '#e6fbff', b.R, 10); Snd.fizz(2); }
function joined(a, b, t = a.t) {
  const n = t + 1, c = world.join(a, b, t), lili = G.hugged; G.combo = G.comboT > 0 ? G.combo + 1 : 1; G.comboT = 1.3; G.joins++;
  const k = G.combo, pts = (Math.round((n + 1) * (n + 2) / 2 * (1 + (k - 1) * .5)) + (c.gone ? 1000 : 0)) * (lili ? 2 : 1); G.score += pts; G.made[n]++; G.top = Math.max(G.top, n); G.chain = Math.max(G.chain, k); save.n.joins++; save.n.combo = Math.max(save.n.combo, k); if (n === 10) { save.n.whales++; G.whale++; }
  if (c.gone) toast(`Two ${TOYS[kind(10)].name.toLowerCase()}s! 1,000 extra`); else { c.fin = fit(c.id); meet(n); }
  const was = G.charge / FULL | 0; G.charge = Math.min(FULL * 3, G.charge + n + 1); if ((G.charge / FULL | 0) > was && !save.seen.sq) hints();
  // the longer the chain, the higher the note, the bigger the splat and the more the whole jar wobbles
  Snd.join(n, k - 1); if (k > 2) Snd.fizz(k); buzz(n > 6 || k > 3 ? [20, 30, 40] : 10 + n * 3); splat(c.cx, c.cy, col(a), TOYS[kind(Math.min(n, 10))].r, 8 + n * 2 + k * 5, k); if (k > 1) { G.kick = Math.min(1, k * .16); for (const o of world.b) if (o !== c) o.push((Math.random() - .5) * k * .7, Math.random() * k * .5); }
  say(c.cx, c.cy + .4, '+' + pts, .7 + n * .07, lili ? '#ff9ccb' : 0); if (k > 1) say(c.cx, c.cy + 1.5, k > 6 ? `Wow! ${k} in a row!` : `${k} in a row!`, .8 + Math.min(.9, k * .13), ['#ffd23f', '#ffd23f', '#ff9f43', '#ff7ab8', '#9be2ff', '#b6ff8f'][Math.min(5, k - 2)]);
  if (n > 6 && G.mode !== 'duel') G.stop = c.gone ? .09 : .045; if (n > 6 && !still) rings.push({ x: c.cx, y: c.cy, r: TOYS[kind(Math.min(n, 10))].r, a: 0, c: c.gone ? '#ffe14d' : '#fff' }); // a big join lands with a tiny pause and a ring
  nearby(c.cx, c.cy, TOYS[kind(Math.min(n, 10))].r + .5); hud(); goals(); quest('join', 1); quest('make' + n, 1); quest('chain', k, 1); quest('score', G.score, 1);
  if (G.mode === 'duel') Duel.joined(n, k); if (G.mode === 'order' && !G.end && G.q.want.every(([t, c]) => G.made[t] >= c)) finish(true);
}
// Lilibert's big hug: the two nearest matching toys are drawn together and join for double points. With no pair she
// carries off the smallest toys instead. Either way she then floats out of the jar.
function hug(L, dt) {
  L.wait = (L.wait ?? .8) - dt; L.mood = 2; L.moodT = .3; const free = o => normal(o) && !o.held && world.b.includes(o);
  if (L.wait > 0) return; if (!L.pair) {
    const B = world.b.filter(free), far = o => Math.hypot(o.cx - L.cx, o.cy - L.cy) - o.R; let m = 1e9; for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) if (B[i].t === B[j].t) { const d = far(B[i]) + far(B[j]) + Math.hypot(B[i].cx - B[j].cx, B[i].cy - B[j].cy); if (d < m) { m = d; L.pair = [B[i], B[j]]; } }
    if (!L.pair) { const S = B.filter(o => o.t < 5).sort((a, b) => a.t - b.t).slice(0, 2); for (const o of S) { G.score += o.t + 2; splat(o.cx, o.cy, col(o), o.R, 6); fly(o); } if (S.length) say(L.cx, L.cy + 1.6, 'All tidy!', 1, '#ff9ccb'); return leave(L); } L.time = 0; say(L.cx, L.cy + 1.6, 'Big hug!', 1, '#ff9ccb'); Snd.hello(); buzz(20);
  }
  const [a, b] = L.pair, c = L.carry; if ((!c && !free(a)) || !free(b)) { if (c) { slide(a, a.dx, a.dy); a.dx = a.dy = 0; world.add(a); G.carry = L.carry = null; } L.pair = null; if ((L.tries = (L.tries || 0) + 1) > 2) leave(L); return; }
  L.time += dt; a.mood = b.mood = 2; a.moodT = b.moodT = .4; if (!c) { world.tug(a, b, dt * 45); world.tug(L, b, dt * 8); } if (Math.random() < .5) { const o = Math.random() < .5 ? a : b; bits.push({ x: o.cx + (o.dx || 0), y: o.cy + (o.dy || 0) + o.R * .6, vx: (Math.random() - .5) * 3, vy: 5, r: .13, c: '#ff9ccb', a: 0 }); }
  if (L.time > .45 && !c) { if (a.cy < b.cy) L.pair.reverse(); const o = L.pair[0]; for (const [k, f] of fingers) if (f.b === o) fingers.delete(k); gone(o); o.dx = o.dy = 0; L.carry = G.carry = o; } // something in the way: she lifts the top one over
  else if (c) { const k = Math.min(1, (L.time - .45) / .55), e = k * k * (3 - 2 * k), X = b.cx - a.cx, Y = b.cy + (a.R + b.R) * .55 - a.cy; a.dx = X * e; a.dy = Y * e + Math.sin(k * Math.PI) * (1.2 + Math.abs(X) * .3); if (k === 1) { slide(a, X, Y); a.dx = a.dy = 0; L.carry = G.carry = null; G.hugged = 1; joined(a, b); G.hugged = 0; leave(L); } }
}
const slide = (o, x, y) => { for (let i = 0; i < o.n; i++) { o.x[i] += x; o.y[i] += y; } o.box(); };
function fly(o) { gone(o); o.dx = o.dy = o.age_ = 0; o.mood = 2; G.fly.push(o); }
function leave(L) { if (!world.b.includes(L)) return; fly(L); say(L.cx, L.cy + .6, 'Bye bye!', .9, '#ff9ccb'); }
// A popper takes the two nearest toys that it touches, of any size. The rest only get a push.
const gapTo = (p, o) => { let m = 1e9; for (let i = 0; i < o.n; i++) m = Math.min(m, Math.hypot(o.x[i] - p.cx, o.y[i] - p.cy)); return m - p.R; };
function bang(p) {
  gone(p); Snd.boom(); buzz([40, 30, 60]); G.kick = 1; splat(p.cx, p.cy, '#ff4a3d', 1.4, 30, 5); splat(p.cx, p.cy, '#ffe14d', 1.4, 24, 5); say(p.cx, p.cy, 'Pop!', 1.4, '#ffe14d'); save.n.pops++; quest('pop', 1); nearby(p.cx, p.cy, 1.7);
  const hit = world.b.filter(o => o.t <= 10 && gapTo(p, o) < .8).sort((a, b) => gapTo(p, a) - gapTo(p, b)).slice(0, 2);
  for (const o of [...world.b]) { const dx = o.cx - p.cx, dy = o.cy - p.cy, d = Math.hypot(dx, dy) || 1; if (d > 2.4 + o.R) continue; if (hit.includes(o)) { gone(o); splat(o.cx, o.cy, col(o), o.R, o.t > 4 ? 30 : 9, o.t > 4 ? 4 : 1); const n = o.t > 4 ? (o.t + 1) * (o.t + 2) / 2 : o.t + 2; G.score += n; if (o.t > 4) say(o.cx, o.cy, '+' + n, 1); } else o.push(dx / d * 11, dy / d * 11 + 2); } hud();
}
function splat(x, y, c, r, n, k = 1) { if (still) return; for (let i = 0; i < n && bits.length < 220; i++) { const a = Math.random() * 6.28, v = (3 + Math.random() * 7) * (1 + k * .08); bits.push({ x: x + Math.cos(a) * r * .8, y: y + Math.sin(a) * r * .8, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 3, r: .07 + Math.random() * .16 * (1 + k * .06), c, a: 0 }); } }
function finish(won) {
  if (G.end) return; G.end = .01; G.won = won; G.squeeze = 0; const big = world.b.filter(b => b.t <= 10).sort((a, b) => b.t - a.t); G.big = big[0]?.t ?? 0; G.big2 = big[1]?.t ?? 0; for (const b of world.b) { b.held = null; b.mood = won ? 2 : 1; b.moodT = 9; } fingers.clear(); if (G.mode === 'endless') save.run = null; if (G.mode === 'duel') Duel.ended(); hud(); hints(); won ? Snd.win() : Snd.lose();
}
// How close it was, in words
function nearly() {
  const gap = save.best - G.score; if (G.mode === 'endless' && gap > 0 && gap < Math.max(150, save.best * .25)) return `Only ${num(gap)} from your best!`; const n = an(kind(Math.min(10, G.big + 1))); if (G.big >= 5 && G.big < 10) return G.big === G.big2 ? `One more join and you had ${n}!` : `One more ${TOYS[kind(G.big)].name.toLowerCase()} and you would have ${n}!`; return '';
}

// ---- touch, mouse, keys and tilt
const at = e => [(e.clientX - V.ox) / V.S, (V.oy - e.clientY) / V.S], fingers = new Map(), keys = new Set(); let aiming = null, wetT = 0, feelT = 0;
cf.addEventListener('pointerdown', e => {
  Snd.start(); if (e.button) return; try { cf.setPointerCapture(e.pointerId); } catch { } if (screen_ === 'table') { if (table.down(e.pointerId, e.clientX, e.clientY)) { Snd.feel(table.fin, .7); buzz(12); save.n.squeezes++; quest('squeeze', 1); } return; } if (screen_ === 'den') return Den.down(e);
  const [x, y] = at(e); if (screen_ === 'home') { poke(x, y); return; } if (!G) return; if (G.end) { G.skip = 1; return; } if (G.squeeze > 0) { grab(e.pointerId, x, y); return; } if (aiming === null) { aiming = e.pointerId; G.aim = x; }
});
cf.addEventListener('pointermove', e => { if (screen_ === 'table') { table.move(e.pointerId, e.clientX, e.clientY); return; } if (screen_ === 'den') return Den.move(e); if (!G) return; const [x, y] = at(e), f = fingers.get(e.pointerId); if (f) { f.x = x; f.y = y; } else if (aiming === e.pointerId || (aiming === null && e.pointerType === 'mouse')) G.aim = x; });
const lift = (e, ok) => {
  if (screen_ === 'table') { const d = table.up(e.pointerId); if (d) { Snd.rise(); const k = table.t + '_' + table.fin, o = save.loved[k] || 0; if (o < 100 && table.t < OWN) { save.loved[k] = o + 4 + d * 5; if (save.loved[k] >= 100) { save.coins += 15; toast('Fully squeezed: 15 coins'); Snd.win(); } love(k); } keep(); goals(); } return; } if (screen_ === 'den') return Den.up(e);
  const f = fingers.get(e.pointerId); if (f) { if (f.b) f.b.held = null; fingers.delete(e.pointerId); } if (aiming === e.pointerId) { aiming = null; if (ok) drop(); }
};
cf.addEventListener('pointerup', e => lift(e, true)); cf.addEventListener('pointercancel', e => lift(e, false)); addEventListener('contextmenu', e => e.preventDefault());
function near(x, y) { let b = null, m = .55; for (const o of world.b) { if (o.held || o.ice || o.bub) continue; const d = Math.hypot(o.cx - x, o.cy - y) - o.R; if (d < m) { m = d; b = o; } } return b; }
function grab(id, x, y) { const b = near(x, y); if (!b) return; const f = { x, y, ox: (x - b.cx) * .6, oy: (y - b.cy) * .6, b }; b.held = f; fingers.set(id, f); Snd.feel(b.fin, .9); buzz(15); save.n.squeezes++; }
function dent(b, x, y, f = 16) { b.mood = 1; b.moodT = .7; for (let i = 0; i < b.n; i++) { const dx = b.x[i] - x, dy = b.y[i] - y, d = Math.hypot(dx, dy) || 1, k = Math.exp(-d * d / b.R) * f; b.vx[i] += dx / d * k; b.vy[i] += dy / d * k; } }
function poke(x, y) { const b = near(x, y); if (!b) return; Snd.feel(b.fin, .8); buzz(12); dent(b, x, y); }
function useSqueeze() { if (!G || G.end) return; if (G.squeeze > 0) { G.squeeze = .01; return; } if (G.charge < FULL) return; G.charge -= FULL; G.squeeze = 6; aiming = null; save.seen.sq = 1; Snd.squelch(1); hud(); hints(); }
function useShake() { if (!G || G.end || G.charge < FULL || G.squeeze > 0) return; G.charge -= FULL; G.shake = .7; save.seen.sq = 1; Snd.squelch(1); buzz([30, 40, 30, 40, 30]); hud(); hints(); }
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!$('#sheet').hidden) { if (back) back(); } else if (screen_ === 'play') pause(); else if (screen_ !== 'home') home(); return; } if (!$('#sheet').hidden || screen_ !== 'play' || !G || e.target.tagName === 'INPUT') return; const k = e.key.toLowerCase();
  if (['arrowleft', 'a', 'arrowright', 'd'].includes(k)) keys.add(k); else if ((k === ' ' && e.target.tagName !== 'BUTTON') || k === 'arrowdown') { Snd.start(); if (!e.repeat) drop(); } else if (k === 'q') { if (!e.repeat) useSqueeze(); } else if (k === 's') { if (!e.repeat) useShake(); } else return; e.preventDefault();
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase())); addEventListener('blur', () => keys.clear());
document.addEventListener('visibilitychange', () => { if (document.hidden) { store(); keys.clear(); } Snd.sleep(document.hidden); });
const Tilt = { x: 0, seen: 0, shook: 0, was: null, on() { if (this.live) return; this.live = 1; addEventListener('devicemotion', e => this.hear(e)); }, hear(e) {
  const a = e.accelerationIncludingGravity; if (!a || a.x == null || !save.tilt) { this.x = 0; return; } this.seen = 1; const an = (screen.orientation?.angle ?? window.orientation ?? 0) * Math.PI / 180, ios = /iP(hone|ad|od)/.test(navigator.userAgent) ? -1 : 1, x = -(a.x * Math.cos(an) + a.y * Math.sin(an) * -1) * ios / 9.8; const t = Math.abs(x) < .14 ? 0 : cl((Math.abs(x) - .14) / .6, 0, 1) * Math.sign(x); this.x += (t - this.x) * .2;
  const w = this.was, d = w ? Math.hypot(a.x - w[0], a.y - w[1], (a.z || 0) - w[2]) : 0; this.was = [a.x, a.y, a.z || 0]; if (d > 13 && G && !G.end && screen_ === 'play' && $('#sheet').hidden && T - this.shook > 1.4) { this.shook = T; for (const b of world.b) b.push((Math.random() - .5) * 9, 3 + Math.random() * 5); Snd.squelch(1); buzz(25); }
}, async ask(quiet) { const D = window.DeviceMotionEvent; try { if (D?.requestPermission && await D.requestPermission() !== 'granted') return; } catch { } this.on(); if (!quiet) setTimeout(() => { if (!this.seen) toast(SITE ? 'This device cannot feel tilting' : 'Tilting works in the installed app'); }, 1300); } };
if (!window.DeviceMotionEvent?.requestPermission) Tilt.on(); // Android and computers need no question first

// ---- every frame
let attract = 0, last = 0, acc = 0, T = 0;
const normal = b => b.t <= 10 && !b.ice && !b.bub;
function tick(dt) {
  T += dt; if (G?.stop > 0) { G.stop -= dt; return; } const B = world.b; world.gx = G && screen_ === 'play' ? Tilt.x * 15 : 0;
  if (screen_ === 'den') return Den.tick(dt);
  if (screen_ === 'home') { attract -= dt; if (attract <= 0 && B.length < 40) { attract = B.length < 14 ? .16 : 1.1; const l = !B.some(b => b.t === LILI) && B.length > 5; const b = make(l ? LILI : Math.random() * Math.min(7, (save.met[SET] ?? 4) + 1) | 0, (Math.random() - .5) * 2 * Math.min(3, world.half(13) - 1.8), 14.5); world.add(b); } if (B.length > 26 || B.some(b => b.t > 7 && b.t < 11)) { const b = B.reduce((m, o) => o.t < 11 && (m.t > 10 || o.t > m.t) ? o : m); splat(b.cx, b.cy, col(b), b.R, 20); gone(b); } }
  if (G) {
    G.t += dt; G.cool -= dt; G.comboT -= dt; G.kick *= .9; const dir = (keys.has('arrowright') || keys.has('d') ? 1 : 0) - (keys.has('arrowleft') || keys.has('a') ? 1 : 0); if (dir) { const L = edge(G.toy.R); G.keyT = Math.min(1, (G.keyT || .25) + dt * 2); G.aim = cl(cl(G.aim, -L, L) + dir * dt * 10 * G.keyT, -L, L); } else G.keyT = .25;
    if (G.squeeze > 0) { G.squeeze -= dt; if (G.squeeze <= 0) { for (const f of fingers.values()) if (f.b) f.b.held = null; fingers.clear(); hud(); hints(); } }
    if (G.shake > 0) { G.shake -= dt; for (const b of B) b.push(Math.sin(T * 34) * 3.4, Math.random() * 2.2); } // pebbles rattle too, on purpose
    for (const L of [...B]) if (L.t === LILI && L.landed && !G.end) hug(L, dt); for (const f of G.fly) { f.age_ += dt; f.dy += dt * (2 + f.age_ * 9); f.dx = Math.sin(f.age_ * 6) * .25; } G.fly = G.fly.filter(f => f.cy + f.dy < 18); for (const b of B) if (b.t === STICKY) world.goo(b, dt);
  }
  world.step(dt);
  for (const b of B) { if (!b.landed && world.touch.has(b)) { b.landed = 1; const v = Math.abs(b.fall || 0); if (G && v > 3) { Snd.land(b.R, v); b.mood = Math.max(b.mood, v > 10 ? 1 : 0); b.moodT = .35; } if (G && b.t >= WILD && !save.sp[b.t]) { save.sp[b.t] = 1; } if (G && SAY[b.t]) save.seen['s' + b.t] = 1; if (G && b.t === LILI) { b.hug = 0; b.mood = 2; b.moodT = 1.5; Snd.hello(); say(b.cx, b.cy + 1.6, 'Hello!', .9, '#ff9ccb'); } if (G && b.t === POP) b.fuse = 1; } b.hug ||= 0; b.fall = b.my; if (b.held) { b.mood = 1; b.moodT = .5; } else if (b.moodT > 0) { b.moodT -= dt; if (b.moodT <= 0) b.mood = 0; } else b.mood = b.t === LILI ? 0 : b.squash > .3 ? 1 : 0; b.flash *= .9; }
  if (fingers.size) { wetT -= dt; for (const f of fingers.values()) if (f.b && wetT < 0 && Math.hypot(f.b.mx, f.b.my) > 4) { Snd.feel(f.b.fin, .35); wetT = .16; } }
  if (!G?.end) {
    const used = new Set(); for (const [a, b] of [...world.hits]) {
      if (used.has(a) || used.has(b)) continue; if (a.bub || b.bub) { const u = a.bub ? a : b, o = u === a ? b : a; if (G && !o.bub && Math.hypot(o.mx || 0, o.my || 0) > 3) burst(u); continue; } if (a.age < .05 || b.age < .05 || !world.b.includes(a) || !world.b.includes(b)) continue; let t = -1; if (G && a.t === BANANA && b.t === BANANA) { used.add(a).add(b); for (const [k, f] of fingers) if (f.b === a || f.b === b) fingers.delete(k); split(a, b); continue; }
      if (a.t === b.t && normal(a) && normal(b)) t = a.t; else if (a.t === WILD && normal(b)) t = b.t; else if (b.t === WILD && normal(a)) t = a.t; if (t < 0) continue; used.add(a).add(b); if (a.held || b.held) for (const [k, f] of fingers) if (f.b === a || f.b === b) fingers.delete(k);
      if (G) { G.hugged = world.b.some(o => o.pair && o.pair.includes(a) && o.pair.includes(b)); joined(a, b, t); if (G) { if (G.hugged) for (const o of [...world.b]) if (o.pair && o.pair.includes(a)) leave(o); G.hugged = 0; } } else { const c = world.join(a, b, t); if (!c.gone) c.fin = fit(c.id); splat(c.cx, c.cy, col(a), c.gone ? 3 : c.R, 8); } if (G?.end) break;
    }
    if (G && !G.end) for (const b of [...world.b]) if (b.fuse > 0) { b.fuse -= dt; b.flash = Math.sin(b.fuse * 26) > 0 ? .8 : 0; if (b.fuse <= 0) bang(b); }
  }
  if (!G) return; if (G.mode === 'duel') Duel.tick(dt);
  if (!G.end) {
    let o = 0; for (const b of world.b) { if (b.age > 1.2 && b.y1 > world.H && !b.held && !b.bub && Math.hypot(b.mx, b.my) < 4) b.over += dt; else b.over = Math.max(0, b.over - dt * 2); o = Math.max(o, b.over); } G.over = o; if (o > .3) { G.warn -= dt; if (G.warn <= 0) { G.warn = .62 - o * .15; Snd.warn(o / 3); } } else G.warn = 0; if (o > 3) finish(false);
    if (G.left <= 0) { G.rest = (G.rest || 0) + dt; if (G.comboT > 0 || world.b.some(b => b.fuse > 0)) G.rest = Math.min(G.rest, 1.5); if (G.rest > 3.2) finish(G.mode === 'daily'); }
  } else { G.end += dt; if (G.skip && G.end > .35 && !G.shown) { for (const b of world.b) if (G.mode !== 'order') G.score += b.t < 11 ? b.t + 1 : 1; if (G.mode !== 'order') world.b.length = 0; G.end = 9; hud(); } if (G.end > .7 && G.mode !== 'order' && G.mode !== 'duel' && world.b.length) { G.pp = (G.pp || 0) - dt; if (G.pp <= 0) { G.pp = Math.min(.08, 1.3 / world.b.length); const b = world.b.reduce((m, o) => o.cy > m.cy ? o : m); gone(b); splat(b.cx, b.cy, col(b), b.R, 9); Snd.join(Math.min(b.t, 10), world.b.length % 5); G.score += b.t < 11 ? b.t + 1 : 1; hud(); } } else if (!G.shown && G.end > (G.mode === 'order' ? 1.3 : 1)) { G.shown = 1; results(); } }
}
// Hats sit on the biggest toy in the jar, and on the toy you are squeezing
const HATS = [['Party hat', g => { g.fillStyle = '#ff5f9e'; g.beginPath(); g.moveTo(-.42, 0); g.lineTo(0, 1.05); g.lineTo(.42, 0); g.fill(); g.strokeStyle = '#ffe14d'; g.lineWidth = .1; for (const y of [.18, .5]) { g.beginPath(); g.moveTo(-.36 + y * .34, y); g.lineTo(.36 - y * .34, y + .12); g.stroke(); } disc(g, 0, 1.08, .15, .15, '#fff'); }], ['Crown', g => { g.fillStyle = '#ffd23f'; g.beginPath(); for (const [x, y] of [[-.55, 0], [-.66, .7], [-.3, .4], [0, .85], [.3, .4], [.66, .7], [.55, 0]]) g.lineTo(x, y); g.fill(); g.fillStyle = '#eaa51c'; g.fillRect(-.55, 0, 1.1, .14); for (const [x, y, c] of [[-.66, .72, '#ff5f9e'], [0, .87, '#49b6ff'], [.66, .72, '#ff5f9e']]) disc(g, x, y, .1, .1, c); }], ['Bow', g => { for (const s of [-1, 1]) { g.fillStyle = '#ff3f80'; g.beginPath(); g.moveTo(0, .22); g.quadraticCurveTo(s * .4, .75, s * .72, .5); g.quadraticCurveTo(s * .85, .2, s * .66, -.08); g.quadraticCurveTo(s * .3, -.1, 0, .22); g.fill(); } disc(g, 0, .22, .17, .17, '#ff8fb5'); }], ['Flower crown', g => { for (let i = -3; i <= 3; i++) { const x = i * .24, y = .16 - i * i * .025; for (let k = 0; k < 5; k++) disc(g, x + Math.cos(k * 1.26) * .1, y + Math.sin(k * 1.26) * .1, .085, .085, ['#ff8fc4', '#fff', '#ffd23f', '#b48cff'][(i + 3) % 4]); disc(g, x, y, .06, .06, '#ffb01f'); } }], ['Woolly hat', g => { g.fillStyle = '#49b6ff'; g.beginPath(); g.arc(0, .1, .6, 0, Math.PI); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-.68, -.08, 1.36, .28, .13); g.fill(); disc(g, 0, .76, .2, .2, '#fff'); }], ['Top hat', g => { g.fillStyle = '#47143a'; g.beginPath(); g.roundRect(-.44, 0, .88, .85, .08); g.fill(); g.beginPath(); g.roundRect(-.75, -.06, 1.5, .16, .08); g.fill(); g.fillStyle = '#ff5f9e'; g.fillRect(-.44, .1, .88, .18); }]];
function putHat(g, x, y, r, a) { if (save.hat < 0 || !HATS[save.hat]) return; g.save(); g.translate(x, y); g.rotate(a); g.scale(r, r); g.lineCap = g.lineJoin = 'round'; HATS[save.hat][1](g); g.restore(); }
function draw() {
  const { w, h, S, ox, oy, d } = V; fx.setTransform(d, 0, 0, d, 0, 0); fx.clearRect(0, 0, w, h); const gl = P && !lost; if (gl) P.clear(cg.width, cg.height);
  if (screen_ === 'table') { if (gl) { table.draw(P); const q = table.topAt(); if (save.hat >= 0 && q) { fx.scale(1, -1); putHat(fx, q[0], -q[1], q[2] * .62, -q[3]); } } return; } if (screen_ === 'den') return Den.draw(fx, gl);
  const list = [...world.b]; if (G && !G.end && G.left > 0 && !(G.squeeze > 0)) { const b = G.toy, L = edge(b.R), x = cl(G.aim, -L, L), g = cl(1 - Math.max(0, G.cool) * 2.4, 0, 1), dx = x - b.cx, wob = Math.sin(T * 5) * .02; b.grow = g || .01; b.tilt = (b.tilt || 0) * .85 + cl(dx, -1, 1) * .3; for (let i = 0; i < b.n; i++) { b.y[i] = 14.4 + b.qy[i] * b.grow * (1 - wob); b.x[i] = x + b.qx[i] * b.grow * (1 + wob) - b.tilt * Math.max(0, 14.4 - b.y[i]) * .5; } b.box(); b.cx = x; list.push(b); }
  if (G) list.push(...G.fly, ...(G.carry ? [G.carry] : [])); if (gl) P.jar(list, [(w / 2 - ox) / S, (oy - h / 2) / S, 2 * S / w, 2 * S / h], T); const kick = G && !still && G.kick > .03 ? `translate(${Math.sin(T * 60) * G.kick * 5}px,${Math.cos(T * 47) * G.kick * 4}px)` : ''; if (cg.style.transform !== kick) for (const c of [cb, cg, cf]) c.style.transform = kick;
  fx.save(); fx.translate(ox, oy); fx.scale(S, -S); if (!gl) for (const b of list) flatToy(fx, b);
  for (const b of world.b) if (b.bub) { const r = b.R * 1.32; fx.fillStyle = '#dff8ff2e'; fx.strokeStyle = '#ffffffc0'; fx.lineWidth = .07; fx.beginPath(); fx.arc(b.cx, b.cy, r, 0, 7); fx.fill(); fx.stroke(); disc(fx, b.cx - r * .45, b.cy + r * .5, r * .2, r * .12, '#ffffffd0', .7); }
  if (save.hat >= 0 && (G || screen_ === 'home')) { let m = null; for (const b of world.b) if (b.t <= 10 && !b.ice && (!m || b.t > m.t)) m = b; if (m) { let k = 0; const ux = -Math.sin(m.a), uy = Math.cos(m.a); let best = -1e9; for (let i = 0; i < m.n; i++) { const v = (m.x[i] - m.cx) * ux + (m.y[i] - m.cy) * uy - Math.abs((m.x[i] - m.cx) * uy - (m.y[i] - m.cy) * ux) * 1.1; if (v > best) { best = v; k = i; } } putHat(fx, m.cx + ux * best * .93, m.cy + uy * best * .93, m.R * .62, m.a); } }
  if (G && !G.end && G.left > 0 && !(G.squeeze > 0)) { const b = G.toy; fx.fillStyle = '#ffffff90'; for (let y = 13.6 - b.R; y > .5; y -= .62) { if (world.b.some(o => Math.hypot(o.cx - b.cx, o.cy - y) < o.R)) break; fx.beginPath(); fx.arc(b.cx, y, .07, 0, 7); fx.fill(); } }
  glassFront(fx, world, SET);
  if (G) { const o = G.over || 0, top = Math.max(0, ...world.b.filter(b => b.age > 1).map(b => b.y1)), H = world.half(world.H); if (top > 9.2) { fx.setLineDash([.4, .4]); fx.lineWidth = .1 + (o > 0 ? .06 : 0); fx.strokeStyle = o > 0 ? `rgba(255,63,128,${.7 + .3 * Math.sin(T * 14)})` : '#ffd23fb0'; fx.beginPath(); fx.moveTo(-H + .2, world.H); fx.lineTo(H - .2, world.H); fx.stroke(); fx.setLineDash([]); } if (G.squeeze > 0) { fx.strokeStyle = '#ffd23f'; fx.lineWidth = .28; fx.beginPath(); fx.moveTo(-5, 13.75); fx.lineTo(-5 + 10 * G.squeeze / 6, 13.75); fx.stroke(); } }
  for (const q of rings) { const k = q.a / .45; fx.globalAlpha = 1 - k; fx.strokeStyle = q.c; fx.lineWidth = .5 * (1 - k) + .05; fx.beginPath(); fx.arc(q.x, q.y, q.r * (1 + 1.1 * Math.sqrt(k)), 0, 7); fx.stroke(); } fx.globalAlpha = 1;
  for (const b of bits) { fx.globalAlpha = cl(1 - b.a / .7, 0, 1); fx.fillStyle = b.c; fx.beginPath(); fx.arc(b.x, b.y, b.r, 0, 7); fx.fill(); } fx.globalAlpha = 1; fx.scale(1, -1); fx.textAlign = 'center'; fx.lineJoin = 'round';
  for (const q of words) { const k = Math.min(1, q.a * 7); fx.globalAlpha = cl((1.1 - q.a) * 3, 0, 1); fx.font = `900 ${q.s * (.6 + .4 * k)}px Grandstander,sans-serif`; fx.lineWidth = .22; fx.strokeStyle = '#47143a'; const m = fx.measureText(q.t).width / 2, x = cl(q.x, -5 + m, 5 - m), y = -q.y - q.a * 1.2; fx.strokeText(q.t, x, y); fx.fillStyle = q.c || '#fff'; fx.fillText(q.t, x, y); } fx.globalAlpha = 1; fx.restore();
}
let slow = 0, seen = 0;
function frame(now) {
  requestAnimationFrame(frame); let dt = (now - last) / 1000; last = now; if (dt > .25 || dt < 0) dt = .016; const open = !$('#sheet').hidden;
  if (P && !open && ++seen > 60) { slow += ((dt > .038 ? 1 : 0) - slow) * .02; if (slow > .6 && res > 1) { res = Math.max(1, res - .5); slow = 0; seen = 0; cg.width = Math.round(V.w * res); cg.height = Math.round(V.h * res); } }
  if (screen_ === 'table') { table.step(dt); feelT -= dt; if (table.mood === 1 && table.speed > .22 && feelT < 0) { feelT = .13; Snd.feel(table.fin, cl(table.speed, 0, 1)); } } else if (!(open && G && !G.end) || (G?.mode === 'duel' && Duel.st === 'net')) { acc = Math.min(acc + dt, .05); while (acc >= 1 / 60) { tick(1 / 60); acc -= 1 / 60; } }
  for (let i = bits.length; i--;) { const b = bits[i]; b.a += dt; b.vy -= 22 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.a > .7) bits.splice(i, 1); } for (let i = words.length; i--;) if ((words[i].a += dt) > 1.1) words.splice(i, 1);
  for (let i = rings.length; i--;) if ((rings[i].a += dt) > .44) rings.splice(i, 1); Rest.t += dt; draw();
}
