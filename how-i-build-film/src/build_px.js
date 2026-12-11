// Pixel-art coastal buildings after Sumanth's reference sheets (café town, Mangaluru temple): real 3D massing,
// every facade painted pixel by pixel (16 px per metre) with an emissive mask for lit windows; terracotta tile roofs.
import * as THREE from 'three';
import { PX, ramp, hex, h2, mulberry, texOf } from './px.js';
import { palm } from './common.js';

const D = 16;
export const PAL = {
  white: ['#9a8e7e', '#c6baa6', '#e4dac8', '#f6f0e4'],
  cream: ['#9c8460', '#c4ae84', '#dfcba0', '#f0e2bc'],
  blue: ['#304c7a', '#4a6ca0', '#6a8ec0', '#94b4da'],
  beige: ['#8a7e6c', '#b0a48e', '#d0c4ac', '#e8dec8'],
  rose: ['#9a6a5e', '#c48c7e', '#deac9c', '#f0cabc'],
  dark: ['#121216', '#1c1c22', '#2a2a32', '#3a3a44'],
  wood: ['#22120a', '#402412', '#62391e', '#85562c'],
  woodL: ['#4a2a14', '#6e4422', '#946034', '#b8824a'],
  stone: ['#4a3c34', '#66564a', '#827062', '#9e8c7c'],
  warm: ['#3a1c0c', '#8a4a1c', '#d08a3a', '#ffd27a', '#fff2c8'],
  cool: ['#161e2a', '#2a384a', '#486076', '#7696ae', '#a8c4d8'],
  bloom: ['#58103e', '#942260', '#ca3c84', '#ee6ea8', '#ffa6ca'],
  leaf: ['#10260e', '#1e4018', '#326024', '#4c822e', '#74a43e'],
  roof: ['#38120a', '#662214', '#96381c', '#c0562a', '#de7842'],
  bdoor: ['#12224a', '#203e78', '#325ca2', '#5280c2'],
  gold: ['#5a3a08', '#9a6c14', '#d4a028', '#f4d060', '#fff0a0'],
  red: ['#5a1410', '#8a2218', '#b23a26', '#d05a3a'],
  awnR: ['#7a1a1a', '#b02a2a', '#d84a40'],
};
const RR = {}; const R = (k, d = .3) => RR[k + d] ?? (RR[k + d] = ramp(PAL[k], d));

// —— the facade painter ——
class Fa {
  constructor(wm, hm, wall = 'white') {
    this.W = Math.max(2, Math.round(wm * D)); this.H = Math.max(2, Math.round(hm * D)); this.P = new PX(this.W, this.H); this.E = new PX(this.W, this.H); this.E.fill(() => [0, 0, 0]); this.wallK = wall;
    const W = R(wall, .35);
    this.P.fill((x, y) => { let v = .66 + (h2(x, y, 3) - .5) * .1 + (h2(x >> 2, y >> 3, 5) - .5) * .1 - (y / this.H) * .06; if (h2(x >> 1, 0, 9) < .05 && y > this.H * .5) v -= .06; return W(v, x, y); });
  }
  set(x, y, c, e) { this.P.set(x, y, c); if (e) this.E.set(x, y, e); }
  rect(x, y, w, h, f, e) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = typeof f === 'function' ? f(x + i, y + j, i, j) : f; if (c) this.set(x + i, y + j, c, typeof e === 'function' ? e(x + i, y + j, c) : e); } }
  cornice(y = 0, k = 'white') { const W = R(k, .3); this.rect(0, y, this.W, 2, (x, yy, i, j) => W(j ? .95 : .75, x, yy)); this.rect(0, y + 2, this.W, 1, (x, yy) => W(.2, x, yy)); }
  band(y, h, k, v = .55) { const W = R(k, .35); this.rect(0, y, this.W, h, (x, yy, i, j) => W(v + (h2(x, yy, 4) - .5) * .12 - (j === 0 ? -.2 : 0), x, yy)); }
  base(h = 5, k = 'stone') { const W = R(k, .35); this.rect(0, this.H - h, this.W, h, (x, y, i, j) => { const row = (y - (this.H - h)) >> 1, o = row % 2 ? 3 : 0; return W(((x + o) % 6 === 0 || j % 2 === 1 && j === h - 1) ? .2 : .5 + (h2((x + o) / 6 | 0, row, 6) - .5) * .4, x, y); }); this.rect(0, this.H - h - 1, this.W, 1, (x, y) => W(.85, x, y)); }
  // window: o.arch, o.glass ('warm'|'cool'), o.mull [cols, rows], o.shut (palette), o.frame (palette)
  win(x, y, w, h, o = {}) {
    const r = w / 2, inside = (px, py) => px >= x && px < x + w && py >= y && py < y + h && (!o.arch || py >= y + r || ((px + .5 - (x + r)) ** 2 + (py + .5 - (y + r)) ** 2 <= r * r));
    const F = R(o.frame ?? 'wood', .3), G = R(o.glass === 'cool' ? 'cool' : 'warm', .45), warm = o.glass !== 'cool', ft = o.ft ?? 1, rng = mulberry(x * 31 + y * 7);
    const lamps = warm ? [...Array(Math.max(1, Math.round(w / 9)))].map((_, i) => x + Math.round((i + .5) * w / Math.max(1, Math.round(w / 9)))) : [];
    const [mc, mr] = o.mull ?? [w > 10 ? Math.round(w / 6) : 2, h > 14 ? 2 : 1];
    for (let py = y - 1; py < y + h + 1; py++) for (let px = x - 1; px < x + w + 1; px++) {
      if (!inside(px, py)) continue;
      let edge = false; for (let k = 1; k <= ft; k++) if (!inside(px - k, py) || !inside(px + k, py) || !inside(px, py - k) || !inside(px, py + k)) edge = true;
      if (edge) { this.set(px, py, F(.6 - (py - y) / h * .3, px, py), [0, 0, 0]); continue; }
      const gx = px - x - ft, gy = py - y - ft, gw = w - 2 * ft, gh = h - 2 * ft;
      if ((mc > 1 && gx > 0 && gx < gw - 1 && (gx % Math.round(gw / mc)) === 0) || (mr > 1 && Math.abs(gy - Math.round(gh / mr)) < .5 && py > y + (o.arch ? r : 0))) { this.set(px, py, F(.45, px, py), [0, 0, 0]); continue; }
      let v;
      if (warm) { v = .78 - gy / gh * .45 + (h2(px, py, 2) - .5) * .12; if (gy > gh * .62 && h2(px >> 1, py >> 2, 11) < .45) v -= .32; if (lamps.some(lx => Math.abs(px - lx) < 1) && gy >= 2 && gy <= 3) v = 1; }
      else { v = .5 + ((px - x + (h - (py - y)) * .8) % 9 < 2 ? .35 : 0) - gy / gh * .2 + (h2(px, py, 2) - .5) * .1; }
      const c = G(v, px, py); this.set(px, py, c, warm ? c : hex('#ffb35a').map(q => q * (.25 + .35 * (h2(px >> 2, py >> 2, 1)))));
    }
    if (o.sill !== false) { const S = R(this.wallK, .3); this.rect(x - 1, y + h, w + 2, 1, (px, py) => S(.95, px, py)); this.rect(x - 1, y + h + 1, w + 2, 1, (px, py) => S(.25, px, py)); }
    if (o.shut) { const SH = R(o.shut, .3); for (const sx of [x - Math.ceil(w / 2) - 1, x + w + 1]) this.rect(sx, y + (o.arch ? r : 0), Math.ceil(w / 2), h - (o.arch ? r : 0), (px, py, i, j) => SH(j % 2 ? .35 : .65, px, py)); }
    if (o.keystone) { const S = R(this.wallK, .3); this.rect(x + Math.floor(w / 2) - 1, y - 2, 3, 2, (px, py) => S(.95, px, py)); }
  }
  door(x, y, w, h, o = {}) {
    const P = R(o.col ?? 'wood', .3), r = w / 2, inside = (px, py) => px >= x && px < x + w && py >= y && py < y + h && (!o.arch || py >= y + r || ((px + .5 - (x + r)) ** 2 + (py + .5 - (y + r)) ** 2 <= r * r));
    const G = R('warm', .45);
    for (let py = y; py < y + h; py++) for (let px = x; px < x + w; px++) {
      if (!inside(px, py)) continue;
      const edge = !inside(px - 1, py) || !inside(px + 1, py) || !inside(px, py - 1);
      const mid = o.double && Math.abs(px + .5 - (x + r)) < 1;
      const glass = o.glass && !edge && !mid && py < y + h * .55 && py > y + 1 && (px - x) % Math.max(3, Math.round(r)) !== 0;
      if (glass) { const c = G(.75 - (py - y) / h + (h2(px, py, 2) - .5) * .1, px, py); this.set(px, py, c, c); continue; }
      let v = edge || mid ? .2 : .55 + ((px - x) % 3 === 0 ? -.18 : 0) + (h2(px, py >> 2, 8) - .5) * .12; if (!edge && (py - y) % Math.round(h / 3) === 0) v -= .12;
      this.set(px, py, P(v, px, py), [0, 0, 0]);
    }
    const kx = o.double ? x + Math.round(r) + 1 : x + w - 3; this.set(kx, y + Math.round(h * .58), hex('#e8c060')); if (o.double) this.set(x + Math.round(r) - 2, y + Math.round(h * .58), hex('#e8c060'));
    if (o.step !== false) this.rect(x - 1, y + h, w + 2, 1, (px, py) => R('stone', .3)(.8, px, py));
  }
  bloom(x, y, w, h, seed = 1, n = 40) {
    const rng = mulberry(seed * 977 + 13), L = R('leaf', .5), B = R('bloom', .5);
    for (let i = 0; i < n; i++) { const cx = x + rng() * w, cy = y + Math.pow(rng(), 1.4) * h, rr = 1.4 + rng() * 2.6;
      for (let py = Math.floor(cy - rr); py <= cy + rr; py++) for (let px = Math.floor(cx - rr); px <= cx + rr; px++) { const d = Math.hypot(px + .5 - cx, (py + .5 - cy) * 1.15) / rr; if (d > 1 || h2(px, py, seed) < d * .45) continue; this.set(px, py, L(.75 - d * .5 - (py - cy) * .05 + (h2(px, py, 4) - .5) * .3, px, py), [0, 0, 0]); } }
    for (let i = 0; i < n * 1.3; i++) { const cx = x + rng() * w, cy = y + Math.pow(rng(), 1.6) * h * .9, rr = .9 + rng() * 2.1;
      for (let py = Math.floor(cy - rr); py <= cy + rr; py++) for (let px = Math.floor(cx - rr); px <= cx + rr; px++) { const d = Math.hypot(px + .5 - cx, py + .5 - cy) / rr; if (d > 1 || h2(px, py, seed + 3) < .25) continue; this.set(px, py, B(.88 - d * .55 - (py - cy) * .06 + (h2(px, py, 5) - .5) * .25, px, py), [0, 0, 0]); } }
  }
  vines(x, w, len, seed = 2) { const L = R('leaf', .5), rng = mulberry(seed); for (let px = x; px < x + w; px++) { const l = len * (.3 + rng() * .9); for (let py = 0; py < l; py++) if (h2(px, py, seed) > .25 || py < 3) this.set(px, py, L(.75 - py / l * .5 + (h2(px, py, 1) - .5) * .4, px, py), [0, 0, 0]); } }
  rail(x, y, w, h = 6, k = 'woodL') { const P = R(k, .3); this.rect(x, y, w, 2, (px, py, i, j) => P(j ? .4 : .8, px, py), [0, 0, 0]); this.rect(x, y + h - 1, w, 1, (px, py) => P(.4, px, py), [0, 0, 0]); for (let px = x + 1; px < x + w; px += 3) this.rect(px, y + 2, 1, h - 3, (qx, qy) => P(.6, qx, qy), [0, 0, 0]);
    const S = R('stone', .3); this.rect(x - 1, y + h, w + 2, 2, (px, py, i, j) => S(j ? .3 : .75, px, py)); }
  lantern(x, y) { this.rect(x - 1, y, 3, 1, hex('#1a1a1e')); this.rect(x - 1, y + 1, 3, 3, (px, py) => (px === x ? hex('#fff0b0') : hex('#e0a040')), (px, py, c) => c); this.rect(x - 1, y + 4, 3, 1, hex('#1a1a1e')); this.set(x, y - 1, hex('#1a1a1e')); }
  lights(x0, x1, y, sag = 3) { for (let px = x0; px <= x1; px++) { const u = (px - x0) / (x1 - x0), py = Math.round(y + Math.sin(u * Math.PI) * sag); this.set(px, py, hex('#2a2420')); if ((px - x0) % 4 === 2) this.set(px, py + 1, hex('#ffe0a0'), hex('#ffd890')); } }
  cup(cx, cy, s = 1, col = '#ffd890', glowOn = true) { const c = hex(col), e = glowOn ? c : null; for (let a = 0; a < 40; a++) { const t = a / 40 * Math.PI * 2; this.set(Math.round(cx + Math.cos(t) * 6 * s), Math.round(cy + Math.sin(t) * 6 * s), c, e); }
    this.rect(Math.round(cx - 3 * s), Math.round(cy - 1 * s), Math.round(5 * s), Math.round(4 * s), c, e); this.rect(Math.round(cx + 2 * s), Math.round(cy), Math.max(1, Math.round(s)), Math.round(2 * s), c, e); this.rect(Math.round(cx - 2 * s), Math.round(cy - 4 * s), 1, 2, c, e); this.rect(Math.round(cx), Math.round(cy - 4 * s), 1, 2, c, e); }
  lattice(x, y, w, h) { const W = R('wood', .3); this.rect(x, y, w, h, (px, py, i, j) => (i === 0 || j === 0 || i === w - 1 || j === h - 1) ? W(.25, px, py) : ((i + j) % 3 === 0 || (i - j + 99) % 3 === 0) ? W(.6, px, py) : hex('#1a0e08'), (px, py, c) => (c[0] === 26 ? [90, 50, 16] : [0, 0, 0])); }
  mat(o = {}) { const m = new THREE.MeshStandardMaterial({ map: texOf(this.P.done(), { mip: true }), emissiveMap: texOf(this.E.done(), { mip: true }), emissive: '#ffffff', emissiveIntensity: 0, roughness: .95, transparent: false, alphaTest: o.alpha ? .5 : 0, side: o.side ?? THREE.FrontSide }); return m; }
}

// —— tiles, roofs ——
const _tile = {};
function tileMat(k = 'roof') {
  if (_tile[k]) return _tile[k];
  const P = new PX(32, 32), T = R(k, .25);
  P.fill((x, y) => { const cx = x % 4, cy = y % 6, col = x >> 2, row = (y / 6) | 0; let v = [.32, .72, .62, .3][cx] + (cy === 5 ? -.3 : cy === 0 ? .1 : 0) + (h2(col, row, 7) - .5) * .28; if (h2(col, row, 9) < .07) v -= .22; return T(v, x, y); });
  const t = texOf(P.done(), { mip: true, repeat: [1, 1] });
  return (_tile[k] = new THREE.MeshStandardMaterial({ map: t, roughness: .9, side: THREE.DoubleSide }));
}
const flat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? .9, metalness: o.m ?? 0, flatShading: true, ...o.x });
const M = {}; const fm = (c, o) => M[c + JSON.stringify(o ?? {})] ?? (M[c + JSON.stringify(o ?? {})] = flat(c, o));
const sh = me => { me.castShadow = true; me.receiveShadow = true; return me; };
const bx = (w, h, d, m, x = 0, y = 0, z = 0) => { const me = sh(new THREE.Mesh(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), m)); me.position.set(x, y, z); return me; };
const cyl = (r0, r1, h, m, x = 0, y = 0, z = 0, n = 8) => { const me = sh(new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, n).translate(0, h / 2, 0), m)); me.position.set(x, y, z); return me; };

// triangles with outward-facing winding: each face [verts], uvs, outward hint
function faceGeo(faces) {
  const pos = [], uv = [];
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3();
  for (const [vs, uvs, out] of faces) for (let i = 1; i + 1 < vs.length; i++) {
    let ids = [0, i, i + 1]; A.fromArray(vs[0]); B.fromArray(vs[i]); C.fromArray(vs[i + 1]); N.subVectors(B, A).cross(C.clone().sub(A));
    if (N.dot(new THREE.Vector3(...out)) < 0) ids = [0, i + 1, i];
    for (const k of ids) { pos.push(...vs[k]); uv.push(...uvs[k]); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
}
// hip roof over a w×d body; base y0, rise h, overhang ov; ridge along the longer side
export function hipRoof(w, d, h, ov = .5, k = 'roof') {
  const g = new THREE.Group(), swap = d > w; const W2 = (swap ? d : w) / 2 + ov, D2 = (swap ? w : d) / 2 + ov, r = Math.max(0, W2 - D2), s = Math.hypot(D2, h) / 2, s2 = Math.hypot(W2 - r, h) / 2;
  const faces = [
    [[[-W2, 0, D2], [W2, 0, D2], [r, h, 0], [-r, h, 0]], [[-W2 / 2, 0], [W2 / 2, 0], [r / 2, s], [-r / 2, s]], [0, 1, 1]],
    [[[W2, 0, -D2], [-W2, 0, -D2], [-r, h, 0], [r, h, 0]], [[W2 / 2, 0], [-W2 / 2, 0], [-r / 2, s], [r / 2, s]], [0, 1, -1]],
    [[[-W2, 0, -D2], [-W2, 0, D2], [-r, h, 0]], [[-D2 / 2, 0], [D2 / 2, 0], [0, s2]], [-1, 1, 0]],
    [[[W2, 0, D2], [W2, 0, -D2], [r, h, 0]], [[-D2 / 2, 0], [D2 / 2, 0], [0, s2]], [1, 1, 0]],
  ];
  const roof = sh(new THREE.Mesh(faceGeo(faces), tileMat(k))); g.add(roof);
  const cap = fm(PAL.roof[1]); if (r > 0) g.add(bx(2 * r + .3, .16, .32, cap, 0, h - .06, 0));
  for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) g.add(rod([sx * W2, 0, sz * D2], [sx * r, h, 0], .09, cap));
  g.add(bx(2 * W2, .16, 2 * D2, fm('#4a2c1c'), 0, -.16, 0));                 // eaves / soffit board
  if (swap) g.rotation.y = Math.PI / 2;
  return g;
}
// gable roof: ridge along x; gable triangle ends get mat `gm` (or wall-coloured)
export function gableRoof(w, d, h, ov = .4, k = 'roof', gm = null) {
  const g = new THREE.Group(), W2 = w / 2 + ov, D2 = d / 2 + ov, s = Math.hypot(D2, h) / 2;
  const faces = [
    [[[-W2, 0, D2], [W2, 0, D2], [W2, h, 0], [-W2, h, 0]], [[-W2 / 2, 0], [W2 / 2, 0], [W2 / 2, s], [-W2 / 2, s]], [0, 1, 1]],
    [[[W2, 0, -D2], [-W2, 0, -D2], [-W2, h, 0], [W2, h, 0]], [[W2 / 2, 0], [-W2 / 2, 0], [-W2 / 2, s], [W2 / 2, s]], [0, 1, -1]],
  ];
  g.add(sh(new THREE.Mesh(faceGeo(faces), tileMat(k))));
  g.add(bx(2 * W2 + .1, .18, .34, fm(PAL.roof[1]), 0, h - .08, 0));
  if (gm) { const d2 = d / 2; const tri = faceGeo([[[[w / 2, 0, -d2], [w / 2, 0, d2], [w / 2, h - .06, 0]], [[0, 0], [1, 0], [.5, 1]], [1, 0, 0]], [[[-w / 2, 0, d2], [-w / 2, 0, -d2], [-w / 2, h - .06, 0]], [[0, 0], [1, 0], [.5, 1]], [-1, 0, 0]]]);
    g.add(sh(new THREE.Mesh(tri, gm))); }
  g.add(bx(2 * W2, .14, 2 * D2, fm('#4a2c1c'), 0, -.14, 0));
  return g;
}
const _up = new THREE.Vector3(0, 1, 0);
function rod(a, b, r, m) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B); const me = sh(new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 5), m)); me.position.copy(A).add(B).multiplyScalar(.5); me.quaternion.setFromUnitVectors(_up, B.clone().sub(A).normalize()); return me; }

// box body with a material per face: [+x, -x, top, bottom, +z (front), -z (back)]
function body(w, h, d, F, B, S1, S2, top) { const me = sh(new THREE.Mesh(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), [S1, S2 ?? S1, top, top, F, B ?? F])); return me; }

// —— props ——
function stripeTex(cols, n = 8, val = true) { const P = new PX(n * 4, 16); P.fill((x, y) => { const c = hex(cols[Math.floor(x / 4) % cols.length]); const k = .82 + (y / 16) * .18 + (h2(x, y, 3) - .5) * .06; return c.map(q => Math.min(255, q * k)); }); return texOf(P.done(), { mip: true }); }
export function awning(w, out, drop, cols = ['#c8342e', '#f2e6d4']) {
  const g = new THREE.Group(), L = Math.hypot(out, drop), t = stripeTex(cols, Math.round(w / .5));
  const m = new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: .9 });
  const p = sh(new THREE.Mesh(new THREE.PlaneGeometry(w, L), m)); p.rotation.x = -Math.PI / 2 + Math.atan2(drop, out); p.position.set(0, -drop / 2, out / 2); g.add(p);
  const VP = new PX(Math.round(w / .5) * 4, 8); VP.fill((x, y) => { const cx = x % 4; if (y > 4 && (cx === 0 || cx === 3) && y > 5) return null; if (y > 6 && cx !== 1 && cx !== 2) return null; return hex(cols[Math.floor(x / 4) % cols.length]).map(q => q * (y === 0 ? .7 : .95)); });
  const vm = new THREE.MeshStandardMaterial({ map: texOf(VP.done()), side: THREE.DoubleSide, alphaTest: .5, roughness: .9 });
  const v = sh(new THREE.Mesh(new THREE.PlaneGeometry(w, .32).translate(0, -.16, 0), vm)); v.position.set(0, -drop, out); g.add(v);
  return g;
}
function railTex(w, h, k = 'woodL') { const P = new PX(Math.round(w * D), Math.round(h * D)), C = R(k, .3); P.fill((x, y) => (y < 2 ? C(y ? .45 : .85, x, y) : y >= P.h - 1 ? C(.4, x, y) : (x % 3 === 0 ? C(.6, x, y) : null))); return new THREE.MeshStandardMaterial({ map: texOf(P.done(), { mip: true }), alphaTest: .5, side: THREE.DoubleSide, roughness: .9 }); }
export function balcony(w, out, k = 'woodL') {
  const g = new THREE.Group(); g.add(bx(w, .16, out, fm('#cfc2ae'), 0, -.16, out / 2));
  const rm = railTex(w, .95, k), front = sh(new THREE.Mesh(new THREE.PlaneGeometry(w, .95).translate(0, .475, 0), rm)); front.position.set(0, 0, out); g.add(front);
  const sm = railTex(out, .95, k); for (const s of [-1, 1]) { const p = sh(new THREE.Mesh(new THREE.PlaneGeometry(out, .95).translate(0, .475, 0), sm)); p.rotation.y = Math.PI / 2; p.position.set(s * w / 2, 0, out / 2); g.add(p); }
  return g;
}
export function tableSet(seed = 0) {
  const g = new THREE.Group(), wd = fm('#6a4024'), dk = fm('#3a2414');
  g.add(cyl(.42, .42, .05, wd, 0, .72, 0, 10), cyl(.04, .04, .72, dk), cyl(.22, .22, .03, dk, 0, 0, 0, 8));
  for (const a of [0, Math.PI]) { const c = new THREE.Group(); c.add(bx(.42, .05, .42, wd, 0, .44, 0), bx(.42, .5, .05, wd, 0, .44, -.2)); for (const [lx, lz] of [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]]) c.add(bx(.04, .44, .04, dk, lx, 0, lz)); c.position.set(Math.sin(a + seed) * .72, 0, Math.cos(a + seed) * .72); c.rotation.y = a + seed + Math.PI; g.add(c); }
  return g;
}
export function umbrella(col = '#f0e4cc') { const g = new THREE.Group(); g.add(cyl(.035, .035, 2.4, fm('#3a2a1c'))); const c = sh(new THREE.Mesh(new THREE.ConeGeometry(1.4, .55, 8), fm(col))); c.position.y = 2.45; g.add(c); g.add(tableSet(.4)); return g; }
export function pot(s = 1, flowers = false, seed = 1) {
  const g = new THREE.Group(), rng = mulberry(seed * 51 + 3); g.add(cyl(.22 * s, .16 * s, .36 * s, fm('#b0603a'), 0, 0, 0, 8), cyl(.24 * s, .24 * s, .05 * s, fm('#c47648'), 0, .34 * s, 0, 8));
  const L = ['#244a1c', '#346226', '#4c822e', '#3a6a24'];
  for (let i = 0; i < 5; i++) { const me = sh(new THREE.Mesh(new THREE.IcosahedronGeometry((.16 + rng() * .12) * s, 0), fm(L[i % 4]))); me.position.set((rng() - .5) * .3 * s, (.48 + rng() * .3) * s, (rng() - .5) * .3 * s); g.add(me); }
  if (flowers) for (let i = 0; i < 4; i++) { const me = sh(new THREE.Mesh(new THREE.IcosahedronGeometry(.09 * s, 0), fm(['#e0508e', '#f07aa8', '#c83a78'][i % 3]))); me.position.set((rng() - .5) * .36 * s, (.62 + rng() * .25) * s, (rng() - .3) * .3 * s); g.add(me); }
  return g;
}
export function bush(w = 1, seed = 1, flowers = 0) {
  const g = new THREE.Group(), rng = mulberry(seed * 13 + 5), L = ['#1e4018', '#2e5a22', '#3e7228', '#4c822e'];
  for (let i = 0; i < 6 * w; i++) { const me = sh(new THREE.Mesh(new THREE.IcosahedronGeometry(.25 + rng() * .25, 0), fm(L[i % 4]))); me.position.set((rng() - .5) * w, .2 + rng() * .35, (rng() - .5) * .5); g.add(me); }
  for (let i = 0; i < flowers * w; i++) { const me = sh(new THREE.Mesh(new THREE.IcosahedronGeometry(.11 + rng() * .08, 0), fm(['#e0508e', '#f07aa8', '#c83a78'][i % 3]))); me.position.set((rng() - .5) * w, .35 + rng() * .4, (rng() - .2) * .5); g.add(me); }
  return g;
}
// bougainvillea spilling over a wall top / corner (3D clumps): along x from x0 to x1 at height y, hanging down to y - hang
export function bougClumps(x0, x1, y, hang, z, seed = 1, n = 18) {
  const g = new THREE.Group(), rng = mulberry(seed * 7 + 1), P = ['#c83a78', '#e0508e', '#f07aa8', '#a82a64'], L = ['#244a1c', '#346226', '#3e7228'];
  for (let i = 0; i < n * 3; i++) { const x = x0 + rng() * (x1 - x0), yy = y - Math.pow(rng(), 1.8) * hang; const big = sh(new THREE.Mesh(new THREE.IcosahedronGeometry(.08 + rng() * .14, 0), fm(rng() < .35 ? L[i % 3] : P[i % 4]))); big.position.set(x, yy, z + .04 + rng() * .22); g.add(big); }
  return g;
}
export function hangSign(glowOn = true) {
  const g = new THREE.Group(), dk = fm('#1a1a1e', { m: .4, r: .5 }); g.add(bx(.9, .06, .06, dk, .4, 0, 0)); g.add(rod([0, -.5, 0], [.7, 0, 0], .025, dk));
  const P = new PX(24, 24); P.fill((x, y) => { const d = Math.hypot(x - 11.5, y - 11.5); return d > 11.5 ? null : d > 10 ? [60, 34, 18] : [52, 30, 18]; });
  const F = new Fa(1.5, 1.5); F.P = P; F.E = new PX(24, 24); F.E.fill(() => [0, 0, 0]); F.cup(12, 13, 1.1, '#f6dca0', glowOn);
  const m = F.mat({ alpha: 1, side: THREE.DoubleSide }); const s = new THREE.Mesh(new THREE.PlaneGeometry(.75, .75).translate(0, -.375, 0), m); s.castShadow = true; s.position.set(.62, -.05, 0); g.add(s);
  g.userData.lit = m; return g;
}
export function chalkboard() { const g = new THREE.Group(), P = new PX(12, 16); P.fill((x, y) => (x === 0 || y === 0 || x === 11 || y === 15) ? [90, 56, 30] : (y % 3 === 1 && x > 2 && x < 9 + (y % 2)) ? [220, 220, 210] : [30, 38, 34]);
  const m = new THREE.MeshStandardMaterial({ map: texOf(P.done()), roughness: .9 }); for (const s of [-1, 1]) { const p = sh(new THREE.Mesh(new THREE.BoxGeometry(.6, .9, .04).translate(0, .45, 0), m)); p.rotation.x = s * .22; p.position.z = s * .1; g.add(p); } return g; }
export function wallLamp() { const g = new THREE.Group(), dk = fm('#1a1a1e', { m: .4, r: .5 }); g.add(bx(.06, .06, .3, dk, 0, .25, .15)); const m = new THREE.MeshStandardMaterial({ color: '#ffe0a0', emissive: '#ffc870', emissiveIntensity: .4 }); g.add(bx(.18, .26, .18, m, 0, 0, .32), bx(.22, .05, .22, dk, 0, .26, .32)); g.userData.lit = m; return g; }

// —— the building catalogue (front faces +z). Each returns a Group with userData.lits = [{ m, night, day }] ——
function lit(g, m, night, day = 0) { (g.userData.lits ??= []).push({ m, night, day }); }
function sideFa(d, h, wall, o = {}) { const F = new Fa(d, h, wall); if (o.cornice !== false) F.cornice(0, wall); F.base(4); const n = Math.max(1, Math.floor(d / 3)); for (let f = 0; f < (o.floors ?? 1); f++) for (let i = 0; i < n; i++) F.win(Math.round((i + .5) * F.W / n) - 5, 14 + f * 52, 10, 16, { glass: o.glass ?? 'cool', shut: o.shut }); if (o.bloom) F.bloom(0, 0, F.W * .5, F.H * .6, o.bloom, 26); return F; }
const topM = () => fm('#7a6a5a');

export const BUILD = {
  // the hero café: white stucco, bougainvillea over the left, red-striped awning, shop windows, two arched windows, cup sign
  cafe1(seed = 1) {
    const w = 11, h = 4.6, d = 6.4, g = new THREE.Group(), F = new Fa(w, h, 'white');
    F.cornice(0); F.base(5);
    F.win(10, 20, 52, 46, { glass: 'warm', mull: [5, 2] });                 // big shop window
    F.door(66, 22, 22, 46, { glass: 1, double: 1 });
    F.win(96, 22, 26, 44, { glass: 'warm', mull: [3, 2] });
    F.win(134, 20, 14, 30, { glass: 'warm', arch: 1, keystone: 1 }); F.win(156, 20, 14, 30, { glass: 'warm', arch: 1, keystone: 1 });
    F.bloom(0, 0, 70, 26, seed + 4, 50); F.bloom(0, 0, 12, 60, seed + 9, 20);
    F.lantern(128, 30);
    const Fm = F.mat(), S = sideFa(d, h, 'white', { bloom: seed + 2 }).mat();
    g.add(body(w, h, d, Fm, Fm, S, S, topM()));
    const roof = hipRoof(w, d, 2.5, .55); roof.position.y = h; g.add(roof);
    g.add(bx(.7, 1.4, .7, fm('#d8ccb8'), 3.2, h + .9, -1.2), bx(.8, .12, .8, fm(PAL.roof[1]), 3.2, h + 2.3, -1.2));   // chimney
    const aw = awning(8.6, 1.6, .9); aw.position.set(-1.1, 3.55, d / 2); g.add(aw);
    const hs = hangSign(); hs.position.set(-w / 2, 3.2, d / 2 + .05); hs.rotation.y = Math.PI; g.add(hs);
    g.add(bougClumps(-w / 2 + .1, -.8, h - .05, 1.5, d / 2, seed, 26));
    for (const [x, z, s] of [[-2.6, d / 2 + 2.6, 0], [.6, d / 2 + 2.8, .7], [3.6, d / 2 + 2.5, 1.3]]) { const t = tableSet(s); t.position.set(x, 0, z); g.add(t); }
    for (const [x, f] of [[-5.1, 1], [-4.4, 0], [4.9, 1], [5.3, 0], [1.6, 0]]) { const p = pot(1.2, !!f, x * 10); p.position.set(x, 0, d / 2 + .45); g.add(p); }
    const cb = chalkboard(); cb.position.set(-3.6, 0, d / 2 + 1.3); cb.rotation.y = .3; g.add(cb);
    lit(g, Fm, 1, .32); lit(g, S, .5, 0); lit(g, hs.userData.lit, 1, .2);
    return g;
  },
  // modern café: dark frame, full glass front, wooden slat panel with a neon cup, vines over the top
  cafe2(seed = 2) {
    const w = 10.5, h = 4.4, d = 6.2, g = new THREE.Group(), F = new Fa(w, h, 'dark');
    F.rect(0, 0, F.W, 8, (x, y) => R('dark', .3)(y < 2 ? .9 : .5, x, y));
    F.win(4, 10, 112, 56, { glass: 'warm', mull: [6, 1], frame: 'dark', ft: 2, sill: false });
    const Wd = R('woodL', .3); F.rect(120, 8, 48, 62, (x, y) => Wd(x % 4 === 0 ? .25 : .62 + (h2(x >> 2, y >> 3, 2) - .5) * .2, x, y));
    F.cup(144, 32, 1.4, '#ffe2a0');
    F.vines(0, 120, 26, seed); F.rect(0, F.H - 3, F.W, 3, R('stone', .3).bind(null, .4));
    const Fm = F.mat(), SF = new Fa(d, h, 'dark'); SF.vines(0, SF.W, 18, seed + 1); const S = SF.mat();
    g.add(body(w, h, d, Fm, Fm, S, S, topM()));
    g.add(bx(w + .3, .5, d + .3, fm('#18181c'), 0, h, 0));
    g.add(bougClumps(-w / 2, w / 2 - 3, h + .05, .7, d / 2, seed + 3, 14));
    for (const [x, s] of [[-3.2, 0], [0, .6]]) { const t = tableSet(s); t.position.set(x, 0, d / 2 + 1.8); g.add(t); }
    for (const x of [-4.9, 4.9]) { const p = pot(1.3, false, x); p.position.set(x, 0, d / 2 + .4); g.add(p); }
    const cb = chalkboard(); cb.position.set(3.2, 0, d / 2 + 1); cb.rotation.y = -.25; g.add(cb);
    lit(g, Fm, 1, .35); lit(g, S, .3);
    return g;
  },
  // two storeys: arched ground floor, a wooden balcony with a canvas awning, umbrellas, a round cup sign
  cafe3(seed = 3) {
    const w = 11, h = 7.2, d = 7, g = new THREE.Group(), F = new Fa(w, h, 'cream');
    F.cornice(0, 'cream'); F.base(5);
    for (const [x, wd] of [[18, 22], [80, 30], [130, 30]]) F.win(x, 64, wd, 46, { glass: 'warm', arch: 1, mull: [3, 2], keystone: 1 });
    F.door(48, 70, 22, 41, { glass: 1, double: 1, arch: 1 });
    for (const x of [16, 52, 92, 128, 160]) F.win(x, 18, 14, 24, { glass: 'warm', mull: [2, 2] });
    F.lights(4, 172, 48, 3); F.bloom(0, 0, 26, 90, seed + 2, 34); F.lantern(74, 60); F.lantern(118, 60);
    const Fm = F.mat(), S = sideFa(d, h, 'cream', { floors: 2, glass: 'warm' }).mat();
    g.add(body(w, h, d, Fm, Fm, S, S, topM()));
    const roof = hipRoof(w, d, 2.6, .55); roof.position.y = h; g.add(roof);
    const b = balcony(w - .4, 1.3); b.position.set(0, 3.55, d / 2); g.add(b);
    const aw = awning(w - .6, 1.4, .7, ['#e8dcc4', '#f6eedc']); aw.position.set(0, h - .25, d / 2); g.add(aw);
    const hs = hangSign(); hs.position.set(w / 2, 2.9, d / 2 + .05); g.add(hs);
    for (const [x, z] of [[-3.4, d / 2 + 2.6], [1.8, d / 2 + 2.8]]) { const u = umbrella(); u.position.set(x, 0, z); g.add(u); }
    for (const x of [-5.2, 4.4, 5.3]) { const p = pot(1.1, x < 0, x * 3); p.position.set(x, 0, d / 2 + .4); g.add(p); }
    g.add(bougClumps(-w / 2 + .1, -w / 2 + 1.6, h - .1, 4.6, d / 2, seed, 18));
    lit(g, Fm, 1, .3); lit(g, S, .6); lit(g, hs.userData.lit, 1, .2);
    return g;
  },
  // white chapel-like café: a front gable with blue trim, two tall arched blue doors, bougainvillea, a palm
  cafe4(seed = 4) {
    const w = 10, h = 4.8, d = 7, g = new THREE.Group(), F = new Fa(w, h, 'white');
    F.cornice(0); F.base(5);
    for (const x of [30, 100]) { F.door(x, 18, 30, 59, { col: 'bdoor', glass: 1, double: 1, arch: 1 }); }
    F.lantern(80, 22); F.bloom(0, 0, 28, 50, seed + 6, 34);
    const GF = new Fa(w, 2.6, 'white'); const BT = R('bdoor', .3);
    for (let y = 0; y < GF.H; y++) { const half = (y / GF.H) * GF.W / 2, cx = GF.W / 2; for (let x = 0; x < GF.W; x++) { const e = Math.abs(Math.abs(x + .5 - cx) - half); if (Math.abs(x + .5 - cx) > half + .5) GF.P.set(x, y, [0, 0, 0], 0); else if (e < 2) GF.P.set(x, y, BT(.6, x, y)); } }
    GF.rect(GF.W / 2 - 12, 18, 24, 16, (x, y, i, j) => (i === 0 || j === 0 || i === 23 || j === 15) ? hex('#3a2416') : hex('#f2ead8')); GF.cup(GF.W / 2, 27, .9, '#3a2416', false);
    GF.rect(0, GF.H - 3, GF.W, 3, (x, y) => BT(.5, x, y));
    const gm = GF.mat({ alpha: 1, side: THREE.DoubleSide });
    const Fm = F.mat(), S = sideFa(d, h, 'white', { glass: 'warm', shut: 'bdoor' }).mat();
    g.add(body(w, h, d, Fm, Fm, S, S, topM()));
    const roof = gableRoof(d, w, 2.6, .5, 'roof', gm); roof.rotation.y = Math.PI / 2; roof.position.y = h; g.add(roof);
    g.add(bougClumps(-w / 2 + .1, -w / 2 + 2.2, h - .05, 3.0, d / 2, seed, 20));
    const t = tableSet(.3); t.position.set(0, 0, d / 2 + 2); g.add(t);
    for (const [x, f] of [[-4.4, 1], [4.6, 0], [-1.4, 0], [1.6, 1]]) { const p = pot(1.1, !!f, x * 7); p.position.set(x, 0, d / 2 + .4); g.add(p); }
    const pl = palm(5.6, .3, 2.2); pl.position.set(w / 2 + .9, 0, d / 2 + .6); g.add(pl); g.userData.palms = [pl];
    lit(g, Fm, 1, .25); lit(g, S, .5);
    return g;
  },
  house1(seed = 5) {
    const w = 9.5, h = 6.6, d = 7, g = new THREE.Group(), F = new Fa(w, h, 'cream');
    F.cornice(0, 'cream'); F.base(5); F.band(50, 2, 'cream', .85);
    for (const x of [16, 60, 104, 128]) F.win(x, 14, 14, 26, { glass: 'cool', shut: x === 60 || x === 104 ? null : null, mull: [2, 2] });
    F.door(64, 64, 18, 37, { glass: 1 }); for (const x of [16, 104, 128]) F.win(x, 66, 14, 24, { glass: 'warm', mull: [2, 2] });
    const Fm = F.mat(), S = sideFa(d, h, 'cream', { floors: 2 }).mat();
    g.add(body(w, h, d, Fm, Fm, S, S, topM()));
    const roof = hipRoof(w, d, 2.4, .5); roof.position.y = h; g.add(roof);
    const b = balcony(4.6, 1.0); b.position.set(-.3, 3.3, d / 2); g.add(b);
    const aw = awning(2.4, .8, .45, ['#3a7a5a', '#f2e6d4', '#d8a030']); aw.position.set(2.3, 2.6, d / 2); g.add(aw);
    for (const [x, f] of [[-4, 0], [-3.2, 1], [4.2, 0]]) { const p = bush(1.2, x * 5 + seed, f ? 3 : 0); p.position.set(x, 0, d / 2 + .5); g.add(p); }
    lit(g, Fm, .6); lit(g, S, .4);
    return g;
  },
  shophouse(seed = 6) {
    const w = 9, h = 6.6, d = 7, g = new THREE.Group(), F = new Fa(w, h, 'white');
    F.cornice(0); F.base(4); F.band(52, 3, 'rose', .55);
    for (const x of [14, 60, 106]) F.win(x, 14, 16, 26, { glass: 'cool', mull: [2, 2] });
    F.win(8, 64, 54, 36, { glass: 'warm', mull: [4, 2] }); F.door(68, 62, 16, 39, { glass: 1 }); F.win(90, 64, 50, 36, { glass: 'warm', mull: [4, 2] });
    F.bloom(0, 0, 22, 64, seed + 1, 28);
    const Fm = F.mat(), S = sideFa(d, h, 'white', { floors: 2 }).mat();
    g.add(body(w, h, d, Fm, Fm, S, S, topM()));
    const roof = hipRoof(w, d, 2.4, .5); roof.position.y = h; g.add(roof);
    for (const x of [-2.2, 2.2]) { const aw = awning(3.6, 1.2, .7); aw.position.set(x, 3.0, d / 2); g.add(aw); }
    const b = balcony(w - 1, .9, 'woodL'); b.position.set(0, 3.45, d / 2); g.add(b);
    for (const x of [-3.9, 3.9]) { const p = pot(1.1, true, x * 2); p.position.set(x, 0, d / 2 + .4); g.add(p); }
    g.add(bougClumps(-w / 2 + .1, -w / 2 + 1.4, h - .1, 3.6, d / 2, seed, 14));
    lit(g, Fm, .8, .2); lit(g, S, .4);
    return g;
  },
  bluehouse(seed = 7) {
    const w = 9, h = 6.8, d = 7, g = new THREE.Group(), F = new Fa(w, h, 'blue');
    F.cornice(0, 'white'); F.base(5); F.band(52, 2, 'white', .8);
    for (const x of [16, 56]) F.win(x, 14, 16, 30, { glass: 'cool', arch: 1, frame: 'woodL', keystone: 1, mull: [2, 2] });
    for (const x of [96, 120]) F.win(x, 16, 14, 28, { glass: 'cool', frame: 'woodL', mull: [2, 2] });
    F.door(22, 64, 20, 41, { col: 'bdoor', arch: 1, glass: 1 }); F.win(60, 70, 16, 28, { glass: 'warm', arch: 1, mull: [2, 2] }); F.win(104, 70, 16, 28, { glass: 'warm', arch: 1, mull: [2, 2] });
    const Fm = F.mat(), S = sideFa(d, h, 'blue', { floors: 2 }).mat();
    g.add(body(w, h, d, Fm, Fm, S, S, topM()));
    const roof = hipRoof(w, d, 2.4, .5); roof.position.y = h; g.add(roof);
    const b = balcony(3.6, .9, 'dark'); b.position.set(2.4, 3.4, d / 2); g.add(b);
    for (const x of [-4, 4]) { const p = bush(1, x + seed, 2); p.position.set(x, 0, d / 2 + .5); g.add(p); }
    lit(g, Fm, .6); lit(g, S, .4);
    return g;
  },
  bungalow(seed = 8) {
    const w = 10, h = 3.6, d = 7, g = new THREE.Group(), F = new Fa(w, h, 'cream');
    F.cornice(0, 'cream'); F.base(5);
    for (const x of [14, 44, 116, 146]) F.win(x, 14, 16, 26, { glass: 'cool', mull: [2, 2] });
    F.door(74, 12, 20, 41, { glass: 0 });
    const Fm = F.mat(), S = sideFa(d, h, 'cream').mat();
    g.add(body(w, h, d, Fm, Fm, S, S, topM()));
    const roof = hipRoof(w, d, 2.2, .9); roof.position.y = h; g.add(roof);
    for (const [x, f] of [[-4, 2], [-2.2, 0], [2.4, 0], [4, 2]]) { const p = bush(1.4, x * 3 + seed, f); p.position.set(x, 0, d / 2 + .5); g.add(p); }
    for (const [x, z] of [[-3, 4], [3.4, 3.6]]) { const pl = palm(6.5, .35, x); pl.position.set(x, 0, -z); g.add(pl); (g.userData.palms ??= []).push(pl); }
    lit(g, Fm, .5); lit(g, S, .3);
    return g;
  },
  apartment(seed = 9, floors = 4) {
    const w = 7.5, fh = 2.9, h = floors * fh + .6, d = 8, g = new THREE.Group(), F = new Fa(w, h, 'beige');
    F.cornice(0, 'beige');
    for (let f = 0; f < floors; f++) { const y = 18 + f * fh * D; if (f === floors - 1) { F.win(16, y, 24, 26, { glass: 'warm', mull: [2, 1] }); F.door(54, y + 4, 12, 36, { glass: 1, col: 'woodL' }); F.win(80, y, 24, 26, { glass: 'warm', mull: [2, 1] }); continue; }
      for (const x of [12, 46, 82]) F.win(x, y, 26, 26, { glass: 'cool', mull: [2, 1] }); }
    F.rect(0, F.H - 6, F.W, 6, (x, y) => R('beige', .3)(.35, x, y));
    const Fm = F.mat(), S = sideFa(d, h, 'beige', { floors: floors, cornice: true }).mat();
    g.add(body(w, h, d, Fm, Fm, S, S, topM()));
    g.add(bx(w + .2, .5, d + .2, fm('#cfc2aa'), 0, h, 0));
    for (let k = 1; k < floors; k++) { const b = balcony(2.6, .8, 'dark'); b.position.set(0, k * fh + .1, d / 2); g.add(b); }
    const aw = awning(w - .6, 1.1, .6, ['#e8b030', '#f4e6c4']); aw.position.set(0, 2.5, d / 2); g.add(aw);
    lit(g, Fm, .7); lit(g, S, .5);
    return g;
  },
};

// —— landmarks ——
export function church(seed = 11) {
  const g = new THREE.Group(), w = 12, h = 9, d = 22;
  const nave = new Fa(d, h, 'white'); nave.cornice(0); nave.base(6); for (let i = 0; i < 5; i++) nave.win(24 + i * 64, 30, 14, 40, { glass: 'cool', arch: 1 });
  const Sm = nave.mat(), Bk = new Fa(w, h, 'white').mat();
  g.add(body(w, h, d, Bk, Bk, Sm, Sm, topM()));
  const roof = gableRoof(d, w, 3.4, .4, 'roof', Bk); roof.rotation.y = Math.PI / 2; roof.position.y = h; g.add(roof);
  // the baroque front: drawn with a scrolled gable silhouette and a cross
  const FW = 14, FH = 17, F = new Fa(FW, FH, 'white'), cx = F.W / 2, W = R('white', .3);
  const top = x => { const u = Math.abs(x + .5 - cx) / (F.W / 2); if (u > .78) return 9; if (u > .5) return 6 + (u - .5) / .28 * 3 - Math.sin((u - .5) / .28 * Math.PI) * 1.6; if (u > .18) return 3.4 + (u - .18) / .32 * 2.6; return 2.4; };
  for (let y = 0; y < F.H; y++) for (let x = 0; x < F.W; x++) { if (y / D < top(x)) F.P.set(x, y, [0, 0, 0], 0); }
  for (let y = 0; y < F.H; y++) for (let x = 0; x < F.W; x++) { if (!F.P.get(x, y)) continue; const ux = Math.abs(x + .5 - cx); if ([30, 31, 80, 81].some(p => Math.abs(ux - p) < 1)) F.P.set(x, y, W(.95, x, y)); if (Math.abs(ux - 82) < 1 || Math.abs(ux - 32) < 1) F.P.set(x, y, W(.45, x, y)); }
  for (const yy of [Math.round(9 * D), Math.round(13.4 * D)]) F.rect(0, F.H - yy - 3, F.W, 3, (x, y, i, j) => F.P.get(x, y) ? W(j === 2 ? .3 : .95, x, y) : null);
  F.door(cx - 20, F.H - 72, 40, 66, { arch: 1, double: 1 }); F.rect(cx - 26, F.H - 6, 52, 6, (x, y, i, j) => R('stone', .3)(.7 - j * .05, x, y));
  F.win(cx - 12, F.H - 136, 24, 34, { glass: 'cool', arch: 1, mull: [2, 2] }); for (const s of [-1, 1]) F.win(cx + s * 56 - 7, F.H - 104, 14, 30, { glass: 'cool', arch: 1 });
  F.win(cx - 6, F.H - 196, 12, 14, { glass: 'cool', arch: 1, sill: false });
  const fm2 = F.mat({ alpha: 1 }); const fr = sh(new THREE.Mesh(new THREE.PlaneGeometry(FW, FH).translate(0, FH / 2, 0), fm2)); fr.position.z = d / 2 + .25; g.add(fr);
  const wt = fm('#f2ece0'); g.add(bx(.35, 2.6, .35, wt, 0, FH - 2.5, d / 2 + .2), bx(1.5, .35, .35, wt, 0, FH - .7, d / 2 + .2));
  g.add(bx(16, .4, 4, fm('#9a8c7c'), 0, 0, d / 2 + 2), bx(14, .4, 3, fm('#b0a290'), 0, .4, d / 2 + 1.6));
  for (const [x, z] of [[-10, 9], [10.5, 8], [-9, -4], [9, -2]]) { const p = palm(9 + (x > 0 ? 1 : 0), .3, x); p.position.set(x, 0, z); g.add(p); (g.userData.palms ??= []).push(p); }
  lit(g, Sm, .3); lit(g, fm2, .3);
  return g;
}
export function lighthouse() {
  const g = new THREE.Group(), H = 26;
  const P = new PX(32, 128); P.fill((x, y) => { const band = Math.floor(y / 21) % 2, sh = .78 + .22 * Math.cos((x / 32) * Math.PI * 2 - .8); const c = band ? [196, 44, 36] : [236, 230, 218]; return c.map(q => q * sh * (.96 + h2(x, y, 3) * .06)); });
  for (let y = 18; y < 128; y += 36) for (const x of [6]) P.rect(x, y, 2, 4, [30, 34, 44]);
  const tm = new THREE.MeshStandardMaterial({ map: texOf(P.done(), { mip: true }), roughness: .85 });
  g.add(sh(new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.6, H, 16, 1, true).translate(0, H / 2, 0), tm)));
  g.add(cyl(2.4, 2.4, .35, fm('#2a2a30'), 0, H, 0, 16), cyl(1.4, 1.4, 1.1, fm('#1e1e24'), 0, H + .35, 0, 12));
  const lm = new THREE.MeshStandardMaterial({ color: '#ffeab0', emissive: '#ffd070', emissiveIntensity: .3, roughness: .3 }); g.add(cyl(1.2, 1.2, 2.0, lm, 0, H + .35, 0, 12));
  const cap = sh(new THREE.Mesh(new THREE.ConeGeometry(1.7, 1.8, 12), fm('#b02a22'))); cap.position.y = H + 2.35 + .9; g.add(cap); g.add(cyl(.12, .12, 1, fm('#2a2a30'), 0, H + 4.2, 0, 6));
  // keeper's house on the rocks
  const kf = new Fa(6, 3.2, 'white'); kf.cornice(0); kf.base(4); kf.win(14, 14, 12, 18, { glass: 'warm' }); kf.door(46, 12, 12, 35); kf.win(70, 14, 12, 18, { glass: 'warm' }); const km = kf.mat();
  const hs = body(6, 3.2, 5, km, km, km, km, topM()); hs.position.set(4.6, 0, 1); g.add(hs); const hr = hipRoof(6, 5, 1.6, .35); hr.position.set(4.6, 3.2, 1); g.add(hr);
  // the rock island
  const rng = mulberry(77), RC = ['#3e322c', '#4e4038', '#5e4e42', '#342a26'];
  for (let i = 0; i < 34; i++) { const a = rng() * Math.PI * 2, r = 3 + rng() * 9, s = 1.6 + rng() * 2.4; const me = sh(new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), fm(RC[i % 4]))); me.position.set(Math.cos(a) * r, -s * .55 + (9 - r) * .12, Math.sin(a) * r * .7); me.rotation.set(rng() * 3, rng() * 3, rng() * 3); g.add(me); }
  for (let i = 0; i < 12; i++) { const me = sh(new THREE.Mesh(new THREE.IcosahedronGeometry(.6 + rng() * .8, 0), fm(['#2e5a22', '#3e7228'][i % 2]))); const a = rng() * 6.3, r = 3 + rng() * 6; me.position.set(Math.cos(a) * r, .6, Math.sin(a) * r * .7); g.add(me); }
  for (const [x, z] of [[-4, -2], [-6, 1]]) { const p = palm(7, .3, x); p.position.set(x, .4, z); g.add(p); (g.userData.palms ??= []).push(p); }
  lit(g, lm, 1.4, .1); lit(g, km, .6);
  return g;
}
// Mangaluru temple: white walls on a red base band, stone pillars, two tiers of terracotta hip roofs, gold finials, brass lamps
export function temple(seed = 12) {
  const g = new THREE.Group(), w = 18, h = 3.4, d = 9, y0 = .9;
  const st = fm('#8a7c70'), stD = fm('#6a5c52');
  g.add(bx(w + 4, y0, d + 4, st, 0, 0, 0));
  for (let i = 0; i < 4; i++) g.add(bx(5, y0 * (4 - i) / 4, .45, i % 2 ? stD : st, 0, 0, d / 2 + 2 + .22 + i * .45));
  const F = new Fa(w, h, 'white'); F.cornice(0); F.rect(0, F.H - 18, F.W, 18, (x, y, i, j) => R('red', .3)(j === 0 ? .95 : .55 + (h2(x, y, 2) - .5) * .1, x, y));
  for (const x of [20, 62, 196, 238]) F.lattice(x, 12, 26, 22);
  F.rect(F.W / 2 - 22, 4, 44, F.H - 4, (x, y) => R('wood', .3)(.35 + (h2(x >> 1, y >> 2, 3) - .5) * .2, x, y));
  F.rect(F.W / 2 - 16, 8, 32, F.H - 8, (x, y) => hex('#1a0c06'));
  for (const [dx, dy, s] of [[0, 14, 3], [0, 26, 5], [0, 38, 7]]) F.rect(Math.round(F.W / 2 - s / 2), dy, s, 2, hex('#ffd060'), hex('#ffd060'));
  F.rect(F.W / 2 - 1, 14, 2, 30, hex('#c89030'), hex('#a06818'));
  for (const s of [-1, 1]) for (const k of [0, 1]) { const x = Math.round(F.W / 2 + s * (34 + k * 26)); F.rect(x - 2, 30, 5, 1, hex('#ffd060'), hex('#ffd060')); F.rect(x, 31, 1, 12, hex('#b08020')); }
  const Fm = F.mat(), SF = new Fa(d, h, 'white'); SF.cornice(0); SF.rect(0, SF.H - 18, SF.W, 18, (x, y, i, j) => R('red', .3)(.55, x, y)); SF.lattice(40, 12, 28, 22); const Sm = SF.mat();
  const b = body(w, h, d, Fm, Fm, Sm, Sm, topM()); b.position.y = y0; g.add(b);
  const pm = fm('#7a7068'), pc = fm('#5e554e');
  for (let i = 0; i < 8; i++) { const x = -w / 2 + .6 + i * (w - 1.2) / 7; if (Math.abs(x) < 2) continue; g.add(bx(.5, h, .5, pm, x, y0, d / 2 + 1.5), bx(.7, .25, .7, pc, x, y0, d / 2 + 1.5), bx(.7, .25, .7, pc, x, y0 + h - .25, d / 2 + 1.5)); }
  for (const s of [-1, 1]) g.add(bx(.6, h + .3, .6, pm, s * 1.6, y0, d / 2 + 1.9));
  const r1 = hipRoof(w + 2, d + 3.6, 2.4, .9); r1.position.set(0, y0 + h, .9); g.add(r1);
  const wf = new Fa(10, 1.4, 'white'); wf.cornice(0); for (let i = 0; i < 4; i++) wf.lattice(8 + i * 38, 4, 30, 14); const wm = wf.mat();
  const tier = body(10, 1.4, 6, wm, wm, wm, wm, topM()); tier.position.y = y0 + h + 1.6; g.add(tier);
  const r2 = hipRoof(11, 7, 2.6, .8); r2.position.y = y0 + h + 3.0; g.add(r2);
  // front gable porch over the door, gold ornament
  const GF = new Fa(5, 2, 'white'); const GD = R('gold', .35);
  for (let y = 0; y < GF.H; y++) { const half = (y / GF.H) * GF.W / 2; for (let x = 0; x < GF.W; x++) { const u = Math.abs(x + .5 - GF.W / 2); if (u > half + .5) GF.P.set(x, y, [0, 0, 0], 0); else GF.set(x, y, GD(.45 + ((x * 3 + y * 5) % 7 === 0 ? .4 : 0) + (u > half - 2 ? .35 : 0) + (h2(x, y, 3) - .5) * .2, x, y), u > half - 2 ? [140, 100, 30] : null); } }
  const gm = GF.mat({ alpha: 1, side: THREE.DoubleSide });
  const por = gableRoof(5.2, 3.2, 1.9, .3, 'roof', gm); por.rotation.y = Math.PI / 2; por.position.set(0, y0 + h + .4, d / 2 + 2.4); g.add(por);
  const gold = fm('#d8a830', { m: .6, r: .35 });
  for (const [x, y, z] of [[0, y0 + h + 3.0 + 2.6, 0], [-3.8, y0 + h + 3.0 + 2.6, 0], [3.8, y0 + h + 3.0 + 2.6, 0], [0, y0 + h + .4 + 1.9, d / 2 + 2.4]]) { g.add(cyl(.12, .2, .35, gold, x, y, z, 6)); const s = sh(new THREE.Mesh(new THREE.SphereGeometry(.18, 6, 4), gold)); s.position.set(x, y + .45, z); g.add(s); g.add(cyl(.02, .06, .4, gold, x, y + .55, z, 5)); }
  // brass deepa lamp pillars and the flag post
  for (const s of [-1, 1]) { const x = s * 7.5, z = d / 2 + 4.6; g.add(cyl(.5, .6, .4, st, x, 0, z, 8)); for (let k = 0; k < 7; k++) { g.add(cyl(.09, .11, .42, gold, x, .4 + k * .42, z, 6)); g.add(cyl(.42 - k * .04, .42 - k * .04, .06, gold, x, .4 + k * .42 + .36, z, 10)); } }
  const fp = cyl(.12, .16, 8, gold, -10.5, 0, d / 2 + 3, 6); g.add(fp);
  const FP = new PX(16, 10); FP.poly([[0, 0], [16, 3], [10, 5], [16, 7], [0, 10]], [242, 124, 24]); const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .9).translate(.7, 0, 0), new THREE.MeshStandardMaterial({ map: texOf(FP.done()), side: THREE.DoubleSide, alphaTest: .5 })); flag.position.set(-10.5, 7.5, d / 2 + 3); g.add(flag); g.userData.flag = flag;
  for (const [x, z] of [[-13.5, -3], [13, -2.5], [-12, -6], [12.5, -6.5]]) { const p = palm(9 + Math.abs(x) % 2, .3, x); p.position.set(x, 0, z); g.add(p); (g.userData.palms ??= []).push(p); }
  for (const [x, z] of [[-9.5, -5.5], [9.6, -5]]) { const b2 = bush(3.5, x, 0); b2.scale.setScalar(1.8); b2.position.set(x, 0, z); g.add(b2); }
  lit(g, Fm, .8); lit(g, Sm, .3); lit(g, wm, .4);
  return g;
}
// fishing boat: blue/white hull, red line, canopy
export function boat(seed = 1) {
  const g = new THREE.Group();
  const prof = new THREE.Shape([[-2.7, .1], [-3.0, 1.15], [2.4, 1.05], [3.2, 1.6], [2.6, .2], [1.6, -.15], [-2.2, -.12]].map(([x, y]) => new THREE.Vector2(x, y)));
  const geo = new THREE.ExtrudeGeometry(prof, { depth: 1.7, bevelEnabled: false }); geo.translate(0, 0, -.85);
  const uv = geo.attributes.uv, p = geo.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + 3.2) / 6.4, (p.getY(i) + .2) / 1.8);
  const cols = [['#1e4a8a', '#2a5ea8'], ['#2a7a6a', '#3a9282'], ['#8a2a22', '#a83a2a']][seed % 3];
  const P = new PX(64, 18); P.fill((x, y) => { const yy = 17 - y; let c = yy < 7 ? hex(cols[(x >> 3) % 2 ? 1 : 0]) : yy < 9 ? [232, 226, 214] : yy < 10 ? [178, 46, 38] : yy < 16 ? [236, 230, 218] : [70, 44, 28]; return c.map(q => q * (.9 + h2(x, y, seed) * .12)); });
  P.rect(52, 6, 3, 3, [20, 20, 24]); P.set(53, 7, [240, 240, 230]);
  const hm = new THREE.MeshStandardMaterial({ map: texOf(P.done(), { mip: true }), roughness: .85 }); g.add(sh(new THREE.Mesh(geo, hm)));
  g.add(bx(5.2, .06, 1.6, fm('#6a4a2c'), -.2, .95, 0));
  for (const [x, z] of [[-1.6, -.65], [-1.6, .65], [.8, -.65], [.8, .65]]) g.add(bx(.06, 1.2, .06, fm('#e8e0d0'), x, 1, z));
  g.add(bx(2.8, .08, 1.7, fm(['#e8e0d0', '#2a6aa8', '#d84a2a'][seed % 3]), -.4, 2.2, 0));
  return g;
}
export function seaLamp() {
  const g = new THREE.Group(), dk = fm('#16161a', { m: .5, r: .45 });
  g.add(cyl(.22, .28, .45, dk, 0, 0, 0, 8), cyl(.07, .09, 3.4, dk, 0, .45, 0, 6), cyl(.14, .14, .12, dk, 0, 1.4, 0, 8), cyl(.12, .07, .2, dk, 0, 3.55, 0, 6));
  const m = new THREE.MeshStandardMaterial({ color: '#fff0c8', emissive: '#ffcf80', emissiveIntensity: 0, roughness: .3 });
  g.add(bx(.34, .46, .34, m, 0, 3.75, 0)); g.add(bx(.44, .06, .44, dk, 0, 3.7, 0)); const cap = sh(new THREE.Mesh(new THREE.ConeGeometry(.34, .3, 4).rotateY(Math.PI / 4), dk)); cap.position.y = 4.37; g.add(cap); g.add(cyl(.03, .03, .2, dk, 0, 4.5, 0, 4));
  g.userData.lit = m; return g;
}
export function bench() {
  const g = new THREE.Group(), wd = fm('#7a4a26'), dk = fm('#1a1a1e', { m: .4 });
  for (let i = 0; i < 3; i++) g.add(bx(1.9, .05, .12, wd, 0, .44, -.16 + i * .15));
  for (let i = 0; i < 2; i++) { const b = bx(1.9, .1, .05, wd, 0, .6 + i * .18, -.26); b.rotation.x = -.15; g.add(b); }
  for (const x of [-.8, .8]) g.add(bx(.06, .44, .5, dk, x, 0, 0), bx(.06, .5, .06, dk, x, .44, -.26));
  return g;
}
