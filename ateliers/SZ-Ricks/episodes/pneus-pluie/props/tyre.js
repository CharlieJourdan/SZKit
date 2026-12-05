// props/tyre.js (episode pneus-pluie): a 1960s racing tyre, slick or hand-grooved, alone or on a wire wheel; the gouge that cuts the grooves and rubber curls.
// Units: metres. The wheel axis is the local Z axis, the tyre is centred on the origin (a wheel standing on the ground sits at y = R).
// API:
//   build(ctx, o) -> { group, R, w, N, U, spin(a), setCut(c), grooveAt(k, v) -> Vector3 (local point on the tread), tread }
//     o.kind   'slick' | 'grooved' (default 'slick')
//     o.rear   true = wider rear tyre (w .25, R .355); default front (w .20, R .34)
//     o.wheel  true (default) = wire wheel with rim, hub, spokes and a three-eared spinner; false = a loose tyre (open centre)
//     o.carve  true = own tread material whose grooves appear with setCut(c): c = number of finished grooves (0..N) + the progress of the next one (fraction);
//              without it a grooved tyre shows all N grooves
//     o.seal   true = a white painted seal band on both sidewalls (the stewards' mark: "you finish on the tyres you started on")
//     o.rim    rim paint colour (default polished aluminium)
//   gouge(ctx) -> Group: the hand gouge (wooden handle along +Y, the U-shaped blade tip at the origin pointing -Y)
//   curl(ctx, seed) -> Mesh: one curl of cut rubber (about 6 cm)
//   demo(ctx): ?m=props/tyre  (a slick and a grooved wheel, a loose half-cut tyre with the gouge, curls)
// The grooves are hand cuts across the tread, one per cell (N cells round the tyre), each with its own slant, length and wobble; they live in the baked colour and
// normal map of the tread, and a small shader patch keeps the not-yet-cut part of a carved tyre smooth.
import * as THREE from 'three';
import * as M from '../kit/mat.js';
const { G } = M, PI = Math.PI, TAU = PI * 2;
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const N = 28;
const RUB = [.105, .105, .112], cellOf = k => ({ slant: (hash(k * 3.7 + 1) - .5) * .5 + .32, jit: (hash(k * 9.1 + 4) - .5) * .16, v0: .05 + hash(k * 5.3) * .05, v1: .95 - hash(k * 2.9 + 7) * .05, wob: hash(k * 7.7 + 2) * TAU });
const centre = (c, v) => (v - .5) * c.slant + c.jit + .035 * Math.sin(v * 9 + c.wob);   // groove centre line inside its cell (in cells, -.5 … .5)

const treadTex = () => M.memo('pp_tread', () => M.bake(1024, (u, v) => {
  const x = u * N, k = Math.floor(x) % N, c = cellOf(k), fu = x - Math.floor(x) - .5, d = Math.abs(fu - centre(c, v)), hw = .19, edge = .27;
  const inV = M.sst(c.v0 - .012, c.v0 + .012, v) * (1 - M.sst(c.v1 - .012, c.v1 + .012, v));
  const g = (1 - M.sst(hw * .55, hw, d)) * inV, e = (1 - M.sst(hw, edge, d)) * inV * (1 - g), n = M.fbm(u * 240, v * 30, 3);
  const base = .9 + .2 * n, fresh = .5 + .5 * M.vnoise(u * 900, v * 60);
  const col = RUB.map((r, i) => r * base * (1 - g * .93) + e * (.16 + .1 * fresh) * (i === 2 ? 1.05 : 1));
  return [col[0], col[1], col[2], 1 - g * .95 - e * .08 + n * .03, .78 - g * .1 + e * .1];
}, { strength: 5, rough: true }));

function treadMat(kind, carve) {
  const mk = () => {
    if (kind !== 'grooved') return new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(RUB[0] * .9, RUB[1] * .9, RUB[2] * .9, THREE.SRGBColorSpace), roughness: .42, metalness: 0, envMapIntensity: 1.0 });   // slick: smooth, a soft sheen ("smooth as a bowling ball")
    const t = treadTex(), m = new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, roughnessMap: t.roughnessMap, roughness: 1, normalScale: new THREE.Vector2(1.6, 1.6), envMapIntensity: .8 });
    m.userData.U = { uCut: { value: N } };
    m.onBeforeCompile = sh => { sh.uniforms.uCut = m.userData.U.uCut;
      sh.fragmentShader = sh.fragmentShader.replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\nuniform float uCut;\nfloat ppCut() { float cell = floor(vMapUv.x * ' + N + '.0); float done = floor(uCut); return cell < done ? 1.0 : (cell == done ? step(vMapUv.y, fract(uCut)) : 0.0); }')
        .replace('#include <map_fragment>', '#include <map_fragment>\n  float ppK = ppCut(); diffuseColor.rgb = mix(vec3(' + RUB.map(r => (Math.pow(r * .9, 2.2)).toFixed(4)).join(', ') + '), diffuseColor.rgb, ppK);')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n  normal = normalize(mix(nonPerturbedNormal, normal, ppK));')
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = mix(0.42, roughnessFactor, ppK);'); };
    m.customProgramCacheKey = () => 'pp_tread';
    return m; };
  return carve ? mk() : M.memo('pp_treadmat_' + kind, mk);
}
const rubber = () => M.memo('pp_rubber', () => new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(RUB[0] * .8, RUB[1] * .8, RUB[2] * .8, THREE.SRGBColorSpace), roughness: .7, envMapIntensity: .7 }));
const sealMat = () => M.memo('pp_seal', () => new THREE.MeshStandardMaterial({ color: '#efece2', roughness: .6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));

export function build(ctx, o = {}) {
  const kind = o.kind || 'slick', rear = !!o.rear, R = rear ? .355 : .34, w = rear ? .25 : .20, rb = .205, hw = w / 2;
  const g = new THREE.Group(); g.name = 'tyre_' + kind;
  const spinG = new THREE.Group(); g.add(spinG);
  const add = (geo, mat, cast = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; spinG.add(m); return m; };
  // carcass: bead → flat sidewall band → round shoulder (a lathe round the axis); the tread band is its own cylinder so its UVs run round the tyre
  const side = [[rb, -hw * .72], [rb + .012, -hw * .9], [rb + .04, -hw], [R - .05, -hw], [R - .022, -hw * .93], [R - .006, -hw * .8], [R, -hw * .76]];
  const prof = [...side, ...side.slice().reverse().map(([r, a]) => [r, -a]), [rb, hw * .72], [rb - .004, 0], [rb, -hw * .72]].map(([r, a]) => new THREE.Vector2(r, a));
  add(new THREE.LatheGeometry(prof, 72).rotateX(PI / 2), rubber());
  for (const s of [-1, 1]) for (const rr of [rb + .055, R - .062]) add(new THREE.TorusGeometry(rr, .0035, 5, 72).translate(0, 0, s * (hw + .0005)), rubber(), false);   // moulded rings on the sidewall
  const mat = treadMat(kind, o.carve), tg = new THREE.CylinderGeometry(R + .0008, R + .0008, w * .78, 96, 1, true).rotateX(PI / 2);
  const tread = add(tg, mat);
  const seals = []; if (o.seal) for (const s of [-1, 1]) for (const a0 of [.35, .35 + PI]) seals.push(add(new THREE.RingGeometry(rb + .05, R - .058, 20, 1, a0, .62).translate(0, 0, hw + .0012).rotateY(s < 0 ? PI : 0), sealMat(), false));
  if (o.wheel !== false) {
    const alu = M.memo('pp_alu', () => new THREE.MeshStandardMaterial({ color: '#c9ccd0', roughness: .32, metalness: .9, envMapIntensity: 1.1 })), rimM = o.rim ? M.paint(o.rim, { rough: .4, coat: .5 }) : alu;
    const steel = M.steel ? M.steel() : alu, dark = M.iron ? M.iron(.5) : alu;
    const rp = [[rb - .004, -hw * .74], [rb + .014, -hw * .78], [rb + .016, -hw * .7], [rb - .022, -hw * .5], [rb - .03, 0], [rb - .022, hw * .5], [rb + .016, hw * .7], [rb + .014, hw * .78], [rb - .004, hw * .74], [rb - .034, hw * .45], [rb - .042, 0], [rb - .034, -hw * .45], [rb - .004, -hw * .74]].map(([r, a]) => new THREE.Vector2(r, a));
    add(new THREE.LatheGeometry(rp, 48).rotateX(PI / 2), rimM);
    add(new THREE.CylinderGeometry(.052, .06, w * .9, 20).rotateX(PI / 2), dark);                                   // hub barrel
    add(new THREE.CylinderGeometry(.13, .13, .05, 28).rotateX(PI / 2).translate(0, 0, -hw * .55), dark);            // brake drum on the inner side
    const sp = []; for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, out = i % 2 ? 1 : -1, a2 = a + (i % 4 < 2 ? .5 : -.5);   // laced wire spokes, alternating flanges and directions
      const p0 = new THREE.Vector3(Math.cos(a) * .056, Math.sin(a) * .056, out * hw * .5), p1 = new THREE.Vector3(Math.cos(a2) * (rb - .03), Math.sin(a2) * (rb - .03), out * hw * .12), d = p1.clone().sub(p0);
      const c = new THREE.CylinderGeometry(.0021, .0021, d.length(), 4, 1); c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); c.translate(...p0.clone().addScaledVector(d, .5).toArray()); sp.push(c); }
    add(G.merge(sp), steel, false);
    const cap = add(new THREE.CylinderGeometry(.034, .046, .05, 16).rotateX(PI / 2).translate(0, 0, hw * .62), alu);   // knock-off spinner with three ears, on the outer side (+Z)
    for (let i = 0; i < 3; i++) { const e = add(G.rbox(.07, .022, .02, .006).translate(.055, 0, hw * .62 + .012), alu, false); e.rotation.z = i / 3 * TAU; }
    void cap;
  }
  const api = { group: g, R, w, N, tread, U: mat.userData.U || null,
    spin(a) { spinG.rotation.z = -a; },                                              // a > 0 = rolling toward +X when the wheel's outer side faces +Z
    seal(on) { for (const m of seals) m.visible = !!on; },
    setCut(c) { if (mat.userData.U) mat.userData.U.uCut.value = c; },
    grooveAt(k, v) { const c = cellOf(((k % N) + N) % N), u = (k + .5 + centre(c, v)) / N, a = u * TAU;   // cylinder u = 0 at the bottom, running toward +X, then the top (after its rotateX)
      return api._fix(new THREE.Vector3(Math.sin(a) * (R + .001), -Math.cos(a) * (R + .001), (v - .5) * w * .78)); },
    aim(c, beta) { api.spin(beta - PI + TAU * (Math.floor(c) + .5) / N); },   // turn the tyre so the groove being cut sits at angle beta from the top toward local +X
    _fix(p) { return p.applyQuaternion(spinG.quaternion); } };
  return api;
}

// hand gouge: turned beech handle, brass ferrule, a U-shaped steel blade; the cutting tip is at the origin, the tool points along +Y
export function gouge(ctx) {
  const g = new THREE.Group(); g.name = 'gouge';
  const wood = M.timber('#a8713c'), steel = M.steel ? M.steel() : new THREE.MeshStandardMaterial({ color: '#b9bcc2', metalness: .9, roughness: .3 }), brass = M.brass ? M.brass(.25) : steel;
  const add = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; g.add(m); return m; };
  add(new THREE.LatheGeometry([[0, .13], [.012, .13], [.015, .15], [.019, .19], [.021, .23], [.018, .262], [.011, .272], [0, .274]].map(([r, y]) => new THREE.Vector2(r, y)), 14), wood);
  add(new THREE.CylinderGeometry(.0135, .0135, .022, 12).translate(0, .14, 0), brass);
  add(new THREE.CylinderGeometry(.011, .011, .135, 12, 1, true, -1.15, 2.3).translate(0, .0675, .004), Object.assign(steel.clone(), { side: THREE.DoubleSide }));
  return g;
}
// a curl of cut rubber: a short helix ribbon
export function curl(ctx, seed = 1) {
  const pts = [], turns = 1.4 + hash(seed) * 1.2, r = .009 + hash(seed * 3.1) * .006, L = .035 + hash(seed * 5.7) * .04;
  for (let i = 0; i <= 22; i++) { const u = i / 22, a = u * turns * TAU; pts.push([Math.cos(a) * r * (1 - u * .3), u * L, Math.sin(a) * r * (1 - u * .3)]); }
  const m = new THREE.Mesh(G.tube(pts, .0026, 5, false), rubber()); m.castShadow = true; return m;
}

export async function demo(ctx) {
  const ST = await import('../world/studio.js'); await ST.build(ctx, { size: 2 });
  const a = build(ctx, { kind: 'slick', seal: true }), b = build(ctx, { kind: 'grooved', seal: true }), c = build(ctx, { kind: 'grooved', carve: true, wheel: false }), d = build(ctx, { kind: 'grooved', rear: true });
  a.group.position.set(-.85, a.R, 0); b.group.position.set(0, b.R, 0); d.group.position.set(.9, d.R, 0); c.group.position.set(.1, c.R, 1.0); c.group.rotation.y = .5; c.setCut(12.6);
  for (const t of [a, b, c, d]) ctx.scene.add(t.group);
  const gg = gouge(ctx); gg.position.copy(c.group.localToWorld(c.grooveAt(12, .6))); gg.rotation.set(.9, 0, -.5); ctx.scene.add(gg);
  for (let i = 0; i < 9; i++) { const q = curl(ctx, i + 1); q.position.set(-.4 + hash(i) * .9, .012, .75 + hash(i * 2.3) * .5); q.rotation.set(PI / 2, hash(i * 4.1) * 6, hash(i) * 3); ctx.scene.add(q); }
  const { place } = await import('../core/cam.js');
  const views = [[2.6, 1.0, 2.6, 0, .3, .3, 34], [1.5, .55, .75, 0, .36, .1, 30], [1.15, .7, 1.7, .1, .45, 1.0, 30]];
  return { dur: 3, update(t) { const v = views[Math.min(2, Math.floor(t))]; place(ctx, v); a.spin(t); if (ctx.setFocus) ctx.setFocus(0, 0); } };
}
