// Ağ katmanı: sayfanın canlı oda bağlantısı. ?ag=yerel ile aynı tarayıcıdaki sekmeler birbirine bağlanır (deneme için)
const qs = new URLSearchParams(location.search); let hazir = null, neden = '';
export const sebep = () => neden;
export function baglan() {
  return hazir ||= (async () => {
    if (qs.get('ag') === 'yerel') return yerel(); if (!window.claude?.use) { neden = 'yok'; return null; }
    let r = null; try { r = await Promise.race([window.claude.use('room'), new Promise((f) => setTimeout(() => f(undefined), 25000))]); } catch (e) { r = null; } if (!r) { neden = r === undefined ? 'sure' : 'izin'; hazir = null; return null; }
    // ilk bağlantıyı bekle
    if (!r.connected()) { const ok = await new Promise((f) => { let bit = 0; const son = (v) => { if (!bit) { bit = 1; f(v); } }; r.onConnection((c) => { if (c) son(true); }, () => son(false)); setTimeout(() => son(r.connected()), 12000); }); if (!ok) { neden = 'izin'; hazir = null; return null; } }
    neden = ''; return r;
  })();
}
/* ---- yerel deneme odası: gerçek odayla aynı çağrılar ---- */
function yerel() {
  const peer = 'y' + Math.random().toString(36).slice(2, 12), gec = +(qs.get('gecik') || 0), kayip = +(qs.get('kayip') || 0);
  const oda = (name) => {
    const ch = new BroadcastChannel('kayip-sehir-' + name), P = new Map(), L = new Set(); let mine = {}, dead = 0, dirty = 1, ilk = 0; const me = () => ({ peer, by: null, isMe: true, sameTab: true, kind: 'viewer', guest: false, presence: mine, updatedAt: Date.now() });
    const snap = () => [me(), ...P.values()], ver = (c) => { const peers = snap(); for (const f of L) f({ peers, joined: [], left: [], updated: [], ...c }); };
    const send = (o) => { if (dead) return; if (o.p && Math.random() < kayip) return; const y = JSON.stringify(o); if (y.length > 4300) console.error('presence büyük', y.length); gec ? setTimeout(() => { if (!dead) ch.postMessage(y); }, gec * (.6 + Math.random() * .8)) : ch.postMessage(y); };
    ch.onmessage = (e) => { const m = JSON.parse(e.data); if (m.peer === peer) return; if (m.bye) { const q = P.get(m.peer); if (q) { P.delete(m.peer); ver({ left: [q] }); } return; } if (m.hi) dirty = 1; const q = { peer: m.peer, by: null, isMe: false, sameTab: false, kind: 'viewer', guest: false, presence: Object.freeze(m.p || {}), updatedAt: Date.now() }, yeni = !P.has(m.peer); P.set(m.peer, q); ver(yeni ? { joined: [q] } : { updated: [q] }); };
    const t = setInterval(() => { if (dirty || ++ilk % 30 === 0) { dirty = 0; send({ peer, p: mine }); } for (const [k, q] of P) if (Date.now() - q.updatedAt > 15000) { P.delete(k); ver({ left: [q] }); } }, 33); send({ peer, hi: 1, p: mine }); addEventListener('pagehide', () => send({ peer, bye: 1 }));
    return { name, async presence(p) { mine = { ...mine }; for (const k in p) p[k] === null ? delete mine[k] : mine[k] = JSON.parse(JSON.stringify(p[k])); dirty = 1; }, peers: snap, onPeers(f) { L.add(f); queueMicrotask(() => f({ peers: snap(), joined: snap(), left: [], updated: [] })); return () => L.delete(f); }, connected: () => !dead, onConnection(f) { queueMicrotask(() => f(true)); return () => { }; }, async leave() { send({ peer, bye: 1 }); setTimeout(() => { dead = 1; clearInterval(t); ch.close(); }, 60 + gec * 2); L.clear(); }, on: () => () => { }, async emit() { } };
  };
  const l = oda('lobi'); l.join = async (n) => oda(n); return l;
}
