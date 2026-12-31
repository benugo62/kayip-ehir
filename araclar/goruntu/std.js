// stüdyo: karakterleri yan yana, istenen kamerayla göster
{ const M = __g.Gm, G = __g.G, C = __g.C, T = __g.THREE; window.M = M; window.G = G; window.TT = T;
document.getElementById('menu').classList.remove('on'); __g.menuBitir(); M.clearTimers(); M.boy.show(true); M.restore(2, [0,1,2,3,4,5,6], [], {}); G.lamp = false; M.props.lantern.visible = false; G.mode = 'foto'; C.setTOD(window.SAAT || 'dawn');
window.GH = (x, z) => __g.WW.groundH(x, z); window.HEP = [];
window.FX = () => { const x = C.fx; x.dof = window.DOF || 0; x.film = 0; x.mix = 0; x.bars = 0; x.fade = 0; x.vig = .1; x.fear = 0; x.hurt = 0; x.storm = 0; x.tint.setRGB(1, 1, 1); };
window.KUR = (n, x, z, yaw, klon) => { const A = M.boy.constructor, a = klon ? new A(n, { clone: true, tam: true }) : M[{ boy: 'boy', mother: 'mom', father: 'dad' }[n]]; a.show(true); a.noFeet = false; a.pos.set(x, GH(x, z), z); a.face(yaw); a.lookAt(null); a.curious = 0; a.mood({}); a.hk?.sifirla(); HEP.push(a); return a; };
window.UP = (s, f) => { for (let i = 0; i < s * 60; i++) for (const a of HEP) { f?.(a, i / 60); a.update(1 / 60); } FX(); C.updateCore?.(.0001, M.boy.pos); };
window.CAM = (px, py, pz, tx, ty, tz, fov) => { __kam = (c) => { c.position.set(px, py, pz); c.up.set(0, 1, 0); c.lookAt(tx, ty, tz); c.fov = fov; c.updateProjectionMatrix(); FX(); }; };
window.YAK = (a, r = .62, ac = .35, f = 26, dy = 0) => { a.root.updateMatrixWorld(true); const H = __g.el.headC(a, new T.Vector3()), y = a.yaw + ac; CAM(H.x + Math.sin(y) * r, H.y + .01 + dy, H.z + Math.cos(y) * r, H.x, H.y - .012, H.z, f); };
for (const n of ['boy', 'mom', 'dad']) M[n].show(false); }
