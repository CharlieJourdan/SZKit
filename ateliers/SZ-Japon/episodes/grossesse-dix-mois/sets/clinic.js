// sets/clinic.js: a Japanese doctor's consulting room, bright and clean, the +Z side open to the camera. The proof of the film hangs on the back wall: a wooden-framed magnetic board
//   with 40 pink cubes in 10 rows of 4 (Japan: ten "months" of four weeks) and 40 blue cubes in 9 calendar-month rows (4, 4, 5, 4, 4, 5, 4, 5, 5), a flag over each half, a tag "40".
//   Room: pale mint walls over a wooden dado, a mint / cream linoleum floor with a soft planar reflection, a board ceiling with two lamps; under the board the doctor's step, a sideboard
//   with binders and a white cabinet with jars; left: a window with a blind, the desk with a lamp, a stool, a height chart, a coat stand; right: the examination couch with its paper roll,
//   the ultrasound machine (dark screen, grey fan), a two-leaf sliding door with frosted glass (the 'clinic' sun falls through it in a band across the floor, x −1.1…1.8, z −0.4…1.3), the wall calendar (props/calendar.js).
// Units: metres, Y up. Local frame: x −3…3, back wall z = −2, open side z = +2 (floor, ceiling and side walls continue to z = 6 behind the cameras), floor y = 0, ceiling 2.9. World = ORIGIN + local.
// API
//   build(ctx, o) → { group, state(), update(t), set({ pink, blue, numsPink, numsBlue, cross }), anchors, at(x, y, z), cubeAt(side, i), rowAt(side, r) }     o: the same keys as set() (default: everything shown, cross 0)
//     state()            ctx.setState('clinic') + the room environment light + a room-sized shadow box + the floor reflection. Call it again after any other ctx.setState.
//     update(t)          a slow breathing of the lamps and the screen (pure function of t)
//     set({ pink })      0…40: the first n pink cubes are on the board; the fractional part = the next cube flying in from the left with a small overshoot (pure function of the value)
//     set({ blue })      0…40, the same for the blue cubes (rows of 4, 4, 5, 4, 4, 5, 4, 5, 5)
//     set({ numsPink })  0…10 row numbers left of the pink rows (fraction = the next number popping in); set({ numsBlue }) 0…9. The last number of each side (10, 9) is 1.6× bigger.
//     set({ cross })     0…1 the red cross on the wall calendar (anchors.wallCal.calendar.set does the rest: n, flip, glow)
//     cubeAt('pink' | 'blue', i) → WORLD centre of cube i (0…39) at rest; rowAt(side, r) → { y (world), n (cubes in the row), first (index of its first cube), num [x, y, z] (world centre of its number) }
//     anchors (WORLD)    doctor [x, y, z] (on the step, 0.25 m above the floor, in front of the board's centre) · stepTop (= doctor) · momL, momR [x, 0, z] (2.6 m in front of the board, backs to the camera)
//                        board { c [x, y, z] (centre of the face), w 3.6, h 2.2, tag [x, y, z] (the "40" tag), face (world z of the board face), halfL / halfR [x, y, z] (centres of the two cube fields) }
//                        wallCal { c [x, y, z] (centre of the calendar's back), normal [0, 0, 1], calendar (the props/calendar.js object) } · door [x, 0, z] (inside, in front of the sliding door) ·
//                        desk, couch, ultrasound, window [x, y, z] · floorY · cam: { doctor, board, wide } each [x, y, z, tx, ty, tz, fov]
//   demo(ctx): three 9:16 views, t = 0 doctor medium · 1 board, left half (cubes and numbers mid-way: a cube in flight) · 2 wide (everything shown).
//     ?clp= ?clb= ?clnp= ?clnb= ?clx= override pink, blue, numsPink, numsBlue, cross in all views · ?clfig=1 placeholder figures (1.8 m, 0.52 m head) at doctor, momL, momR (scale check only)
// The wide camera is tilted down to [0, 1.25, 5.4] → [0, 1.30, −2] (brief: → 1.75) so that every cube and row number lies above 58 % of the frame height (caption band 62–76 %).
// Parts: sets/clinic_kit.js (textures, furniture), sets/two_rooms_kit.js (collector, base materials, plant, mug, books). Post and exposure are never touched. Seeded, no Math.random.
import * as THREE from 'three';
import * as M from '../kit/mat.js';
import * as LT from '../kit/letter.js';
import * as LG from '../kit/light.js';
import * as CAL from '../props/calendar.js';
import * as P from './two_rooms_kit.js';
import * as Q from './clinic_kit.js';
const { G, rng } = M, { PI, TAU, C, tn } = P;

export const ORIGIN = new THREE.Vector3(0, 0, -9000);
export const DIM = { x: 3, zb: -2, zf: 2, zEnd: 6, h: 2.9, t: .2, dado: .92, win: { z0: -1.3, z1: .3, y0: .95, y1: 2.15 }, door: { z0: .2, z1: 1.6, h: 2.05 }, board: { c: [0, 1.75], w: 3.6, h: 2.2 }, step: { z: -1.55, w: .9, d: .6, h: .25 }, cal: [2.5, 1.75] };
// the board's layout (local metres): cube size, row pitch, top row, columns, number columns
export const BOARD = { cube: .13, pitch: .15, top: 2.36, pinkX: [-1.05, -.84, -.63, -.42], blueX: [.63, .84, 1.05, 1.26, 1.47], blueRows: [4, 4, 5, 4, 4, 5, 4, 5, 5], numPinkX: -1.29, numBlueX: .40, numCap: .105, big: 1.6, tag: [0, 2.62], flags: [-.87, .87] };
export const CAMS = { doctor: [.5, 1.35, 3.0, 0, 1.6, -1.6, 42], board: [-.9, 1.7, 1.6, -.9, 1.9, -2, 40], wide: [0, 1.25, 5.4, 0, 1.3, -2, 44] };
const X = DIM.x, ZB = DIM.zb, ZE = DIM.zEnd, H = DIM.h, T = DIM.t, W = DIM.win, DR = DIM.door;
const cl = x => Math.min(1, Math.max(0, x)), sst = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, backOut = (p, c1 = 1.1) => 1 + (c1 + 1) * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);

// environment light of the room: a soft box, the window side (−X) and the ceiling brightest, the camera side darkest; a bright window patch on −X
function roomEnv(ctx) {
  const es = new THREE.Scene(), bm = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), side: THREE.BackSide });
  const box = new THREE.Mesh(new THREE.BoxGeometry(6, 2.9, 6), [bm(.84, .86, .82), bm(1.02, 1.08, 1.04), bm(1.22, 1.22, 1.16), bm(.60, .66, .62), bm(.66, .68, .66), bm(.98, 1.02, .98)]);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 7.4, 8) })); win.rotation.y = PI / 2; win.position.set(-2.99, .1, -.5); es.add(box, win);
  const t = ctx.pmrem.fromScene(es, 0, .05, 50).texture; box.geometry.dispose(); win.geometry.dispose(); return t;
}

export async function build(ctx, o = {}) {
  const T0 = performance.now(), g = new THREE.Group(); g.name = 'clinic'; g.position.copy(ORIGIN); ctx.scene.add(g);
  let ML = null; for (const p of ['../../../engine/materials/lib.js', '../materials/lib.js']) { try { ML = await import(p); break; } catch (e) { ML = null; } }
  await Q.font();
  const MT = P.mats(ctx, ML), K = P.kit(), R = rng(909);
  if (ML && ML.fine_grain_wood) { const vc = (name, m) => { const c = m.clone(); c.vertexColors = true; c.name = name; return c; }; MT.wood = vc('wood', ML.fine_grain_wood({ col: '#f1e4d2', tile: .7, rough: .5 })); MT.timber = vc('timber', ML.fine_grain_wood({ col: '#f1e4d2', tile: .9, rough: .46 })); }
  const std = (name, p) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0, ...p }); m.name = name; return m; };
  MT.glow = std('glow', { roughness: .9, emissive: C('#f4f8ff'), emissiveIntensity: 1.5 }); MT.warm = std('warm', { roughness: .9, emissive: C('#ffd9a0'), emissiveIntensity: 1.8 });
  MT.blind = std('blind', { roughness: .6, side: THREE.DoubleSide, emissive: C('#f6fbff'), emissiveIntensity: .3 }); MT.white = std('white', { roughness: .34, envMapIntensity: .9 });
  const pic = (map, w, h, x, y, z, ry = 0, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map, roughness: .8, envMapIntensity: .6 })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0, 'YXZ'); m.receiveShadow = true; g.add(m); return m; };
  const MINT = '#cde2d6', MINTl = '#e2eee6', MINTd = '#b9d4c6', OAK = '#c79a66', OAKd = '#a87c4e', OAKl = '#dab582';

  // ═══ shell ═══════════════════════════════════════════════════════════════════════════════════════════════════════════
  // floor: linoleum tiles with a soft planar reflection (pattern of sets/kitchen.js)
  const lt = Q.linoTex(), floorM = new THREE.MeshStandardMaterial({ map: lt.map, normalMap: lt.normalMap, roughnessMap: lt.roughnessMap, roughness: 1, metalness: 0, envMapIntensity: .8 });
  const fg = new THREE.PlaneGeometry(2 * (X + T), ZE - ZB + T).rotateX(-PI / 2).translate(0, 0, (ZE + ZB - T) / 2);
  { const p = fg.attributes.position, uv = fg.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getZ(i) + .25); }
  const FU = { tRefl: { value: ctx.reflector.texture }, uReflM: { value: new THREE.Matrix4() }, uReflOn: { value: 0 } };
  floorM.onBeforeCompile = sh => { Object.assign(sh.uniforms, FU);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec4 vCR; uniform mat4 uReflM;').replace('#include <project_vertex>', '#include <project_vertex>\nvCR = uReflM * vec4(transformed, 1.);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vCR; uniform sampler2D tRefl; uniform float uReflOn;')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectSpecular *= 1. - .7 * uReflOn;')
      .replace('#include <opaque_fragment>', `{ float cNV = clamp(dot(normal, normalize(vViewPosition)), 0., 1.); vec2 cuv = vCR.xy / vCR.w + (normal.xy - normalize(vNormal).xy) * .2; vec3 cr = vec3(0.); float cw = 0.;
        float cj = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5;
        for (int i = -6; i <= 6; i++) { float fi = (float(i) + cj) / 6., w = exp(-fi * fi * 2.2); cr += min(texture2D(tRefl, cuv + vec2(0., fi * .03)).rgb, vec3(6.)) * w; cw += w; }
        float cF = (.05 + .6 * pow(1. - cNV, 3.6)) * (1. - smoothstep(.3, .62, roughnessFactor)) * uReflOn;
        outgoingLight = outgoingLight * (1. - .55 * cF) + cr / cw * cF; }
      #include <opaque_fragment>`); };
  floorM.customProgramCacheKey = () => 'clinicFloor';
  const floor = new THREE.Mesh(fg, floorM); floor.receiveShadow = true; floor.name = 'cl_floor'; g.add(floor);
  floor.onBeforeRender = () => { FU.uReflM.value.multiplyMatrices(ctx.reflector.textureMatrix, floor.matrixWorld); };
  const plane = { y: () => ORIGIN.y, hide: [floor] }, refl = on => { const L = ctx.reflector.planes, i = L.indexOf(plane); if (on && i < 0) L.unshift(plane); if (!on && i >= 0) L.splice(i, 1); FU.uReflOn.value = on ? 1 : 0; };
  ctx.onState.push(n => refl(n === 'clinic'));
  K.b(MT.concrete, -X - T, X + T, -.3, -.004, ZB - T, ZE, '#a9a39a', .004);
  // back wall (mint plaster), ceiling (white boards with battens), cornice, the closing wall behind the cameras
  K.b(MT.plaster, -X - T, X + T, 0, 2.42, ZB - T, ZB, MINT, .003); K.b(MT.plaster, -X - T, X + T, 2.42, H, ZB - T, ZB, MINTl, .003); K.b(MT.plaster, -X - T, X + T, 0, H, ZE, ZE + T, MINTd, .003);
  K.b(MT.plaster, -X - T, X + T, H, H + .12, ZB - T, ZE + T, '#f3f1e8', .003);
  for (let z = -1.4; z < ZE; z += .6) K.b(MT.flat, -X, X, H - .014, H, z - .014, z + .014, '#dedccf', .003); for (let x = -2.4; x < X; x += 1.2) K.b(MT.flat, x - .014, x + .014, H - .016, H, ZB, ZE, '#d6d4c6', .003);
  K.b(MT.wood, -X, X, H - .07, H, ZB, ZB + .03, '#efe6d2', .008);
  // back wall dado: vertical oak boards with battens, skirting, a cap rail left and right of the board (the board hangs in front of the boards), a picture rail up high
  K.b(MT.wood, -X, X, .08, .64, ZB, ZB + .02, OAK, .003); for (const s of [-1, 1]) K.b(MT.wood, s > 0 ? 1.81 : -X, s > 0 ? X : -1.81, .64, DIM.dado, ZB, ZB + .02, OAK, .003);
  for (let i = 0, x = -2.75; x < X; x += .5, i++) K.b(MT.timber, x - .022, x + .022, .08, Math.abs(x) < 1.8 ? .64 : DIM.dado, ZB + .02, ZB + .032, tn(OAKd, .95 + (i % 3) * .06), .005);
  K.b(MT.wood, -X, X, 0, .085, ZB, ZB + .034, tn(OAKd, .82), .006);
  for (const s of [-1, 1]) { K.b(MT.timber, s > 0 ? 1.81 : -X, s > 0 ? X : -1.81, DIM.dado, DIM.dado + .05, ZB, ZB + .045, OAKl, .008); K.b(MT.timber, s > 0 ? 1.81 : -X, s > 0 ? X : -1.81, 2.42, 2.46, ZB, ZB + .02, OAKl, .005); }
  // side walls in their own frames: kl (left wall, x' = −z, z' = x + 3), kr (right wall, x' = z, z' = 3 − x); both with dado, skirting, cap rail and picture rail
  const kl = K.sub(-X, 0, 0, PI / 2), kr = K.sub(X, 0, 0, -PI / 2), wl = [-W.z1, -W.z0];
  const sideWall = (k, a, b, open, oy0, oy1) => { const wall = (x0, x1, y0, y1) => { if (y1 <= 2.42) k.b(MT.plaster, x0, x1, y0, y1, -T, 0, MINT, .0015); else if (y0 >= 2.42) k.b(MT.plaster, x0, x1, y0, y1, -T, 0, MINTl, .0015); else { k.b(MT.plaster, x0, x1, y0, 2.42, -T, 0, MINT, .0015); k.b(MT.plaster, x0, x1, 2.42, y1, -T, 0, MINTl, .0015); } };
    wall(a, open[0], 0, H); wall(open[1], b, 0, H); if (oy0 > 0) wall(open[0], open[1], 0, oy0); wall(open[0], open[1], oy1, H);
    for (const [x0, x1] of [[a + T, open[0]], [open[1], b - T]]) { k.b(MT.wood, x0, x1, .08, DIM.dado, 0, .02, OAK, .003); k.b(MT.wood, x0, x1, 0, .085, 0, .034, tn(OAKd, .82), .006); k.b(MT.timber, x0, x1, DIM.dado, DIM.dado + .05, 0, .045, OAKl, .008); k.b(MT.timber, x0, x1, 2.42, 2.46, 0, .02, OAKl, .005);
      for (let i = 0, x = Math.ceil(x0 / .5) * .5 + .25; x < x1 - .05; x += .5, i++) k.b(MT.timber, x - .022, x + .022, .08, DIM.dado, .02, .032, tn(OAKd, .95 + (i % 3) * .06), .005); }
    if (oy0 > 0) { k.b(MT.wood, open[0], open[1], .08, oy0 - .06, 0, .02, OAK, .003); k.b(MT.wood, open[0], open[1], 0, .085, 0, .034, tn(OAKd, .82), .006); } };
  sideWall(kl, -ZE - T, -ZB + T, wl, W.y0, W.y1); sideWall(kr, ZB - T, ZE + T, [DR.z0, DR.z1], 0, DR.h);

  // ═══ the window (left wall): casing, sill, sash bars, a blind with open slats, the garden behind ═══════════════════════
  { const [a, b] = wl, y0 = W.y0, y1 = W.y1, c = '#f1ede2'; kl.b(MT.gloss, a - .07, a, y0 - .04, y1 + .07, -.02, .035, c, .008); kl.b(MT.gloss, b, b + .07, y0 - .04, y1 + .07, -.02, .035, c, .008); kl.b(MT.gloss, a - .07, b + .07, y1, y1 + .07, -.02, .04, c, .008);
    kl.b(MT.gloss, a - .1, b + .1, y0 - .05, y0, -T, .11, c, .01); kl.b(MT.gloss, a - .07, b + .07, y0 - .12, y0 - .05, -.01, .03, tn(c, .93), .008);
    for (const [x0, x1, e, f] of [[a, a + .04, y0, y1], [b - .04, b, y0, y1], [a, b, y1 - .04, y1], [a, b, y0, y0 + .04], [(a + b) / 2 - .02, (a + b) / 2 + .02, y0, y1], [a, b, (y0 + y1) / 2 + .2, (y0 + y1) / 2 + .23]]) kl.b(MT.gloss, x0, x1, e, f, -.16, -.12, tn(c, .96), .005);
    for (const [x0, x1, e, f] of [[a, a + .012, y0, y1], [b - .012, b, y0, y1], [a, b, y1 - .012, y1]]) kl.b(MT.gloss, x0, x1, e, f, -T, -.02, c, .003);
    kl.b(MT.gloss, a + .01, b - .01, y1 - .06, y1 - .015, -.1, -.04, '#e6e2d6', .006); for (let i = 0; i < 22; i++) kl.add(MT.blind, G.rbox(b - a - .05, .003, .034, .0012, 1).rotateX(.62).translate((a + b) / 2, y1 - .09 - i * .036, -.07), i % 2 ? '#f1eee4' : '#e6e2d6');
    kl.b(MT.gloss, a + .015, b - .015, y1 - .09 - 22 * .036 - .012, y1 - .09 - 22 * .036 + .006, -.085, -.055, '#e6e2d6', .005); for (const dx of [.3, -.3]) kl.cyl(MT.flat, .002, .002, .85, (a + b) / 2 + dx, y1 - .5, -.07, '#d9d5c8', 'y', 5);
    if (MT.glass) { const gl = new THREE.Mesh(new THREE.PlaneGeometry(b - a, y1 - y0), MT.glass); gl.rotation.y = PI / 2; gl.position.set(-X - .14, (y0 + y1) / 2, (W.z0 + W.z1) / 2); gl.renderOrder = 2; g.add(gl); }
    const v = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.1), new THREE.MeshBasicMaterial({ map: Q.viewTex(), color: new THREE.Color(1.5, 1.5, 1.5) })); v.rotation.y = PI / 2; v.position.set(-X - 1.3, 1.6, (W.z0 + W.z1) / 2); g.add(v);
    for (const [e, f, z0, z1] of [[0, 3.2, W.z0 - 2.4, W.z0 - 2.3], [0, 3.2, W.z1 + 2.3, W.z1 + 2.4], [3.1, 3.2, W.z0 - 2.4, W.z1 + 2.4], [0, .1, W.z0 - 2.4, W.z1 + 2.4]]) K.b(MT.flat, -X - 1.32, -X - T, e, f, z0, z1, '#cfe0ea', .003);
    // on the sill: a small plant and a jar
    P.plant(kl.sub(a + .3, y0, .03), MT, { h: .26, r: .06, seed: 6, pot: '#e9e2d0' }); kl.lathe(MT.gloss, [[0, 0], [.03, 0], [.04, .05], [.03, .1], [0, .1]], b - .3, y0, .04, '#4a7f9a', 16); }

  // ═══ the sliding door (right wall): casing, a top rail with rollers, the leaf (oak frame, frosted glass with bars, a lower panel, a recessed pull) ═══
  { const a = DR.z0, b = DR.z1, hh = DR.h, c = OAKd, mid = (a + b) / 2; kr.b(MT.timber, a - .08, a, 0, hh + .08, -T, .03, c, .008); kr.b(MT.timber, b, b + .08, 0, hh + .08, -T, .03, c, .008); kr.b(MT.timber, a - .08, b + .08, hh, hh + .08, -T, .03, c, .008);
    kr.b(MT.metal, a - .1, b + .1, hh + .1, hh + .14, .0, .05, '#b9bcc0', .006); for (const x of [a + .15, mid - .15, mid + .15, b - .15]) kr.cyl(MT.metal, .022, .022, .02, x, hh + .085, .04, '#8a9096', 'z', 12);
    kr.b(MT.wood, a, b, -.004, .012, -T, .0, tn(OAKd, .8), .003);
    const gm = new THREE.MeshStandardMaterial({ color: C('#f4f1e6'), roughness: .9, emissive: C('#fff3da'), emissiveIntensity: 1.25 });
    [[a, mid + .03, -.1], [mid - .03, b, -.145]].forEach(([x0, x1, zc], li) => { const z0 = zc - .02, z1 = zc + .02;
      for (const [u0, u1, e, f] of [[x0, x0 + .07, 0, hh], [x1 - .07, x1, 0, hh], [x0, x1, hh - .1, hh], [x0, x1, 0, .14], [x0, x1, .5, .58], [x0, x1, 1.26, 1.29]]) kr.b(MT.timber, u0, u1, e, f, z0, z1, tn(OAK, li ? .94 : 1.02), .006);
      kr.b(MT.wood, x0 + .07, x1 - .07, .14, .5, z0 + .01, z1 - .01, tn(OAK, .88), .004); kr.b(MT.metal, li ? x0 + .02 : x1 - .05, li ? x0 + .05 : x1 - .02, .95, 1.13, z1, z1 + .006, '#8a9096', .003);
      const gl = new THREE.Mesh(G.rbox(.012, hh - .68, x1 - x0 - .14, .003, 1), gm); gl.position.set(X - zc, (.58 + hh - .1) / 2, (x0 + x1) / 2); gl.castShadow = false; gl.name = 'cl_doorglass' + li; g.add(gl); });
    kr.b(MT.cloth, a - .02, b + .02, 0, .012, .0, .5, '#6f8f84', .005); }

  // ═══ the board ═══════════════════════════════════════════════════════════════════════════════════════════════════════
  const B = BOARD, [bcx, bcy] = DIM.board.c, bw = DIM.board.w / 2, bh = DIM.board.h / 2, ZF = ZB + .028, f = .062;
  K.b(MT.white, -bw + .03, bw - .03, bcy - bh + .03, bcy + bh - .03, ZB, ZF, '#f6f6f1', .002);
  for (const s of [-1, 1]) { K.b(MT.timber, s * bw - (s > 0 ? f : 0), s * bw + (s < 0 ? f : 0), bcy - bh, bcy + bh, ZB, ZF + .03, tn(OAK, .96), .012); K.b(MT.timber, -bw, bw, bcy + s * bh - (s > 0 ? f : 0), bcy + s * bh + (s < 0 ? f : 0), ZB, ZF + .03, tn(OAK, s > 0 ? 1.08 : .9), .012, true); }
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) { K.b(MT.metal, sx * (bw - .04) - .045, sx * (bw - .04) + .045, bcy + sy * (bh - .04) - .045, bcy + sy * (bh - .04) + .045, ZF + .026, ZF + .036, '#b9a070', .006); K.cyl(MT.metal, .008, .008, .006, sx * (bw - .04), bcy + sy * (bh - .04), ZF + .038, '#8a744a', 'z', 8); }
  K.b(MT.flat, -.006, .006, bcy - bh + f + .06, 2.47, ZF, ZF + .003, '#59616c', .001);
  Q.tray(K.sub(0, bcy - bh + f + .028, ZF), MT, 2.2);
  // flags on little poles (magnet feet on the board), the tag "40" under a red magnet
  const flagM = kind => new THREE.MeshStandardMaterial({ map: Q.flagTex(kind), roughness: .8, side: THREE.DoubleSide, envMapIntensity: .6 });
  B.flags.forEach((x, i) => { const px = x - .15; Q.flagPole(K.sub(px, 2.5, ZF), MT, .28); const ge = new THREE.PlaneGeometry(.27, .175, 10, 1), p = ge.attributes.position; for (let j = 0; j < p.count; j++) p.setZ(j, Math.sin((p.getX(j) + .135) * 16 + i) * .008 * (p.getX(j) + .135) / .27); ge.computeVertexNormals();
    const m = new THREE.Mesh(ge, flagM(i ? 'us' : 'jp')); m.position.set(px + .0065 + .135, 2.5 + .28 - .0875, ZF + .027); m.castShadow = true; m.name = 'cl_flag' + i; g.add(m); });
  { const tm = new THREE.MeshStandardMaterial({ map: Q.tagTex(), roughness: .75, envMapIntensity: .6 }), em = new THREE.MeshStandardMaterial({ color: C('#efe6c8'), roughness: .8 });
    const m = G.mesh(G.rbox(.48, .3, .006, .002, 1), [em, em, em, em, tm, em], B.tag[0], B.tag[1], ZF + .004, 0, 0, -.025);
    m.name = 'cl_tag'; g.add(m); K.cyl(MT.gloss, .022, .022, .014, B.tag[0], B.tag[1] + .118, ZF + .014, '#d8323a', 'z', 16); }
  // cubes: two instanced meshes (rounded, glossy), a soft contact shadow under each, a tone per cube
  const cubeGeo = G.rbox(B.cube, B.cube, B.cube, .024, 4), cubeMat = () => new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .24, clearcoat: .7, clearcoatRoughness: .12, envMapIntensity: 1.15 });
  const blobM = ctx.keepAlpha(new THREE.MeshBasicMaterial({ map: Q.blobTex(), color: 0x1c2430, transparent: true, opacity: .42, depthWrite: false })), blobGeo = new THREE.PlaneGeometry(.215, .215);
  const mkSide = (name, hex, pos) => { const im = new THREE.InstancedMesh(cubeGeo, cubeMat(), pos.length), sh = new THREE.InstancedMesh(blobGeo, blobM, pos.length), base = C(hex), Rc = rng(name.length * 77 + 3);
    pos.forEach((p, i) => im.setColorAt(i, base.clone().multiplyScalar(.9 + Rc() * .2).lerp(new THREE.Color(1, 1, 1), Rc() * .05))); im.castShadow = false; im.receiveShadow = false; im.frustumCulled = sh.frustumCulled = false; im.name = 'cl_cubes_' + name; sh.name = 'cl_cubesh_' + name; sh.renderOrder = 1; g.add(sh, im); return { im, sh, pos }; };
  const pinkPos = [], bluePos = [], rows = { pink: [], blue: [] }, rowY = r => B.top - r * B.pitch, CZ = ZF + B.cube / 2;
  for (let r = 0; r < 10; r++) { rows.pink.push({ y: rowY(r), n: 4, first: pinkPos.length }); for (let c = 0; c < 4; c++) pinkPos.push([B.pinkX[c], rowY(r), CZ]); }
  B.blueRows.forEach((n, r) => { rows.blue.push({ y: rowY(r), n, first: bluePos.length }); for (let c = 0; c < n; c++) bluePos.push([B.blueX[c], rowY(r), CZ]); });
  const SIDE = { pink: mkSide('pink', '#e84a82', pinkPos), blue: mkSide('blue', '#3d6edc', bluePos) };
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(), v4 = new THREE.Vector3(), s4 = new THREE.Vector3();
  const setCubes = (side, n) => { const { im, sh, pos } = SIDE[side]; n = Math.min(pos.length, Math.max(0, n));
    for (let i = 0; i < pos.length; i++) { const p = cl(n - i), [x, y, z] = pos[i]; if (p <= 0) { m4.makeScale(0, 0, 0); im.setMatrixAt(i, m4); sh.setMatrixAt(i, m4); continue; }
      const e = backOut(p, 1.1), lift = Math.pow(1 - Math.min(1, p * 1.25), 2), s = sst(0, .22, p);
      im.setMatrixAt(i, m4.compose(v4.set(x - 1.1 * (1 - e), y + .1 * Math.sin(PI * p) * (1 - p), z + .26 * lift), q4.setFromEuler(e4.set(0, (1 - p) * .9, (1 - e) * 1.3)), s4.set(s, s, s)));
      const ks = s * (1 - lift * .7) * (1 + lift * .8); sh.setMatrixAt(i, m4.compose(v4.set(x - 1.1 * (1 - e) + .012, y - .02 - lift * .05, ZF + .0014), q4.identity(), s4.set(ks, ks, 1))); }
    im.instanceMatrix.needsUpdate = sh.instanceMatrix.needsUpdate = true; };
  // row numbers: one plane per number (marker ink), popping in; the last one of each side is 1.6× bigger
  const mkNums = (side, count, x) => [...Array(count)].map((_, i) => { const big = i === count - 1 ? B.big : 1, k = B.numCap / Q.NUM.cap, y = rows[side][i].y - (big > 1 ? .012 : 0);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(Q.NUM.w * k, Q.NUM.h * k), ctx.keepAlpha(new THREE.MeshStandardMaterial({ map: Q.numTex(i + 1), transparent: true, depthWrite: false, roughness: .7, envMapIntensity: .5 })));
    m.position.set(x - (big > 1 ? .035 : 0), y, ZF + .0022); m.renderOrder = 2; m.userData.big = big; m.name = `cl_num_${side}${i + 1}`; rows[side][i].num = [m.position.x, y, m.position.z]; g.add(m); return m; });
  const NUMS = { pink: mkNums('pink', 10, B.numPinkX), blue: mkNums('blue', 9, B.numBlueX) };
  const setNums = (side, k) => NUMS[side].forEach((m, i) => { const p = cl(k - i), s = p <= 0 ? 0 : m.userData.big * backOut(p, 2.4) * sst(0, .15, p); m.visible = p > 0; m.scale.set(s, s, 1); m.rotation.z = (1 - p) * -.25; });

  // ═══ under the board: the doctor's step, a mat, a sideboard with binders (left), a white cabinet with jars, a pedal bin and a plant (right) ═══
  const ST = DIM.step; Q.step(K.sub(0, 0, ST.z), MT, ST.w, ST.d, ST.h); Q.mat(K.sub(0, 0, -.72), MT, 1.5, .8);
  { const k = K.sub(-1.14, 0, ZB + .034); Q.sideboard(k, MT, 1.08, .6, .4); const x = Q.binders(k.sub(-.5, .6, .17), MT, 6, 2); Q.penPot(k.sub(-.5 + x + .1, .6, .2), MT); P.plant(k.sub(.43, .6, .2), MT, { h: .2, r: .055, seed: 9, pot: '#e9e2d0' });
    k.b(MT.flat, .06, .28, .6, .612, .04, .3, '#f3efe4', .003); k.b(MT.flat, .08, .29, .612, .622, .05, .29, '#dfe9ee', .003); }
  { const k = K.sub(1.1, 0, ZB + .034); Q.medCabinet(k, MT, .72, .6, .42); Q.jars(k.sub(0, .6, .1), MT); Q.bin(K.sub(.6, 0, -1.76), MT); P.plant(K.sub(1.66, 0, -1.72), MT, { h: .55, r: .12, kind: 'broad', seed: 5, pot: '#d9d2c2' }); }
  // floor life: the stool, a personal scale, two pairs of guest slippers
  Q.stool(K.sub(-1.12, 0, -.62), MT); Q.scale(K.sub(1.12, 0, -.66, -.3), MT); Q.slippers(K.sub(-.78, 0, 1.52, .25), MT); Q.slippers(K.sub(.74, 0, 1.44, -.3), MT, '#e8a0b4');

  // ═══ left side: the desk under the window with its lamp, the height chart, the coat stand, a big plant, pictures and a clock ═══
  const dk = kl.sub(.45, 0, .05); Q.desk(dk, MT); const bulb = Q.deskLamp(dk.sub(-.45, .74, .2, .5), MT, MT.warm);
  dk.b(MT.flat, -.1, .2, .74, .746, .28, .58, '#f6f4ee', .002); dk.b(MT.flat, -.06, .22, .746, .75, .3, .56, '#eef2f4', .002); dk.b(MT.wood, .3, .54, .74, .752, .22, .56, '#8a6244', .004); dk.b(MT.flat, .32, .52, .752, .756, .25, .52, '#f6f4ee', .002); dk.b(MT.metal, .37, .47, .754, .77, .515, .545, '#a4a8ac', .004);
  P.mug(dk.sub(-.52, .74, .5, 1), MT, '#f1ede4', '#3f7f86'); { const h = P.bookStack(dk.sub(.5, .74, .14, .2), MT, 3, 4); Q.penPot(dk.sub(.2, .74, .14), MT, '#d9d2c2'); }
  { const cx = -2.38; K.b(MT.wood, cx - .14, cx + .14, .28, 2.14, ZB, ZB + .018, OAKl, .006); pic(Q.chartTex(), .2, 1.8, cx, 1.2, ZB + .0195); K.b(MT.wood, cx - .16, cx + .16, 2.1, 2.14, ZB, ZB + .04, OAKd, .008); K.b(MT.wood, cx - .13, cx + .2, 1.6, 1.63, ZB + .02, ZB + .2, OAK, .006); K.b(MT.wood, cx + .1, cx + .15, 1.5, 1.7, ZB + .02, ZB + .05, OAKd, .006); K.b(MT.wood, cx - .2, cx + .2, 0, .03, ZB, ZB + .32, OAKd, .008); }
  Q.coatStand(K.sub(-2.72, 0, -1.62, .4), MT); P.plant(K.sub(-2.55, 0, 1.45), MT, { h: 1.0, r: .19, kind: 'broad', seed: 3, pot: '#d9d2c2' });
  { const fr = (k, x, y, w, h, map) => { for (const s of [-1, 1]) { k.b(MT.wood, x + s * (w / 2 - .014) - .014, x + s * (w / 2 - .014) + .014, y - h / 2, y + h / 2, 0, .028, '#e9e2d0', .005); k.b(MT.wood, x - w / 2, x + w / 2, y + s * (h / 2 - .014) - .014, y + s * (h / 2 - .014) + .014, 0, .028, '#e9e2d0', .005); } k.b(MT.flat, x - w / 2, x + w / 2, y - h / 2, y + h / 2, 0, .01, '#f6f4ee', .003); return map; };
    fr(kl, -.95, 1.62, .5, .64); pic(P.posterTex(1), .44, .58, -X + .012, 1.62, .95, PI / 2); fr(kr, -.9, 1.62, .5, .64); pic(P.posterTex(2), .44, .58, X - .012, 1.62, -.9, -PI / 2);
    // a wall clock without numbers above the door side of the back wall, a hand-gel dispenser by the door
    K.cyl(MT.gloss, .15, .15, .03, 2.5, 2.62, ZB + .015, '#f6f4ee', 'z', 32); K.add(MT.metal, new THREE.TorusGeometry(.15, .012, 8, 32).translate(2.5, 2.62, ZB + .03), '#3f7f86'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; K.add(MT.flat, G.rbox(.008, i % 3 ? .02 : .034, .003, .001, 1).translate(0, .118, 0).rotateZ(a).translate(2.5, 2.62, ZB + .032), '#2c3440'); }
    K.add(MT.flat, G.rbox(.012, .085, .004, .001, 1).translate(0, .04, 0).rotateZ(-1.0).translate(2.5, 2.62, ZB + .034), '#2c3440'); K.add(MT.flat, G.rbox(.008, .115, .004, .001, 1).translate(0, .055, 0).rotateZ(.9).translate(2.5, 2.62, ZB + .036), '#2c3440'); K.cyl(MT.metal, .01, .01, .01, 2.5, 2.62, ZB + .038, '#d0323a', 'z', 10);
    kr.b(MT.gloss, DR.z0 - .32, DR.z0 - .2, 1.1, 1.32, 0, .08, '#f6f4ee', .015); kr.b(MT.gloss, DR.z0 - .3, DR.z0 - .22, 1.04, 1.1, .02, .07, '#3f7f86', .01); }

  // ═══ right side: the couch along the wall, the ultrasound machine beside it, the wall calendar ═══════════════════════════
  Q.couch(K.sub(2.6, 0, -.86), MT);
  const US = [1.9, 0, -1.1, -.4], us = Q.ultrasound(K.sub(...US), MT), usG = new THREE.Group(); usG.position.set(US[0], 0, US[2]); usG.rotation.y = US[3]; g.add(usG);
  const scrM = new THREE.MeshBasicMaterial({ map: Q.fanTex(), color: new THREE.Color(1.15, 1.15, 1.15) }), scr = new THREE.Mesh(new THREE.PlaneGeometry(us.w, us.h), scrM); scr.position.set(...us.c); scr.rotation.x = us.tilt; scr.name = 'cl_screen'; usG.add(scr);
  const [calX, calY] = DIM.cal, cal = await CAL.build(ctx, { kind: 'wall', col: '#d8323a', n: o.calN ?? 10 }); cal.group.position.set(calX, calY, ZB + .004); g.add(cal.group);
  K.cyl(MT.metal, .008, .008, .02, calX, calY + .4, ZB + .01, '#8a9096', 'z', 8);

  // ═══ ceiling: two lamps, a curtain track around the couch with rings, a smoke detector ═══════════════════════════════════
  Q.ceilingLamp(K.sub(0, H, -.75), MT, MT.glow, 1.7); Q.ceilingLamp(K.sub(0, H, 1.0), MT, MT.glow, 1.7);
  K.tube(MT.metal, [[2.05, H - .06, -1.95], [2.05, H - .06, .1], [2.15, H - .06, .22], [2.95, H - .06, .22]], .01, '#c4c8cc', 8); for (const z of [-1.5, -.7, .0]) K.cyl(MT.metal, .004, .004, .06, 2.05, H - .03, z, '#a4a8ac', 'y', 5);
  for (let i = 0; i < 7; i++) K.add(MT.metal, new THREE.TorusGeometry(.02, .003, 5, 12).rotateY(PI / 2).translate(2.05, H - .08, -1.9 + i * .05), '#a4a8ac'); K.add(MT.cloth, new THREE.CylinderGeometry(.07, .1, 1.5, 10).translate(2.05, H - .85, -1.86), '#dfeae4');
  K.cyl(MT.gloss, .07, .06, .035, -1.5, H - .017, .3, '#f3f1e8', 'y', 20); K.cyl(MT.flat, .008, .008, .004, -1.5, H - .037, .3, '#d0323a', 'y', 8);

  K.into(g, 'cl');

  // ═══ lights: window fill from the left, the two ceiling lamps, the desk lamp; a soft beam from the window ═══════════════
  const pl = (x, y, z, dist, col, I) => { const l = new THREE.PointLight(new THREE.Color(...col), I, dist, 2); l.position.set(x, y, z); l.castShadow = false; g.add(l); return l; };
  const winL = pl(-2.45, 1.7, -.5, 7.5, [.86, .94, 1], 3.2), c1 = pl(0, 2.5, -.75, 6.5, [1, .98, .94], 1.5), c2 = pl(0, 2.5, 1.0, 6.5, [1, .98, .94], 1.2), deskL = pl(-2.6, 1.0, -.2, 2.2, [1, .8, .55], .7);
  const beam = LG.beam(ctx, { quad: [[W.z0 + .08, W.y0 + .05], [W.z1 - .08, W.y0 + .05], [W.z1 - .08, W.y1 - .05], [W.z0 + .08, W.y1 - .05]].map(([z, y]) => new THREE.Vector3(-X + .03, y, z)), travel: new THREE.Vector3(.8, -.52, .2).normalize(), len: 2.4, col: [.9, .96, 1], k: .1, soft: .42, fade: .08 }); g.add(beam.mesh);

  const env = roomEnv(ctx); ctx.envs.clinic = env;
  const S = { pink: 40, blue: 40, numsPink: 10, numsBlue: 9, cross: 0 };
  const at = (x = 0, y = 0, z = 0) => [ORIGIN.x + x, ORIGIN.y + y, ORIGIN.z + z], wc = c => [...at(c[0], c[1], c[2]), ...at(c[3], c[4], c[5]), c[6]], SHC = [0, 1.4, .6];
  const api = { group: g, at, env, floor,
    cubeAt: (side, i) => at(...SIDE[side].pos[i]), rowAt: (side, r) => { const q = rows[side][r]; return { y: ORIGIN.y + q.y, n: q.n, first: q.first, num: at(...q.num) }; },
    anchors: { doctor: at(0, ST.h, ST.z), stepTop: at(0, ST.h, ST.z), momL: at(-.85, 0, ZB + 2.6), momR: at(.85, 0, ZB + 2.6),
      board: { c: at(bcx, bcy, ZF), w: DIM.board.w, h: DIM.board.h, tag: at(B.tag[0], B.tag[1], ZF + .008), face: ORIGIN.z + ZF, halfL: at(-.735, 1.685, ZF), halfR: at(1.05, 1.76, ZF) },
      wallCal: { c: at(calX, calY, ZB + .004), normal: [0, 0, 1], calendar: cal }, door: at(X - .6, 0, (DR.z0 + DR.z1) / 2), desk: at(-2.3, .74, -.45), couch: at(2.6, .62, -.86), ultrasound: at(US[0], 0, US[2]), window: at(-X, (W.y0 + W.y1) / 2, (W.z0 + W.z1) / 2),
      floorY: ORIGIN.y, cam: { doctor: wc(CAMS.doctor), board: wc(CAMS.board), wide: wc(CAMS.wide) } },
    set(p = {}) { for (const k of ['pink', 'blue', 'numsPink', 'numsBlue', 'cross']) if (p[k] !== undefined && p[k] !== null) S[k] = +p[k];
      if (p.pink !== undefined) setCubes('pink', S.pink); if (p.blue !== undefined) setCubes('blue', S.blue); if (p.numsPink !== undefined) setNums('pink', S.numsPink); if (p.numsBlue !== undefined) setNums('blue', S.numsBlue); if (p.cross !== undefined) cal.set({ cross: cl(S.cross) }); },
    update(t = 0) { const fl = 1 + .012 * Math.sin(t * 5.3) + .008 * Math.sin(t * 12.1 + 1); c1.intensity = 1.5 * fl; c2.intensity = 1.2 * fl; MT.glow.emissiveIntensity = 1.5 * fl; const k = 1.15 + .05 * Math.sin(t * 2.1); scrM.color.setRGB(k, k, k); },
    // 'clinic' light state + room environment + a shadow map that covers only the room (about 2.3 mm per texel at 4096) + the floor reflection
    state() { ctx.envs.clinic = env; ctx.setState('clinic', false, true); refl(true); const s = ctx.sun, c = s.shadow.camera, h = 4.7, ctr = new THREE.Vector3(...at(...SHC)); ctx.setShadowCenter(ctr.x, ctr.z); s.target.position.copy(ctr); s.position.copy(ctx.sunDir).multiplyScalar(110).add(ctr);
      s.target.updateMatrixWorld(); s.updateMatrixWorld(); Object.assign(c, { left: -h, right: h, top: h, bottom: -h, near: 101, far: 119 }); c.updateProjectionMatrix(); s.shadow.bias = -.0004; s.shadow.normalBias = .008; } };
  api.set({ pink: o.pink ?? 40, blue: o.blue ?? 40, numsPink: o.numsPink ?? 10, numsBlue: o.numsBlue ?? 9, cross: o.cross ?? 0 }); api.update(0);
  api.buildMs = Math.round(performance.now() - T0); return api;
}

// demo: t = 0 doctor medium · 1 board, left half (mid-way) · 2 wide (the three check cameras of the brief)
export async function demo(ctx) {
  const k = await build(ctx), A = k.anchors, V = [A.cam.doctor, A.cam.board, A.cam.wide], qn = n => ctx.Q.has(n) ? +ctx.Q.get(n) : null; k.state();
  const FULL = { pink: 40, blue: 40, numsPink: 10, numsBlue: 9, cross: 0 }, MID = { pink: 26.55, blue: 14.5, numsPink: 6.6, numsBlue: 3, cross: .6 }, OV = { pink: qn('clp'), blue: qn('clb'), numsPink: qn('clnp'), numsBlue: qn('clnb'), cross: qn('clx') };
  for (const key of Object.keys(OV)) if (OV[key] === null) delete OV[key];
  if (ctx.Q.get('clfig') === '1') for (const [p, col] of [[A.doctor, [1.2, 1.2, 1.2]], [A.momL, [.85, .3, .36]], [A.momR, [.2, .32, .75]]]) { const f = new THREE.Group(), bm = c => new THREE.MeshBasicMaterial({ color: new THREE.Color(...c) });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(.2, .5, 6, 16), bm(col)), head = new THREE.Mesh(new THREE.SphereGeometry(.26, 24, 16), bm([1.3, 1.3, 1.3])), legs = new THREE.Mesh(new THREE.BoxGeometry(.2, .6, .06), bm([.05, .05, .05]));
    body.position.y = 1.0; head.position.y = 1.54; legs.position.y = .3; f.add(body, head, legs); f.traverse(m => { if (m.isMesh) m.castShadow = true; }); f.position.set(...p); ctx.scene.add(f); }
  window.CLINIC_INFO = { buildMs: k.buildMs, anchors: JSON.parse(JSON.stringify({ ...A, wallCal: { ...A.wallCal, calendar: undefined } })) };
  return { dur: 3, update(t) { const i = Math.max(0, Math.min(2, Math.floor(t + 1e-6))), c = V[i]; k.set({ ...(i === 1 ? MID : FULL), ...OV }); k.update(t); ctx.setCam(c.slice(0, 3), c.slice(3, 6), c[6]); ctx.setFocus(i === 2 ? 7.4 : i ? 3.6 : 4.6, { max: 0 }); } };
}
