// kit/rain.js (episode pneus-pluie; written in the style of kit/steam.js and kit/dust.js): RAIN. Everything is a pure function of time (no Math.random, no state between frames).
//   rain(ctx, { n = 9000, box = [36, 22, 36], parent }) → { mesh, set({ t, k, wind = [x, z], centre }) }
//       falling streaks in a box that follows `centre` (default: the camera): thin camera-facing quads, each with its own speed and length; k 0–1 = how many fall
//       (k .08 = first drops, 1 = cloudburst), wind slants them.
//   splashes(ctx, { n = 900, area = 26, parent }) → { mesh, set({ t, k, centre: [x, z], y = .03 }) }
//       small rings that open and fade on the ground round `centre` (wrapping, so they follow a travelling camera).
//   spray(ctx, { n = 400, col = '#dfe8f0', size = .05, parent }) → { mesh, set({ t, k, life = .6, rate, originAt(te) → Vector3, velAt(te, i) → Vector3, grav = 9.8, floor = 0, grow = 2 }) }
//       a generic ballistic emitter: particle i is born at te = its own birth time (a pure function of t), at originAt(te) with velocity velAt(te, i), so drops stay
//       where they were thrown while the car drives on. Film use: jets out of tyre grooves, a bow wave, a rooster tail, wheelspin mist, straw.
// All three keep the target alpha (ctx.keepAlpha) and do not write depth. Light: colours are linear and are multiplied by `tint` (set({ tint: [r, g, b] })) so the film can dim them with the state.
import * as THREE from 'three';
const hh = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

export function rain(ctx, o = {}) {
  const n = o.n || 9000, box = o.box || [36, 22, 36], g = new THREE.InstancedBufferGeometry(); { const pg = new THREE.PlaneGeometry(1, 1); g.index = pg.index; g.setAttribute('position', pg.attributes.position); g.setAttribute('uv', pg.attributes.uv); }
  const sd = new Float32Array(n * 4); for (let i = 0; i < n; i++) { sd[i * 4] = hh(i, 1); sd[i * 4 + 1] = hh(i, 2); sd[i * 4 + 2] = hh(i, 3); sd[i * 4 + 3] = hh(i, 4); }
  g.setAttribute('seed', new THREE.InstancedBufferAttribute(sd, 4)); g.instanceCount = n;
  const U = { uT: { value: 0 }, uK: { value: 0 }, uC: { value: new THREE.Vector3() }, uBox: { value: new THREE.Vector3(...box) }, uWind: { value: new THREE.Vector2(0, 0) }, uTint: { value: new THREE.Vector3(1, 1, 1) } };
  const mat = ctx.keepAlpha(new THREE.ShaderMaterial({ uniforms: U, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `attribute vec4 seed; uniform float uT, uK; uniform vec3 uC, uBox; uniform vec2 uWind; varying float vA; varying vec2 vUv;
      void main() { vUv = uv; float sp = 15.0 + seed.w * 8.0, len = 0.55 + seed.w * 0.6;
        vec3 p = vec3(seed.x, seed.y, seed.z) * uBox; p.y -= uT * sp; p.xz += uWind * (uT * sp * 0.12);
        p = mod(p - uC + uBox * 0.5, uBox) - uBox * 0.5 + uC; p.y += uBox.y * 0.32;
        vec3 dirv = normalize(vec3(uWind.x * 0.12, -1.0, uWind.y * 0.12)), toC = normalize(cameraPosition - p), side = normalize(cross(dirv, toC));
        float d = distance(cameraPosition, p); p += dirv * (position.y * len) + side * (position.x * (0.012 + 0.0009 * d));
        vA = step(fract(seed.x * 7.13 + seed.z * 3.7), uK) * smoothstep(0.6, 2.5, d) * (0.5 + 0.5 * seed.y);
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform vec3 uTint; varying float vA; varying vec2 vUv; void main() { float a = vA * (1.0 - abs(vUv.x - 0.5) * 2.0) * smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.6, vUv.y); if (a < 0.004) discard; gl_FragColor = vec4(vec3(0.82, 0.88, 0.95) * uTint, a * 0.55); }` }));
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.renderOrder = 20; (o.parent || ctx.scene).add(mesh);
  return { mesh, U, set({ t = 0, k = 1, wind = [2, 1], centre = null, tint = null } = {}) { U.uT.value = t; U.uK.value = k; U.uWind.value.set(wind[0], wind[1]); U.uC.value.copy(centre || ctx.camera.position); if (tint) U.uTint.value.set(...tint); mesh.visible = k > .001; } };
}

export function splashes(ctx, o = {}) {
  const n = o.n || 900, area = o.area || 26, g = new THREE.InstancedBufferGeometry(), pg = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); g.index = pg.index; g.setAttribute('position', pg.attributes.position); g.setAttribute('uv', pg.attributes.uv);
  const sd = new Float32Array(n * 4); for (let i = 0; i < n; i++) { sd[i * 4] = hh(i, 5); sd[i * 4 + 1] = hh(i, 6); sd[i * 4 + 2] = hh(i, 7); sd[i * 4 + 3] = hh(i, 8); }
  g.setAttribute('seed', new THREE.InstancedBufferAttribute(sd, 4)); g.instanceCount = n;
  const U = { uT: { value: 0 }, uK: { value: 0 }, uC: { value: new THREE.Vector3() }, uA: { value: area }, uTint: { value: new THREE.Vector3(1, 1, 1) } };
  const mat = ctx.keepAlpha(new THREE.ShaderMaterial({ uniforms: U, depthWrite: false,
    vertexShader: `attribute vec4 seed; uniform float uT, uK, uA; uniform vec3 uC; varying float vA, vU; varying vec2 vUv;
      void main() { vUv = uv; float life = 0.32 + seed.w * 0.2, ph = fract(uT / life + seed.z), cyc = floor(uT / life + seed.z);
        vec2 q = vec2(fract(seed.x + cyc * 0.317), fract(seed.y + cyc * 0.713)) * uA; q = mod(q - uC.xz + uA * 0.5, uA) - uA * 0.5 + uC.xz;
        float r = 0.03 + ph * (0.10 + seed.w * 0.08); vec3 p = vec3(q.x + position.x * r * 2.0, uC.y, q.y + position.z * r * 2.0);
        vU = ph; vA = step(fract(seed.x * 5.3 + seed.y * 9.1), uK) * (1.0 - ph); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform vec3 uTint; varying float vA, vU; varying vec2 vUv; void main() { float d = length(vUv - 0.5) * 2.0, ring = smoothstep(0.55, 0.8, d) * smoothstep(1.0, 0.86, d) + (1.0 - smoothstep(0.0, 0.3, d)) * (1.0 - vU) * 0.8; float a = ring * vA; if (a < 0.01) discard; gl_FragColor = vec4(vec3(0.9, 0.94, 1.0) * uTint, a * 0.7); }` }));
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.renderOrder = 19; (o.parent || ctx.scene).add(mesh);
  return { mesh, U, set({ t = 0, k = 1, centre = [0, 0], y = .03, tint = null } = {}) { U.uT.value = t; U.uK.value = k; U.uC.value.set(centre[0], y, centre[1]); if (tint) U.uTint.value.set(...tint); mesh.visible = k > .001; } };
}

export function spray(ctx, o = {}) {
  const n = o.n || 400, size = o.size || .05, col = new THREE.Color(o.col || '#dfe8f0');
  const geo = new THREE.InstancedBufferGeometry(), pg = new THREE.PlaneGeometry(1, 1); geo.index = pg.index; geo.setAttribute('position', pg.attributes.position); geo.setAttribute('uv', pg.attributes.uv);
  const off = new Float32Array(n * 4); geo.setAttribute('inst', new THREE.InstancedBufferAttribute(off, 4)); geo.instanceCount = n;
  const al = new Float32Array(n); geo.setAttribute('ia', new THREE.InstancedBufferAttribute(al, 1));
  const U = { uCol: { value: new THREE.Vector3(col.r, col.g, col.b) }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uSoft: { value: o.soft ?? 1 } };
  const mat = ctx.keepAlpha(new THREE.ShaderMaterial({ uniforms: U, depthWrite: false,
    vertexShader: `attribute vec4 inst; attribute float ia; varying float vA; varying vec2 vUv; void main() { vUv = uv; vA = ia; vec4 mv = viewMatrix * vec4(inst.xyz, 1.0); mv.xy += position.xy * inst.w; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uCol, uTint; uniform float uSoft; varying float vA; varying vec2 vUv; void main() { float d = length(vUv - 0.5) * 2.0; float a = vA * mix(step(d, 0.9), 1.0 - smoothstep(0.0, 1.0, d), uSoft); if (a < 0.01) discard; gl_FragColor = vec4(uCol * uTint, a); }` }));
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 21; (o.parent || ctx.scene).add(mesh);
  const v = new THREE.Vector3();
  return { mesh, U, set({ t = 0, k = 1, life = .6, originAt, velAt, grav = 9.8, floor = 0, grow = 2, t0 = -1e9, t1 = 1e9, alpha = .7, tint = null } = {}) {
    if (tint) U.uTint.value.set(...tint); mesh.visible = k > .001 && !!originAt; if (!mesh.visible) return;
    for (let i = 0; i < n; i++) { const ph0 = hh(i, 11), cyc = Math.floor(t / life + ph0), te = (cyc - ph0) * life, age = t - te, u = age / life;
      if (te < t0 || te > t1 || hh(i + cyc * 13.7, 12) > k) { al[i] = 0; off[i * 4 + 3] = 0; continue; }
      const id = i + cyc * 7.31, p = originAt(te, id), vel = velAt(te, id); v.set(p.x + vel.x * age, Math.max(floor, p.y + vel.y * age - .5 * grav * age * age), p.z + vel.z * age);
      off[i * 4] = v.x; off[i * 4 + 1] = v.y; off[i * 4 + 2] = v.z; off[i * 4 + 3] = size * (1 + grow * u) * (.6 + .8 * hh(i, 13)); al[i] = alpha * (1 - u) * Math.min(1, u * 8); }
    geo.attributes.inst.needsUpdate = true; geo.attributes.ia.needsUpdate = true; } };
}
export const H = hh;
