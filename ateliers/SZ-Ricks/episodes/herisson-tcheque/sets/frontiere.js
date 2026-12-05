// sets/frontiere.js (episode herisson-tcheque): the border post dressed onto the steppe road (sets/steppe.js): a red and white barrier across the road, a striped sentry hut,
// a wire fence along the border line, concrete anti-tank blocks sunk into the ground beside the road, the commander's work spot (stack of angle beams on trestles, crates, tools),
// and the small props of the story: a suitcase, an upright piano, a giant balance with two pans.
// Units: metres, frame of sets/steppe.js (road along X, the camera stands south, z > 0). The border line runs north-south at x = BX.
//   build(ctx, { parent }) → { group, BX, barrier { group, set(lift 0–1) }, hut, blocks [[x, z] …], work [x, z], suitcase, piano, balance { group, set({ tilt, k }), panL, panR }, hammer, stake }
//     barrier.set(u)  the pole lifts about its pivot on the north post (0 = down across the road, 1 = up at 78°)
//     balance.set({ tilt, k })  tilt in radians (positive = the east pan goes down), k = pop scale 0–1 (0 hides it); panL / panR = groups that stay level, put the loads into them
//     suitcase / piano / hammer / stake = loose props (Object3D, not yet in the scene graph of the set: the film places them); suitcase origin = the handle; hammer origin = end of the handle
// demo(ctx): the set alone on the steppe in steppe_summer: t 0 from the south-west along the road, 1 the barrier and hut close, 2 the blocks and the work spot from above, 3 the balance tilted.
import * as THREE from 'three';
import * as M from '../kit/mat.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), G = M.G;
export const BX = 8;

const concrete = () => M.memo('czConcrete', () => { const a = M.rgb('#8c887c'), b = M.rgb('#6c695f'), m = M.rgb('#6c6a55');
  const t = M.bake(512, (u, v) => { const n = M.pn(u, v, 5, 2), f = M.pn(u, v, 40, 9), st = M.sst(.55, .8, M.pn(u, v, 9, 21)), ln = M.sst(.9, 1, Math.abs(Math.sin(v * Math.PI * 6 + n * 2)));
    let c = M.mixc(a, b, n * .7 + f * .3); c = M.mixc(c, m, st * .45); c = M.mul(c, 1 - .14 * ln); return [c[0], c[1], c[2], f * .6 + n * .2 + (1 - ln) * .2, .9]; }, { strength: 2.0, rep: [1, 1] });
  return new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, roughness: .93, metalness: 0, envMapIntensity: .6 }); });
const dirt = () => M.memo('czDirt', () => { const a = M.rgb('#7d6446'), b = M.rgb('#5d4a34'); const t = M.bake(256, (u, v) => { const n = M.pn(u, v, 9, 4), f = M.pn(u, v, 50, 2); const c = M.mixc(a, b, n * .6 + f * .4); return [c[0], c[1], c[2], f * .7 + n * .3, .95]; }, { strength: 2.4, rep: [2, 2] });
  return new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, roughness: .96, envMapIntensity: .5 }); });
const RED = () => M.paint('#c2261d', { rough: .42, coat: .5, deep: .8 }), WHITE = () => M.paint('#efe9da', { rough: .45, coat: .5, deep: .92 }), BLUE = () => M.paint('#1f4f9a', { rough: .42, coat: .5, deep: .8 });
const leather = () => M.memo('czLeather', () => new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#7a4a26'), roughness: .5, clearcoat: .3, clearcoatRoughness: .4, envMapIntensity: .9 }));

function stripedPole(len, r, n) {   // along +Z from 0 to len, alternating red / white
  const red = [], white = []; for (let i = 0; i < n; i++) { const g = new THREE.CylinderGeometry(r, r, len / n, 14).rotateX(Math.PI / 2).translate(0, 0, (i + .5) * len / n); (i % 2 ? white : red).push(g); }
  const g = new THREE.Group(); g.add(G.mesh(G.merge(red), RED()), G.mesh(G.merge(white), WHITE())); return g;
}
function mkBarrier() {
  const g = new THREE.Group(), post = M.timber('#e9e2d0'), iron = M.iron(.45), zN = -4.35, zS = 4.35, H = 1.05;
  // north post with the pivot fork, south post with a rest cradle; both painted with red caps
  for (const [z, fork] of [[zN, true], [zS, false]]) { const p = G.mesh(G.boxUV(G.rbox(.24, H + .25, .24, .02)), WHITE(), 0, (H + .25) / 2, z); g.add(p);
    g.add(G.mesh(G.rbox(.27, .16, .27, .02), RED(), 0, H + .2, z), G.mesh(G.rbox(.27, .2, .27, .02), RED(), 0, .28, z));
    if (!fork) g.add(G.mesh(G.rbox(.07, .26, .34, .01), iron, 0, H + .38, z + .0)); }
  const pivot = new THREE.Group(); pivot.position.set(0, H + .12, zN); g.add(pivot);
  const pole = stripedPole(9.6, .075, 12); pole.position.z = -.9; pivot.add(pole);
  const cw = G.mesh(G.rbox(.42, .5, .5, .03), iron, 0, -.05, -1.0); pivot.add(cw);                                        // counterweight north of the pivot
  pivot.add(G.mesh(new THREE.CylinderGeometry(.05, .05, .5, 10).rotateZ(Math.PI / 2), iron, 0, 0, 0));
  const disc = G.mesh(new THREE.CylinderGeometry(.34, .34, .03, 24).rotateZ(Math.PI / 2), RED(), .09, 0, 4.35); const disc2 = G.mesh(new THREE.CylinderGeometry(.24, .24, .034, 24).rotateZ(Math.PI / 2), WHITE(), .09, 0, 4.35);
  pivot.add(disc, disc2);                                                                                                // the round stop sign in the middle of the pole (no lettering)
  void post;
  return { group: g, set: u => { pivot.rotation.x = -u * 1.36; } };
}
function mkHut() {
  const g = new THREE.Group(), w = 1.15, h = 2.25, d = 1.15;
  // walls with diagonal stripes: a canvas texture (white, red, blue chevrons), a dark doorway toward +Z (south), a pitched roof
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 512; const c = cv.getContext('2d'); c.fillStyle = '#ece6d6'; c.fillRect(0, 0, 256, 512);
  const cols = ['#c0281f', '#ece6d6', '#23509a', '#ece6d6']; for (let i = -6; i < 14; i++) { c.fillStyle = cols[((i % 4) + 4) % 4]; c.beginPath(); const y = i * 64; c.moveTo(0, y); c.lineTo(128, y + 64); c.lineTo(256, y); c.lineTo(256, y + 64); c.lineTo(128, y + 128); c.lineTo(0, y + 64); c.closePath(); c.fill(); }
  for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(${40 + (i * 37) % 60},${30 + (i * 17) % 40},20,${.03 + ((i * 13) % 10) * .004})`; c.fillRect((i * 97) % 256, (i * 57) % 512, 1 + (i % 3), 6 + (i % 14)); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const wall = new THREE.MeshStandardMaterial({ map: tex, roughness: .72, envMapIntensity: .7 });
  g.add(G.mesh(G.rbox(w, h, d, .02), wall, 0, h / 2, 0));
  g.add(G.mesh(G.rbox(.62, 1.75, .06, .01), M.matte('#1c1a18', .9), 0, .9, d / 2 + .005));
  g.add(G.mesh(G.rbox(.72, .08, .1, .01), M.timber('#5a4028'), 0, 1.82, d / 2 + .02));
  const roofG = new THREE.CylinderGeometry(.02, 1.02, .62, 4, 1).rotateY(Math.PI / 4); g.add(G.mesh(roofG, M.paint('#4b2f22', { rough: .7, coat: .1, deep: .9 }), 0, h + .31, 0));
  g.add(G.mesh(new THREE.SphereGeometry(.07, 10, 8), M.brass(.3), 0, h + .66, 0));
  return g;
}
function mkBlock(seed) {   // a concrete anti-tank block: a truncated pyramid 1.25 m high above the ground, its base buried, a mound of earth and clods around it
  const g = new THREE.Group(), r = M.rng(seed), geo = new THREE.CylinderGeometry(.5, .82, 1.55, 4, 3).rotateY(Math.PI / 4), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + (r() - .5) * .025, p.getY(i), p.getZ(i) + (r() - .5) * .025);
  geo.computeVertexNormals(); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2.2, uv.getY(i) * .9);
  g.add(G.mesh(geo, concrete(), 0, .48, 0, 0, (r() - .5) * .3, 0));
  const mound = new THREE.SphereGeometry(1.25, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, .2, 1); g.add(G.mesh(mound, dirt(), 0, -.02, 0));
  for (let i = 0; i < 7; i++) { const a = r() * 6.28, d = .95 + r() * .5, s = .07 + r() * .09; g.add(G.mesh(new THREE.DodecahedronGeometry(s, 0), dirt(), Math.cos(a) * d, s * .5, Math.sin(a) * d, r() * 3, r() * 3, 0)); }
  return g;
}
function mkFence(z0, z1) {
  const g = new THREE.Group(), posts = [], wires = [], n = Math.round(Math.abs(z1 - z0) / 3), r = M.rng(5);
  for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n; posts.push(new THREE.CylinderGeometry(.055, .07, 1.5, 7).rotateZ((r() - .5) * .1).translate((r() - .5) * .08, .72, z)); }
  for (const y of [.55, .95, 1.32]) { const pts = []; for (let i = 0; i <= n * 2; i++) { const z = z0 + (z1 - z0) * i / (n * 2); pts.push([0, y - (i % 2 ? .05 : 0), z]); } wires.push(G.tube(pts, .012, 5)); }
  g.add(G.mesh(G.merge(posts), M.timber('#6b5238')), G.mesh(G.merge(wires), M.iron(.6))); return g;
}
function angleBeam(len) { const s = new THREE.Shape(), a = .2, th = .034; s.moveTo(0, 0); s.lineTo(a, 0); s.lineTo(a, th); s.lineTo(th, th); s.lineTo(th, a); s.lineTo(0, a); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false }); g.translate(-a / 3, 0, -len / 2); G.boxUV(g); return g; }
function mkWork(kit) {
  const g = new THREE.Group(), steel = M.memo('czBeamSteel', () => new THREE.MeshStandardMaterial({ color: new THREE.Color('#70777d'), metalness: .45, roughness: .55, envMapIntensity: .9 })), tim = M.timber('#7a5c3c');
  // two trestles with a stack of angle beams (the next hedgehogs), a crate, the tarp with tools, a lantern
  for (const x of [-.9, .9]) { g.add(G.mesh(G.boxUV(G.rbox(.12, .1, 1.5, .01)), tim, x, .72, 0)); for (const z of [-.6, .6]) for (const s of [-1, 1]) g.add(G.mesh(G.boxUV(G.rbox(.07, .8, .07, .008)), tim, x + s * .16, .37, z, 0, 0, s * -.2)); }
  const r = M.rng(11), beams = []; for (let i = 0; i < 7; i++) { const b = angleBeam(2.55); b.rotateY(Math.PI / 2); b.rotateX(-.78 + (r() - .5) * .2); b.rotateY((r() - .5) * .12); b.translate((r() - .5) * .25, .8 + Math.floor(i / 4) * .16 + (i % 4) * .012, -.5 + (i % 4) * .3 + (i > 3 ? .15 : 0)); beams.push(b); }
  g.add(G.mesh(G.merge(beams), steel));
  if (kit) { const c = kit.make.crate(); c.position.set(2.3, 0, -.5); c.rotation.y = .3; g.add(c); const c2 = kit.make.crate(); c2.scale.setScalar(.62); c2.position.set(2.45, .9, -.55); c2.rotation.y = -.2; g.add(c2);
    const tp = kit.make.tarp(); tp.position.set(-.2, .01, 1.9); tp.rotation.y = .15; g.add(tp); const ln = kit.make.lantern({ lit: false }); ln.position.set(2.2, 1.46, -.4); g.add(ln);
    const rk = kit.make.hammerRack(); rk.position.set(-2.5, 0, -.9); rk.rotation.y = .5; g.add(rk); }
  return g;
}
function mkSuitcase() {   // origin = the handle (top centre); the case hangs below it
  const g = new THREE.Group(), w = .62, h = .42, d = .2, L = leather();
  g.add(G.mesh(G.rbox(w, h, d, .03), L, 0, -h / 2 - .05, 0));
  for (const x of [-.17, .17]) g.add(G.mesh(G.rbox(.05, h + .012, d + .012, .008), M.matte('#3e2413', .6), x, -h / 2 - .05, 0));
  for (const x of [-w / 2 + .03, w / 2 - .03]) for (const y of [-.08, -h - .02]) g.add(G.mesh(new THREE.SphereGeometry(.035, 8, 6), M.brass(.3), x, y, 0));
  g.add(G.mesh(G.tube([[-.09, -.05, 0], [-.08, 0, 0], [0, .012, 0], [.08, 0, 0], [.09, -.05, 0]], .013, 6), M.matte('#3e2413', .6)));
  for (const x of [-.17, .17]) g.add(G.mesh(G.rbox(.045, .04, .02, .004), M.brass(.3), x, -.1, d / 2 + .008));
  return g;
}
function mkPiano() {   // upright piano 1.5 × 1.3 × .62 m, origin at the bottom centre, keyboard toward +Z
  const g = new THREE.Group(), wd = M.paint('#3a1d12', { rough: .22, coat: 1, deep: .9 }), iv = M.paint('#f2ecdc', { rough: .3, coat: .8, deep: .95 }), bk = M.paint('#111111', { rough: .25, coat: 1, deep: 1 });
  g.add(G.mesh(G.rbox(1.5, 1.3, .36, .025), wd, 0, .65, -.13), G.mesh(G.rbox(1.54, .06, .42, .02), wd, 0, 1.32, -.12), G.mesh(G.rbox(1.5, .1, .3, .02), wd, 0, .68, .18), G.mesh(G.rbox(1.38, .03, .2, .006), iv, 0, .745, .2));
  const keys = []; for (let i = 0; i < 20; i++) keys.push(new THREE.BoxGeometry(.03, .026, .11).translate(-.66 + i * .0695 + (i % 7 === 2 || i % 7 === 6 ? .02 : 0), .768, .16)); g.add(G.mesh(G.merge(keys), bk));
  for (const x of [-.7, .7]) g.add(G.mesh(G.rbox(.09, .66, .12, .02), wd, x, .33, .22));
  g.add(G.mesh(G.rbox(.9, .42, .02, .006), M.paint('#4a2718', { rough: .2, coat: 1, deep: .9 }), 0, 1.02, .056));
  for (const x of [-.14, .14]) g.add(G.mesh(new THREE.SphereGeometry(.03, 8, 6), M.brass(.25), x, .14, .09));
  return g;
}
function mkBalance() {   // a giant balance: an A-frame 5.6 m high, a 9 m beam, two round pans hanging on three chains each
  const g = new THREE.Group(), tim = M.timber('#7a5a38'), iron = M.iron(.4), br = M.brass(.28), PH = 5.6, HALF = 4.5, DROP = 2.5, PR = 1.75;
  for (const s of [-1, 1]) g.add(G.mesh(G.boxUV(G.rbox(.26, PH + .3, .26, .03)), tim, 0, PH / 2, s * .95, s * .17, 0, 0));
  g.add(G.mesh(G.boxUV(G.rbox(.3, .3, 2.6, .03)), tim, 0, .15, 0), G.mesh(G.boxUV(G.rbox(1.7, .22, .3, .03)), tim, 0, .11, 0), G.mesh(new THREE.CylinderGeometry(.09, .09, 1.0, 12).rotateX(Math.PI / 2), iron, 0, PH, 0));
  const beam = new THREE.Group(); beam.position.y = PH; g.add(beam);
  beam.add(G.mesh(G.rbox(HALF * 2 + .5, .24, .18, .04), br, 0, 0, 0), G.mesh(new THREE.ConeGeometry(.16, .9, 10), br, 0, .55, 0), G.mesh(new THREE.SphereGeometry(.2, 14, 10), br, 0, 0, 0));
  const pan = () => { const p = new THREE.Group(); p.add(G.mesh(G.lathe([[.01, -.16], [PR * .7, -.14], [PR, 0], [PR + .05, .02], [PR, .05], [PR * .7, -.08], [.01, -.1]], 36), br, 0, -DROP, 0));
    const ch = []; for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5; ch.push(G.tube([[0, 0, 0], [Math.cos(a) * PR * .5, -DROP * .55, Math.sin(a) * PR * .5], [Math.cos(a) * PR * .97, -DROP + .03, Math.sin(a) * PR * .97]], .03, 6)); }
    p.add(G.mesh(G.merge(ch), iron)); const load = new THREE.Group(); load.position.y = -DROP - .1; p.add(load); p.userData.load = load; return p; };
  const panL = pan(), panR = pan(); g.add(panL, panR);
  const set = ({ tilt = 0, k = 1 } = {}) => { g.visible = k > .002; g.scale.setScalar(Math.max(k, .001)); beam.rotation.z = -tilt;
    panR.position.set(HALF * Math.cos(tilt), PH - HALF * Math.sin(tilt), 0); panL.position.set(-HALF * Math.cos(tilt), PH + HALF * Math.sin(tilt), 0); };
  set({});
  return { group: g, set, panL: panL.userData.load, panR: panR.userData.load, PH, HALF, DROP, maxTilt: Math.asin((PH - DROP - .3) / HALF) };
}
function mkStake() { const g = new THREE.Group(); g.add(G.mesh(new THREE.CylinderGeometry(.022, .008, .55, 8), M.iron(.5), 0, .275, 0), G.mesh(new THREE.TorusGeometry(.04, .012, 6, 12), M.iron(.5), 0, .56, 0)); return g; }

export async function build(ctx, { parent = ctx.scene } = {}) {
  const group = new THREE.Group(); group.name = 'frontiere'; parent.add(group);
  const KIT = await ctx.optional('props/war_kit'), kit = KIT ? await KIT.build(ctx) : null;
  const barrier = mkBarrier(); barrier.group.position.set(BX, 0, 0); group.add(barrier.group);
  const hut = mkHut(); hut.position.set(BX - 1.5, 0, -5.9); hut.rotation.y = .12; group.add(hut);
  group.add(G.put(mkFence(-5.2, -70), BX, 0, 0), G.put(mkFence(5.2, 46), BX, 0, 0));
  const blocks = [[4.4, 5.3], [4.9, 8.1], [4.3, 10.9], [4.8, 13.8], [4.5, -5.2], [4.9, -8.0]]; blocks.forEach(([x, z], i) => group.add(G.put(mkBlock(3 + i * 7), x, 0, z)));
  const work = [-6.2, -6.0], wk = mkWork(kit); wk.position.set(work[0], 0, work[1]); wk.rotation.y = -.18; group.add(wk);
  const suitcase = mkSuitcase(), piano = mkPiano(), balance = mkBalance(), stake = mkStake();
  const hammer = kit ? kit.make.hammer() : new THREE.Group();
  // a boundary stone and a small stack of spare posts by the hut (life near the barrier)
  group.add(G.mesh(G.rbox(.3, .62, .3, .04), concrete(), BX - .2, .3, 5.0, 0, .3, .04)); group.add(G.mesh(G.rbox(.33, .1, .33, .03), RED(), BX - .2, .64, 5.0, 0, .3, .04));
  void BLUE; void V;
  return { group, BX, barrier, hut, blocks, work, suitcase, piano, balance, hammer, stake, kit };
}

export async function demo(ctx) {
  await import('../world/states_war.js');
  const ST = await import('./steppe.js'), W = await ST.build(ctx), sky = await (await import('../world/sky_simple.js')).build(ctx);
  ctx.setRange(.1, 6000); ctx.setState('steppe_summer', false, true); sky.set('summer'); sky.bake('steppe_summer');
  const hm = ctx.L.STATES.steppe_summer.hemi; ctx.scene.add(new THREE.HemisphereLight(hm[0], hm[1], hm[2]));
  W.set({ season: 0, t: 0 }); const F = await build(ctx); ctx.scene.add(F.balance.group); F.balance.group.position.set(3.5, 0, -10.5);
  const cams = [[-9, 1.7, 9, 6, 1.2, -1, 48], [3.5, 1.6, 6.5, 8, 1.2, -3, 44], [-9, 6, 10, -2, .6, -3, 46], [1, 1.5, 12, 4, 4, -10.5, 52]];
  return { dur: 4, update(t) { const i = Math.max(0, Math.min(3, Math.round(t))), c = cams[i]; ctx.setShadow({ cx: 0, cz: 0, half: 30 }); F.barrier.set(i === 1 ? .5 : 0); F.balance.set({ tilt: i === 3 ? F.balance.maxTilt : 0, k: 1 });
    ctx.setCam([c[0], c[1], c[2]], [c[3], c[4], c[5]], c[6]); ctx.setFocus(12, { max: 0 }); } };
}
