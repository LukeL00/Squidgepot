// Two players joined straight to each other, for the installed app. A public PeerJS server introduces them; after that the
// two jars talk directly. It offers the same calls as the room on claude.ai. Only somebody with the code can join.
const directHall = (() => {
  const ID = n => 'squidgepot-r1-' + n, no = (why, taken) => Object.assign(new Error(why || 'x'), { why, taken });
  const lib = () => globalThis.Peer ? Promise.resolve() : new Promise((ok, bad) => { const s = document.createElement('script'); s.src = 'peerjs.min.js'; s.onload = ok; s.onerror = () => { s.remove(); bad(no('')); }; document.head.append(s); });
  function join(name, host) {
    return new Promise((ok, bad) => {
      const o = globalThis.SQ_PEER || {}, me = host ? new Peer(ID(name), o) : new Peer(o); let mine = {}, fns = [], n = 0, dirty = 0, over = false, done = false, last = 0, link = null; const clock = () => performance.now();
      const fail = (why, taken) => { if (done) return; done = over = true; clearTimeout(tm); clearInterval(iv); me.destroy(); bad(no(why, taken)); }, tm = setTimeout(() => fail(host ? '' : 'Could not reach that jar. Try with both of you on Wi-Fi.'), 20000);
      const peers = () => [{ peer: me.id, sameTab: true, presence: mine }, ...(link && link.p ? [{ peer: link.c.peer, sameTab: false, presence: link.p }] : [])], fire = () => setTimeout(() => { if (!over) for (const f of fns) f({ peers: peers() }); });
      const send = () => { dirty = 0; last = clock(); if (link && link.c.open && (link.c.dataChannel?.bufferedAmount || 0) < 24000) try { link.c.send({ n: ++n, p: mine }); } catch { /* the next one follows in a moment */ } };
      const add = c => { if (link) { c.on('open', () => c.close()); return; } const l = link = { c, n: 0, p: null, at: clock() }; c.on('open', () => { l.at = clock(); send(); if (!host) up(); }); c.on('data', m => { if (link !== l || !m || !(m.n > l.n) || typeof m.p !== 'object' || !m.p) return; l.at = clock(); l.n = m.n; l.p = m.p; fire(); }); const gone = () => { if (link === l) { link = null; fire(); } }; c.on('close', gone); c.on('error', gone); };
      const iv = setInterval(() => { if (over) return; if (dirty || clock() - last > 700) send(); if (link && clock() - link.at > 15000) { const c = link.c; link = null; try { c.close(); } catch { /* already closed */ } fire(); } }, 60);
      const leave = async () => { if (over) return; over = true; clearInterval(iv); fns = []; removeEventListener('pagehide', leave); me.destroy(); }, up = () => { if (done) return; done = true; clearTimeout(tm); addEventListener('pagehide', leave); ok({ leave, presence: async q => { mine = { ...mine, ...q }; dirty = 1; }, onPeers: f => { fns.push(f); fire(); return () => { fns = fns.filter(x => x !== f); }; } }); };
      me.on('open', () => { if (host) up(); else if (!link) add(me.connect(ID(name), { reliable: false, serialization: 'json' })); }); if (host) me.on('connection', add);
      me.on('disconnected', () => { if (!over && done) setTimeout(() => { if (!over && !me.destroyed && me.disconnected) me.reconnect(); }, 1500); });
      me.on('error', e => fail(e.type === 'peer-unavailable' ? 'No jar has that code. Check the letters, and ask your friend to keep the game open.' : '', e.type === 'unavailable-id'));
    });
  }
  return async () => { await lib(); return { join }; };
})();
