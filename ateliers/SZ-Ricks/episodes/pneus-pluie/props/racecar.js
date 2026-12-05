// props/racecar.js (episode pneus-pluie): a stylised 1960s cigar single-seater (no real make): lofted body with a cockpit well, oval nose intake, windscreen,
// roll hoop, exposed rear engine with trumpets and eight exhaust pipes into two megaphones, gearbox, tubular suspension, wire wheels with tyres from props/tyre.js.
// Units: metres. Local axes: +X forward, Y up, +Z = the car's right side; the origin is on the ground under the middle of the wheelbase.
// API: build(ctx, o) -> { group, set(s), dims, seat, grip(side), wheelC(i), tyres, head }
//   o.col body paint, o.stripe stripe colour, o.num race number, o.tyres 'slick' | 'grooved', o.seal true = white seal bands on the tyres,
//   o.wheels false = no wheels, the car sits on four axle stands (the eve in the garage), o.parent
//   set({ pos: [x, y, z], yaw, steer (rad, + = toward +Z ... the car's right), dist (m rolled, front and rear wheels), slip (extra rear wheel turns, rad),
//         roll, pitch, lift (m, body rise), shake })   yaw as the rig: 0 = facing +X, + turns toward +Z
//   seat = local ground point under the driver's hips and seat height { p: Vector3, y }: draw the driver with R6.sit(G, worldPoint, yaw, seat.y)
//   grip('L' | 'R') -> world point of the steering wheel rim for that hand · head -> local point of the driver's head (focus) · wheelC(i) -> world centre of wheel i (0 FL, 1 FR, 2 RL, 3 RR)
//   dims = { wb, front (x of the front axle), rear, half (half track), R, len }
// Demo: ?m=props/racecar (the two liveries, three views).
import * as THREE from 'three';
import * as M from '../kit/mat.js';
import { canvasTex } from '../core/util.js';
import * as TY from './tyre.js';
const { G } = M, PI = Math.PI, TAU = PI * 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// body stations: [x, half width, half height, centre y]
const ST = [[1.86, .05, .05, .35], [1.80, .12, .10, .355], [1.66, .185, .15, .36], [1.40, .245, .195, .37], [.95, .305, .235, .385], [.42, .35, .265, .40], [-.1, .37, .275, .41], [-.5, .36, .285, .42], [-.72, .31, .26, .425], [-.82, .2, .17, .43]];
const cr = (p0, p1, p2, p3, u) => .5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u);
function station(x) { let i = 0; while (i < ST.length - 2 && x < ST[i + 1][0]) i++; const a = ST[Math.max(0, i - 1)], b = ST[i], c = ST[i + 1], d = ST[Math.min(ST.length - 1, i + 2)], u = (x - b[0]) / (c[0] - b[0]);
  return [1, 2, 3].map(k => cr(a[k], b[k], c[k], d[k], Math.min(1, Math.max(0, u)))); }
export const bodyTop = x => { const [, h, y] = station(x); return y + h; };
export const bodyHalf = x => station(x)[0];
const CK = { x0: -.52, x1: .2, hw: .225, floor: .3 };   // cockpit well

function bodyGeo() {
  const NX = 64, NA = 32, pos = [], idx = [], x0 = ST[0][0], x1 = ST[ST.length - 1][0];
  for (let i = 0; i <= NX; i++) { const u = i / NX, x = x0 + (x1 - x0) * (1 - Math.pow(1 - u, 1.25)), [w, h, yc] = station(x);
    for (let j = 0; j <= NA; j++) { const a = j / NA * TAU, c = Math.cos(a), s = Math.sin(a), e = 2 / 2.5; let z = Math.sign(s) * Math.pow(Math.abs(s), e) * w, y = yc + Math.sign(c) * Math.pow(Math.abs(c), e) * h;
      const inX = M.sst(CK.x0 - .04, CK.x0 + .03, x) * (1 - M.sst(CK.x1 - .05, CK.x1 + .06, x)), inZ = 1 - M.sst(CK.hw - .035, CK.hw + .01, Math.abs(z));
      if (c > 0) y = y + (CK.floor - y) * inX * inZ;                                   // the well: the top surface drops to the seat pan
      pos.push(x, y, z); } }
  for (let i = 0; i < NX; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const numTex = (num, col = '#f3efe2', ink = '#17181c') => M.memo('pp_num' + num + col, () => canvasTex(256, 256, c => { c.clearRect(0, 0, 256, 256); c.fillStyle = col; c.beginPath(); c.arc(128, 128, 122, 0, TAU); c.fill(); c.fillStyle = ink; c.font = '900 176px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(num), 128, 140); }));

export function build(ctx, o = {}) {
  const col = o.col || '#e2ad1f', stripeC = o.stripe || '#1d4d3a', kind = o.tyres || 'slick';
  const root = new THREE.Group(); root.name = 'racecar'; (o.parent || ctx.scene).add(root);
  const body = new THREE.Group(); root.add(body);
  const paint = M.paint(col, { rough: .32, coat: .7 }), stripe = M.paint(stripeC, { rough: .4, coat: .5 }), alu = M.memo('pp_alu', () => new THREE.MeshStandardMaterial({ color: '#c9ccd0', roughness: .32, metalness: .9, envMapIntensity: 1.1 }));
  const steel = M.steel(), iron = M.iron(.5), blk = M.matte ? M.matte('#141416', .6) : iron, leather = new THREE.MeshStandardMaterial({ color: '#5b2a1e', roughness: .55 }), heat = new THREE.MeshStandardMaterial({ color: '#8d7f72', roughness: .38, metalness: .85 });
  const add = (geo, mat, par = body, cast = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; par.add(m); return m; };
  const tube = (pts, r, mat, par = body) => add(G.tube(pts, r, 6, false), mat, par);
  // ── body shell ──
  add(bodyGeo(), paint);
  { // stripe along the top of the nose (a thin lofted ribbon just above the paint) and the padded cockpit rim
    const pts = [], idx = []; for (let i = 0; i <= 30; i++) { const x = 1.78 - i / 30 * (1.78 - CK.x1 - .08), w = Math.min(.075, bodyHalf(x) * .5), y = (z => { const [bw, bh, yc] = station(x); return yc + bh * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(z) / bw, 2.5)), 1 / 2.5); }); pts.push(x, y(-w) + .007, -w, x, y(0) + .007, 0, x, y(w) + .007, w); }
    for (let i = 0; i < 30; i++) for (let j = 0; j < 2; j++) { const a = i * 3 + j, b = a + 3; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); sg.setIndex(idx); sg.computeVertexNormals(); add(sg, stripe, body, false);
    const rim = []; for (let k = 0; k < 28; k++) { const a = k / 28 * TAU, cx = (CK.x0 + CK.x1) / 2, rx = (CK.x1 - CK.x0) / 2 + .01, x = cx + Math.cos(a) * rx, z = Math.sin(a) * (CK.hw + .005) * (1 - .25 * Math.pow(Math.abs(Math.cos(a)), 3)); const [bw, bh, yc] = station(x); rim.push([x, yc + bh * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(z) / bw, 2.5)), 1 / 2.5) + .004, z]); }
    add(G.tube(rim, .02, 8, true), leather); }
  // nose intake
  add(new THREE.TorusGeometry(.085, .016, 8, 24).scale(1, .72, 1).rotateY(PI / 2).translate(1.845, .352, 0), alu);
  add(new THREE.CircleGeometry(.082, 24).scale(1, .72, 1).rotateY(PI / 2).translate(1.862, .352, 0), blk, body, false);
  // race numbers: nose top and both flanks
  { const nm = new THREE.MeshStandardMaterial({ map: numTex(o.num ?? 7), transparent: true, alphaTest: .5, roughness: .5, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    const n1 = add(new THREE.CircleGeometry(.17, 28), nm, body, false); n1.rotation.set(-PI / 2, 0, -PI / 2); n1.position.set(1.12, bodyTop(1.12) + .006, 0); n1.rotation.order = 'YXZ'; n1.rotation.set(-PI / 2 + .09, 0, 0); n1.rotateZ(-PI / 2);
    for (const s of [-1, 1]) { const n2 = add(new THREE.CircleGeometry(.16, 28), nm, body, false); n2.position.set(-.3 + .62, .4, s * (bodyHalf(.32) + .004)); n2.rotation.y = s > 0 ? 0 : PI; } }
  // windscreen (perspex arc), mirrors, filler cap, headrest fairing, roll hoop
  { const wg = new THREE.CylinderGeometry(.25, .28, .15, 20, 1, true, -1.0, 2.0).rotateY(PI / 2).translate(CK.x1 - .14, bodyTop(CK.x1) + .05, 0); const wm = M.glass ? M.glass(ctx) : new THREE.MeshStandardMaterial({ color: '#9db8c6', transparent: true, opacity: .35 }); const w = add(wg, wm, body, false); w.material.side = THREE.DoubleSide;
    for (const s of [-1, 1]) { tube([[.28, bodyTop(.28) - .03, s * .3], [.3, bodyTop(.28) + .1, s * .4]], .008, steel); add(new THREE.SphereGeometry(.034, 12, 10).scale(.55, 1, 1.25).translate(.3, bodyTop(.28) + .12, s * .41), alu); }
    add(new THREE.CylinderGeometry(.045, .05, .03, 16).translate(.62, bodyTop(.62) + .01, .12), alu);
    add(new THREE.SphereGeometry(.2, 20, 14).scale(1.5, .62, .8).translate(-.66, .66, 0), paint);
    const hoop = []; for (let k = 0; k <= 12; k++) { const a = k / 12 * PI; hoop.push([-.6, .5 + Math.sin(a) * .47, Math.cos(a) * .26]); } tube(hoop, .018, alu);
    tube([[-.6, .93, .1], [-.95, .62, .16]], .012, alu); tube([[-.6, .93, -.1], [-.95, .62, -.16]], .012, alu); }
  // seat back and steering wheel
  add(G.rbox(.07, .42, .4, .03).translate(CK.x0 + .06, .5, 0), leather).rotation.z = -.18;
  const sw = new THREE.Group(); sw.position.set(CK.x1 - .2, bodyTop(CK.x1) - .03, 0); sw.rotation.z = -.35; body.add(sw);
  { const wrim = add(new THREE.TorusGeometry(.17, .014, 8, 28).rotateY(PI / 2), M.timber('#7a4a26'), sw); void wrim; for (let i = 0; i < 3; i++) { const sp = add(G.rbox(.008, .16, .026, .003).translate(0, .085, 0), alu, sw, false); sp.rotation.x = i / 3 * TAU; } add(new THREE.CylinderGeometry(.012, .012, .3, 8).rotateZ(PI / 2).translate(.15, 0, 0), steel, sw); }
  // ── engine, gearbox, exhausts (exposed, behind the driver) ──
  add(G.rbox(.52, .3, .4, .03).translate(-1.02, .4, 0), M.memo('pp_block', () => new THREE.MeshStandardMaterial({ color: '#8f9296', roughness: .5, metalness: .7 })));
  for (const s of [-1, 1]) { add(G.rbox(.5, .08, .15, .03).translate(-1.02, .585, s * .13), alu).rotation.x = s * .32;
    for (let k = 0; k < 4; k++) add(new THREE.LatheGeometry([[.022, 0], [.024, .07], [.034, .1], [.04, .105]].map(([r, y]) => new THREE.Vector2(r, y)), 12).translate(-1.2 + k * .12, .6, s * .05), alu); }
  add(G.rbox(.5, .27, .27, .04).translate(-1.5, .37, 0), M.memo('pp_gbx', () => new THREE.MeshStandardMaterial({ color: '#a7a39a', roughness: .45, metalness: .75 })));
  add(new THREE.CylinderGeometry(.09, .12, .14, 14).rotateZ(PI / 2).translate(-1.8, .37, 0), iron);
  for (const s of [-1, 1]) { for (let k = 0; k < 4; k++) { const x = -1.2 + k * .12; tube([[x, .56, s * .2], [x - .02, .6, s * .3], [x - .12, .56, s * .37], [-1.5 - k * .02, .5 + (k % 2) * .035, s * (.36 + (k > 1 ? .035 : 0))], [-1.72, .5, s * .37]], .019, heat); }
    add(new THREE.CylinderGeometry(.05, .032, .52, 14, 1, true).rotateZ(-PI / 2).translate(-1.96, .5, s * .37), Object.assign(heat.clone(), { side: THREE.DoubleSide })); }
  for (const s of [-1, 1]) { tube([[-.74, .6, s * .2], [-1.5, .5, s * .12]], .012, iron); tube([[-.74, .22, s * .22], [-1.5, .26, s * .12]], .012, iron); }
  // oil tank and battery box on the gearbox, a fuel pipe
  add(new THREE.CylinderGeometry(.07, .07, .2, 14).translate(-1.55, .6, 0), alu); tube([[-1.55, .7, 0], [-1.3, .72, .05], [-1.05, .64, 0]], .008, new THREE.MeshStandardMaterial({ color: '#a33', roughness: .5 }));
  // ── suspension and wheels ──
  const dims = { front: 1.2, rear: -1.3, half: .69, R: .34, wb: 2.5, len: 3.9 }, RR = .355;
  const hubs = [[dims.front, .34, -dims.half], [dims.front, .34, dims.half], [dims.rear, RR, -dims.half - .02], [dims.rear, RR, dims.half + .02]];
  const tyres = [], steerG = [];
  hubs.forEach(([x, y, z], i) => { const s = Math.sign(z), front = i < 2, inner = z - s * .12;
    if (front) { tube([[x + .22, .47, s * .24], [x, y + .1, inner]], .011, steel); tube([[x - .26, .47, s * .27], [x, y + .1, inner]], .011, steel); tube([[x + .22, .25, s * .2], [x, y - .1, inner]], .012, steel); tube([[x - .26, .25, s * .24], [x, y - .1, inner]], .012, steel);
      tube([[x - .05, .5, s * .22], [x - .02, y - .08, inner - s * .03]], .022, M.paint('#b3222f', { rough: .5 })); tube([[x - .16, .36, s * .26], [x - .1, y, inner]], .008, steel); }
    else { tube([[-.6, .5, s * .34], [x, y + .11, inner]], .011, steel); tube([[-.6, .25, s * .34], [x, y - .11, inner]], .011, steel); tube([[x - .1, .28, s * .13], [x, y - .11, inner]], .013, steel); tube([[x + .12, .28, s * .13], [x, y - .11, inner]], .013, steel);
      tube([[x, y, s * .14], [x, y, inner]], .02, iron); tube([[x - .08, .62, s * .15], [x - .03, y - .07, inner - s * .02]], .024, M.paint('#b3222f', { rough: .5 })); }
    const sg = new THREE.Group(); sg.position.set(x, y, z); root.add(sg); steerG.push(sg);
    add(new THREE.CylinderGeometry(.045, .045, .14, 12).rotateX(PI / 2).translate(0, 0, -s * .07), iron, sg);
    if (o.wheels === false) { add(new THREE.CylinderGeometry(.13, .13, .05, 24).rotateX(PI / 2), iron, sg); return; }
    const t = TY.build(ctx, { kind, rear: !front, seal: !!o.seal }); if (s < 0) t.group.rotation.y = PI; sg.add(t.group); tyres.push({ ...t, s, front }); });
  if (o.wheels === false) { const wd = M.timber('#8a6a44'); for (const [x, y, z] of hubs) { const s = Math.sign(z); add(G.rbox(.3, .05, .3, .01).translate(x, .025, z - s * .25), wd, root); add(new THREE.CylinderGeometry(.025, .04, y - .12, 10).translate(x, (y - .12) / 2 + .04, z - s * .25), iron, root); add(G.rbox(.12, .03, .12, .008).translate(x, y - .07, z - s * .25), iron, root); } }
  const seat = { p: V(CK.x0 + .2, 0, 0), y: CK.floor - .02 }, head = V(CK.x0 + .22, 1.02, 0);
  const tmp = V(0, 0, 0);
  const api = { group: root, body, dims, seat, head, tyres, sw,
    set(s = {}) { if (s.pos) root.position.set(s.pos[0], s.pos[1] || 0, s.pos[2]); if (s.yaw != null) root.rotation.y = -s.yaw;
      body.rotation.x = s.roll || 0; body.rotation.z = s.pitch || 0; body.position.y = s.lift || 0;
      const st = s.steer || 0; steerG[0].rotation.y = steerG[1].rotation.y = -st; sw.rotation.x = st * 2.6;
      for (const t of tyres) t.spin(t.s * ((s.dist || 0) / t.R + (t.front ? 0 : (s.slip || 0)))); root.updateMatrixWorld(true); },
    grip(side) { const a = side === 'L' ? PI * .5 + .45 : -PI * .5 - .45; tmp.set(0, Math.cos(a) * .17, Math.sin(a) * .17); return sw.localToWorld(tmp.clone()); },
    wheelC(i) { return steerG[i].getWorldPosition(V(0, 0, 0)); },
    seatW() { return root.localToWorld(seat.p.clone()); }, headW() { return root.localToWorld(head.clone()); } };
  api.set({ pos: [0, 0, 0], yaw: 0 });
  return api;
}

export async function demo(ctx) {
  const ST_ = await import('../world/studio.js'); await ST_.build(ctx, { size: 6 });
  const a = build(ctx, { num: 7, tyres: 'grooved', seal: true }), b = build(ctx, { col: '#b3222f', stripe: '#f1ede2', num: 1, tyres: 'slick', seal: true }), c = build(ctx, { num: 7, wheels: false });
  a.set({ pos: [0, 0, 0], yaw: .5, steer: .3 }); b.set({ pos: [-.6, 0, -3.2], yaw: .5 }); c.set({ pos: [3.4, 0, -2.6], yaw: 2.2 });
  const { place } = await import('../core/cam.js');
  const views = [[4.6, 1.5, 4.4, -.2, .45, -1.2, 40], [2.6, .45, 2.2, .4, .4, 0, 34], [-3.6, 1.9, 2.6, -.4, .4, -.8, 40]];
  return { dur: 3, update(t) { place(ctx, views[Math.min(2, Math.floor(t))]); } };
}
