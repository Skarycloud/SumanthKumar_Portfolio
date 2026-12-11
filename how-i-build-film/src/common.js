// Shared set pieces: S2-K1 with its mood light, lightning curve, coastal houses, palms, instanced windows, rain on glass
import * as THREE from 'three';
import { PX, ramp, hex, h2, fbm, texOf, glow, billboard, plaster, shingles, mulberry } from './px.js';
import { mat, mesh, box } from './kit.js';
import { makeChar, step } from './chars.js';
import { clamp, seg, ss } from '/core/lib.js';

// —— S2-K1: sprite + point light (its mood) + halo. level 0..1.6 drives light, glow and emissive together ——
export const MOOD = { dim: '#6f9cff', blue: '#8fb4ff', gold: '#ffc870', blaze: '#fff0c8', grey: '#9aa0b0' };
export function makeBot(scene) {
  const B = makeChar('bot', { emCol: '#ffffff', emI: .5, blob: false }); B.root.scale.setScalar(.42); B.mesh.material.color.set('#dcdcd8');
  const L = new THREE.PointLight('#8fb4ff', 1, 4.5, 2); L.castShadow = true; L.shadow.mapSize.set(512, 512); L.shadow.bias = -.004;
  const halo = glow('#8fb4ff', .9, .45); halo.material.depthTest = true;
  scene.add(B.root, L, halo);
  const c = new THREE.Color(), c2 = new THREE.Color();
  return {
    ...B,
    // p: world position of the bot's centre; col: mood colour (hex or THREE.Color); level: 0..1.6
    set(p, cam, frame, col, level, o = {}) {
      B.root.position.set(p.x, p.y - .22, p.z); B.frame(frame); B.face(cam, !!o.flip);
      c.set(col); const lv = Math.max(0, level);
      B.mesh.material.emissive.copy(c2.set('#ffffff').lerp(c, .55)); B.mesh.material.emissiveIntensity = .06 + lv * .12;
      const to = cam.position.clone().sub(p).setY(0).normalize();
      L.position.copy(p).addScaledVector(to, .3); L.position.y -= .22; L.color.copy(c); L.intensity = Math.pow(lv, 1.3) * (o.li ?? 2.2);
      halo.position.copy(p).addScaledVector(to, -.05); halo.material.color.copy(c).multiplyScalar(.15 + lv * .2); halo.scale.setScalar((o.hs ?? .55) * (.7 + lv * .4));
      B.root.visible = L.visible = halo.visible = o.visible !== false;
    },
    light: L, halo,
  };
}
export const botFloat = (t, s = 0) => .06 * Math.sin(t * 2.1 + s) + .025 * Math.sin(t * 3.7 + s * 2);
export const botIdle = (t) => { const k = t % 3.7; return k < .12 ? 'blink' : (Math.floor(t * 1.4) % 2 ? 'n1' : 'n0'); };

// —— Lightning: strike, dip, re-strike, decay ——
export function flashCurve(t, t0) {
  const d = t - t0; if (d < 0 || d > 1.6) return 0;
  return Math.max(0, (d < .06 ? d / .06 : Math.exp(-(d - .06) * 9)) + (d > .18 ? .8 * Math.exp(-Math.max(0, d - .2) * 7) * (d > .2 ? 1 : 0) : 0) - .02);
}

// —— Coastal house palette: lime-washed walls + terracotta hip roofs ——
const WALLS = [['#b9b2a0', '#d6cfbc', '#ebe5d4', '#f7f3e8'], ['#b89a5a', '#d4b670', '#e8cf8c', '#f4e2a8'], ['#7c9ab0', '#98b6ca', '#b6d0de', '#d0e4ee'], ['#b47a6a', '#cc9684', '#e0b2a0', '#eeccbc'], ['#8aa47c', '#a6c096', '#c2d8b0', '#dcecca']];
const _wm = {}, _rm = {};
export function wallMat(i) { return _wm[i] ?? (_wm[i] = mat(plaster(48, 48, { seed: 20 + i, wall: WALLS[i % WALLS.length], beams: [] }))); }
export function roofMat(i = 0) {
  return _rm[i] ?? (_rm[i] = mat(shingles(48, 48, { seed: 31 + i, rh: 3, cw: 4, cols: [['#3a120a', '#6e2414', '#9c3a1e', '#c4582c', '#de7a44'], ['#2e1410', '#5a2418', '#86361e', '#a84e2c', '#c46a40']][i % 2] })));
}
// one house: box + hip roof (terracotta) + window panes registered to an instanced window list
export function coastHouse(x, z, w, d, hgt, o = {}) {
  const g = new THREE.Group(); g.position.set(x, o.y ?? 0, z); g.rotation.y = o.ry ?? 0;
  const body = box(w, hgt, d, wallMat(o.wall ?? 0)); g.add(body);
  const rh = Math.min(w, d) * .42, roof = new THREE.ConeGeometry(Math.SQRT1_2 * 1.08, 1, 4, 1); roof.rotateY(Math.PI / 4); roof.scale(w * 1.12, rh, d * 1.12); roof.translate(0, hgt + rh / 2, 0);
  const rm = mesh(roof, roofMat(o.roof ?? 0)); g.add(rm);
  g.userData.wins = [];
  const nW = Math.max(1, Math.floor(w / 1.6));
  for (let i = 0; i < nW; i++) for (let f = 0; f < Math.max(1, Math.floor(hgt / 2.4)); f++) {
    const lx = -w / 2 + (i + .5) * w / nW, ly = 1.1 + f * 2.3;
    g.userData.wins.push([lx, ly, d / 2 + .02, 0], [lx, ly, -d / 2 - .02, Math.PI]);
  }
  if (o.door !== false) { const dm = box(.8, 1.6, .06, mat(plaster(8, 8, { seed: 3, wall: ['#2a1810', '#4a2c1a', '#6a4024'], beams: [] })), { cast: false }); dm.position.set(o.door ?? 0, 0, d / 2 + .02); g.add(dm); }
  return g;
}
// instanced window panes: per-window "on" level (0..1) → warm emissive colour; returns { mesh, add(group), set(i, v), n }
export function windowField(max = 1200, col = '#ffb860') {
  const geo = new THREE.PlaneGeometry(.55, .75), m = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, fog: true });
  const im = new THREE.InstancedMesh(geo, m, max); im.count = 0; im.frustumCulled = false;
  const on = new THREE.Color(col).multiplyScalar(2.4), off = new THREE.Color('#283240'), tmp = new THREE.Color(), M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1), up = new THREE.Vector3(0, 1, 0);
  const pos = [];
  // pixel window frames + stone sills behind each pane (wood border, light sill)
  const FP = new PX(12, 16), FW = ramp(['#2a160c', '#4a2c18', '#6a4426']); FP.fill((x, y) => y >= 14 ? (y === 14 ? [222, 212, 194] : [150, 140, 128]) : FW(.5 + (x === 0 || y === 0 ? .3 : 0) - (x === 11 ? .3 : 0), x, y));
  const fim = new THREE.InstancedMesh(new THREE.PlaneGeometry(.78, 1.04).translate(0, -.06, 0), new THREE.MeshStandardMaterial({ map: texOf(FP.done()), roughness: .9 }), max); fim.count = 0; fim.frustumCulled = false; fim.receiveShadow = true;
  im.add(fim); const back = new THREE.Vector3();
  return {
    mesh: im, pos,
    add(group) { group.updateMatrixWorld(true); for (const [x, y, z, ry] of group.userData.wins) { v.set(x, y, z).applyMatrix4(group.matrixWorld); q.setFromAxisAngle(up, ry + group.rotation.y); M4.compose(v, q, s); im.setMatrixAt(im.count, M4); im.setColorAt(im.count, off); pos.push(v.clone());
      back.set(0, 0, -.008).applyQuaternion(q).add(v); M4.compose(back, q, s); fim.setMatrixAt(fim.count++, M4); im.count++; } },
    set(i, lv, c) { tmp.copy(off).lerp(c ?? on, clamp(lv)); im.setColorAt(i, tmp); },
    done() { im.instanceMatrix.needsUpdate = true; fim.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; },
    get n() { return im.count; },
  };
}

// —— Coconut palm (billboard crown + segmented trunk) ——
let _palm = null;
function palmTex() {
  if (_palm) return _palm;
  const P = new PX(48, 40), G = ramp(['#0e2414', '#1c4020', '#2e5e2c', '#4a8038', '#6aa048'], .3);
  for (let k = 0; k < 9; k++) {
    const a = -Math.PI + k / 8 * Math.PI + (h2(k, 1, 4) - .5) * .3, len = 16 + h2(k, 2, 4) * 6;
    for (let s = 0; s < len; s++) { const u = s / len, x = 24 + Math.cos(a) * s, y = 14 + Math.sin(a) * s * .55 + u * u * 9;
      for (let j = -3; j <= 3; j++) { const lx = x + Math.cos(a + 1.57) * j * (1 - u) * .7, ly = y + Math.abs(j) * (.6 + u) ; if (Math.abs(j) < 3.5 * (1 - u * .7)) P.set(lx, ly, G(.35 + (1 - Math.abs(j) / 3) * .4 - u * .2 + h2(Math.round(lx), Math.round(ly), 2) * .2, Math.round(lx), Math.round(ly))); } }
  }
  P.ellipse(24, 15, 3, 2.4, (x, y) => ramp(['#2a1a0a', '#4a3214', '#6a4a1e'])(.5, x, y));
  P.outline(.35, [8, 18, 10]);
  _palm = texOf(P.done()); return _palm;
}
const _trunk = {};
// a frond: pixel leaflets either side of a rib (alpha-cut), bent into a rising-then-drooping arc
function frondMat() {
  if (_trunk.f) return _trunk.f;
  const P = new PX(20, 72), G = ramp(['#16300f', '#28501a', '#3e7224', '#5e9630', '#8cbc44', '#b4d460'], .35);
  for (let y = 0; y < 72; y++) { const u = y / 71, L = 9.2 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.08 + .04)), .7);
    for (const s of [-1, 1]) for (let k = 0; k < L; k++) { const x = 9.5 + s * (k + .5), yy = y + k * .5; if (h2(y >> 1, s, 3) < .12 && k > L * .55) break; const gap = (y + Math.round(k * .5)) % 4 === 3; P.set(x, yy, G(.4 + (1 - k / L) * .18 + (1 - u) * .12 + (h2(x | 0, yy | 0, 5) - .5) * .2 + (s < 0 ? .1 : 0) - (gap ? .22 : 0), x | 0, yy | 0)); }
    P.set(9, y, ramp(['#4a4a1c', '#6a6a2a'])(.5, 9, y)); P.set(10, y, ramp(['#3a3a16', '#5a5a24'])(.5, 10, y)); }
  const t = texOf(P.done(), { mip: true });
  return (_trunk.f = new THREE.MeshStandardMaterial({ map: t, alphaTest: .5, side: THREE.DoubleSide, roughness: .9 }));
}
function frondGeo(L, rise, fall, w) {
  const g = new THREE.PlaneGeometry(w, L, 2, 10), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const sx = p.getX(i), u = (p.getY(i) + L / 2) / L; p.setXYZ(i, sx * (1 - u * .2), rise * L * u - fall * L * u * u - Math.abs(sx) * .35, L * .95 * u); }
  g.computeVertexNormals(); return g;
}
export function palm(h = 6, lean = .3, seed = 1) {
  const g = new THREE.Group(), rng = mulberry(((seed * 1000) | 0) + 7);
  const tm = _trunk.m ?? (_trunk.m = mat((() => { const P = new PX(8, 24), R = ramp(['#3a2a1c', '#5a4430', '#7a6046', '#9a7e5e']); P.fill((x, y) => R(.55 + (y % 4 === 0 ? -.35 : y % 4 === 1 ? .15 : 0) + (x - 4) * -.05 + (h2(x, y, 2) - .5) * .15, x, y)); return P.done(); })()));
  // trunk: tapered segments along a gentle curve (leaning out, top curving back up)
  const pts = []; for (let i = 0; i <= 7; i++) { const u = i / 7; pts.push(new THREE.Vector3(lean * h * .42 * (u * u * .75 + u * .25), h * u, 0)); }
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < 7; i++) { const A = pts[i], B = pts[i + 1], L = A.distanceTo(B) + .06, r0 = .2 - i * .015, r1 = .2 - (i + 1) * .015;
    const geo = new THREE.CylinderGeometry(r1, r0, L, 7).translate(0, L / 2, 0); const m = new THREE.Mesh(geo, tm); m.castShadow = m.receiveShadow = true; m.position.copy(A); m.quaternion.setFromUnitVectors(up, B.clone().sub(A).normalize()); g.add(m); }
  const top = pts[7], crown = new THREE.Group(); crown.position.copy(top); g.add(crown); g.userData.crown = crown;
  const fm = frondMat(), L0 = Math.max(.8, h * .42 + .7), n = 9;
  for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + (rng() - .5) * .4, L = L0 * (.85 + rng() * .3);
    const f = new THREE.Mesh(frondGeo(L, .42 + rng() * .15, .95 + rng() * .35, L * .3), fm); f.rotation.y = a; f.castShadow = true; crown.add(f); }
  for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + rng(), L = L0 * .6; const f = new THREE.Mesh(frondGeo(L, 1.1, .7, L * .28), fm); f.rotation.y = a; f.castShadow = true; crown.add(f); }
  const nutM = _trunk.n ?? (_trunk.n = new THREE.MeshStandardMaterial({ color: '#6a4a1c', roughness: .7, flatShading: true }));
  for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(.16 * Math.max(.4, L0 / 3.4), 0), nutM); const a = k * 1.7 + rng(); c.position.set(Math.cos(a) * .2, -.18, Math.sin(a) * .2); c.castShadow = true; crown.add(c); }
  g.rotation.y = seed;
  g.userData.face = () => {};
  return g;
}

// —— Rain running down glass (shader on a plane), with a freeze/rewind time input ——
export function rainGlass(w, h) {
  const u = { t: { value: 0 }, k: { value: 1 }, tint: { value: new THREE.Color('#9ab4d8') } };
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `varying vec2 vUv; uniform float t, k; uniform vec3 tint;
      float h(float n){ return fract(sin(n * 91.7) * 43758.5); }
      void main(){ vec2 p = floor(vUv * vec2(${(w * 24) | 0}., ${(h * 24) | 0}.)); float c = 0.;
        for (int i = 0; i < 3; i++) { float col = p.x + float(i) * 37.; float sp = .35 + h(col) * .7, ph = h(col + 3.);
          float y = fract(p.y / ${(h * 24) | 0}. + t * sp * .35 + ph); float len = .05 + h(col + 9.) * .12;
          c += step(.93, h(col + 1.)) * smoothstep(len, 0., y) * (.6 + .4 * h(col + 5.)); }
        c += step(.996, h(p.x * 3.1 + p.y * 17.3)) * .5;
        gl_FragColor = vec4(tint * c * k, c * .55 * k); }` });
  const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); me.renderOrder = 4; return { mesh: me, u };
}
// a cool front fill ~2 m before a hero (billboards are lit from the front only)
export function frontFill(scene, col = '#9fb2e8', i = 1.2, dist = 7) { const L = new THREE.PointLight(col, i, dist, 2); scene.add(L); return L; }
export function aimFill(L, hero, cam, k = 2, up = 1.4) { const p = hero.position.clone(), to = cam.position.clone().sub(p).setY(0).normalize(); L.position.copy(p).addScaledVector(to, k); L.position.y = p.y + up; }
export { step, seg, ss, clamp };
