// Set D/E: the sketch town on a desk. Shots: desk (top-down wireframes, S2-K1 strings the path), rise (paper stands up
// into white-box buildings, Sumanth moves one), colour (golden wave), tester (owner walks in), turn (silence, grey, rain,
// rack focus to the Prices office), fix (Sumanth sets the office at the gate; colour floods back)
import * as THREE from 'three';
import { PX, texOf, woodPlanks, plaster, cobbles, ground, glow, h2 } from './px.js';
import { mat, mesh, box } from './kit.js';
import { particles, rain as mkRain } from './fx.js';
import { makeChar, idle } from './chars.js';
import { makeBot, botFloat, botIdle, MOOD, frontFill, wallMat, roofMat } from './common.js';
import { ptext, textW } from './font.js';
import { seg, ss, eio, clamp, lerp, back as backE, mulberry } from '/core/lib.js';
import { T } from './story.js';

const WAVE = [58.9, 63.5], WX = [-13, 13];
const waveX = t => lerp(WX[0], WX[1], clamp((t - WAVE[0]) / (WAVE[1] - WAVE[0])));
const waveT = x => WAVE[0] + (x - WX[0]) / (WX[1] - WX[0]) * (WAVE[1] - WAVE[0]);
const U = { uWave: { value: -99 } };
// colour overlays: discard past the wave front, glow on the seam
function reveal(m) {
  m.onBeforeCompile = sh => {
    sh.uniforms.uWave = U.uWave;
    sh.vertexShader = 'varying vec3 vWp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.)).xyz;');
    sh.fragmentShader = 'uniform float uWave; varying vec3 vWp;\n' + sh.fragmentShader
      .replace('void main() {', 'void main() {\n float we = vWp.x + sin(vWp.z * 1.7) * .45 - uWave; if (we > 0.) discard;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(1., .78, .4) * smoothstep(-.35, 0., we) * .7;');
  };
  m.customProgramCacheKey = () => 'reveal'; return m;
}
const PENCIL = [78, 78, 96], PAPER = [226, 220, 204];

export async function build() {
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#d6d0c4', 30, 90);
  scene.background = new THREE.Color('#d6d0c4');
  const hemi = new THREE.HemisphereLight('#f4f0ea', '#a49c90', 1.6); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff4e4', 2.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 80 }); sun.shadow.bias = -.0006; scene.add(sun, sun.target);

  // —— the desk and the sheet of paper ——
  scene.add(box(90, .4, 60, mat(woodPlanks(96, 96, { pw: 10, len: 80, seed: 21, nails: false, cols: ['#4a2e1c', '#6a4428', '#8a5c36', '#a27244'] }))).translateY(-.42));
  const paperP = new PX(96, 96); paperP.fill((x, y) => { const g = (x % 24 === 0 || y % 24 === 0) ? .82 : 1, n = h2(x, y, 3) > .97 ? .96 : 1; return [Math.round(222 * n * (g < 1 ? .9 : 1)), Math.round(216 * n * (g < 1 ? .93 : 1)), Math.round(200 * n)]; });
  const paper = box(36, .02, 24, mat(paperP.done())); paper.position.set(0, -.02, -2); scene.add(paper);
  // coloured ground (revealed by the wave)
  const grassM = reveal(mat(ground(96, 96, { seed: 4, grass: ['#4a6a34', '#5f8240', '#7a9c4e', '#98b85e', '#b4d070'], dirt: ['#8a6a44', '#a6845a', '#c0a070', '#d6bc8a'], mask: (u, v) => .75 })));
  const grass = mesh(new THREE.PlaneGeometry(36, 24).rotateX(-Math.PI / 2), grassM, { cast: false }); grass.position.set(0, .006, -2); scene.add(grass);
  // desk props: giant pencil, eraser, ruler, coffee ring
  const pencil = new THREE.Group(); pencil.position.set(-15.5, .45, 6.5); pencil.rotation.y = .35; scene.add(pencil);
  pencil.add(new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, 11, 6).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#e8b830', roughness: .6 })));
  const tip = new THREE.Mesh(new THREE.ConeGeometry(.45, 1.6, 6).rotateZ(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#e8c8a0', roughness: .9 })); tip.position.x = 6.3; pencil.add(tip);
  const lead = new THREE.Mesh(new THREE.ConeGeometry(.14, .5, 6).rotateZ(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#3a3a40' })); lead.position.x = 6.85; pencil.add(lead);
  const ferr = new THREE.Mesh(new THREE.CylinderGeometry(.47, .47, .8, 12).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#b8b8c0', metalness: .8, roughness: .3 })); ferr.position.x = -5.9; pencil.add(ferr);
  const rub = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, .7, 12).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#e88a8a' })); rub.position.x = -6.6; pencil.add(rub);
  pencil.traverse(o => { o.castShadow = true; });
  const eraser = new THREE.Mesh(new THREE.BoxGeometry(2.2, .7, 1.2), new THREE.MeshStandardMaterial({ color: '#f09ab0', roughness: .8 })); eraser.position.set(15.5, .35, 7.5); eraser.rotation.y = -.5; eraser.castShadow = true; scene.add(eraser);
  const ruler = new THREE.Mesh(new THREE.BoxGeometry(22, .12, 1.6), new THREE.MeshStandardMaterial({ color: '#e8dcb0', roughness: .5 })); ruler.position.set(4, .06, -14.6); ruler.rotation.y = .04; ruler.castShadow = true; scene.add(ruler);

  // —— pixel canvases: the sketched screen (pencil) and the painted shopfront ——
  function facade(kind, name, wM, hM, painted, ci) {
    const W = Math.round(wM * 24), H = Math.round(hM * 24), P = new PX(W, H), R = mulberry(ci + 3);
    const wall = painted ? [[236, 214, 170], [210, 226, 236], [238, 196, 180], [214, 232, 196], [244, 226, 160]][ci % 5] : PAPER;
    P.fill((x, y) => (painted ? wall.map(c => Math.round(c * (.94 + h2(x, y, ci) * .06))) : (h2(x, y, 9) > .985 ? [226, 222, 214] : PAPER)));
    const ink = painted ? [40, 32, 30] : PENCIL;
    const wob = (x0, y0, x1, y1) => { P.line(x0, y0, x1, y1, ink); if (!painted && R() > .5) P.line(x0 + 1, y0, x1 + 1, y1, [150, 150, 160]); };
    const frame = (x, y, w, h) => { wob(x, y, x + w, y); wob(x + w, y, x + w, y + h); wob(x + w, y + h, x, y + h); wob(x, y + h, x, y); };
    // sign band
    const sb = 14; if (painted) P.rect(2, 2, W - 4, sb, [44, 70, 56]); frame(2, 2, W - 5, sb);
    ptext(P, name, Math.max(3, Math.round((W - textW(name)) / 2)), 6, painted ? '#f6e6b0' : '#5c5c6c');
    if (painted) { for (let x = 1; x < W - 1; x++) for (let y = sb + 3; y < sb + 9; y++) P.set(x, y, (Math.floor(x / 5) % 2) ? [200, 64, 48] : [250, 240, 224]); }
    const top = sb + (painted ? 11 : 5);
    // door
    const dw = Math.round(W * .22), dh = Math.round(H * .34), dx = Math.round(W / 2 - dw / 2), dy = H - dh - 1;
    if (painted) P.rect(dx, dy, dw, dh, [92, 56, 34]); frame(dx, dy, dw, dh);
    // the screen this building stands for
    const bx = 5, by = top, bw = W - 11, bh = dy - top - 4;
    if (kind === 'menu') for (let i = 0; i < 4; i++) { const y = by + 2 + i * Math.floor(bh / 4); if (painted) P.rect(bx, y, 6, 5, [[200, 90, 40], [90, 140, 60], [220, 170, 60], [120, 80, 50]][i]); frame(bx, y, 6, 5); P.line(bx + 9, y + 2, bx + bw - 4, y + 2, ink); }
    if (kind === 'dish') { if (painted) P.rect(bx, by, bw, Math.floor(bh * .6), [232, 168, 80]); frame(bx, by, bw, Math.floor(bh * .6)); if (!painted) { P.line(bx, by, bx + bw, by + Math.floor(bh * .6), ink); P.line(bx + bw, by, bx, by + Math.floor(bh * .6), ink); } else P.ellipse(bx + bw / 2, by + bh * .3, bw * .3, bh * .18, [250, 236, 200]); P.line(bx, by + Math.floor(bh * .75), bx + bw - 8, by + Math.floor(bh * .75), ink); }
    if (kind === 'prices') for (let i = 0; i < 4; i++) { const y = by + 1 + i * Math.floor(bh / 4); ptext(P, '₹', bx + 1, y, painted ? '#b03a20' : '#5c5c6c'); P.line(bx + 8, y + 3, bx + bw - 3, y + 3, ink); }
    if (kind === 'settings') { P.ellipse(bx + 8, by + 8, 6, 6, painted ? [120, 130, 150] : null); frame(bx + 2, by + 2, 12, 12); for (let i = 0; i < 3; i++) { const y = by + 4 + i * 6; P.line(bx + 18, y, bx + bw - 2, y, ink); } }
    if (kind === 'filler') for (let i = 0; i < 2; i++) { const wx = bx + 2 + i * Math.floor(bw / 2); if (painted) P.rect(wx, by + 2, 8, 9, [255, 210, 130]); frame(wx, by + 2, 8, 9); }
    return texOf(P.done());
  }
  function sketchBodyMat() { return mat(plaster(48, 48, { seed: 41, wall: ['#b8b2a6', '#c8c2b6', '#d6d0c4', '#e2ddd0'], beams: [] })); }
  const bodyM = sketchBodyMat(), edgeM = new THREE.LineBasicMaterial({ color: '#4c4c5c', transparent: true, opacity: .9 });

  // —— the buildings ——
  // kind, sign, x, z, w, h, d, colour index; Dish House starts crooked in the back; Prices sits three alleys deep
  const SPEC = [
    { kind: 'menu', name: 'MENU HALL', x: -3, z: -2.4, w: 2.8, h: 3.3, d: 2.2, ci: 0 },
    { kind: 'dish', name: 'DISH HOUSE', x: 2.4, z: -4.6, w: 2.6, h: 3.0, d: 2.0, ci: 3, ry: .35, to: [.7, -2.4] },
    { kind: 'settings', name: 'SETTINGS', x: 4.4, z: -2.4, w: 2.4, h: 3.1, d: 2.0, ci: 2 },
    { kind: 'prices', name: 'PRICES', x: 8.2, z: -8.6, w: 1.9, h: 2.5, d: 1.7, ci: 4, prices: true },
  ];
  const R = mulberry(17);
  for (const [x, z] of [[-11, -6], [-7.5, -6.5], [-4, -6.8], [-.5, -7.4], [3.5, -7.6], [11.5, -5.5], [-10.5, -10.5], [-6, -11], [-1.5, -11.2], [3, -11.4], [6.5, -12.2], [11, -10.6], [12, -2.6], [-11.6, -2.4], [10.4, 3.6], [-12.4, 3.4]])
    SPEC.push({ kind: 'filler', name: '', x, z, w: 2 + R() * 1.4, h: 2.2 + R() * 1.6, d: 1.8 + R() * .8, ci: Math.floor(R() * 5), ry: (R() - .5) * .2 });
  const B = SPEC.map((s, i) => {
    const g = new THREE.Group(); g.position.set(s.x, 0, s.z); g.rotation.y = s.ry ?? 0; scene.add(g);
    const body = new THREE.Group(); g.add(body);
    const bm = box(s.w, s.h, s.d, bodyM); body.add(bm);
    const ed = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(s.w, s.h, s.d).translate(0, s.h / 2, 0)), edgeM); body.add(ed);
    const cb = box(s.w + .03, s.h + .01, s.d + .03, reveal(wallMat(s.ci).clone()), { cast: false }); body.add(cb);
    const rh = Math.min(s.w, s.d) * .45, rg = new THREE.ConeGeometry(Math.SQRT1_2 * 1.1, 1, 4, 1).rotateY(Math.PI / 4); rg.scale(s.w * 1.1, rh, s.d * 1.1); rg.translate(0, s.h + rh / 2, 0);
    const roof = mesh(rg, reveal(roofMat(i % 2).clone()), { cast: false }); body.add(roof);
    // the facade card hinges on the front bottom edge; lying flat it is the paper wireframe
    let piv = null;
    {
      piv = new THREE.Group(); piv.position.set(0, 0, s.d / 2 + .02); g.add(piv);
      const fg = new THREE.PlaneGeometry(s.w, s.h).translate(0, s.h / 2, 0);
      const fs = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: facade(s.kind, s.name, s.w, s.h, false, s.ci), roughness: .95, side: THREE.DoubleSide })); fs.castShadow = true; piv.add(fs);
      const fc = new THREE.Mesh(fg, reveal(new THREE.MeshStandardMaterial({ map: facade(s.kind, s.name, s.w, s.h, true, s.ci), roughness: .9 }))); fc.position.z = .015; piv.add(fc);
      const fe = new THREE.LineSegments(new THREE.EdgesGeometry(fg), edgeM); piv.add(fe);
    }
    // window glow for the golden hour
    const lamp = glow('#ffc070', 1.4, .0); lamp.position.set(0, s.h * .55, s.d / 2 + .25); g.add(lamp);
    return { s, g, body, piv, roof, cb, lamp, rise: 47.6 + (s.x + 13) / 26 * 2.6 + (s.kind === 'filler' ? .25 : 0) };
  });
  const prices = B.find(b => b.s.prices), dish = B.find(b => b.s.kind === 'dish');
  const LOT = [-6.1, -2.4];
  const hiP = glow('#fff0c0', 3.2, 0); scene.add(hiP);

  // —— the gate (two pillars and a lintel across the street) ——
  const gate = new THREE.Group(); gate.position.set(-8.8, 0, 0); scene.add(gate);
  const gP = [-1.5, 1.5].map(z => { const p = new THREE.Group(); p.position.z = z; p.add(box(.7, 3.6, .7, bodyM)); p.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(.7, 3.6, .7).translate(0, 1.8, 0)), edgeM)); p.add(box(.73, 3.61, .73, reveal(wallMat(1).clone()), { cast: false })); gate.add(p); return p; });
  const lintel = new THREE.Group(); lintel.position.y = 3.6; gate.add(lintel);
  const gs = (painted) => { const P = new PX(84, 20); P.fill(() => painted ? [44, 70, 56] : PAPER); if (!painted) { P.line(0, 0, 83, 0, PENCIL); P.line(0, 19, 83, 19, PENCIL); P.line(0, 0, 0, 19, PENCIL); P.line(83, 0, 83, 19, PENCIL); } ptext(P, 'SCAN GATE', 15, 7, painted ? '#f6e6b0' : '#5c5c6c'); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i * 3 + j * 5) % 3) P.rect(3 + i * 2, 6 + j * 2, 2, 2, painted ? [246, 230, 176] : PENCIL); return texOf(P.done()); };
  const lg = new THREE.BoxGeometry(.6, .8, 3.7).translate(0, .4, 0);
  lintel.add(new THREE.Mesh(lg, bodyM), new THREE.LineSegments(new THREE.EdgesGeometry(lg), edgeM));
  for (const [painted, off] of [[false, .31], [true, .325]]) { const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.5, .78).rotateY(Math.PI / 2), painted ? reveal(new THREE.MeshStandardMaterial({ map: gs(true) })) : new THREE.MeshStandardMaterial({ map: gs(false) })); sg.position.set(off, .4, 0); lintel.add(sg); }

  // —— the path: S2-K1's red string, then a street ——
  const PATH = [[-12, 0], [8.2, 0], [8.2, -7.6]], segL = PATH.slice(1).map((p, i) => Math.hypot(p[0] - PATH[i][0], p[1] - PATH[i][1])), LEN = segL.reduce((a, b) => a + b);
  const at = s => { let d = s * LEN; for (let i = 0; i < segL.length; i++) { if (d <= segL[i] || i === segL.length - 1) { const k = Math.min(1, d / segL[i]); return [lerp(PATH[i][0], PATH[i + 1][0], k), lerp(PATH[i][1], PATH[i + 1][1], k)]; } d -= segL[i]; } };
  const strM = new THREE.MeshStandardMaterial({ color: '#d0302a', emissive: '#801010', emissiveIntensity: .4 });
  const strings = PATH.slice(1).map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, .07, .07), strM); m.castShadow = true; scene.add(m); return m; });
  const pins = PATH.map(([x, z]) => { const P = new PX(16, 16); P.fill(() => [250, 224, 110]); P.line(3, 8, 12, 8, [120, 90, 40]); P.line(9, 5, 12, 8, [120, 90, 40]); P.line(9, 11, 12, 8, [120, 90, 40]); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: texOf(P.done()), roughness: .9 })); m.position.set(x, .03, z); m.rotation.y = (h2(x | 0, z | 0, 1) - .5) * .5; scene.add(m); return m; });
  const streetSk = (() => { const P = new PX(48, 24); P.fill((x, y) => (y < 2 || y > 21) ? PENCIL : (x % 12 < 6 && y === 12 ? [180, 180, 190] : PAPER)); return P.done(); })();
  const cobM = reveal(mat(cobbles(48, 48, { seed: 8, cols: ['#6a5040', '#8a6a50', '#a88a68', '#c4a682', '#dcc4a0'] })));
  const streets = PATH.slice(1).map((p, i) => { const a = PATH[i], dx = p[0] - a[0], dz = p[1] - a[1], L = Math.hypot(dx, dz), g = new THREE.Group(); g.position.set(a[0], 0, a[1]); g.rotation.y = -Math.atan2(dz, dx); scene.add(g);
    const stM = new THREE.MeshStandardMaterial({ map: texOf(streetSk, { repeat: [L / 4.4, 1] }), roughness: .95 }); const sk = new THREE.Mesh(new THREE.PlaneGeometry(1, 2.2).rotateX(-Math.PI / 2).translate(.5, .012, 0), stM); sk.receiveShadow = true; g.add(sk);
    const cg = new THREE.PlaneGeometry(L, 2.2).rotateX(-Math.PI / 2).translate(L / 2, .018, 0); const cm = mesh(cg, cobM, { cast: false }); g.add(cm);
    return { g, sk, L }; });

  // —— golden-hour dressing: trees, lantern strings, banners (pop in with the wave) ——
  const deco = [];
  const treeM = new THREE.MeshStandardMaterial({ color: '#5f8a3a', roughness: .9, flatShading: true }), trunkM = new THREE.MeshStandardMaterial({ color: '#6a4426' });
  for (const [x, z] of [[-10.8, 3.6], [2.6, 3.8], [10.2, 2.4], [-4.6, -5], [10, -8], [-12, -8.4]]) {
    const t = new THREE.Group(); t.position.set(x, 0, z); t.add(new THREE.Mesh(new THREE.CylinderGeometry(.1, .14, 1.2, 6).translate(0, .6, 0), trunkM)); const c = new THREE.Mesh(new THREE.IcosahedronGeometry(.7, 0).translate(0, 1.6, 0), treeM.clone()); c.material.color.offsetHSL((h2(x | 0, z | 0, 2) - .5) * .06, 0, (h2(z | 0, x | 0, 3) - .5) * .1); t.add(c); t.traverse(o => o.castShadow = true); scene.add(t); deco.push({ o: t, x });
  }
  const lanterns = [];
  for (let i = 0; i < 26; i++) { const x = -11.5 + i * .88, y = 3.0 - Math.sin((i % 6) / 5 * Math.PI) * .35, g = glow(['#ffb050', '#ff7a50', '#ffd070'][i % 3], .55, 1.1); g.position.set(x, y, 1.35); scene.add(g); lanterns.push({ o: g, x }); }
  const flags = [];
  for (let i = 0; i < 14; i++) { const x = -11 + i * 1.62, f = new THREE.Mesh(new THREE.PlaneGeometry(.34, .44), new THREE.MeshStandardMaterial({ color: ['#d04a3a', '#f0c040', '#3a8a6a', '#f4ead0'][i % 4], side: THREE.DoubleSide, roughness: .9 })); f.geometry.translate(0, -.22, 0); f.position.set(x, 3.25, -1.0); scene.add(f); flags.push({ o: f, x }); }
  const bunting = new THREE.Mesh(new THREE.BoxGeometry(23, .025, .025), new THREE.MeshStandardMaterial({ color: '#5a4030' })); bunting.position.set(0, 3.26, -1.0); scene.add(bunting);
  const paint = particles(220, (i, t, o) => { const x0 = waveX(t), on = t > WAVE[0] && t < WAVE[1] + .6, u = (i * .618) % 1, ph = (t * 1.6 + i * .37) % 1; o.x = x0 - ph * 1.2 + Math.sin(i) * .2; o.y = .2 + u * 4 + ph * .8; o.z = -9 + ((i * 7.31) % 1) * 12; o.a = on ? (1 - ph) * .8 : 0; o.s = .05; const c = [[1, .6, .3], [1, .85, .4], [.5, .8, .5], [1, .4, .35]][i % 4]; o.r = c[0]; o.g = c[1]; o.b = c[2]; }, { soft: 1 });
  scene.add(paint);
  const rainL = mkRain(1400, [-14, 0, -12, 14, 12, 8], { color: '#c8d0dc', opacity: .3, speed: 16, len: .6 }); scene.add(rainL);

  // —— people ——
  const sum = makeChar('sumanth'); scene.add(sum.root);
  const owner = makeChar('owner'); scene.add(owner.root);
  const bot = makeBot(scene);
  const fill = frontFill(scene, '#ffe8d0', 1.0, 7), fill2 = frontFill(scene, '#ffe8d0', .8, 7);

  const camAt = (cam, p, l) => { cam.position.set(...p); cam.lookAt(...l); };
  const L3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  const C = new THREE.Color(), C2 = new THREE.Color();
  function update(t, shot, cam, post, renderer) {
    const id = shot.id, lt = t - shot.a; cam.fov = 34;
    // —— where everyone is ——
    // owner: enters through the gate in "tester", wanders in "turn", taps by the gate in "fix"
    let ox = -12, ofr = 'idle0', oflip = false;
    if (id === 'tester') { const k = seg(t, 66.4, 69.6); ox = lerp(-11.2, -5.0, k); ofr = k < 1 ? ['w0', 'w1', 'w2', 'w3'][Math.floor(t * 6) % 4] : 'phone'; }
    if (id === 'turn') { const k = seg(t, 71.6, 75.7); ox = lerp(-5.0, 4.0, k); ofr = k < 1 ? ['w0', 'w1', 'w2', 'w3'][Math.floor(t * 5.2) % 4] : (t < 77 ? 'head' : idle(t, 'phone', 'head')); }
    if (id === 'fix') { ox = -4.3; oflip = true; ofr = t < 80.9 ? 'phone' : t < 81.6 ? 'tap' : 'joy'; }
    const oz = id === 'fix' ? .55 : .25;
    // Prices office: in the back alley until the fix lifts it to the lot by the gate
    let pp = [prices.s.x, 0, prices.s.z];
    if (id === 'fix') { const k = ss(seg(t, 79.7, 80.6)); pp = [lerp(-6.0, LOT[0], k), lerp(2.2 + Math.sin(t * 9) * .03, 0, k), lerp(-.5, LOT[1], k)]; }
    else if (t > 80) pp = [LOT[0], 0, LOT[1]];
    // Dish House: Sumanth slides it into the row at 55
    const mk = ss(seg(t, T.move1 - .5, T.move1 + .6)), lift = Math.sin(Math.PI * mk) * .55;
    const dp = [lerp(dish.s.x, dish.s.to[0], mk), lift, lerp(dish.s.z, dish.s.to[1], mk)], dry = lerp(dish.s.ry, 0, mk);

    // —— cameras ——
    if (id === 'desk') { const a = .07 * lt / 5, r = [.4, 17, 3.4]; cam.position.set(r[0] * Math.cos(a) + r[2] * Math.sin(a), r[1], -2.6 + r[2] * Math.cos(a) - r[0] * Math.sin(a)); cam.lookAt(0, 0, -2.6); cam.fov = 40; }
    if (id === 'rise') {
      if (lt < 3.75) { const k = eio(seg(lt, 0, 3.75)), a = .07; camAt(cam, L3([.4 * Math.cos(a) + 3.4 * Math.sin(a), 17, -2.6 + 3.4 * Math.cos(a) - .4 * Math.sin(a)], [-6.5, 5.6, 9.2], k), L3([0, 0, -2.6], [-5.2, 1.2, -2.2], k)); cam.fov = lerp(40, 34, k); }
      else { const k = ss(seg(lt, 3.75, 11.25)), x = lerp(-7.5, 1.4, k); camAt(cam, [x, 4.6, 7.4], [x + 2.4 * k + 1.0 * (1 - k), 1.3, -2.4]); cam.fov = 32; }
    }
    if (id === 'colour') { const k = eio(seg(lt, 0, 7.5)); camAt(cam, L3([-1.5, 2.6, 7.6], [1.5, 12.5, 19], k), L3([-1.8, 1.9, -2], [0, 0, -3.6], k)); cam.fov = lerp(34, 40, k); }
    if (id === 'tester') { const k = ss(seg(lt, 0, 5)); camAt(cam, [lerp(-4.8, -4.4, k), 5.2, 9.4], [lerp(-5.4, -4.9, k), .9, -1.2]); cam.fov = 33; }
    if (id === 'turn') { const k = ss(seg(t, 75.4, 76.9)); camAt(cam, [ox + 1.2 + k * .8, 4.0 + k * 1.2, 7.6], L3([ox + .6, 1.1, -1.3], [prices.s.x, 1.5, prices.s.z], k)); cam.fov = lerp(34, 17, ss(seg(t, 75.8, 77.6))); cam.rotateZ(-.14); }
    if (id === 'fix') {
      if (t < 81.25) { const k = eio(seg(t, 78.75, 80.2)); camAt(cam, [-3.4, 3.3, 7.8], [-5.8, lerp(1.6, 2.7, k), -.6]); cam.fov = 38; }
      else { const k = eio(seg(t, 81.25, 83.4)); camAt(cam, L3([-3.4, 3.3, 7.8], [-2.8, 8.6, 13.6], k), L3([-5.8, 2.7, -.6], [-3.6, .8, -2.6], k)); cam.fov = 38; }
    }
    cam.updateProjectionMatrix();

    // —— light: desk → golden hour → grey (the turn) → flood ——
    const gold = id === 'desk' || id === 'rise' ? 0 : id === 'colour' ? ss(seg(t, WAVE[0], WAVE[1] + .4)) : 1;
    const grey = id === 'turn' ? ss(seg(t, T.drain[0], T.drain[1])) : id === 'fix' ? 1 - ss(seg(t, T.flood, T.flood + .7)) : 0;
    sun.color.set('#fff4e4').lerp(C.set('#ffae5c'), gold).lerp(C.set('#c4ccda'), grey);
    sun.intensity = lerp(lerp(1.7, 3.4, gold), .7, grey) + (id === 'fix' ? Math.max(0, 1 - (t - T.flood) / 1.2) * (t > T.flood ? 1.8 : 0) : 0);
    sun.position.set(lerp(-8, -16, gold), lerp(15, 6.5, gold), lerp(7, 5, gold)); sun.target.position.set(0, 0, -2);
    hemi.color.set('#f4f0ea').lerp(C.set('#ffd8a8'), gold).lerp(C.set('#a4acbc'), grey); hemi.groundColor.set('#a49c90').lerp(C.set('#6a4a3a'), gold).lerp(C.set('#484c56'), grey);
    hemi.intensity = lerp(lerp(1.05, 1.15, gold), 1.0, grey);
    C2.set('#d6d0c4').lerp(C.set('#eaa874'), gold).lerp(C.set('#7a8088'), grey); scene.fog.color.copy(C2); scene.background.copy(C2);
    scene.fog.near = lerp(30, 22, gold); scene.fog.far = lerp(90, 70, gold);
    U.uWave.value = id === 'desk' || id === 'rise' ? -99 : id === 'colour' ? waveX(t) : 99;
    // rain: the turn
    const rn = id === 'turn' ? ss(seg(t, 72.2, 74)) : id === 'fix' ? 1 - ss(seg(t, T.flood, T.flood + .5)) : 0;
    rainL.visible = rn > .01; rainL.material.opacity = .32 * rn; if (rainL.visible) rainL.userData.update(t, [-2, 0]);
    paint.userData.update(t); paint.visible = id === 'colour';

    // —— buildings ——
    for (const b of B) {
      const k = id === 'desk' ? 0 : id === 'rise' ? backE(seg(t, b.rise, b.rise + .9), 1.5) : 1, ks = Math.max(.002, k);
      b.body.scale.y = ks; b.piv.rotation.x = -Math.PI / 2 * (1 - clamp(k)); b.piv.position.y = .03 * (1 - clamp(k));
      b.roof.visible = gold > 0 || id === 'colour';
      b.lamp.material.color.set('#ffc070').multiplyScalar((gold * .5 + (id === 'fix' && t > T.flood ? .2 : 0)) * (1 - grey) * (b.s.kind === 'filler' ? .6 : 1));
      if (b === prices) { b.g.position.set(...pp); }
      if (b === dish) { b.g.position.set(...dp); b.g.rotation.y = dry; }
    }
    const gk = id === 'desk' ? 0 : id === 'rise' ? backE(seg(t, 47.5, 48.3), 1.4) : 1;
    gP.forEach(p => p.scale.y = Math.max(.002, gk)); lintel.visible = gk > .98; lintel.position.y = 3.6 * gk;
    // string and street
    const sp = id === 'desk' ? ss(seg(t, 43.6, 47.2)) : 1, sOn = id === 'desk' || (id === 'rise' && t < 48.6);
    strings.forEach((m, i) => { const a = PATH[i], p = PATH[i + 1], s0 = segL.slice(0, i).reduce((x, y) => x + y, 0) / LEN, s1 = s0 + segL[i] / LEN, k = clamp((sp - s0) / (s1 - s0));
      const e = [lerp(a[0], p[0], k), lerp(a[1], p[1], k)], L = Math.hypot(e[0] - a[0], e[1] - a[1]);
      m.visible = sOn && L > .01; m.scale.x = Math.max(.01, L); m.position.set((a[0] + e[0]) / 2, .1, (a[1] + e[1]) / 2); m.rotation.y = -Math.atan2(p[1] - a[1], p[0] - a[0]);
      if (id === 'rise') m.material.opacity = 1; });
    const stk = id === 'desk' ? 0 : id === 'rise' ? ss(seg(t, 47.9, 49.4)) : 1;
    streets.forEach(s => { s.sk.scale.set(Math.max(.001, s.L * stk), 1, 1); s.g.visible = stk > 0; });
    pins.forEach(p => p.visible = id === 'desk' || id === 'rise');
    // dressing
    for (const d of deco) { const k = U.uWave.value > 50 ? 1 : id === 'colour' ? backE(seg(t, waveT(d.x), waveT(d.x) + .5), 2) : 0; d.o.scale.setScalar(Math.max(.001, k)); d.o.visible = k > .002; }
    for (const l of lanterns) { const k = U.uWave.value > 50 ? 1 : id === 'colour' ? seg(t, waveT(l.x), waveT(l.x) + .3) : 0; l.o.visible = k > 0; l.o.scale.setScalar(.55 * k * (1 - grey * .6)); }
    for (const f of flags) { const k = U.uWave.value > 50 ? 1 : id === 'colour' ? backE(seg(t, waveT(f.x), waveT(f.x) + .4), 2) : 0; f.o.visible = k > .002; f.o.scale.set(k, Math.max(.001, k), 1); f.o.rotation.x = Math.sin(t * 3 + f.x) * .15; }
    bunting.visible = gold > 0 || id === 'colour';

    // —— characters ——
    // S2-K1: strings the path (desk), glides the street (rise), watches; flickers in the turn; blazes at the fix
    let bp, bf = botIdle(t), bc = MOOD.blue, bl = .7, bflip = false;
    if (id === 'desk') { const [x, z] = at(sp); bp = new THREE.Vector3(x, .9 + botFloat(t), z + .2); bf = 'happy'; }
    if (id === 'rise') { bp = t < 51.25 ? new THREE.Vector3(8.2, 1.3 + botFloat(t), -7.2) : new THREE.Vector3(cam.position.x + 2.2, 1.7 + botFloat(t), 1.0); if (t > T.move1 - .5 && t < T.move1 + 1.2) bp.set(.2, 2.3 + botFloat(t), -.2), bf = 'wide'; }
    if (id === 'colour') { bp = new THREE.Vector3(-.9, 2.0 + botFloat(t), .7); bf = t > WAVE[0] + .3 ? 'cheer' : 'wide'; bc = MOOD.gold; bl = .9; }
    if (id === 'tester') { bp = new THREE.Vector3(-1.4, 1.95 + botFloat(t), -.7); bf = botIdle(t); bc = MOOD.gold; }
    if (id === 'turn') { bp = new THREE.Vector3(ox - 1.6, 1.8 + botFloat(t) * .5, .9); bf = 'worry'; bc = MOOD.grey; bl = t > 72.6 ? (Math.sin(t * 31) > .2 ? .55 : .12) * (h2(Math.floor(t * 9), 1, 3) > .3 ? 1 : .2) : .6; }
    if (id === 'fix') { bp = new THREE.Vector3(-5.1, 2.6 + botFloat(t), .3); bf = t < T.flood ? 'worry' : t < 81.9 ? 'wide' : 'cheer'; bc = t < T.flood ? MOOD.grey : MOOD.blaze; bl = t < T.flood ? .5 : 1.5; bflip = true; }
    bot.set(bp, cam, bf, bc, bl, { visible: true, flip: bflip });
    // Sumanth
    let sp3 = null, sf = idle(t), sflip = false;
    if (id === 'rise' && t > 51.25) { sp3 = [-.1, 0, -.45]; sf = t > T.move1 - .5 && t < T.move1 + .6 ? (Math.floor(t * 8) % 2 ? 'lift' : 'lift1') : t < T.move1 + 1.6 ? 'liftSmile' : idle(t, 'smile', 'idle1'); }
    if (id === 'colour') { sp3 = [-1.9, 0, .25]; sf = t > WAVE[0] + .4 ? 'smile' : idle(t); }
    if (id === 'tester') { sp3 = [-1.95, 0, -1.1]; sf = idle(t); sflip = true; }
    if (id === 'fix') { sp3 = [-6.0, 0, -.35]; sf = t < 80.6 ? (Math.floor(t * 7) % 2 ? 'lift' : 'lift1') : t < 81.6 ? 'liftSmile' : 'point'; }
    sum.root.visible = !!sp3; if (sp3) { sum.root.position.set(...sp3); sum.frame(sf); sum.face(cam, sflip); }
    owner.root.visible = id === 'tester' || id === 'turn' || id === 'fix';
    owner.root.position.set(ox, 0, oz); owner.frame(ofr); owner.face(cam, oflip);
    // fills before the heroes
    const hero = id === 'fix' && t < T.flood ? sum.root : id === 'tester' || id === 'turn' || id === 'fix' ? owner.root : sp3 ? sum.root : null;
    if (hero) { const to = cam.position.clone().sub(hero.position).setY(0).normalize(); fill.position.copy(hero.position).addScaledVector(to, 2); fill.position.y = 1.7; fill.intensity = lerp(1.0, .55, grey); }
    fill2.position.set(cam.position.x, 2.4, cam.position.z - 4); fill2.intensity = .25;

    { const k = id === 'turn' ? ss(seg(t, 75.8, 77.0)) : 0; hiP.visible = k > 0; hiP.position.copy(prices.g.position).add(new THREE.Vector3(0, 1.6, 1.2)); hiP.material.color.set('#fff0c0').multiplyScalar(.35 * k * (.85 + .15 * Math.sin(t * 4))); }
    // —— focus & grade ——
    let fp = hero ? hero.position.clone().setY(1.1) : new THREE.Vector3(0, 0, -2);
    if (id === 'turn') { const k = ss(seg(t, 75.6, 76.8)); fp.lerp(prices.g.position.clone().setY(1.2), k); }
    if (id === 'desk' || (id === 'rise' && t < 51.25)) fp = new THREE.Vector3(0, 0, -2);
    post.dof.focus = cam.position.distanceTo(fp); post.dof.aper = id === 'desk' ? 0 : id === 'turn' ? lerp(140, 40, ss(seg(t, 75.6, 77))) : 90; post.dof.maxCoc = 16;
    this.hero = hero; this.heroY = 1.0;
    if (id === 'desk') { this.tiltC = .5; this.tiltW = 3; }
    if (id === 'rise' && t < 51.25) { this.tiltC = .55; this.tiltW = .6; }
    if (id === 'colour') { this.tiltC = .55; this.tiltW = .18; }
    if (id === 'turn') { const k = ss(seg(t, 75.6, 76.8)); if (k > 0) { prices.g.updateMatrixWorld(); const v = prices.g.position.clone().setY(1.2).project(cam); this.tiltC = clamp(.5 - v.y * .5); this.tiltW = lerp(.075, .2, k); } }
    const V = post.vig.uniforms;
    V.sat.value = lerp(lerp(.95, 1.1, gold), .16, grey); V.contrast.value = lerp(.3, .2, gold); V.warm.value = lerp(lerp(.04, .2, gold), -.05, grey);
    renderer.toneMappingExposure = lerp(lerp(1.0, 1.15, gold), 1.0, grey) + (id === 'fix' ? Math.max(0, 1 - Math.abs(t - T.flood - .2) / .6) * .25 : 0);
    if (id === 'fix' && t > T.flood) post.bloom.strength = .55 + Math.max(0, 1 - (t - T.flood) / 1.2) * .5;
  }
  const S = { scene, update: (...a) => update.call(S, ...a) };
  return S;
}
