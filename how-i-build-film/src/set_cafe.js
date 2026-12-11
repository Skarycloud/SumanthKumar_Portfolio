// Set C: inside the café. Shots: cafe (the reprint problem), idea (close on Sumanth), phones (₹200 flips), cafe2 (the return: dusty printer, cat)
import * as THREE from 'three';
import { PX, ramp, texOf, woodPlanks, plaster, cobbles, glow, billboard } from './px.js';
import { mat, mesh, box } from './kit.js';
import { particles, beamCard, flick } from './fx.js';
import { makeChar, idle, step } from './chars.js';
import { makeBot, botFloat, botIdle, MOOD, frontFill } from './common.js';
import { ptext, textW } from './font.js';
import { NOTES } from './ui.js';
import { track, seg, ss, eio, clamp, lerp, back as backE, mulberry } from '/core/lib.js';
import { T } from './story.js';

export async function build() {
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#3a2a20', .02);
  scene.background = new THREE.Color('#1a120e');
  const hemi = new THREE.HemisphereLight('#ffe2b8', '#3a2418', 1.25); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#ffd49a', 3.2); sun.position.set(-14, 9, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 }); sun.shadow.bias = -.0008; scene.add(sun);

  // —— room ——
  const floorM = mat(woodPlanks(96, 96, { pw: 6, len: 40, seed: 11, cols: ['#3a2416', '#5a3a22', '#7a522e', '#94683a', '#ae8048'] }));
  const wallM = mat(plaster(96, 96, { seed: 14, wall: ['#a89470', '#c2ae88', '#d8c6a0', '#e8dabb'], beams: [{ t: 'h', y: 60 }, { t: 'h', y: 0 }] }));
  const wainM = mat(woodPlanks(48, 48, { pw: 48, len: 6, seed: 3, nails: false, cols: ['#2a4a3a', '#36604a', '#44765a', '#548a6a'] }));
  scene.add(box(9.4, .2, 7.4, floorM).translateY(-.2));
  scene.add(box(9.4, 3.6, .2, wallM).translateZ(-3.7));
  // left wall with two shuttered windows (sun comes through)
  const lw = new THREE.Group(); lw.position.set(-4.7, 0, 0); scene.add(lw);
  for (const [z0, z1] of [[-3.7, -2.4], [-1.2, .2], [1.4, 3.7]]) lw.add(box(.2, 3.6, z1 - z0, wallM).translateZ((z0 + z1) / 2));
  for (const zc of [-1.8, .8]) { lw.add(box(.2, .9, 1.2, wallM).translateZ(zc), box(.2, 1.2, 1.2, wallM).translateZ(zc).translateY(2.4)); }
  const shutM = mat(woodPlanks(24, 24, { pw: 3, len: 24, seed: 5, nails: false, cols: ['#1e3a2a', '#2e5a3e', '#3e7652', '#5a946a'] }));
  for (const zc of [-1.8, .8]) for (const s of [-1, 1]) { const sh = box(.05, 1.5, .55, shutM); sh.position.set(.25, .9, zc + s * .62); sh.rotation.y = s * .9; lw.add(sh); }
  scene.add(box(.2, 3.6, 7.4, wallM).translateX(4.7));
  scene.add(box(9.4, 1, .05, wainM).translateZ(-3.58), box(.05, 1, 7.4, wainM).translateX(4.58));
  // counter, shelves, menu board
  const ctrM = mat(woodPlanks(48, 48, { pw: 6, len: 48, seed: 8, cols: ['#2a170e', '#46281a', '#62402a', '#7a5434'] }));
  scene.add(box(4.6, 1.0, .8, ctrM).translateX(-1.1).translateZ(-2.6));
  scene.add(box(4.8, .06, .95, mat(plaster(16, 16, { seed: 2, wall: ['#6a6058', '#86786a', '#a0927e'], beams: [] }))).translateX(-1.1).translateY(1.0).translateZ(-2.6));
  for (const y of [1.6, 2.2]) scene.add(box(3.2, .05, .35, ctrM).translateX(-1.4).translateY(y).translateZ(-3.45));
  const jarCols = ['#c8a060', '#8a4a2a', '#e6dcc4', '#5a7a4a'];
  for (let i = 0; i < 14; i++) { const j = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .22, 8), new THREE.MeshStandardMaterial({ color: jarCols[i % 4], roughness: .5 })); j.position.set(-2.8 + (i % 7) * .45, (i < 7 ? 1.6 : 2.2) + .14, -3.42); scene.add(j); }
  const mbP = new PX(96, 56); mbP.fill((x, y) => (x < 3 || y < 3 || x > 92 || y > 52) ? [90, 60, 34] : [28, 40, 34]);
  ptext(mbP, 'MENU', 36, 6, '#f4e2a8'); ['DOSA    90', 'IDLI    60', 'FILTER  40', 'VADA    50'].forEach((l, i) => ptext(mbP, l, 10, 18 + i * 8, '#e8e0cc'));
  const menuBoard = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.17), new THREE.MeshStandardMaterial({ map: texOf(mbP.done()), roughness: .9 })); menuBoard.position.set(2.0, 2.3, -3.58); scene.add(menuBoard);
  // coffee: brass filter + steam
  const brass = new THREE.MeshStandardMaterial({ color: '#c8a050', metalness: .8, roughness: .35 });
  const filt = new THREE.Mesh(new THREE.CylinderGeometry(.14, .12, .4, 10), brass); filt.position.set(.4, 1.23, -2.6); filt.castShadow = true; scene.add(filt);
  const steam = particles(30, (i, t, o) => { const ph = (t * .35 + i / 30) % 1; o.x = .4 + Math.sin(ph * 7 + i) * .06; o.y = 1.45 + ph * .9; o.z = -2.6; o.a = .3 * (1 - ph); o.s = .06 + ph * .14; o.r = o.g = o.b = .96; }, { soft: 1, blend: THREE.NormalBlending });
  scene.add(steam);
  // printer + paper
  const prM = mat(plaster(16, 16, { seed: 6, wall: ['#9a9a9e', '#b8b8bc', '#d4d4d8', '#eaeaee'], beams: [] }));
  const printer = new THREE.Group(); printer.position.set(-2.75, 1.03, -2.6); scene.add(printer);
  printer.add(box(.8, .34, .55, prM), box(.6, .04, .3, prM).translateY(.34).translateZ(.12));
  const dust = new THREE.Mesh(new THREE.BoxGeometry(.82, .02, .57), new THREE.MeshStandardMaterial({ color: '#8a8478', roughness: 1, transparent: true, opacity: .0 })); dust.position.y = .35; printer.add(dust);
  const paperT = (() => { const P = new PX(16, 20); P.fill((x, y) => [246, 242, 232]); for (let i = 0; i < 6; i++) { P.rect(2, 3 + i * 3, 9, 1, [120, 110, 100]); P.rect(12, 3 + i * 3, 2, 1, [200, 60, 50]); } P.line(11, 2, 14, 18, [200, 40, 40]); return texOf(P.done()); })();
  const paperM = new THREE.MeshStandardMaterial({ map: paperT, side: THREE.DoubleSide, roughness: .9 });
  const sheets = []; const R = mulberry(5);
  for (let i = 0; i < 14; i++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(.22, .28), paperM); s.castShadow = true; s.rotation.x = -Math.PI / 2; scene.add(s); sheets.push({ m: s, r: [R(), R(), R(), R()] }); }
  // tables and chairs
  const tabM = mat(woodPlanks(24, 24, { pw: 24, len: 48, seed: 5, nails: false, cols: ['#3a2010', '#5a3420', '#7a4a2c', '#966038'] }));
  const tables = [[2.0, -.7], [-2.0, .9], [.6, 1.6], [3.1, 2.3]];
  for (const [x, z] of tables) { const tg = new THREE.Group(); tg.add(box(.9, .05, .9, tabM).translateY(.74), box(.1, .74, .1, tabM), box(.5, .04, .5, tabM)); tg.position.set(x, 0, z); scene.add(tg);
    for (const s of [-1, 1]) { const ch = box(.42, .05, .42, tabM).translateY(.45); ch.position.set(x + s * .75, .45, z); scene.add(ch); } }
  // small things on tables: menus, a tumbler
  const tum = new THREE.Mesh(new THREE.CylinderGeometry(.045, .038, .11, 10), new THREE.MeshStandardMaterial({ color: '#b8bcc4', metalness: .8, roughness: .35 })); tum.position.set(2.95, .82, 2.25); scene.add(tum);
  const tMenu = new THREE.Mesh(new THREE.PlaneGeometry(.22, .28), paperM); tMenu.rotation.x = -Math.PI / 2; tMenu.rotation.z = .4; tMenu.position.set(3.25, .775, 2.1); scene.add(tMenu);
  // bell over the door (right wall)
  const bell = new THREE.Mesh(new THREE.ConeGeometry(.08, .12, 8), brass); bell.position.set(4.5, 2.3, 1.2); scene.add(bell);
  // sun shafts through the shutters + dust
  const shafts = [-1.8, .8].map(zc => { const b = beamCard(7, .9, 1.6, '#ffd8a0', { k: .2, fall: 1.2 }); scene.add(b); return { b, zc }; });
  const motes = particles(160, (i, t, o) => { const zc = i % 2 ? -1.8 : .8, u = (i * .618) % 1; o.x = -4.4 + u * 5 + Math.sin(t * .3 + i) * .08; o.y = 2.4 - u * 2.1 + Math.sin(t * .4 + i * 2) * .06; o.z = zc + ((i * 7.13) % 1 - .5) * 1.1; o.a = .55; o.s = .018; o.r = 1; o.g = .92; o.b = .74; }, { soft: 1 });
  scene.add(motes);
  // practical: pendant lamp over the counter
  const pend = new THREE.PointLight('#ffb868', 2.5, 6, 2); pend.position.set(-1.2, 2.6, -2.0); pend.castShadow = true; pend.shadow.mapSize.set(1024, 1024); scene.add(pend);
  const pendG = glow('#ffc070', .7, .9); pendG.position.set(-1.2, 2.75, -2.3); scene.add(pendG);
  scene.add(box(.04, 1.0, .04, ctrM).translateX(-1.2).translateY(2.8).translateZ(-2.3));

  // —— people ——
  const owner = makeChar('owner'); scene.add(owner.root);
  const sum = makeChar('sumanth'); scene.add(sum.root);
  const guests = ['guest0', 'guest1', 'guest2'].map(k => { const g = makeChar(k); scene.add(g.root); return g; });
  const cat = makeChar('cat', { blobR: .2 }); scene.add(cat.root);
  const bot = makeBot(scene);
  const fill = frontFill(scene, '#ffe0c0', 1.0, 6), fill2 = frontFill(scene, '#ffd8b0', .8, 6);
  // price bubbles above the guests' phones (₹180 → ₹200)
  function bubble(txt, hot) { const P = new PX(34, 13); P.fill((x, y) => (x === 0 || y === 0 || x === 33 || y === 12) ? [40, 30, 30] : (hot ? [255, 244, 214] : [232, 226, 214])); ptext(P, txt, 3, 3, hot ? '#c03a20' : '#6a6060'); return texOf(P.done()); }
  const bT0 = bubble('₹180', false), bT1 = bubble('₹200', true);
  const bubbles = guests.map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: bT0, depthTest: false })); s.scale.set(.95, .36, 1); s.renderOrder = 6; scene.add(s); return s; });
  // floating idea notes (paper, pixel type)
  function note(head, body) { const w = Math.max(textW(head), textW(body)) + 10, P = new PX(w, 26); P.fill((x, y) => (y < 1 || x < 1 || x >= w - 1 || y >= 25) ? [200, 180, 120] : [255, 236, 150]); ptext(P, head, 5, 3, '#5a1a08'); ptext(P, body, 5, 14, '#2a2420'); return { tex: texOf(P.done()), w }; }
  const notes = [note('OWNER', 'PRICES IN 10 S'), note('GUEST', 'SCAN, BROWSE')].map(n => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: n.tex, depthTest: false })); s.scale.set(n.w / 135, 26 / 135, 1); s.renderOrder = 6; scene.add(s); s.userData.w = n.w; return s; });
  const notesText = ['OWNER: PRICES IN 10 S', 'GUEST: SCAN, BROWSE'];
  const proj = new THREE.Vector3();
  function noteBox(cam, s, id, text) { proj.copy(s.position).project(cam); const cx = (proj.x * .5 + .5) * 1920, cy = (-proj.y * .5 + .5) * 1080; const d = cam.position.distanceTo(s.position), hpx = 1080 / (2 * Math.tan(cam.fov * Math.PI / 360) * d); NOTES.push({ id, text, x0: cx - s.scale.x * hpx / 2, y0: cy - s.scale.y * hpx / 2, x1: cx + s.scale.x * hpx / 2, y1: cy + s.scale.y * hpx / 2 }); }

  const camA = track([[0, [.9, 3.1, 3.3]], [7.5, [1.7, 3.0, 3.0]]]), lookA = track([[0, [-1.9, 1.05, -2.2]], [7.5, [-1.5, 1.05, -2.1]]]);
  function update(t, shot, cam, post, renderer) {
    const id = shot.id, lt = t - shot.a, after = id === 'cafe2';
    // —— cameras first (sprites face the camera) ——
    cam.fov = 32;
    if (id === 'cafe' || id === 'cafe2') { cam.position.set(...camA(lt)); cam.lookAt(...lookA(lt)); }
    if (id === 'idea') { const k = eio(seg(lt, 0, 6.25)); cam.position.set(lerp(3.7, 4.0, k), lerp(3.3, 2.55, k), lerp(7.6, 6.3, k)); cam.lookAt(lerp(2.6, 3.2, k), lerp(1.2, 1.5, k), lerp(1.9, 2.3, k)); cam.fov = 30; }
    if (id === 'phones') { const k = ss(seg(lt, 0, 3.75)); cam.position.set(lerp(.6, .2, k), lerp(5.6, 5.3, k), lerp(7.6, 7.2, k)); cam.lookAt(.3, .9, .6); cam.fov = 34; }
    cam.updateProjectionMatrix();

    // —— light: morning sun through the shutters ——
    sun.intensity = after ? 3.4 : 3.0; hemi.intensity = 1.25;
    for (const { b, zc } of shafts) { b.userData.aim(new THREE.Vector3(-4.6, 2.2, zc), new THREE.Vector3(.86, -.5, .08).normalize(), cam); b.material.uniforms.k.value = .2; b.material.uniforms.t.value = t; }
    motes.userData.update(t); steam.userData.update(t);
    pend.intensity = 2.2 * (.92 + .08 * flick(t, 4));

    // —— owner ——
    let of = idle(t, 'tired', 'tired1', 'blink');
    if (id === 'cafe') { of = lt < 3.1 ? (Math.floor(t * 3) % 2 ? 'pen' : 'pen1') : lt < 5 ? 'head' : idle(t, 'tired', 'tired1'); }
    if (id === 'idea' || id === 'phones') of = idle(t, 'idle0', 'idle1');
    if (after) of = lt < 3.4 ? (Math.floor(t * 2.2) % 3 ? 'phone' : 'tap') : lt < 4.4 ? 'tap' : 'smile';
    owner.root.position.set(-1.25, 0, -1.85); owner.frame(of); owner.face(cam, !after);
    // —— printer + paper: coughs, stacks, topples (and later lies dusty under a cat) ——
    const cough = id === 'cafe' && t > 30.4 && t < 31.7 ? Math.sin(t * 60) * .012 : 0; printer.position.x = -2.75 + cough;
    dust.material.opacity = after ? .75 : 0;
    const out = id === 'cafe' ? clamp((t - 30.4) / 1.3) : (after ? 0 : 1);
    sheets.forEach((s, i) => {
      const m = s.m, r = s.r, base = new THREE.Vector3(-2.75 + (r[0] - .5) * .04, 1.40 + i * .012, -2.45 + (r[1] - .5) * .04);
      m.visible = !after && (id !== 'cafe' || i < 6 + out * 8);
      const tp = t - (T.topple + r[2] * .25);
      if (id === 'cafe' && tp > 0 && i > 3) { const u = Math.min(1, tp / (.55 + r[3] * .4)); m.position.set(base.x + u * (.4 + r[0] * 1.4), lerp(base.y, .012 + i * .002, u * u), base.z + u * (.3 + r[1] * 1.1)); m.rotation.set(-Math.PI / 2 + (1 - u) * (r[2] - .5) * 2, 0, u * (r[3] - .5) * 3); }
      else if (id !== 'cafe' && !after && i > 3) { m.position.set(base.x + (.4 + r[0] * 1.4), .012 + i * .002, base.z + (.3 + r[1] * 1.1)); m.rotation.set(-Math.PI / 2, 0, (r[3] - .5) * 3); }
      else { m.position.copy(base); m.rotation.set(-Math.PI / 2, 0, (r[2] - .5) * .2); }
    });
    cat.root.visible = after; cat.root.position.set(-2.72, 1.38, -2.5); cat.frame(Math.floor(t * .8) % 2 ? 'c1' : 'c0'); cat.face(cam);
    // —— Sumanth at the corner table ——
    let sf = 'cup';
    if (id === 'cafe') sf = Math.floor(t * .7) % 3 ? 'cup' : 'cupLook';
    if (id === 'idea') sf = lt < .9 ? 'cupLook' : lt < 1.75 ? 'phone' : 'idea';
    sum.root.visible = id === 'cafe' || id === 'idea';
    sum.root.position.set(3.7, .05, 2.3); sum.frame(sf); sum.face(cam, true);
    // —— S2-K1: blue, then the idea turns it gold ——
    const warm = seg(t, T.idea - .3, T.idea + .5);
    const bc = new THREE.Color(MOOD.blue).lerp(new THREE.Color(MOOD.gold), warm);
    const bp = new THREE.Vector3(2.95, 1.4 + botFloat(t), 2.55);
    let bf = id === 'idea' && t > T.idea ? (t < T.idea + 1.2 ? 'wide' : 'happy') : botIdle(t);
    bot.set(bp, cam, bf, bc, id === 'idea' ? .7 + warm * .5 : .5, { visible: id === 'cafe' || id === 'idea' });
    // —— idea notes float up ——
    notes.forEach((s, i) => {
      const t0 = 38.9 + i * .6, k = backE(seg(t, t0, t0 + .5), 1.6), vis = id === 'idea' && t > t0;
      s.visible = vis; if (!vis) return;
      s.position.set(2.15 + i * .1, 2.05 - i * .36 + k * .1 + Math.sin(t * 1.5 + i) * .02, 3.0);
      s.material.opacity = clamp((t - t0) / .25);
      if (t > t0 + .3) noteBox(cam, s, 'note' + i, notesText[i]);
    });
    // —— guests with phones (phones shot + the return) ——
    const gpos = [[2.6, .05, -.7], [-1.35, .05, .9], [1.2, .05, 1.6]];
    guests.forEach((g, i) => { g.root.visible = id === 'phones' || after; g.root.position.set(...gpos[i]); g.frame('g'); g.face(cam, i === 1); });
    bubbles.forEach((b, i) => {
      const flipAt = T.flip + .25 + i * .07, on = id === 'phones', k = on ? backE(seg(t, flipAt, flipAt + .25), 2) : 0;
      b.visible = on; if (!on) return;
      b.material.map = t > flipAt ? bT1 : bT0; b.position.set(gpos[i][0] + (i === 1 ? -.35 : .35), 2.0 + (t > flipAt ? k * .12 : 0), gpos[i][2]); const sc = t > flipAt ? .9 + .1 * k + .25 * Math.max(0, 1 - (t - flipAt) / .2) : 1; b.scale.set(.95 * sc, .36 * sc, 1);
      if (t > flipAt + .2) noteBox(cam, b, 'price' + i, '₹200');
    });
    // fills before the heroes
    const toCam = p => cam.position.clone().sub(p).setY(0).normalize();
    const hero = id === 'idea' ? sum.root.position : owner.root.position;
    fill.position.copy(hero).addScaledVector(toCam(hero), 1.8); fill.position.y = 1.7; fill.intensity = 1.1;
    fill2.position.set(1.2, 1.8, 3.2); fill2.intensity = id === 'phones' || after ? 1.2 : .5;

    // focus & grade
    const fp = id === 'idea' ? sum.root.position.clone().setY(1.5) : id === 'phones' ? new THREE.Vector3(.6, 1, .6) : owner.root.position.clone().setY(1.2);
    post.dof.focus = cam.position.distanceTo(fp); post.dof.aper = id === 'idea' ? 45 : id === 'phones' ? 110 : 200; post.dof.maxCoc = 16;
    this.hero = id === 'idea' ? sum.root : id === 'phones' ? null : owner.root; this.heroY = 1.0;
    if (id === 'phones') { this.tiltC = .5; this.tiltW = .2; }
    if (id === 'idea') this.tiltW = .32;
    renderer.toneMappingExposure = 1.15; post.vig.uniforms.warm.value = .18; post.vig.uniforms.sat.value = 1.08;
  }
  const S = { scene, update: (...a) => update.call(S, ...a) };
  return S;
}
