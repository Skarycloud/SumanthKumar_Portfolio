// Set B/G: the coast. Shots: dive (night, lightning), rewind (night → morning), street (morning, the café), launch (lights pop on, dawn), map (three landmarks)
import * as THREE from 'three';
import { PX, ramp, hex, h2, texOf, cobbles, ground, plaster, woodPlanks, glow, billboard } from './px.js';
import { mat, mesh, box, ridge } from './kit.js';
import { sky, stars, sea, rain, particles, flick } from './fx.js';
import { coastHouse, windowField, palm, flashCurve, wallMat, roofMat, makeBot, botFloat, botIdle, MOOD } from './common.js';
import { BUILD, church as churchB, lighthouse as lighthouseB, temple as templeB, boat as boatB, seaLamp, bench as benchB } from './build_px.js';
import { ptext, textW } from './font.js';
import { LABELS } from './ui.js';
import { track, seg, ss, eio, clamp, lerp, mulberry } from '/core/lib.js';
import { T } from './story.js';

const C3 = (a) => new THREE.Color(a);
const STATES = {
  night: { top: '#02040c', mid: '#08102a', hor: '#16223e', fog: '#0c1430', fogD: .0058, hemi: ['#30406e', '#07070e', .55], key: ['#8fa8e0', .35], sea: ['#030914', '#0a1a30', '#2a4a6e'], stars: 1, exp: 1.25, sun: 0, cloud: 0 },
  morning: { top: '#3f5cc8', mid: '#a684c4', hor: '#ffa060', fog: '#e8a084', fogD: .0030, hemi: ['#f4c4a8', '#5a3a2e', 1.35], key: ['#ffbc7c', 2.5], sea: ['#0f3c58', '#1d6c80', '#f6eee2'], stars: 0, exp: 1.06, sun: 1, cloud: 1 },
  dawn: { top: '#26307c', mid: '#b86e98', hor: '#ff9658', fog: '#a46e88', fogD: .0040, hemi: ['#c09ab8', '#2a1a2a', 1.05], key: ['#ffa47a', 1.4], sea: ['#0e2440', '#1c4e6a', '#eac4b4'], stars: .15, exp: 1.14, sun: .75, cloud: .8 },
};
function mixState(a, b, k) {
  const o = {}; for (const key of Object.keys(a)) { const A = a[key], B = b[key];
    if (typeof A === 'number') o[key] = lerp(A, B, k);
    else if (typeof A === 'string') o[key] = C3(A).lerp(C3(B), k);
    else o[key] = A.map((x, i) => typeof x === 'number' ? lerp(x, B[i], k) : C3(x).lerp(C3(B[i]), k)); }
  return o;
}

export async function build() {
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#0c1430', .008);
  // —— pixel-art buildings (build_px.js, drawn after Sumanth's reference sheets): lit facades registered for night / launch glow ——
  const lits = [], palmsIn = [];
  function place(g, x, z, o = {}) { g.position.set(x, o.y ?? 0, z); g.rotation.y = o.ry ?? 0; (o.parent ?? scene).add(g); g.updateMatrixWorld(true); const wp = new THREE.Vector3(); g.getWorldPosition(wp);
    for (const L of g.userData.lits ?? []) lits.push({ ...L, p: wp.clone() }); for (const pl of g.userData.palms ?? []) palmsIn.push(pl); return g; }
  const bot = makeBot(scene), _hd = new THREE.Vector3(), _hd2 = new THREE.Vector3(), _rt = new THREE.Vector3(), _UP = new THREE.Vector3(0, 1, 0), bp = new THREE.Vector3();
  const SK = sky({ moonDir: new THREE.Vector3(.5, .32, -1), moonI: .7 }); scene.add(SK.mesh);
  const MOON = new THREE.Vector3(.5, .32, -1).normalize(), SUN = new THREE.Vector3(-.85, .045, -.52).normalize(), _d = new THREE.Vector3();
  const ST = stars(700, 5); scene.add(ST);
  const hemi = new THREE.HemisphereLight('#30406e', '#07070e', .55); scene.add(hemi);
  const key = new THREE.DirectionalLight('#8fa8e0', .35); key.position.set(60, 40, -50); key.castShadow = true; key.shadow.mapSize.set(4096, 4096);
  Object.assign(key.shadow.camera, { left: -80, right: 80, top: 80, bottom: -80, near: 1, far: 260 }); key.shadow.bias = -.0006; key.shadow.normalBias = .03; scene.add(key, key.target);

  // —— land, beach, sea, headlands ——
  const gM = mat(ground(96, 96, { seed: 4, grass: ['#1a2a16', '#2a4020', '#3c5a2c', '#527438', '#6a8c44'], dirt: ['#3a2a1c', '#5a4430', '#7a6044', '#96785a'], mask: (u, v) => .55 }));
  scene.add(mesh(new THREE.BoxGeometry(700, 1, 300).translate(0, -.5, 136), gM, { cast: false }));
  const sandM = mat(ground(96, 96, { seed: 9, grass: ['#8a7a5a', '#a8946c', '#c4ae80', '#dcc89a', '#ecdcb2'], dirt: ['#7a6a4c', '#96845e', '#b09a70', '#c8b284'], mask: () => .6 }));
  const sand = mesh(new THREE.BoxGeometry(330, 1, 12).translate(-185, -.62, -19), sandM, { cast: false }); sand.rotation.x = .02; scene.add(sand);
  const roadM = mat(cobbles(96, 96, { seed: 7, cell: 6, cols: ['#3a3430', '#544c44', '#6e645a', '#887c70', '#a09484'] }));
  scene.add(mesh(new THREE.BoxGeometry(170, .1, 6).translate(0, .02, 7), roadM, { cast: false }));
  for (const x of [-38, -10, 20, 46]) scene.add(mesh(new THREE.BoxGeometry(4, .1, 70).translate(x, .03, 42), roadM, { cast: false }));
  const SEA = sea(800, { ppm: 4 }); SEA.mesh.position.set(0, -.35, -380); scene.add(SEA.mesh);

  // —— town: houses on a loose grid, avoiding the street, the café, the studio and the landmarks ——
  const WF = windowField(2600); scene.add(WF.mesh);
  const town = new THREE.Group(); scene.add(town);
  const R = mulberry(17), keep = [];
  const templeZone = (x, z) => Math.abs(x + 34) < 16 && z > 18 && z < 40;
  const blocked = (x, z) => (z > 2.5 && z < 11.5) || (x > -74 && x < 92 && z < 4.5) || (Math.abs(x - 6) < 7 && z > -6 && z < 3) || (Math.abs(x + 14) < 6 && z > 11 && z < 19) || [-38, -10, 20, 46].some(rx => Math.abs(x - rx) < 3.6 && z > 10)
    || (Math.hypot(x + 34, z - 30) < 8) || (Math.hypot(x - 28, z - 34) < 6) || (Math.hypot(x + 26, z + 1) < 7) || (Math.hypot(x - 4, z - 26) < 6) || (Math.hypot(x - 34, z - 16) < 9);
  for (let z = -6; z < 78; z += 6.8) for (let x = -78; x < 78; x += 6.2) {
    const jx = x + (R() - .5) * 1.6, jz = z + (R() - .5) * 1.4; if (blocked(jx, jz) || R() < .08) continue;
    const w = 3.6 + R() * 1.8, d = 3.6 + R() * 1.6, hgt = 2.8 + R() * (z < 20 ? 3.6 : 2.6);
    if (templeZone(jx, jz)) continue;
    const H = coastHouse(jx, jz, w, d, hgt, { wall: (R() * 5) | 0, roof: (R() * 2) | 0, ry: (R() - .5) * .12 }); town.add(H); WF.add(H);
  }
  // seafront palms + scattered palms in the town
  const palms = [];
  for (let i = 0; i < 26; i++) { const p = palm(5.5 + R() * 3, .35 + R() * .5, R() * 6), x = -80 + i * 6.3 + (R() - .5) * 3, z = -8.6 - R() * 1.4; if (x > 40 && x < 66) continue; p.position.set(x, 0, z); scene.add(p); palms.push(p); }
  for (const [x, z, h, l] of [[46, -7.6, 8.8, .8], [36, -7.8, 8.4, .6], [24, -7.4, 9, .5]]) { const p = palm(h, l, x); p.position.set(x, 0, z); scene.add(p); palms.push(p); }   // the framing palms of the promenade shot
  for (let i = 0; i < 40; i++) { const x = -75 + R() * 150, z = 12 + R() * 60; if (blocked(x, z)) continue; const p = palm(5 + R() * 3, .2 + R() * .4, R() * 6); if (templeZone(x, z)) continue; p.position.set(x, 0, z); scene.add(p); palms.push(p); }

  // —— the studio building (rooftop room with the lit window) ——
  const studio = new THREE.Group(); studio.position.set(-14, 0, 15); scene.add(studio);
  studio.add(box(7, 9, 6, wallMat(0)));
  const roomM = mat(plaster(48, 48, { seed: 4, wall: ['#4a4e60', '#5e6276', '#72778c'], beams: [] }));
  studio.add(box(4.6, 3, 3.8, roomM).translateY(9).translateZ(-.4));
  const sw = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.5), new THREE.MeshBasicMaterial({ color: C3('#ffd9a0').multiplyScalar(2.4), toneMapped: false })); sw.position.set(0, 10.6, 1.52); studio.add(sw);
  const swG = glow('#ffcf90', 4, .55); swG.position.set(0, 10.6, 2.2); studio.add(swG);
  const swL = new THREE.PointLight('#ffc88a', 18, 22, 2); swL.position.set(0, 10.6, 3.4); studio.add(swL);
  for (let i = 0; i < 3; i++) { const q = new THREE.Mesh(new THREE.PlaneGeometry(.6, .8), new THREE.MeshBasicMaterial({ color: '#1a1a22' })); q.position.set(-2 + i * 2, 2 + i * 2.2, 3.02); studio.add(q); }

  // —— the café row (front faces the street, +z) ——
  const tabM = mat(woodPlanks(24, 24, { pw: 24, len: 48, seed: 5, nails: false }));
  const cafeL = new THREE.PointLight('#ffc070', 6, 12, 2); cafeL.position.set(6, 2.2, 4.5); scene.add(cafeL);
  place(BUILD.cafe1(1), 6, -1.2);
  const ROW = [[-67, 'house1', 1], [-56, 'cafe2', 2], [-45, 'bluehouse', 3], [-36, 'shophouse', 4], [-14, 'bungalow', 5], [18.5, 'cafe3', 6], [30, 'house1', 7], [40.5, 'bluehouse', 8],
    [50.5, 'cafe4', 9], [61.5, 'apartment', 10], [71, 'shophouse', 11], [82, 'bungalow', 12]];
  for (const [x, n, sd] of ROW) place(BUILD[n](sd), x, -1.4 + (x % 3) * .2);
  // a bicycle with a milk can, crows on a wire (small billboards)
  const bikeP = new PX(28, 16); bikeP.ellipse(6, 11, 4.5, 4.5, (x, y, dx, dy) => (dx * dx + dy * dy > .55) ? [30, 30, 36] : null); bikeP.ellipse(21, 11, 4.5, 4.5, (x, y, dx, dy) => (dx * dx + dy * dy > .55) ? [30, 30, 36] : null);
  bikeP.line(6, 11, 13, 5, [40, 70, 120]); bikeP.line(13, 5, 21, 11, [40, 70, 120]); bikeP.line(13, 5, 13, 11, [40, 70, 120]); bikeP.line(6, 11, 13, 11, [40, 70, 120]); bikeP.rect(18, 1, 5, 6, [190, 196, 204]); bikeP.outline(.3);
  const bike = billboard(texOf(bikeP.done()), 1.7, 1, {}); bike.position.set(11.5, 0, 5.4); scene.add(bike);
  const wireG = new THREE.Group(); scene.add(wireG);
  const crowP = new PX(8, 6); crowP.rect(1, 2, 5, 3, [20, 20, 26]); crowP.rect(5, 1, 2, 2, [20, 20, 26]); crowP.set(7, 2, [60, 50, 30]); crowP.rect(2, 5, 1, 1, [20, 20, 26]);
  const crowT = texOf(crowP.done()); const crows = [];
  for (let i = 0; i < 3; i++) { const c = billboard(crowT, .36, .27, {}); c.position.set(-1 + i * .9, 4.7, 9.6); wireG.add(c); crows.push(c); }
  const wire = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, 26, 4), new THREE.MeshBasicMaterial({ color: '#1a1a20' })); wire.rotation.z = Math.PI / 2; wire.position.set(4, 4.7, 9.6); scene.add(wire);
  for (const x of [-9, 17]) scene.add(box(.18, 5, .18, tabM).translateX(x).translateZ(9.6));

  // —— landmarks: temple tower, clock tower ——
  const gop = new THREE.Group(); gop.position.set(-34, 0, 30); scene.add(gop);
  const gopM = mat(plaster(48, 48, { seed: 30, wall: ['#9a6a3a', '#c08a4a', '#dcaa64', '#eec88a'], beams: [{ t: 'h', y: 0 }, { t: 'h', y: 24 }] }));
  const templeG = place(templeB(), 0, -2, { parent: gop });
  const gopLamps = []; for (let k = 0; k < 6; k++) for (const s of [-1, 1]) { const gg = glow('#ffcc70', .9, 1.2); gg.position.set(s * (2.6 + k * 1.3), 1.4 + (k % 2) * .7, 5.4); gop.add(gg); gopLamps.push(gg); }
  for (const s of [-1, 1]) for (let k = 0; k < 7; k++) { const gg = glow('#ffcc70', .7, 1.2); gg.position.set(s * 7.5, .9 + k * .42, 6.6); gop.add(gg); gopLamps.push(gg); }
  const clock = new THREE.Group(); clock.position.set(28, 0, 34); scene.add(clock);
  clock.add(box(3, 15, 3, wallMat(0)), box(3.6, .5, 3.6, roofMat(0)).translateY(15));
  const cone = new THREE.ConeGeometry(2.6, 3, 4); cone.rotateY(Math.PI / 4); cone.translate(0, 16.8, 0); clock.add(mesh(cone, roofMat(0)));
  const faceP = new PX(24, 24); faceP.ellipse(12, 12, 11, 11, (x, y, dx, dy) => dx * dx + dy * dy > .8 ? [60, 40, 20] : [250, 236, 200]); faceP.line(12, 12, 12, 4, [30, 20, 10]); faceP.line(12, 12, 17, 13, [30, 20, 10]);
  const clockFace = new THREE.Mesh(new THREE.CircleGeometry(1.1, 20), new THREE.MeshStandardMaterial({ map: texOf(faceP.done()), emissive: '#ffe0a0', emissiveIntensity: 0, emissiveMap: texOf(faceP.c) })); clockFace.position.set(0, 13, 1.52); clock.add(clockFace);

  // —— coda landmarks: shopfront (website), phone tower (Android app), water wheel (AI automation) ——
  const shop = new THREE.Group(); shop.position.set(-26, 0, -1); scene.add(shop);
  shop.add(coastHouse(0, 0, 9, 6, 4.6, { wall: 2, roof: 1, door: false }));
  const webP = new PX(64, 30); webP.fill((x, y) => y < 5 ? [30, 40, 70] : [244, 240, 232]); webP.rect(4, 8, 26, 3, [228, 106, 216]); webP.rect(4, 13, 20, 2, [120, 130, 160]); webP.rect(36, 8, 24, 18, [122, 184, 255]); webP.rect(4, 20, 14, 5, [224, 96, 42]); ptext(webP, 'SHOP', 6, -1 + 0, [240, 230, 200]);
  const webT = texOf(webP.done()); const shopWin = new THREE.Mesh(new THREE.PlaneGeometry(6, 2.8), new THREE.MeshStandardMaterial({ map: webT, emissiveMap: webT, emissive: '#ffffff', emissiveIntensity: .45 })); shopWin.position.set(0, 1.8, 3.04); shop.add(shopWin);
  const tower = new THREE.Group(); tower.position.set(4, 0, 26); scene.add(tower);
  const slabM = mat(plaster(24, 24, { seed: 3, wall: ['#14161e', '#1e2230', '#2a3044'], beams: [] }));
  tower.add(box(5, 11, 1.6, slabM));
  const appP = new PX(40, 80); appP.fill((x, y) => y < 8 ? [36, 46, 84] : [240, 242, 248]); for (let i = 0; i < 6; i++) { appP.rect(4, 12 + i * 11, 32, 8, [[255, 214, 170], [200, 230, 255], [210, 245, 215]][i % 3]); appP.rect(6, 14 + i * 11, 6, 4, [224, 96, 42]); }
  const appT = texOf(appP.done()); const appScr = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 9.6), new THREE.MeshBasicMaterial({ map: appT, toneMapped: false, color: C3('#ffffff').multiplyScalar(.8) })); appScr.position.set(0, 5.6, .82); tower.add(appScr);
  tower.add(box(.08, 3, .08, slabM).translateY(11).translateX(1.6));
  const penP = new PX(20, 10); penP.poly([[0, 0], [20, 5], [0, 10]], [58, 170, 90]); ptext(penP, 'LIVE', 1, 2, '#ffffff');
  const pennant = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshStandardMaterial({ map: texOf(penP.done()), side: THREE.DoubleSide, transparent: true, alphaTest: .5 })); pennant.position.set(2.85, 13.2, 0); tower.add(pennant);
  const wheelG = new THREE.Group(); wheelG.position.set(34, 0, 16); scene.add(wheelG);
  const canal = new THREE.Mesh(new THREE.BoxGeometry(3, .2, 30), new THREE.MeshStandardMaterial({ color: '#2a5a6a', roughness: .3 })); canal.position.set(-2.6, .02, 0); wheelG.add(canal);
  wheelG.add(coastHouse(2.2, 0, 4, 4, 3.4, { wall: 4, roof: 1 }));
  const wheel = new THREE.Group(); wheel.position.set(-.6, 2.2, 0); wheelG.add(wheel);
  for (let i = 0; i < 10; i++) { const p = box(.12, 2.2, .7, tabM); p.geometry.translate(0, -1.1, 0); p.rotation.x = i / 10 * Math.PI * 2; wheel.add(p); }
  const hub = new THREE.Mesh(new THREE.TorusGeometry(2.1, .1, 6, 20), tabM); hub.rotation.y = Math.PI / 2; wheel.add(hub);
  const gear = new THREE.Mesh(new THREE.TorusGeometry(.6, .16, 4, 8), new THREE.MeshStandardMaterial({ color: '#b08a4a', metalness: .7, roughness: .4 })); gear.position.set(.6, 3.6, 2.1); wheelG.add(gear);

  // —— boats on the sea with lamps ——
  const boats = [], boatM = mat(woodPlanks(24, 24, { pw: 4, len: 24, seed: 9, cols: ['#2a1a12', '#5a2a1a', '#8a3a22', '#b0502a'] }));
  for (let i = 0; i < 9; i++) { const b = new THREE.Group(); b.add(boatB(i)); b.position.set(-60 + i * 15 + (i % 2) * 4, -.3, -34 - (i % 4) * 14); b.rotation.y = (i % 3) * .5; const lg = glow('#ffc070', 1.6, 1.2); lg.position.set(0, 1.4, 0); lg.material.depthTest = false; lg.renderOrder = 5; b.add(lg); b.userData.lamp = lg; scene.add(b); boats.push(b); }
  const RN = rain(2600, [-60, 0, -40, 60, 40, 60], { speed: 34, len: 1.3, opacity: .28 }); scene.add(RN);

  // —— v2 seafront (after Sumanth's reference): paved promenade, stone sea wall with red posts and white rails, rock riprap with surf, lamps ——
  const paveM = mat(cobbles(96, 96, { seed: 12, cell: 8, cols: ['#5e524c', '#76685e', '#8e7e70', '#a69482', '#bca894'] }));
  scene.add(mesh(new THREE.BoxGeometry(200, .14, 5.2).translate(0, -.04, -8.9), paveM, { cast: false }));
  const stoneM = mat(plaster(48, 48, { seed: 21, wall: ['#4e423c', '#62544a', '#76665a', '#8a786a'], beams: [] }));
  scene.add(mesh(new THREE.BoxGeometry(200, 2.0, .9).translate(0, -1.0, -11.9), stoneM));
  const redM = new THREE.MeshStandardMaterial({ color: '#b2362a', roughness: .8 }), whiteM = new THREE.MeshStandardMaterial({ color: '#ece4d4', roughness: .85 });
  scene.add(mesh(new THREE.BoxGeometry(200, .16, 1.0).translate(0, 1.0 - .08, -11.9), whiteM));
  const M4 = new THREE.Matrix4(), nP = 120, posts = new THREE.InstancedMesh(new THREE.BoxGeometry(.26, .8, .26).translate(0, .4, 0), redM, nP);
  for (let i = 0; i < nP; i++) { M4.makeTranslation(-99 + i * 1.66, 1.0, -11.9); posts.setMatrixAt(i, M4); } posts.castShadow = posts.receiveShadow = true; scene.add(posts);
  for (const y of [1.45, 1.78]) scene.add(mesh(new THREE.BoxGeometry(200, .09, .1).translate(0, y, -11.9), whiteM));
  const rockM = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .95, flatShading: true }), RK = mulberry(41), rockN = 420;
  const rocks = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), rockM, rockN), q4 = new THREE.Quaternion(), e3 = new THREE.Euler(), s3 = new THREE.Vector3(), p3 = new THREE.Vector3(), rc = new THREE.Color();
  let ri = 0;
  for (let row = 0; row < 5; row++) for (let x = -24 + row * .7; x < 100 && ri < rockN; x += 1.4 + RK() * .9) {
    const sc = .8 + RK() * .7 + row * .08; p3.set(x, -.25 - row * .32 - RK() * .2, -12.9 - row * 1.5 - RK() * .5); e3.set(RK() * 3, RK() * 3, RK() * 3); q4.setFromEuler(e3); s3.set(sc * (1 + RK() * .4), sc * .72, sc);
    M4.compose(p3, q4, s3); rocks.setMatrixAt(ri, M4); rocks.setColorAt(ri, rc.set(['#4a3c36', '#5c4a40', '#6a5648', '#3a302c', '#7a6452'][(RK() * 5) | 0])); ri++;
  }
  rocks.count = ri; rocks.castShadow = rocks.receiveShadow = true; scene.add(rocks);
  const spray = particles(260, (i, t, o) => { const j = i % 40, k = (i / 40 | 0) / 6, per = 3.4 + (j % 3) * .5, ph = ((t + j * .61) % per) / per, up = ph < .32 ? ph / .32 : 0;
    o.x = -20 + j * 2.9 + Math.sin(j * 7.1) * .9 + (k - .5) * 1.6 * up; o.y = -.4 + Math.sin(up * Math.PI) * (.9 + k * 1.1); o.z = -19.4 + k * .8 + up * .9; o.a = up > 0 ? .75 * Math.sin(up * Math.PI) : 0; o.s = .2 + k * .18; o.r = o.g = o.b = .97; }, { soft: 1, blend: THREE.NormalBlending });
  scene.add(spray);
  const poleM = new THREE.MeshStandardMaterial({ color: '#1a1a20', roughness: .5, metalness: .4 }), seaLamps = [];
  for (let x = -86; x <= 92; x += 14) {
    const g = new THREE.Group(); g.position.set(x, 0, -6.7); g.rotation.y = Math.PI; scene.add(g);
    const sl = seaLamp(); g.add(sl); lits.push({ m: sl.userData.lit, night: 1.6, day: 0, p: new THREE.Vector3(x, 4, -6.7), lamp: 1 }); if ((x + 86) % 28 === 0) { const bn = benchB(); bn.position.set(3.6, 0, .3); g.add(bn); }
    const gl = glow('#ffd08a', 1.6, 1.4); gl.position.set(0, 4.0, 0); g.add(gl); seaLamps.push(gl);
  }
  // —— across the bay: a green headland with houses, a white church, apartment towers; a port with cranes and a ship near the sun ——
  const landShape = new THREE.Shape([[-128, 14], [-168, 30], [-212, 52], [-262, 86], [-328, 128], [-420, 150], [-420, 14]].map(([x, y]) => new THREE.Vector2(x, y)));
  const hillM = mat(ground(64, 64, { seed: 23, grass: ['#1a3418', '#264a20', '#36602a', '#4a7634', '#5e8c3c'], dirt: ['#3a4422', '#4a5a2a', '#5a6a32', '#6a7a3a'], mask: () => .25 }));
  const headland = mesh(new THREE.ShapeGeometry(landShape).rotateX(-Math.PI / 2).translate(0, .05, 0), hillM, { cast: false }); scene.add(headland);
  const treeM = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, flatShading: true }), HL = mulberry(57);
  const HILLS = [[-196, -40, 34, 16], [-236, -72, 42, 26], [-290, -108, 50, 34], [-352, -132, 46, 28], [-168, -14, 26, 10], [-400, -120, 40, 22]];
  const trees = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), treeM, 900); let ti = 0;
  for (const [hx, hz, r, hh] of HILLS) {
    const hm = mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(r, hh, r * .7), hillM, { cast: false }); hm.position.set(hx, 0, hz); scene.add(hm);
    for (let k = 0; k < 140 && ti < 900; k++) { const a = HL() * Math.PI * 2, rho = Math.sqrt(HL()) * .96, y = hh * Math.sqrt(Math.max(0, 1 - rho * rho)), sc = 2.2 + HL() * 2.4;
      p3.set(hx + Math.cos(a) * rho * r, y + sc * .3, hz + Math.sin(a) * rho * r * .7); e3.set(HL(), HL() * 3, HL()); q4.setFromEuler(e3); s3.set(sc, sc * .8, sc); M4.compose(p3, q4, s3); trees.setMatrixAt(ti, M4);
      trees.setColorAt(ti, rc.set(['#1e3a1c', '#2a4a22', '#365a28', '#2e5024', '#44682e'][(HL() * 5) | 0])); ti++; }
  }
  trees.count = ti; scene.add(trees);
  for (let i = 0; i < 22; i++) { const u = HL(), x = lerp(-140, -330, u), z = lerp(-20, -126, u * u * .4 + u * .6) + 8 + HL() * 10;
    scene.add(coastHouse(x, z, 6 + HL() * 4, 6 + HL() * 3, 4 + HL() * 4, { wall: HL() < .6 ? 0 : (HL() * 5) | 0, roof: (HL() * 2) | 0, ry: HL() - .5 })); }
  const churchM = mat(plaster(32, 32, { seed: 5, wall: ['#c8c0b0', '#e0d8c8', '#f0eadc', '#faf6ec'], beams: [] }));
  const church = new THREE.Group(); church.position.set(-206, 0, -30); church.rotation.y = .9; church.visible = false; scene.add(church);
  const faceCam = (x, z) => Math.atan2(58 - x, -10.3 - z);
  place(churchB(), -206, -30, { ry: faceCam(-206, -30) }); place(lighthouseB(), -352, -146, { y: -.3, ry: faceCam(-352, -146) }); { const ap = BUILD.apartment(13, 6); ap.scale.setScalar(1.6); place(ap, -232, -46, { ry: faceCam(-232, -46) }); }
  church.add(box(9, 8, 17, churchM), box(4, 17, 4, churchM).translateZ(9.5), box(4.6, .6, 4.6, churchM).translateY(17).translateZ(9.5));
  const gable = mesh(new THREE.ConeGeometry(7, 4, 4).rotateY(Math.PI / 4).scale(1, 1, 1.9).translate(0, 10, 0), roofMat(0)); church.add(gable);
  church.add(box(.5, 3.2, .5, whiteM).translateY(17.6).translateZ(9.5), box(1.8, .5, .5, whiteM).translateY(19.6).translateZ(9.5));
  const towerP = new PX(24, 48); towerP.fill((x, y) => (x % 4 === 1 || x % 4 === 2) && y % 4 === 1 ? [70, 80, 96] : [204, 198, 188]);
  const towerM = mat(towerP.done());
  for (const [x, z, w, h] of [[-246, -58, 12, 34], [-262, -50, 10, 44], [-300, -96, 14, 30], [-318, -84, 10, 38], [-226, -50, 10, 26]]) { const tw = mesh(new THREE.BoxGeometry(w, h, w * .8).translate(0, h / 2, 0), towerM); tw.position.set(x, 0, z); scene.add(tw); }
  const craneM = new THREE.MeshStandardMaterial({ color: '#3a3e4c', roughness: .7, metalness: .3 });
  for (const [x, z, r] of [[-318, -206, .4], [-334, -196, .2]]) { const cr = new THREE.Group(); cr.position.set(x, 0, z); cr.rotation.y = r; scene.add(cr);
    for (const sx of [-4, 4]) cr.add(box(1, 26, 1, craneM).translateX(sx)); cr.add(box(10, 2, 2, craneM).translateY(24));
    const boom = box(1.2, 1.2, 34, craneM); boom.position.set(0, 26, -6); boom.rotation.x = -.35; cr.add(boom); }
  const ship = new THREE.Group(); ship.position.set(-268, -.35, -262); ship.rotation.y = .5; scene.add(ship);
  ship.add(box(72, 6, 12, new THREE.MeshStandardMaterial({ color: '#283452', roughness: .7 })), box(72, 1.6, 12.2, new THREE.MeshStandardMaterial({ color: '#8a2a22', roughness: .8 })));
  ship.add(box(10, 11, 11, whiteM).translateX(28).translateY(6), box(1.6, 6, 1.6, redM).translateX(30).translateY(17));
  for (let i = 0; i < 4; i++) ship.add(box(9, 4, 10, new THREE.MeshStandardMaterial({ color: ['#a84a2a', '#2a6a8a', '#c8a040', '#4a7a4a'][i], roughness: .8 })).translateX(-24 + i * 11).translateY(6));
  const shipLight = glow('#ffc890', 2.5, 1.2); shipLight.position.set(-240, 16, -250); scene.add(shipLight);

  // window order for the ripple: distance from the studio
  const sp = new THREE.Vector3(-14, 10, 15), order = WF.pos.map((p, i) => [p.distanceTo(sp), i]).sort((a, b) => a[0] - b[0]);
  const rank = new Float32Array(WF.n); order.forEach(([d, i], k) => rank[i] = k / order.length);
  const nightOn = new Uint8Array(WF.n).map((_, i) => h2(i, 3, 9) < .07 ? 1 : 0);
  const warmCols = ['#ffb860', '#ffc878', '#ffa850', '#ffd890'].map(c => C3(c).multiplyScalar(2.4));

  const toLab = new THREE.Vector3(), _wp = new THREE.Vector3();
  function label(cam, p, text, a) { toLab.copy(p).project(cam); if (toLab.z > 1) return; LABELS.push({ x: (toLab.x * .5 + .5) * 1920, y: (-toLab.y * .5 + .5) * 1080, text, a }); }

  // camera paths
  const diveP = track([[0, [26, 58, 104]], [.35, [24, 54, 96]], [2.5, [-12, 15, 34]]]), diveL = track([[0, [-6, 6, 10]], [2.5, [-14, 10.4, 16]]]);
  const streetP = track([[0, [34, 62, 112]], [4, [28, 44, 84]], [11.25, [18, 15, 36]]]), streetL = track([[0, [0, 0, -30]], [4, [4, 0, -8]], [11.25, [6, 1.8, 2]]]);
  function update(t, shot, cam, post, renderer) {
    const id = shot.id, lt = t - shot.a;
    // —— state & weather ——
    let S = STATES.night, rainK = 1, lightningK = 0;
    if (id === 'dive') { lightningK = flashCurve(t, T.flash); }
    if (id === 'rewind') { const k = ss(seg(lt, .3, 2)); S = mixState(STATES.night, STATES.morning, k); rainK = 1 - k; }
    if (id === 'street' || id === 'map' || id === 'seafront' || id === 'hello') { S = STATES.morning; rainK = 0; }
    if (id === 'launch') { const k = ss(seg(t, T.dawn[0], T.dawn[1])); S = mixState(STATES.night, STATES.dawn, k); rainK = 1 - ss(seg(t, 114, 117.5)); }
    const col = c => typeof c === 'string' ? C3(c) : c;
    SK.u.top.value.copy(col(S.top)); SK.u.mid.value.copy(col(S.mid)); SK.u.hor.value.copy(col(S.hor)); SK.u.k.value = 1 + lightningK * 1.6; SK.u.cloudK.value = S.cloud; _d.copy(MOON).lerp(SUN, S.sun).normalize(); SK.u.moonDir.value.copy(_d);
    SK.u.moonI.value = S.stars * .8 + S.sun * 1.6; SK.u.moonCol.value.set('#dfe8ff').lerp(C3('#ffe0a0'), S.sun);
    ST.material.uniforms.k.value = S.stars; ST.material.uniforms.t.value = t;
    scene.fog.color.copy(col(S.fog)).lerp(C3('#3a4a78'), lightningK * .4); scene.fog.density = S.fogD;
    hemi.color.copy(col(S.hemi[0])); hemi.groundColor.copy(col(S.hemi[1])); hemi.intensity = S.hemi[2] + lightningK * 3;
    key.color.copy(col(S.key[0])); key.intensity = S.key[1] + lightningK * 6;
    const morningish = id === 'street' || id === 'map' || id === 'seafront' || id === 'hello' || (id === 'rewind' && lt > 1);
    if (morningish) key.position.set(-50, 26, 60); else key.position.set(60, 40, -50);
    key.target.position.set(0, 0, 20);
    SEA.u.deep.value.copy(col(S.sea[0])); SEA.u.shallow.value.copy(col(S.sea[1])); SEA.u.crest.value.copy(col(S.sea[2])); SEA.u.t.value = t; SEA.u.camPos.value.copy(cam.position);
    SEA.u.fogColor.value.copy(scene.fog.color); SEA.u.fogDensity.value = scene.fog.density; SEA.u.bright.value = 1;
    SEA.u.sunDir.value.copy(SUN); SEA.u.sunI.value = S.sun; SEA.u.sunCol.value.set('#ffbe6a'); SEA.u.foamK.value = .35 + .65 * Math.max(S.sun, .0); spray.userData.update(t); spray.visible = S.sun > .05 || id === 'dive';
    const lampOn = id === 'launch' ? clamp((t - 115.2) / .3) : morningish ? 0 : .9; seaLamps.forEach(g2 => { g2.visible = lampOn > .01; g2.material.opacity = lampOn; }); shipLight.material.opacity = morningish ? .5 : 1;
    RN.visible = rainK > .02; RN.material.opacity = .28 * rainK; RN.userData.update(t, [-8, 0]);
    // windows: few lit at night; the launch ripple lights them all; off in the morning
    const pop = id === 'launch' ? t : -1;
    for (let i = 0; i < WF.n; i++) {
      let v = 0; if (!morningish) v = nightOn[i] * .9;
      if (pop > 0) { const tt = T.pops[0] + rank[i] * (T.pops[1] - T.pops[0]); v = Math.max(v, clamp((pop - tt) / .25)); }
      if (id === 'rewind') v *= 1 - seg(lt, .5, 1.5);
      WF.set(i, v * (pop > 0 ? 1 - .35 * ss(seg(t, 120, 124)) : 1), warmCols[i % 4]);
    }
    WF.done();
    const lampsOn = id === 'launch' ? ss(seg(t, 116.5, 117.5)) : 0;
    gopLamps.forEach((g2, i) => { const on = id === 'launch' ? clamp((t - (116 + i * .12)) / .2) : (morningish ? 0 : .15); g2.material.opacity = on; g2.visible = on > .01; });
    clockFace.material.emissiveIntensity = id === 'launch' ? 1.6 * clamp((t - 118.5) / .3) : 0;
    const boatLit = []; boats.forEach((b, i) => { const on = id === 'launch' ? clamp((t - (118 + i * .35)) / .2) : (morningish ? 0 : (i % 3 === 0 ? 1 : 0)); b.userData.lamp.visible = on > .01; b.userData.lamp.material.opacity = on; b.position.y = -.3 + Math.sin(t * 1.3 + i) * .06; if (on > .01) boatLit.push({ p: b.position.clone().setY(1.4), c: C3('#ffb860'), i: on * 1.4 }); });
    SEA.setLights([...boatLit.slice(0, 7), { p: new THREE.Vector3(-14, 10.6, 17), c: C3('#ffc88a'), i: morningish ? 0 : .6 }]);
    sw.material.color.copy(C3('#ffd9a0').multiplyScalar(morningish ? .9 : (id === 'launch' ? 1.0 : 1.5))); swL.intensity = morningish ? 0 : 18; swG.visible = !morningish;
    cafeL.intensity = morningish ? 2 : (id === 'launch' ? 6 * clamp((t - 114.3) / .2) : 1.5);
    crows.forEach((c, i) => { c.position.y = 4.7 + (Math.floor(t * 2 + i) % 5 === 0 ? .04 : 0); });
    wheel.rotation.x = -t * .9; gear.rotation.z = t * 2.2;
    pennant.rotation.y = Math.sin(t * 2.4) * .25;
    // landmarks dark at night, on at the launch, normal by day
    const lmOn = morningish ? 1 : id === 'launch' ? clamp((t - 119.2) / .25) : .03;
    appScr.material.color.copy(C3('#ffffff').multiplyScalar(.04 + .76 * lmOn)); shopWin.material.emissiveIntensity = .45 * lmOn; shopWin.material.color.setScalar(.15 + .85 * Math.max(lmOn, morningish ? 1 : .1));

    // —— cameras ——
    cam.fov = 34;
    if (id === 'dive') { const k = Math.pow(seg(lt, 0, 2.5), 2.2); const p = diveP(lt * 0 + k * 2.5), l = diveL(k * 2.5); cam.position.set(...p); cam.lookAt(...l); cam.fov = 34 - k * 6; }
    if (id === 'rewind') { const k = eio(seg(lt, 0, 2)), a = lerp(0, -1.1, k), r = lerp(30, 120, k), hgt = lerp(24, 72, k); cam.position.set(-14 + Math.sin(a) * r, hgt, 15 + Math.cos(a) * r); cam.lookAt(-6, 0, 0); cam.fov = 36; }
    if (id === 'seafront') { const k = ss(seg(lt, 0, 5)); cam.position.set(lerp(61, 54, k), lerp(2.2, 2.4, k), lerp(-10.25, -10.45, k)); cam.lookAt(lerp(-60, -64, k), lerp(7.5, 6.8, k), lerp(-47, -50, k)); cam.fov = 44; }
    if (id === 'hello') {   // S2-K1 introduces itself on the promenade: facing the sun over the sea, then turning to the town on "He builds apps…"
      const a = eio(seg(t, T.turn - .3, T.turn + 1.9)), k = seg(t, T.hello0, 0);
      cam.position.set(lerp(31, 29.2, k), 1.7 + .15 * a, lerp(-9.6, -9.3, k));
      _hd.set(-.85, .035, -.52).normalize().lerp(_hd2.set(-.93, .07, .36).normalize(), a).normalize();
      cam.lookAt(cam.position.x + _hd.x * 10, cam.position.y + _hd.y * 10, cam.position.z + _hd.z * 10); cam.fov = 36;
    }
    if (id === 'street') { const l2 = t - 17.5; cam.position.set(...streetP(l2)); cam.lookAt(...streetL(l2)); cam.fov = 32; }
    if (id === 'launch') {
      const k = eio(seg(lt, 0, 10.5)), a = lerp(0, .9, k), r = lerp(20, 112, k), hgt = lerp(15, 68, k);
      cam.position.set(-14 + Math.sin(a) * r, hgt, 15 + Math.cos(a) * r); cam.lookAt(lerp(-14, 0, k), lerp(10.2, 0, k), lerp(15, 4, k)); cam.fov = lerp(30, 40, k);
    }
    if (id === 'map') { const k = ss(seg(lt, 0, 6.25)); cam.position.set(lerp(-26, 22, k), lerp(50, 44, k), lerp(82, 76, k)); cam.lookAt(lerp(-6, 8, k), 0, lerp(10, 14, k)); cam.fov = 40; }
    cam.updateProjectionMatrix();
    for (const p of palms) p.userData.face(cam);
    // S2-K1 (only in the hello shot): flies in from the right, settles off-centre, follows the pan
    let bf = botIdle(t), bl = .5;
    if (id === 'hello') {
      const e = eio(seg(t, T.hello0, T.hello0 + 1.1)); _rt.crossVectors(_hd, _UP).normalize();
      bp.copy(cam.position).addScaledVector(_hd, 1.9).addScaledVector(_rt, lerp(1.4, .36, e)); bp.y += lerp(.42, -.05, e) + botFloat(t) * (t > T.hi ? 1 : .4);
      bl = lerp(.15, .45, ss(seg(t, T.hello0 + .3, T.hi))) + .25 * seg(t, T.turn, T.turn + 1);
      bf = t < T.hello0 + .9 ? 'blink' : t < T.hi + 1.4 ? (Math.floor(t * 4) % 2 ? 'cheer' : 'happy') : t < T.turn ? botIdle(t) : t < T.look ? 'n0' : 'happy';
    }
    bot.set(bp, cam, bf, MOOD.blue, bl, { visible: id === 'hello', flip: id === 'hello' && t > T.turn && t < T.look + .6, hs: .45, li: .9 });
    for (const p of palmsIn) p.userData.face(cam);
    templeG.userData.flag.rotation.y = Math.sin(t * 2.1) * .3;
    for (const c of lits) {
      let e = morningish ? c.day : c.night * .35;
      if (c.lamp) e = c.night * lampOn;
      else if (pop > 0) { const tt = T.pops[0] + clamp(c.p.distanceTo(sp) / 140) * (T.pops[1] - T.pops[0]); e = Math.max(e, c.night * 1.3 * clamp((pop - tt) / .25)); }
      if (id === 'rewind') e *= 1 - seg(lt, .5, 1.5);
      c.m.emissiveIntensity = e; }
    bike.rotation.y = Math.atan2(cam.position.x - bike.position.x, cam.position.z - bike.position.z);
    for (const c of crows) { const wp = new THREE.Vector3(); c.getWorldPosition(wp); c.rotation.y = Math.atan2(cam.position.x - wp.x, cam.position.z - wp.z); }

    // —— labels over the coda landmarks ——
    if (id === 'map') {
      const L3 = [[shop, 'Website', new THREE.Vector3(0, 7.5, 0), 131.35], [tower, 'Android app', new THREE.Vector3(0, 15, 0), 132.5], [wheelG, 'AI automation', new THREE.Vector3(0, 7.5, 0), 133.45]];
      for (const [o, text, off, t0] of L3) { const a = ss(seg(t, t0, t0 + .3)) * (1 - ss(seg(t, 137.0, 137.4))); if (a > 0) label(cam, o.position.clone().add(off), text, a); }
    }
    // —— focus, tilt band, grade ——
    post.dof.maxCoc = 18;
    if (id === 'dive') { post.dof.focus = cam.position.distanceTo(new THREE.Vector3(-14, 10.6, 16)); post.dof.aper = 260; this.tiltC = .52; }
    if (id === 'rewind') { post.dof.focus = cam.position.distanceTo(new THREE.Vector3(-8, 0, 6)); post.dof.aper = 300; this.tiltC = .45; }
    if (id === 'street') { post.dof.focus = cam.position.distanceTo(new THREE.Vector3(6, 2, 2)); post.dof.aper = 420; this.tiltC = lerp(.42, .48, ss(seg(t - 17.5, 0, 11))); this.tiltW = .06; }
    if (id === 'seafront') { post.dof.focus = 60; post.dof.aper = 30; this.tiltC = .5; this.tiltW = .5; }
    if (id === 'hello') { const a = seg(t, T.turn, T.turn + 1.5); post.dof.focus = lerp(cam.position.distanceTo(bp), 18, a); post.dof.aper = 12; this.tiltC = .5; this.tiltW = .9; }
    if (id === 'launch') { post.dof.focus = cam.position.distanceTo(new THREE.Vector3(lerp(-14, 0, ss(seg(lt, 0, 10))), 2, lerp(15, 10, ss(seg(lt, 0, 10))))); post.dof.aper = 300; this.tiltC = .45; }
    if (id === 'map') { post.dof.focus = cam.position.distanceTo(new THREE.Vector3(0, 0, 20)); post.dof.aper = 360; this.tiltC = .48; }
    renderer.toneMappingExposure = S.exp + lightningK * .25;
    post.vig.uniforms.warm.value = morningish ? .14 : (id === 'launch' ? .05 + .1 * seg(t, 116, 124) : .0);
    post.bloom.strength = id === 'launch' ? .75 : .55;
  }
  const S0 = { scene, update: (...a) => update.call(S0, ...a) };
  return S0;
}
