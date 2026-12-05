// props/cent_phone.js (episode un-centime): the two hero props, after the model sheet refs/M04_telephone.jpg. Both are drawn bigger than life (cartoon scale) so they read on a phone.
//   coin(ctx, o)  -> THREE.Group: a copper 1-cent coin, radius o.r (.045 m), ridged edge, a raised rim and a big "1" on both faces. Origin = its centre; the faces look along ±X.
//   phone(ctx, o) -> { obj, screen(draw) }: a smartphone in a mint-green case built for acting.inHand (origin = the grip on its lower half, +X = away from the holder,
//                    so the BACK with the camera bump faces +X and the SCREEN faces the holder at -X; the body lies on the -Z side). screen(fn) redraws the lit screen: fn(c, w, h) on a 2D canvas.
import * as THREE from 'three';
import * as M from '../kit/mat.js';
const { G } = M, PI = Math.PI;

export function coin(ctx, o = {}) {
  const r = o.r ?? .045, th = r * .16, g = new THREE.Group();
  const face = () => { const n = 256, cv = document.createElement('canvas'); cv.width = cv.height = n; const c = cv.getContext('2d');
    c.fillStyle = '#c9773f'; c.fillRect(0, 0, n, n); c.strokeStyle = '#8f4f26'; c.lineWidth = 10; c.beginPath(); c.arc(n / 2, n / 2, n * .43, 0, 7); c.stroke();
    c.fillStyle = '#8a4a22'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; c.beginPath(); c.arc(n / 2 + Math.cos(a) * n * .35, n / 2 + Math.sin(a) * n * .35, 5, 0, 7); c.fill(); }
    c.font = '900 150px Montserrat, Arial Black, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#7d421e'; c.fillText('1', n / 2 + 3, n / 2 + 10); c.fillStyle = '#e9a468'; c.fillText('1', n / 2 - 2, n / 2 + 5);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const tex = face(), cu = new THREE.MeshStandardMaterial({ color: '#c8763c', metalness: .85, roughness: .34 }), fm = new THREE.MeshStandardMaterial({ map: tex, metalness: .7, roughness: .4 });
  const edge = new THREE.Mesh(new THREE.CylinderGeometry(r, r, th, 40, 1, true), cu), rim = new THREE.Mesh(new THREE.TorusGeometry(r * .97, th * .55, 8, 40), cu); rim.rotation.x = PI / 2;
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(r * .95, r * .95, th * .8, 40), [cu, fm, fm]);
  const inner = new THREE.Group(); inner.add(edge, rim, disc); inner.rotation.z = PI / 2; g.add(inner);
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); g.position.y = -10; ctx.scene.add(g); return g;
}

export function phone(ctx, o = {}) {
  const w = o.w ?? .085, h = o.h ?? .175, d = .012, g = new THREE.Group(), b = new THREE.Group();
  const caseM = new THREE.MeshStandardMaterial({ color: o.col || '#86d3b0', roughness: .55 }), dark = new THREE.MeshStandardMaterial({ color: '#16181c', roughness: .25 }), lens = new THREE.MeshStandardMaterial({ color: '#2a2f4a', roughness: .1, metalness: .4 });
  const body = new THREE.Mesh(G.rbox(d, h, w, .008, 3), caseM); b.add(body);
  const bump = new THREE.Mesh(G.rbox(.006, h * .26, w * .46, .004, 2), caseM); bump.position.set(d / 2 + .002, h * .3, -w * .2); b.add(bump);
  for (const [dy, dz] of [[.36, -.3], [.36, -.1], [.25, -.2]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, .006, 16), lens); l.rotation.z = PI / 2; l.position.set(d / 2 + .006, h * dy, w * dz); b.add(l); }
  const cv = document.createElement('canvas'); cv.width = 360; cv.height = 760; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const scrM = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1.15, 1.15, 1.15) }), scr = new THREE.Mesh(new THREE.PlaneGeometry(w * .88, h * .93), scrM); scr.rotation.y = -PI / 2; scr.position.x = -d / 2 - .0008; b.add(scr);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w * .93, h * .96), dark); glass.rotation.y = -PI / 2; glass.position.x = -d / 2 - .0004; b.add(glass);
  const screen = fn => { const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 360, 760); fn(c, 360, 760); tex.needsUpdate = true; };
  screen((c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#eaf7f1'); gr.addColorStop(1, '#cfeee0'); c.fillStyle = gr; c.fillRect(0, 0, W, H); });
  b.position.set(0, h * .16, -w / 2 + .01); g.add(b); g.traverse(m => { if (m.isMesh && m !== scr) m.castShadow = true; }); g.position.y = -10; ctx.scene.add(g);
  return { obj: g, screen };
}
