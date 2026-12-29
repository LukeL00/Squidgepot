'use strict';
const $ = s => document.querySelector(s), cl = (v, a, b) => v < a ? a : v > b ? b : v, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const KEY = 'squidgepot', CAPSULE = 60, FULL = 60;
let save = { best: 0, coins: 60, own: {}, wear: Array(11).fill(0), met: 4, stars: {}, daily: { day: '', best: 0, streak: 0, last: '' }, loved: {}, n: { joins: 0, whales: 0, squeezes: 0, combo: 0, orders: 0, caps: 0, cracks: 0 }, got: {}, sound: true, music: true, buzz: true, run: null, seen: {} };
try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); save = { ...save, ...s, n: { ...save.n, ...s.n }, daily: { ...save.daily, ...s.daily } }; } catch { }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { } };
const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate() + ''; };
const owned = (t, f) => t <= save.met && (f === 0 || !!save.own[t + '_' + f]);
const buzz = p => { if (save.buzz && navigator.vibrate && navigator.userActivation?.hasBeenActive !== false) try { navigator.vibrate(p); } catch { } };
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// [what to make], jar width, pebbles
const ORDERS = [[[[3, 1]]], [[[4, 1]]], [[[5, 1]]], [[[4, 3]]], [[[5, 2]]], [[[6, 1]]], [[[5, 2], [4, 2]], 10, 2], [[[6, 1], [5, 1]], 8.8], [[[6, 2]]], [[[7, 1]]],
[[[5, 4]], 10, 3], [[[7, 1], [5, 1]]], [[[6, 3]], 8.8], [[[7, 1], [6, 1]], 10, 3], [[[8, 1]]], [[[7, 2]]], [[[6, 4]], 10, 4], [[[8, 1], [6, 1]]], [[[7, 2], [5, 2]], 8.8], [[[9, 1]]],
[[[8, 1], [7, 1]], 10, 4], [[[7, 3]]], [[[8, 2]]], [[[9, 1], [6, 2]]], [[[8, 1], [6, 3]], 9, 4], [[[9, 1], [7, 1]]], [[[8, 2], [6, 1]], 10, 5], [[[9, 1], [8, 1]]], [[[10, 1]]], [[[10, 1], [7, 1]], 10, 3]]
  .map(([want, W = 10, stones = 0]) => { let v = 0; const s = [...want].sort((a, b) => b[0] - a[0]); s.forEach(([t, c], i) => { let free = 0; for (const [u, k] of s.slice(0, i)) free += k * 2 ** (u - t); v += Math.max(0, c - free) * 2 ** t; }); return { want, W, stones, drops: Math.ceil(v / 6.2 * 1.38 + 8 + stones) }; });
const GOALS = [['Squidge 100 pairs', 'joins', 100, 30], ['Squidge 1,000 pairs', 'joins', 1000, 120], ['Make a cat', 'met', 8, 30], ['Make an octopus', 'met', 9, 50], ['Make a whale', 'whales', 1, 100], ['Make 5 whales', 'whales', 5, 200], ['Five in a row', 'combo', 5, 30], ['Eight in a row', 'combo', 8, 80], ['Fill 10 orders', 'orders', 10, 60], ['Fill all 30 orders', 'orders', 30, 250], ['Crack 10 pebbles', 'cracks', 10, 50], ['Squeeze toys 200 times', 'squeezes', 200, 50], ['Open 10 capsules', 'caps', 10, 60], ['Score 10,000 in the endless jar', 'best', 10000, 100]];
const have = k => k === 'met' ? save.met : k === 'best' ? save.best : k === 'orders' ? Object.keys(save.stars).length : save.n[k];

// ---- screen and size
const cb = $('#bg'), cg = $('#gl'), cf = $('#fx'), fx = cf.getContext('2d');
let P = null; try { P = new Painter(cg); if (!P.ok) P = null; } catch (e) { console.warn(e); }
const V = { w: 0, h: 0, S: 30, ox: 0, oy: 0, d: 1, top: 0, bot: 0 }; let res = Math.min(devicePixelRatio || 1, 2.5), screen_ = 'home', world = new World(10), table = null, jarW = 10;
const icon = (t, f = 0, m = 0) => { if (P && !lost) return P.icon(t, f, m); const c = cnv(120), g = c.getContext('2d'), b = new Body(t, 0, 0), w = Math.max(b.x1 - b.x0, b.y1 - b.y0); g.translate(60, 60); g.scale(116 / w, 116 / w); for (let i = 0; i < b.n; i++) b.y[i] *= -1; b.cx = b.cy = 0; flatToy(g, b); return c.toDataURL(); };
let lost = false; cg.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; }); cg.addEventListener('webglcontextrestored', () => { P.setup(); lost = false; });
function layout() {
  const w = V.w = innerWidth, h = V.h = innerHeight, st = getComputedStyle($('#ui')), sT = parseFloat(st.paddingTop) || 0, sB = parseFloat(st.paddingBottom) || 0, wide = w > h && (w >= 720 || h <= 520); V.wide = wide; V.home = screen_ === 'home'; V.d = Math.min(devicePixelRatio || 1, 2);
  if (screen_ === 'home') { V.top = sT + (wide ? 20 : 84 + Math.min(84, w * .145)); V.bot = sB + (wide ? 60 : 272); } else if (screen_ === 'play') { V.top = sT + (wide ? 8 : 74); V.bot = sB + (wide ? 38 : 92); } else { V.top = sT + 76; V.bot = $('#tray').offsetHeight || 170; }
  const rw = wide ? (screen_ === 'home' ? w * .46 : w - 440) : w - 16, tall = screen_ === 'home' ? 13.8 : 15.9; V.S = Math.max(8, Math.min(rw / (10.9), (h - V.top - V.bot) / tall)); V.ox = wide && screen_ === 'home' ? w * .73 : w / 2; V.oy = h - V.bot - Math.max(0, (h - V.top - V.bot - tall * V.S) * .35) - V.S * .3;
  for (const [c, d] of [[cb, V.d], [cf, V.d], [cg, res]]) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
  if (screen_ === 'table') { paintTable(cb, V); table.view(w, h, V.top, V.bot); } else paintRoom(cb, V, jarW);
}
addEventListener('resize', layout);
function go(s) { screen_ = document.body.dataset.screen = s; layout(); }

// ---- a round
let G = null; const bits = [], words = [];
function begin(mode, o = {}) {
  const run = mode === 'endless' && !o.fresh ? save.run : null;
  G = { mode, o, score: 0, combo: 0, comboT: 0, charge: FULL, squeeze: 0, cool: 0, drops: 0, left: Infinity, aim: 0, end: 0, won: false, made: Array(12).fill(0), r: rng(mode === 'daily' ? +today() * 7 : o.seed ?? Math.random() * 1e9), whale: 0, over: 0 };
  jarW = 10; world = new World(10);
  if (mode === 'order') { const q = G.q = ORDERS[o.i]; jarW = q.W; world = new World(q.W); G.left = q.drops; G.r = rng(991 + o.i * 77 + (o.seed || 0)); for (let i = 0; i < q.stones; i++) world.add(new Body(STONE, (i % 4 - 1.5) * 2.05, 1.3 + (i / 4 | 0) * 2.2)); }
  if (mode === 'daily') G.left = 70;
  if (run) { G.score = run.score; G.charge = run.charge; G.whale = run.whale || 0; for (const [t, x, y, a] of run.b) { const b = new Body(t, x, y, save.wear[t] || 0); const c = Math.cos(a), s = Math.sin(a); for (let i = 0; i < b.n; i++) { b.x[i] = x + b.qx[i] * c - b.qy[i] * s; b.y[i] = y + b.qx[i] * s + b.qy[i] * c; } b.age = 1; world.add(b); } }
  G.cur = pick(); G.next = pick(); go('play'); hold(); hud(); hints();
}
const pick = () => { const t = G.r() * 5 | 0; return G.drops < 3 ? Math.min(t, 2) : t; };
function hold() { G.toy = new Body(G.cur, 0, 14.4, save.wear[G.cur]); G.toy.grow = 1; }
function store() { if (G?.mode === 'endless' && !G.end) save.run = { score: G.score, charge: G.charge, whale: G.whale, b: world.b.map(b => [b.t, +b.cx.toFixed(2), +b.cy.toFixed(2), +b.a.toFixed(2)]) }; keep(); }
function drop() {
  if (!G || G.end || G.cool > 0 || G.squeeze > 0 || G.left <= 0) return; const r = TOYS[G.cur].r, L = jarW / 2 - r * 1.05, b = new Body(G.cur, cl(G.aim, -L, L) + (Math.random() - .5) * .02, 14.4, save.wear[G.cur]); b.push(0, -5); world.add(b); Snd.drop();
  G.drops++; G.left--; G.cur = G.next; G.next = pick(); G.cool = .5; hold(); hud(); hints(); if (G.mode === 'endless') store(); else keep();
}
function hints() { const h = $('#hint'); let t = ''; if (G.end) { h.textContent = ''; return; } if (!save.seen.drop) t = G.drops < 1 ? 'Slide to aim, let go to drop' : G.drops < 4 ? 'Two the same squidge into a bigger one' : ''; if (G.drops >= 4 && !save.seen.drop) { save.seen.drop = 1; } if (save.seen.drop && !save.seen.sq && G.drops >= 8 && G.charge >= FULL) t = 'Stuck? Tap Squeeze, then grab the toys'; if (G.squeeze > 0) t = 'Grab, squash and drag the toys'; h.textContent = t; }
function hud() {
  const od = G.mode === 'order'; document.body.dataset.mode = G.mode; $('#score b').textContent = (od ? G.left : G.score).toLocaleString('en-GB'); $('#score span').textContent = od ? (G.left === 1 ? 'toy left' : 'toys left') : G.mode === 'endless' ? 'Best ' + Math.max(save.best, G.score).toLocaleString('en-GB') : G.left + (G.left === 1 ? ' toy left' : ' toys left');
  $('#next img').src = icon(G.next, save.wear[G.next]); $('#want').innerHTML = G.mode !== 'order' ? '' : G.q.want.map(([t, c]) => { const l = Math.max(0, c - G.made[t]); return `<div class="${l ? '' : 'ok'}"><img alt="${TOYS[t].name}" src="${icon(t, save.wear[t], l ? 0 : 2)}">${l ? '×' + l : 'Done'}</div>`; }).join('');
  document.querySelectorAll('#charge i').forEach((e, i) => e.style.setProperty('--f', cl(G.charge / FULL - i, 0, 1))); const no = G.charge < FULL || G.squeeze > 0; $('#b-shake').disabled = no; $('#b-squeeze').disabled = no && !(G.squeeze > 0);
}
function meet(t) { if (t <= 10 && t > save.met) { save.met = t; toast(`New toy: ${TOYS[t].name}!`); } }
function joined(a, b) {
  const t = a.t, c = world.join(a, b), n = t + 1; G.combo = G.comboT > 0 ? G.combo + 1 : 1; G.comboT = 1.3;
  const pts = Math.round((n + 1) * (n + 2) / 2 * (1 + (G.combo - 1) * .5)) + (c.gone ? 1000 : 0); G.score += pts; G.made[n]++; save.n.joins++; save.n.combo = Math.max(save.n.combo, G.combo); if (n === 10) { save.n.whales++; G.whale++; }
  if (c.gone) toast('Two whales! 1,000 extra'); else { c.fin = save.wear[n]; meet(n); }
  const was = G.charge / FULL | 0; G.charge = Math.min(FULL * 3, G.charge + n + 1); if ((G.charge / FULL | 0) > was && !save.seen.sq) hints();
  Snd.join(n, G.combo - 1); buzz(n > 6 ? [20, 30, 40] : 10 + n * 3); splat(c.cx, c.cy, TOYS[t].col, TOYS[Math.min(n, 10)].r, 8 + n * 2); words.push({ x: c.cx, y: c.cy + .4, t: '+' + pts, s: .7 + n * .07, a: 0 }); if (G.combo > 1) words.push({ x: c.cx, y: c.cy + 1.5, t: G.combo + ' in a row!', s: .8 + Math.min(.7, G.combo * .1), a: 0, c: '#ffd23f' });
  const R = TOYS[Math.min(n, 10)].r + .5; for (const p of [...world.b]) if (p.t === STONE && Math.hypot(p.cx - c.cx, p.cy - c.cy) < R + p.R) { world.b.splice(world.b.indexOf(p), 1); splat(p.cx, p.cy, '#8f97a3', 1, 16); Snd.crack(); save.n.cracks++; G.score += 25; words.push({ x: p.cx, y: p.cy, t: 'Crack! +25', s: .8, a: 0 }); }
  hud(); goals(); if (G.mode === 'order' && !G.end && G.q.want.every(([t, c]) => G.made[t] >= c)) finish(true);
}
function splat(x, y, c, r, n) { if (still) return; for (let i = 0; i < n && bits.length < 160; i++) { const a = Math.random() * 6.28, v = 3 + Math.random() * 7; bits.push({ x: x + Math.cos(a) * r * .8, y: y + Math.sin(a) * r * .8, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 3, r: .07 + Math.random() * .16, c, a: 0 }); } }
function finish(won) { if (G.end) return; G.end = .01; G.won = won; G.squeeze = 0; for (const b of world.b) { b.held = null; b.mood = won ? 2 : 1; b.moodT = 9; } if (G.mode === 'endless') save.run = null; hud(); hints(); won ? Snd.win() : Snd.lose(); }
function results() {
  let c = 0, h = '', stars = 0; const again = G.mode, o = G.o;
  if (G.mode === 'order') {
    if (G.won) { const f = G.left / G.q.drops; stars = f >= .22 ? 3 : f >= .1 ? 2 : 1; const old = save.stars[o.i] || 0; c = (old ? 0 : 15) + Math.max(0, stars - old) * 10; save.stars[o.i] = Math.max(old, stars); h = `<h2>Order ${o.i + 1} filled!</h2>${starRow(stars, 'xl')}<p>${G.left} ${G.left === 1 ? 'toy' : 'toys'} to spare</p>`; }
    else h = `<h2>${G.left > 0 ? 'The jar is full' : 'Out of toys'}</h2><p>Order ${o.i + 1} still needs ${G.q.want.filter(([t, c]) => G.made[t] < c).map(([t, c]) => `${c - G.made[t]} × ${TOYS[t].name}`).join(' and ')}.</p>`;
  } else {
    c = Math.floor(G.score / 80); const d = save.daily; let rec = false;
    if (G.mode === 'endless') { rec = G.score > save.best; save.best = Math.max(save.best, G.score); }
    else { const t = today(), y = new Date(); y.setDate(y.getDate() - 1); const ys = y.getFullYear() * 10000 + (y.getMonth() + 1) * 100 + y.getDate() + ''; if (d.day === t) c = Math.min(c, 20); else { d.streak = d.last === ys ? d.streak + 1 : 1; d.best = 0; d.day = d.last = t; c += 20 + Math.min(d.streak, 7) * 5; } rec = G.score > d.best; d.best = Math.max(d.best, G.score); }
    h = `<h2>${rec ? 'New best!' : G.mode === 'daily' ? 'Today’s jar' : 'The jar is full'}</h2><div class="num">${G.score.toLocaleString('en-GB')}</div><p>${G.mode === 'daily' ? `Best today ${d.best.toLocaleString('en-GB')}. ${d.streak} ${d.streak === 1 ? 'day' : 'days'} in a row.` : `Best ${save.best.toLocaleString('en-GB')}`}</p>`;
  }
  save.coins += c; keep(); goals(); const nx = again === 'order' && G.won && o.i < ORDERS.length - 1;
  sheet(h + (c ? `<p><i class="coin"></i> <b>${c} coins</b></p>` : '') + `<div class="row"><button class="big" id="r-go">${nx ? 'Next order' : 'Play again'}</button></div><div class="row">${save.coins >= CAPSULE && pool().length ? '<button id="r-cap">Open a capsule</button>' : ''}${nx ? '<button id="r-re">Same order</button>' : ''}<button id="r-home">Home</button></div>`, { 'r-go': () => begin(again, nx ? { i: o.i + 1 } : { ...o, fresh: 1, seed: again === 'order' ? (Math.random() * 1e6 | 0) : undefined }), 'r-re': () => begin('order', { i: o.i, seed: Math.random() * 1e6 | 0 }), 'r-cap': capsule, 'r-home': home }, true);
}
const STAR = '<path d="M12 2l3 6.6 7 .8-5.200 4.800 1.400 7L12 17.700 5.800 21.200l1.400-7L2 9.400l7-.8z"/>', starRow = (n, k = '') => `<div class="st ${k}" aria-label="${n} of 3 stars">${[1, 2, 3].map(i => `<svg viewBox="0 0 24 24" class="${i <= n ? 'y' : ''}">${STAR}</svg>`).join('')}</div>`;
function goals() { for (const [n, k, m, c] of GOALS) if (!save.got[n] && have(k) >= m) { save.got[n] = 1; save.coins += c; toast(`${n}: ${c} coins`); keep(); } $('#purse b').textContent = save.coins.toLocaleString('en-GB'); }
let tt = 0; const queue = []; function toast(t) { queue.push(t); if (!tt) say(); } function say() { const t = queue.shift(), e = $('#toast'); if (!t) { tt = 0; return; } e.textContent = t; e.classList.add('on'); tt = setTimeout(() => { e.classList.remove('on'); setTimeout(say, 260); }, 1900); }

// ---- panels
let back = null; function sheet(html, acts = {}, firm = false) { const s = $('#sheet'), d = s.firstElementChild; d.innerHTML = html; d.scrollTop = 0; s.hidden = false; back = firm ? null : acts.close || shut; d.focus({ preventScroll: true }); d.onclick = e => { const b = e.target.closest('button'); if (!b) return; Snd.start(); Snd.tick(); const f = acts[b.id] || acts['*']; if (!f) return; if (f.length === 0) shut(); f === acts['*'] || f.length ? f(b) : f(); }; }
function shut() { $('#sheet').hidden = true; back = null; }
$('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet' && back) back(); });
function home() { G = null; jarW = 10; world = new World(10); attract = 0; go('home'); goals(); $('#b-play').textContent = save.run?.b.length ? 'Carry on' : 'Play'; }
function pause() { if (!G || G.end) return; store(); sheet(`<h2>Paused</h2>${G.mode === 'endless' ? '<p>Your jar is saved. Come back any time.</p>' : ''}<div class="row"><button class="big" id="p-go">Carry on</button></div><div class="row"><button id="p-re">Start again</button><button id="p-set">Settings</button><button id="p-home">Home</button></div>`, { 'p-go': () => { }, 'p-re': () => begin(G.mode, { ...G.o, fresh: 1 }), 'p-set': () => settings(pause), 'p-home': home }); }
function settings(ret) {
  const row = (k, n) => `<div class="sw"><span>${n}</span><button role="switch" aria-label="${n}" aria-checked="${save[k]}" id="s-${k}"></button></div>`, f = k => b => { save[k] = !save[k]; b.setAttribute('aria-checked', save[k]); Snd.on = save.sound; Snd.music = save.music; keep(); };
  sheet(`<h2>Settings</h2>${row('sound', 'Sounds')}${row('music', 'Music')}${row('buzz', 'Vibration')}<h3>Goals</h3>${GOALS.map(([n, k, m, c]) => `<div class="goal ${save.got[n] ? 'done' : ''}"><span>${n}</span><span>${save.got[n] ? 'Done' : `<i class="coin"></i> ${c}`}</span><div><i style="width:${cl(have(k) / m * 100, 0, 100)}%"></i></div></div>`).join('')}<div class="row"><button class="big" id="s-ok">Done</button></div>`, { 's-sound': f('sound'), 's-music': f('music'), 's-buzz': f('buzz'), 's-ok': () => { if (typeof ret === 'function') ret(); }, close: () => { shut(); if (typeof ret === 'function') ret(); } });
}
function orders() {
  const open = i => i === 0 || save.stars[i - 1] || save.stars[i];
  sheet(`<h2>Orders</h2><p>Make what the shop asks for before the toys run out.</p><div class="lv">${ORDERS.map((o, i) => `<button data-i="${i}" ${open(i) ? '' : 'disabled'}>${i + 1}<img alt="${TOYS[o.want[0][0]].name}" src="${icon(o.want[0][0])}">${starRow(save.stars[i] || 0)}</button>`).join('')}</div><div class="row"><button id="o-x">Close</button></div>`, { 'o-x': () => { }, '*': b => { shut(); begin('order', { i: +b.dataset.i }); } });
}
function collection() {
  let got = 0; for (let t = 0; t < 11; t++) for (let f = 0; f < 7; f++) got += owned(t, f);
  sheet(`<h2>Collection</h2><p>${got} of 77 toys. Tap one to use it in your jar.</p><div class="row"><button class="big" id="c-cap" ${save.coins >= CAPSULE && pool().length ? '' : 'disabled'}>Open a capsule <i class="coin"></i> ${CAPSULE}</button></div><p>${pool().length ? `You have ${save.coins} coins. Coins come from playing.` : 'Make bigger toys in the jar to find more finishes.'}</p><div class="shelf">${Array.from({ length: 11 }, (_, t) => `<span>${t <= save.met ? TOYS[t].name : '?'}</span>` + FIN.map((F, f) => { const o = owned(t, f); return `<button class="${o ? '' : 'no'} ${o && save.wear[t] === f ? 'on' : ''}" ${o ? '' : 'tabindex="-1"'} data-t="${t}" data-f="${f}" aria-label="${o ? F.name + ' ' + TOYS[t].name : 'Not found yet'}"><img alt="" src="${icon(t, o ? f : 0)}"></button>`; }).join('')).join('')}</div><div class="row"><button id="c-x">Close</button></div>`,
    { 'c-x': () => { }, 'c-cap': capsule, '*': b => { const t = +b.dataset.t, f = +b.dataset.f; if (!owned(t, f)) return; save.wear[t] = f; keep(); const all = [...document.querySelectorAll('.shelf button')]; all.forEach(e => e.dataset.t == t && e.classList.toggle('on', e === b)); toast(`${f ? FIN[f].name + ' ' : ''}${TOYS[t].name} is in your jar`); } });
}
function pool() { const o = []; for (let t = 0; t <= save.met; t++) for (let f = 1; f < 7; f++) if (!owned(t, f)) for (let k = 0; k < (f === 6 ? 1 : 3); k++) o.push([t, f]); return o; }
function capsule() {
  const l = pool(); if (save.coins < CAPSULE || !l.length) return; const [t, f] = l[Math.random() * l.length | 0]; save.coins -= CAPSULE; save.own[t + '_' + f] = 1; save.wear[t] = f; save.n.caps++; keep(); goals(); let k = 0; const col = TOYS[t].col;
  sheet(`<h2>Tap to open</h2><button id="cap" aria-label="Capsule"><svg viewBox="-20 -50 240 300"><g class="bt"><path d="M10 104h180a90 90 0 0 1-180 0z" fill="#ffc2d6"/><path d="M10 104h180a90 90 0 0 1-8 36H18a90 90 0 0 1-8-36z" fill="#f59ab9"/></g><g class="t"><path d="M10 96a90 90 0 0 1 180 0z" fill="${col}"/><path d="M34 78a66 66 0 0 1 40-42" stroke="#fff" stroke-width="12" stroke-linecap="round" fill="none" opacity=".75"/><rect x="4" y="90" width="192" height="16" rx="8" fill="#47143a"/></g></svg></button>`, { cap: b => { if (k > 3) return; k++; b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); Snd.squelch(.4 + k * .2); buzz(15 * k); if (k === 3) { k = 4; b.classList.add('open'); Snd.win(); setTimeout(() => { shut(); squeezeRoom(t, f, true); }, 420); } } }, true);
}

// ---- squeeze table
function squeezeRoom(t = 3, f = save.wear[3], fresh = false) { if (!P) { toast('The squeeze table needs a browser with WebGL 2'); return; } G = null; table ||= new Table(); table.set(t, f); table.fresh = fresh; if (fresh) { table.yaw = -2.6; table.vyaw = 7; for (let i = 1; i < table.p.length; i += 3) table.p[i] *= .5; } tray(); go('table'); }
function tray() {
  const { t, fin } = table, k = t + '_' + fin; $('#table h2').textContent = (fin ? FIN[fin].name + ' ' : '') + TOYS[t].name.toLowerCase().replace(/^./, c => fin ? c : c.toUpperCase()); $('#table header p').textContent = table.fresh ? 'New in your collection!' : FIN[fin].say; love(k);
  const a = $('#toys').scrollLeft; $('#fins').innerHTML = FIN.map((F, i) => owned(t, i) ? `<button data-f="${i}" aria-pressed="${i === fin}">${F.name}</button>` : '').join(''); $('#toys').innerHTML = TOYS.slice(0, 11).map((T, i) => i <= save.met ? `<button data-t="${i}" aria-pressed="${i === t}" aria-label="${T.name}"><img alt="" src="${icon(i, i === t ? fin : save.wear[i])}"></button>` : `<button class="no" disabled aria-label="Not found yet"><img alt="" src="${icon(i)}"></button>`).join(''); $('#toys').scrollLeft = a;
}
function love(k) { const v = Math.min(100, save.loved[k] || 0); $('#love').style.setProperty('--p', v); $('#love span').textContent = v >= 100 ? 'Loved' : Math.floor(v) + '%'; }
$('#tray').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; Snd.start(); Snd.tick(); if (b.dataset.t) { const t = +b.dataset.t; table.set(t, save.wear[t]); } else { table.set(table.t, +b.dataset.f); save.wear[table.t] = table.fin; keep(); } table.fresh = false; tray(); });

// ---- touch, mouse and keys
const at = e => [(e.clientX - V.ox) / V.S, (V.oy - e.clientY) / V.S], fingers = new Map(); let aiming = null, wetT = 0;
cf.addEventListener('pointerdown', e => {
  Snd.start(); if (e.button) return; try { cf.setPointerCapture(e.pointerId); } catch { }
  if (screen_ === 'table') { if (table.down(e.pointerId, e.clientX, e.clientY)) { Snd.squelch(.6); buzz(12); save.n.squeezes++; } return; }
  const [x, y] = at(e); if (screen_ === 'home') { poke(x, y); return; }
  if (!G || G.end) return; if (G.squeeze > 0) { grab(e.pointerId, x, y); return; } if (aiming === null) { aiming = e.pointerId; G.aim = x; }
});
cf.addEventListener('pointermove', e => { if (screen_ === 'table') { table.move(e.pointerId, e.clientX, e.clientY); return; } if (!G) return; const [x, y] = at(e), f = fingers.get(e.pointerId); if (f) { f.x = x; f.y = y; } else if (aiming === e.pointerId || (aiming === null && e.pointerType === 'mouse')) G.aim = x; });
const lift = (e, ok) => { if (screen_ === 'table') { const d = table.up(e.pointerId); if (d) { Snd.rise(); const k = table.t + '_' + table.fin, o = save.loved[k] || 0; if (o < 100) { save.loved[k] = o + 4 + d * 5; if (save.loved[k] >= 100) { save.coins += 15; toast('Fully squeezed: 15 coins'); Snd.win(); } love(k); } keep(); goals(); } return; } const f = fingers.get(e.pointerId); if (f) { if (f.b) f.b.held = null; fingers.delete(e.pointerId); } if (aiming === e.pointerId) { aiming = null; if (ok) drop(); } };
cf.addEventListener('pointerup', e => lift(e, true)); cf.addEventListener('pointercancel', e => lift(e, false)); addEventListener('contextmenu', e => e.preventDefault());
function near(x, y) { let b = null, m = .55; for (const o of world.b) { if (o.held) continue; const d = Math.hypot(o.cx - x, o.cy - y) - o.R; if (d < m) { m = d; b = o; } } return b; }
function grab(id, x, y) { const b = near(x, y); if (!b) return; const f = { x, y, ox: (x - b.cx) * .6, oy: (y - b.cy) * .6, b }; b.held = f; fingers.set(id, f); Snd.squelch(.8); buzz(15); save.n.squeezes++; }
function poke(x, y) { const b = near(x, y); if (!b) return; Snd.squelch(.7); buzz(12); b.mood = 1; b.moodT = .7; for (let i = 0; i < b.n; i++) { const dx = b.x[i] - x, dy = b.y[i] - y, d = Math.hypot(dx, dy) || 1, k = Math.exp(-d * d / b.R) * 16; b.vx[i] += dx / d * k; b.vy[i] += dy / d * k; } }
function useSqueeze() { if (!G || G.end) return; if (G.squeeze > 0) { G.squeeze = .01; return; } if (G.charge < FULL) return; G.charge -= FULL; G.squeeze = 6; aiming = null; save.seen.sq = 1; Snd.squelch(1); hud(); hints(); }
function useShake() { if (!G || G.end || G.charge < FULL || G.squeeze > 0) return; G.charge -= FULL; G.shake = .7; save.seen.sq = 1; Snd.squelch(1); buzz([30, 40, 30, 40, 30]); hud(); hints(); }
const on = (s, f) => $(s).addEventListener('click', () => { Snd.start(); Snd.tick(); f(); });
on('#b-play', () => begin('endless')); on('#b-orders', orders); on('#b-daily', () => begin('daily')); on('#b-table', () => squeezeRoom()); on('#b-shelf', collection); on('#b-back', pause); on('#b-tback', () => { shut(); home(); }); on('#b-set', settings); on('#b-shake', useShake); on('#b-squeeze', useSqueeze);
addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('#sheet').hidden) { if (back) back(); } else if (screen_ === 'table') home(); else pause(); return; } if (!$('#sheet').hidden || screen_ !== 'play' || !G) return; const k = e.key.toLowerCase(); if (k === 'arrowleft' || k === 'a') G.aim -= .35; else if (k === 'arrowright' || k === 'd') G.aim += .35; else if ((k === ' ' && e.target.tagName !== 'BUTTON') || k === 'arrowdown') { Snd.start(); if (!e.repeat) drop(); } else if (k === 'q') useSqueeze(); else if (k === 's') useShake(); else return; e.preventDefault(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) store(); });

// ---- every frame
let attract = 0, last = 0, acc = 0, T = 0;
function tick(dt) {
  T += dt; const B = world.b;
  if (screen_ === 'home') { attract -= dt; if (attract <= 0 && B.length < 40) { attract = B.length < 14 ? .16 : 1.1; const t = Math.random() * Math.min(7, save.met + 1) | 0; world.add(new Body(t, (Math.random() - .5) * 6, 14.5, save.wear[t])); } if (B.length > 26 || B.some(b => b.t > 7)) { const b = B.reduce((m, o) => o.t > m.t ? o : m); splat(b.cx, b.cy, TOYS[b.t].col, b.R, 20); B.splice(B.indexOf(b), 1); } }
  if (G) {
    G.cool -= dt; G.comboT -= dt; if (G.squeeze > 0) { G.squeeze -= dt; if (G.squeeze <= 0) { for (const f of fingers.values()) if (f.b) f.b.held = null; fingers.clear(); hud(); hints(); } }
    if (G.shake > 0) { G.shake -= dt; for (const b of B) if (b.t !== STONE || 1) b.push(Math.sin(T * 34) * 3.4, Math.random() * 2.2); }
  }
  world.step(dt);
  for (const b of B) { if (!b.landed && world.touch.has(b)) { b.landed = 1; const v = Math.abs(b.fall || 0); if (G && v > 3) { Snd.land(b.R, v); b.mood = Math.max(b.mood, v > 10 ? 1 : 0); b.moodT = .35; } } b.fall = b.my; if (b.held) { b.mood = 1; b.moodT = .5; } else if (b.moodT > 0) { b.moodT -= dt; if (b.moodT <= 0) b.mood = 0; } else b.mood = b.squash > .3 ? 1 : 0; b.flash *= .9; }
  if (fingers.size) { wetT -= dt; for (const f of fingers.values()) if (f.b && wetT < 0 && Math.hypot(f.b.mx, f.b.my) > 4) { Snd.squelch(.35); wetT = .16; } }
  if (!G?.end) { const used = new Set(); for (const [a, b] of [...world.hits]) { if (a.t !== b.t || a.t === STONE || used.has(a) || used.has(b) || a.age < .05 || b.age < .05) continue; used.add(a).add(b); if (a.held || b.held) for (const [k, f] of fingers) if (f.b === a || f.b === b) fingers.delete(k); if (G) joined(a, b); else { const c = world.join(a, b); if (!c.gone) c.fin = save.wear[c.t]; splat(c.cx, c.cy, TOYS[a.t].col, c.gone ? 3 : c.R, 8); } if (G?.end) break; } }
  if (!G) return;
  if (!G.end) {
    let o = 0; for (const b of world.b) { if (b.age > 1.2 && b.y1 > world.H && !b.held && Math.hypot(b.mx, b.my) < 4) b.over += dt; else b.over = Math.max(0, b.over - dt * 2); o = Math.max(o, b.over); } G.over = o; if (o > 2.6) finish(false);
    if (G.left <= 0) { G.rest = (G.rest || 0) + dt; if (G.comboT > 0) G.rest = Math.min(G.rest, 1.5); if (G.rest > 3.2) finish(G.mode === 'daily'); }
  } else { G.end += dt; if (G.end > .9 && G.mode !== 'order' && world.b.length) { G.pp = (G.pp || 0) - dt; if (G.pp <= 0) { G.pp = Math.min(.09, 1.6 / world.b.length); const b = world.b.reduce((m, o) => o.cy > m.cy ? o : m); world.b.splice(world.b.indexOf(b), 1); splat(b.cx, b.cy, TOYS[b.t].col, b.R, 9); Snd.join(b.t, world.b.length % 5); G.score += b.t + 1; hud(); } } else if (!G.shown && G.end > (G.mode === 'order' ? 1.5 : 1.3)) { G.shown = 1; results(); } }
}
function draw() {
  const { w, h, S, ox, oy, d } = V; fx.setTransform(d, 0, 0, d, 0, 0); fx.clearRect(0, 0, w, h); const gl = P && !lost; if (gl) P.clear(cg.width, cg.height);
  if (screen_ === 'table') { if (gl) table.draw(P); return; }
  const list = [...world.b]; if (G && !G.end && G.left > 0 && !(G.squeeze > 0)) { const b = G.toy, L = jarW / 2 - b.R * 1.05, x = cl(G.aim, -L, L), g = cl(1 - Math.max(0, G.cool) * 2.4, 0, 1), dx = x - b.cx, wob = Math.sin(T * 5) * .02; b.grow = g || .01; for (let i = 0; i < b.n; i++) { b.x[i] = x + b.qx[i] * b.grow * (1 + wob); b.y[i] = 14.4 + b.qy[i] * b.grow * (1 - wob) ; } b.tilt = (b.tilt || 0) * .85 + cl(dx, -1, 1) * .3; for (let i = 0; i < b.n; i++) b.x[i] -= b.tilt * (b.y[i] - 14.4 < 0 ? -(b.y[i] - 14.4) : 0) * .5; b.box(); b.cx = x; list.push(b); }
  if (gl) P.jar(list, [(w / 2 - ox) / S, (oy - h / 2) / S, 2 * S / w, 2 * S / h], T);
  fx.save(); fx.translate(ox, oy); fx.scale(S, -S); if (!gl) for (const b of list) flatToy(fx, b);
  if (G && list.length > world.b.length) { const b = G.toy; fx.fillStyle = '#ffffff90'; for (let y = 13.6 - b.R; y > .5; y -= .62) { if (world.b.some(o => Math.hypot(o.cx - b.cx, o.cy - y) < o.R)) break; fx.beginPath(); fx.arc(b.cx, y, .07, 0, 7); fx.fill(); } }
  glassFront(fx, jarW);
  if (G) { const o = G.over || 0, top = Math.max(0, ...world.b.filter(b => b.age > 1).map(b => b.y1)); if (top > 9.2) { fx.setLineDash([.4, .4]); fx.lineWidth = .1 + (o > 0 ? .06 : 0); fx.strokeStyle = o > 0 ? `rgba(255,63,128,${.7 + .3 * Math.sin(T * 14)})` : '#ffd23fb0'; fx.beginPath(); fx.moveTo(-jarW / 2 + .2, world.H); fx.lineTo(jarW / 2 - .2, world.H); fx.stroke(); fx.setLineDash([]); }
    if (G.squeeze > 0) { fx.strokeStyle = '#ffd23f'; fx.lineWidth = .28; fx.beginPath(); fx.moveTo(-jarW / 2, 13.75); fx.lineTo(-jarW / 2 + jarW * G.squeeze / 6, 13.75); fx.stroke(); } }
  for (let i = bits.length; i--;) { const b = bits[i]; fx.globalAlpha = cl(1 - b.a / .7, 0, 1); fx.fillStyle = b.c; fx.beginPath(); fx.arc(b.x, b.y, b.r, 0, 7); fx.fill(); } fx.globalAlpha = 1; fx.scale(1, -1); fx.textAlign = 'center'; fx.lineJoin = 'round';
  for (const q of words) { const k = Math.min(1, q.a * 7); fx.globalAlpha = cl((1.1 - q.a) * 3, 0, 1); fx.font = `900 ${q.s * (.6 + .4 * k)}px Grandstander,sans-serif`; fx.lineWidth = .22; fx.strokeStyle = '#47143a'; const m = fx.measureText(q.t).width / 2, x = cl(q.x, -jarW / 2 + m, jarW / 2 - m), y = -q.y - q.a * 1.2; fx.strokeText(q.t, x, y); fx.fillStyle = q.c || '#fff'; fx.fillText(q.t, x, y); } fx.globalAlpha = 1; fx.restore();
}
let slow = 0, seen = 0;
function frame(now) {
  requestAnimationFrame(frame); let dt = (now - last) / 1000; last = now; if (dt > .25 || dt < 0) dt = .016; const open = !$('#sheet').hidden;
  if (P && !open && ++seen > 60) { slow += ((dt > .024 ? 1 : 0) - slow) * .02; if (slow > .75 && res > 1) { res = Math.max(1, res - .5); slow = 0; seen = 0; cg.width = Math.round(V.w * res); cg.height = Math.round(V.h * res); } }
  if (screen_ === 'table') table.step(dt); else if (!(open && G && !G.end)) { acc = Math.min(acc + dt, .05); while (acc >= 1 / 60) { tick(1 / 60); acc -= 1 / 60; } }
  for (let i = bits.length; i--;) { const b = bits[i]; b.a += dt; b.vy -= 22 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.a > .7) bits.splice(i, 1); } for (let i = words.length; i--;) if ((words[i].a += dt) > 1.1) words.splice(i, 1);
  draw();
}
Snd.on = save.sound; Snd.music = save.music; $('h1').innerHTML = [...'Squidgepot'].map((c, i) => `<span style="animation-delay:${i * .09}s">${c}</span>`).join('');
home(); if (!location.hash.includes('manual')) requestAnimationFrame(frame);
window.__game = { tick, draw, begin, drop, get G() { return G; }, get world() { return world; }, get table() { return table; }, save, squeezeRoom, orders, collection, capsule, settings, home, finish, useSqueeze, grab, fingers, hud, ORDERS, get P() { return P; } };
