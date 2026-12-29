// 100 orders in ten groups. want: [step in the chain, how many]. s pebbles, i ice, b bubbles, g sticky, p pegs.
const PEGS = [[{ x: 0, y: 5.2, r: .5 }], [{ x: -2.4, y: 4.6, r: .45 }, { x: 2.4, y: 4.6, r: .45 }], [{ x: 0, y: 7, r: .42 }, { x: -2.7, y: 4, r: .42 }, { x: 2.7, y: 4, r: .42 }]];
const GROUPS = [['First toys'], ['Bigger toys'], ['Big and heavy'], ['Fishbowl freeze', 'bowl', 'Ice! Squidge a pair beside it to melt it.'], ['Bubble vase', 'vase', 'Bubbles! Drop a toy on one to pop it.'], ['Hourglass', 'waist', 'The jar is thin in the middle.'], ['Bouncy pegs', 'jar', 'Toys bounce off the pegs.'], ['Bubble bottle', 'bottle', 'The bottle has a thin neck.'], ['Icy pegs', 'bowl', 'Ice and pegs together. You can do it!'], ['Master squidger', '', 'A bit of everything.']];
const ORDERS = (() => {
  const old = [[[[3, 1]]], [[[4, 1]]], [[[5, 1]]], [[[4, 3]]], [[[5, 2]]], [[[6, 1]]], [[[5, 2], [4, 2]], 10, 2], [[[6, 1], [5, 1]], 8.8], [[[6, 2]]], [[[7, 1]]],
  [[[5, 4]], 10, 3], [[[7, 1], [5, 1]]], [[[6, 3]], 8.8], [[[7, 1], [6, 1]], 10, 3], [[[8, 1]]], [[[7, 2]]], [[[6, 4]], 10, 4], [[[8, 1], [6, 1]]], [[[7, 2], [5, 2]], 8.8], [[[9, 1]]],
  [[[8, 1], [7, 1]], 10, 4], [[[7, 3]]], [[[8, 2]]], [[[9, 1], [6, 2]]], [[[8, 1], [6, 3]], 9, 4], [[[9, 1], [7, 1]]], [[[8, 2], [6, 1]], 10, 5], [[[9, 1], [8, 1]]], [[[10, 1]]], [[[10, 1], [7, 1]], 10, 3]].map(([want, W = 10, s = 0]) => ({ want, W, s, shape: 'jar' }));
  const G = [[[4, 2]], [[5, 2]], [[6, 1]], [[5, 3], [4, 2]], [[6, 1], [5, 1]], [[6, 2]], [[7, 1]], [[6, 2], [5, 2]], [[7, 1], [6, 1]], [[8, 1]]], shapes = Object.keys(JARS);
  for (let i = 30; i < 100; i++) {
    const d = i / 10 | 0, j = i % 10, few = 1 + (j > 2) + (j > 6), o = { want: G[j], W: 10, shape: GROUPS[d][1] || shapes[(j + 1) % 5] };
    if (d === 3) o.i = few + 1; if (d === 4) o.b = few + 1; if (d === 5) { o.s = few; o.i = few - 1; } if (d === 6) o.p = j % 3; if (d === 7) { o.b = few; o.s = few - 1; } if (d === 8) { o.i = few; o.p = j % 2; } if (d === 9) { o.i = j % 3; o.b = (j + 1) % 3; o.s = (j + 2) % 3; o.g = j > 4 ? 1 : 0; if (o.shape === 'jar') o.p = 2; }
    if (d > 6 && j === 4) o.want = [[7, 1], [5, 2]]; if (i === 99) { o.want = [[9, 1], [8, 1]]; o.shape = 'jar'; } old.push(o);
  }
  return old.map(o => { let v = 0; const s = [...o.want].sort((a, b) => b[0] - a[0]); s.forEach(([t, c], i) => { let free = 0; for (const [u, k] of s.slice(0, i)) free += k * 2 ** (u - t); v += Math.max(0, c - free) * 2 ** t; }); const junk = (o.s || 0) + (o.i || 0) + (o.b || 0) + (o.g || 0) * 2; return { s: 0, i: 0, b: 0, g: 0, ...o, drops: Math.ceil(v / 6.2 * 1.42 + 9 + junk * 1.4) }; });
})();
