// props/herisson.js (episode herisson-tcheque): the Czech hedgehog, an anti-tank obstacle of three steel angle beams joined at right angles with riveted gusset plates.
// It is not fixed to the ground: whatever way it falls it rests on three beam ends and a point looks up. Drawn about 1.2× its real size (beam 2.55 m, 1.47 m high at rest).
// Units: metres. Local frame of the model: the three beams lie along X, Y and Z and cross at the origin.
//   build(ctx, { len = 2.55, leg = .2, look = 'steel' | 'jack' }) → { group, body, len, tips, R0, rest(yaw), roller(o) }
//     group  empty wrapper to place in the world; body = the model inside it (pose it with setPose)
//     tips   the six beam ends in the model frame (±len / 2 on each axis)
//     look   'steel' = riveted rusty angle beams · 'jack' = a brass toy jack (round bars with balls on the ends; the same shape, for the comparison)
//   rest(yaw) → { q: Quaternion, y } the resting pose (three ends on the ground, the +X+Y+Z octant pointing down), turned by yaw around the vertical
//   roller({ pos: [x, z], yaw, dirs: [[dx, dz] …] }) → { steps, at(k) → { q, p } }: rolling without sliding. Every step tips the hedgehog over the edge of its base
//     triangle that faces the push direction dirs[i] (a turn of 70.53° about the line through two ends on the ground). at(k): k = 0 the start pose, k = 1.0 after the
//     first roll, 2.0 after the second…; fractions are the pose during the roll (k may go slightly below 0 or stay between values: a rocking hedgehog).
//     steps[i] = { A, B (the two ends on the ground it turns about), c0, c1 (centre before / after) }.
//   place(H, { q, p }) sets H.body to a pose returned by at(k) or by rest().
//   instanced(ctx, list, o) → InstancedMesh of simplified hedgehogs (one merged geometry) for long lines: list = [{ x, z, yaw, s }].
// demo(ctx): sheet stage world/showcase.js with the hero figure for scale; t 0–3 sheet angles, 4–6 light strip; extra views: 7 a roll at half way, 8 after two rolls, 9 the brass jack.
import * as THREE from 'three';
import * as M from '../kit/mat.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ROLL = Math.acos(1 / 3);   // 70.53°: the turn from one resting face of the octahedron of the six ends to the next

const steelMat = () => M.memo('hedgehogSteel', () => { const a = M.rgb('#84888a'), b = M.rgb('#5c6062'), r1 = M.rgb('#8a4f2c'), r2 = M.rgb('#5e3320');
  const t = M.bake(512, (u, v) => { const n = M.pn(u, v, 6, 3), f = M.pn(u, v, 28, 7), g = M.pn(u, v, 3, 11), k = M.sst(.52, .7, n * .7 + g * .5 + f * .15), st = M.sst(.7, .9, M.pn(u, v, 60, 5));
    let c = M.mixc(a, b, f * .7 + .15 * g); c = M.mixc(c, M.mixc(r1, r2, f), k * .85); c = M.mul(c, 1 - .12 * st); return [c[0], c[1], c[2], n * .5 + f * .5, .46 + .4 * k]; }, { strength: 1.5, rep: [1, 1], rough: true });
  return new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, roughnessMap: t.roughnessMap, roughness: 1, metalness: .3, envMapIntensity: .8 }); });
const edgeMat = () => M.memo('hedgehogEdge', () => new THREE.MeshStandardMaterial({ color: new THREE.Color('#aeb6be'), metalness: .9, roughness: .34, envMapIntensity: 1.3 }));
const rivetMat = () => M.memo('hedgehogRivet', () => new THREE.MeshStandardMaterial({ color: new THREE.Color('#3b4148'), metalness: .7, roughness: .5 }));

// one angle beam (L profile) along +Y, centred, the corner of the L on the axis, the two legs toward +X and +Z
function angleGeo(len, leg, th) {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(leg, 0); s.lineTo(leg, th); s.lineTo(th, th); s.lineTo(th, leg); s.lineTo(0, leg); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: true, bevelThickness: .012, bevelSize: .01, bevelSegments: 2, steps: 1, curveSegments: 4 });
  g.translate(-leg * .33, -leg * .33, -len / 2); g.rotateX(-Math.PI / 2);   // the extrusion axis Z becomes Y
  const p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) + p.getZ(i)) * 1.3 + .31; uv[i * 2 + 1] = p.getY(i) * .37 + .17; }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}
function steelGeo(len, leg) {
  const th = leg * .2, o = leg * .34, parts = [], small = [];
  const beam = (rx, rz, ry, ox, oy, oz, uvo) => { const g = angleGeo(len, leg, th); g.rotateY(ry); g.rotateX(rx); g.rotateZ(rz); g.translate(ox, oy, oz);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) + uvo); parts.push(g); };
  beam(0, 0, .2, o, 0, -o, 0);                       // along Y
  beam(0, -Math.PI / 2, 1.9, 0, o, o, .37);          // along X
  beam(Math.PI / 2, 0, 3.4, -o, -o, 0, .71);         // along Z
  // gusset plates in the three coordinate planes (two each), with rivets
  const pl = leg * 2.3, pt = th * .9;
  const plate = (ax, sx) => { const g = M.G.rbox(pl, pl, pt, .006); M.G.boxUV(g); g.rotateZ(Math.PI / 4);
    if (ax === 'x') g.rotateY(Math.PI / 2); if (ax === 'y') g.rotateX(Math.PI / 2);
    const d = leg * .42 * sx; g.translate(ax === 'x' ? d : 0, ax === 'y' ? d : 0, ax === 'z' ? d : 0); parts.push(g);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, r = pl * .52, s = new THREE.SphereGeometry(leg * .075, 8, 6), u = Math.cos(a) * r, w = Math.sin(a) * r, h = d + Math.sign(d) * pt * .6;
      s.translate(ax === 'x' ? h : u, ax === 'y' ? h : ax === 'x' ? u : w, ax === 'z' ? h : w); small.push(s); } };
  plate('x', 1); plate('y', 1); plate('z', 1); plate('x', -1); plate('y', -1); plate('z', -1);
  return { main: M.G.merge(parts), rivets: M.G.merge(small) };
}
function jackGeo(len) {
  const r = len * .045, parts = [];
  for (const ax of ['x', 'y', 'z']) { const c = new THREE.CylinderGeometry(r, r, len * .92, 14); if (ax === 'x') c.rotateZ(Math.PI / 2); if (ax === 'z') c.rotateX(Math.PI / 2); parts.push(c);
    for (const s of [-1, 1]) { const b = new THREE.SphereGeometry(r * 2.3, 16, 12), d = s * (len / 2 - r * 2.3); b.translate(ax === 'x' ? d : 0, ax === 'y' ? d : 0, ax === 'z' ? d : 0); parts.push(b); } }
  const hub = new THREE.SphereGeometry(r * 1.7, 14, 10); parts.push(hub);
  return M.G.merge(parts);
}

export function rest(len, yaw = 0) {
  // the octant (1, 1, 1) points down: the ends +X, +Y, +Z stand on the ground, the centre is len / (2 √3) above it
  const q0 = new THREE.Quaternion().setFromUnitVectors(V(1, 1, 1).normalize(), V(0, -1, 0)), qy = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw);
  return { q: qy.multiply(q0), y: len / (2 * Math.sqrt(3)) };
}
export function place(H, pose) { H.body.quaternion.copy(pose.q); H.body.position.copy(pose.p); H.body.updateMatrixWorld(true); }

export function roller(len, { pos = [0, 0], yaw = 0, dirs = [] } = {}) {
  const R = rest(len, yaw), h = len / 2, TIPS = [V(h, 0, 0), V(-h, 0, 0), V(0, h, 0), V(0, -h, 0), V(0, 0, h), V(0, 0, -h)];
  let q = R.q.clone(), c = V(pos[0], R.y, pos[1]); const steps = [];
  const world = (qq, cc) => TIPS.map(t => t.clone().applyQuaternion(qq).add(cc));
  for (const d of dirs) { const dir = V(d[0], 0, d[1]).normalize(), W = world(q, c), down = W.map((p, i) => [p, i]).filter(e => e[0].y < .02);   // the three ends on the ground
    let best = null;
    for (let i = 0; i < 3; i++) { const A = down[i][0], B = down[(i + 1) % 3][0], mid = A.clone().add(B).multiplyScalar(.5), out = mid.clone().sub(V(c.x, 0, c.z)); out.y = 0; const sc = out.normalize().dot(dir);
      if (!best || sc > best.sc) best = { sc, A: A.clone(), B: B.clone(), out }; }
    // rotation axis: along the edge, signed so that a positive angle tips the centre toward `out`
    const ax = best.B.clone().sub(best.A).normalize(), test = V(c.x, c.y, c.z).sub(best.A).applyAxisAngle(ax, .1).add(best.A); if (test.clone().sub(c).dot(best.out) < 0) ax.negate();
    const qR = new THREE.Quaternion().setFromAxisAngle(ax, ROLL), c1 = c.clone().sub(best.A).applyQuaternion(qR).add(best.A), q1 = qR.clone().multiply(q);
    steps.push({ A: best.A, B: best.B, ax, q0: q.clone(), c0: c.clone(), q1, c1: c1.clone() }); q = q1; c = c1; }
  const at = k => { if (!steps.length) return { q: R.q.clone(), p: V(pos[0], R.y, pos[1]) };
    const i = Math.max(0, Math.min(steps.length - 1, Math.floor(k))), s = steps[i], u = k - i, qR = new THREE.Quaternion().setFromAxisAngle(s.ax, ROLL * u);
    return { q: qR.clone().multiply(s.q0), p: s.c0.clone().sub(s.A).applyQuaternion(qR).add(s.A) }; };
  return { steps, at, end: { q, p: c } };
}

export function build(ctx, { len = 2.55, leg = .24, look = 'steel' } = {}) {
  const group = new THREE.Group(), body = new THREE.Group(); group.add(body); group.name = 'herisson';
  if (look === 'jack') { const m = M.G.mesh(M.memo('jackGeo' + len, () => jackGeo(len)), M.brass(.24)); body.add(m); }
  else { const g = M.memo('hedgehogGeo' + len + '_' + leg, () => steelGeo(len, leg)); body.add(M.G.mesh(g.main, steelMat())); body.add(M.G.mesh(g.rivets, rivetMat())); }
  const h = len / 2, tips = [V(h, 0, 0), V(-h, 0, 0), V(0, h, 0), V(0, -h, 0), V(0, 0, h), V(0, 0, -h)];
  const R0 = rest(len, 0); body.quaternion.copy(R0.q); body.position.y = R0.y;
  return { group, body, len, tips, R0, rest: yaw => rest(len, yaw), roller: o => roller(len, o) };
}

// many simple hedgehogs in one draw call (three plain beams each); every instance rests on three ends, turned by its yaw
export function instanced(ctx, list, { len = 2.55, leg = .2 } = {}) {
  const g = M.memo('hedgehogLow' + len, () => { const parts = []; for (const ax of ['x', 'y', 'z']) { const b = M.G.rbox(leg, len, leg * .5, .012); M.G.boxUV(b); if (ax === 'x') b.rotateZ(Math.PI / 2); if (ax === 'z') b.rotateX(Math.PI / 2); parts.push(b); }
    const hub = M.G.rbox(leg * 2, leg * 2, leg * 2, .02); M.G.boxUV(hub); parts.push(hub); return M.G.merge(parts); });
  const im = new THREE.InstancedMesh(g, steelMat(), list.length); im.castShadow = im.receiveShadow = true; im.frustumCulled = false;
  const m = new THREE.Matrix4(), s = V(1, 1, 1), p = V(0, 0, 0), ZERO = new THREE.Matrix4().makeScale(1e-4, 1e-4, 1e-4);
  const R = list.map(e => rest(len, e.yaw || 0));
  const set = (i, k = 1, dy = 0) => { const e = list[i], sc = (e.s || 1) * k; if (k <= .001) { im.setMatrixAt(i, ZERO); return; } p.set(e.x, (e.y || 0) + R[i].y * sc + dy, e.z); s.setScalar(sc); m.compose(p, R[i].q, s); im.setMatrixAt(i, m); };
  for (let i = 0; i < list.length; i++) set(i, 1); im.instanceMatrix.needsUpdate = true;
  return { mesh: im, set, flush: () => { im.instanceMatrix.needsUpdate = true; }, list };
}

export async function demo(ctx) {
  const { showcase } = await import('../world/showcase.js');
  const H = build(ctx), root = new THREE.Group(); root.add(H.group);
  const J = build(ctx, { len: .9, look: 'jack' }); J.group.position.set(2.4, 0, .6); J.group.visible = false; root.add(J.group);
  const ro = H.roller({ pos: [0, 0], yaw: .4, dirs: [[-1, 0], [-1, 0]] });
  const pose = k => place(H, ro.at(k));
  return showcase(ctx, root, { state: 'steppe_summer', strip: ['yard', 'grey', 'steppe_frost'], figure: true, box: new THREE.Box3(V(-1.4, 0, -1.4), V(1.4, 1.6, 1.4)), onView: () => { pose(0); J.group.visible = false; },
    views: [{ pos: [3.2, 1.5, 5.2], look: [-.5, .8, 0], fov: 40, set: () => pose(.5) }, { pos: [3.2, 1.5, 5.2], look: [-1.5, .8, 0], fov: 40, set: () => pose(1.999) },
      { pos: [4.6, 1.2, 4.2], look: [1.4, .6, .3], fov: 36, set: () => { pose(0); J.group.visible = true; } }] });
}
