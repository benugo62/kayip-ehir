// stüdyo 3: oyunun içinde rüzgârlı çekim
__g.begin(true); window.M = __g.Gm; window.G = __g.G; window.K = __g.ek; window.IL = (s, f) => { for (let i = 0; i < s * 60; i++) { f?.(i / 60); __g.advance(1 / 60); } };
window.BAS = () => { __g.finish(); M.restore(2, [], [], {}); G.fadeT = 0; __g.C.fx.fade = 0; };
window.KM = (a, b, y, ly, f, h = 0) => { __kam = (c) => { const p = M.boy.pos, w = M.boy.yaw + a; c.position.set(p.x + Math.sin(w) * b, p.y + y, p.z + Math.cos(w) * b); c.up.set(0, 1, 0); c.lookAt(p.x, p.y + ly, p.z); c.fov = f; c.updateProjectionMatrix(); }; };
