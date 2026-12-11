// Set F: the engine room under the town (the app's insides). Shots: engine (half orbit: vault, pipes, gears, conveyor),
// lever (Sumanth pulls ₹180 → ₹200; tags race up the pipes), lamps (test lamps light green; one amber gets bonked)
import * as THREE from 'three';
import { PX, texOf, plaster, cobbles, woodPlanks, glow, h2 } from './px.js';
import { mat, mesh, box } from './kit.js';
import { particles, flick } from './fx.js';
import { makeChar, idle } from './chars.js';
import { makeBot, botFloat, botIdle, MOOD, frontFill } from './common.js';
import { ptext, textW } from './font.js';
import { NOTES } from './ui.js';
import { seg, ss, eio, clamp, lerp, back as backE, mulberry } from '/core/lib.js';
import { T } from './story.js';

const brassM = new THREE.MeshStandardMaterial({ color: '#c8a050', metalness: .85, roughness: .32 });
const copperM = new THREE.MeshStandardMaterial({ color: '#b86a40', metalness: .8, roughness: .38 });
const ironM = new THREE.MeshStandardMaterial({ color: '#2a3438', metalness: .6, roughness: .55 });
function sign(text, o = {}) {
  const w = textW(text) + 10, P = new PX(w, 15); P.fill((x, y) => (x === 0 || y === 0 || x === w - 1 || y === 14) ? [120, 86, 40] : (o.bg ?? [18, 40, 42])); ptext(P, text, 5, 4, o.ink ?? '#f2dca0');
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w / (o.ppm ?? 30), 15 / (o.ppm ?? 30)), new THREE.MeshStandardMaterial({ map: texOf(P.done()), emissive: '#ffffff', emissiveIntensity: .0, roughness: .8 }));
  m.material.emissiveMap = m.material.map; m.material.emissiveIntensity = o.em ?? .35; return m;
}
function gear(r, teeth, th = .18) {
  const s = new THREE.Shape(); const n = teeth * 4;
  for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, rr = (i % 4 < 2) ? r : r * .84; i ? s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  const hole = new THREE.Path(); hole.absarc(0, 0, r * .22, 0, Math.PI * 2, true); s.holes.push(hole);
  const g = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: false }), brassM); g.castShadow = true; return g;
}

export async function build() {
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#0c2628', .045);
  scene.background = new THREE.Color('#06161a');
  const hemi = new THREE.HemisphereLight('#6ad0c8', '#1a1410', .9); scene.add(hemi);
  const key = new THREE.SpotLight('#ffd49a', 60, 30, .55, .6, 1.6); key.position.set(-3, 9, 6); key.target.position.set(0, 0, -1.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0006; scene.add(key, key.target);

  // —— room: stone floor, teal panelled walls, a ceiling of pipes ——
  scene.add(box(26, .2, 16, mat(cobbles(64, 64, { seed: 12, cols: ['#0a1416', '#14262a', '#1e363a', '#2a4a4c', '#3a5e5e'] }))).translateY(-.2).translateZ(-1));
  const wallM = mat(plaster(48, 48, { seed: 31, wall: ['#0e2c2e', '#16393a', '#1e4846', '#285854'], beam: ['#2a1a10', '#4a2e1a', '#6a4426'], beams: [{ t: 'v', x: 0 }, { t: 'v', x: 24 }, { t: 'h', y: 40 }] }));
  scene.add(box(26, 7, .3, wallM).translateZ(-6.4));
  scene.add(box(.3, 7, 12, wallM).translateX(-11).translateZ(-1), box(.3, 7, 12, wallM).translateX(11).translateZ(-1));
  // —— the vault (the database) ——
  const vault = new THREE.Group(); vault.position.set(-1.2, 0, -4.4); scene.add(vault);
  const vb = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.6, 3.2, 20), new THREE.MeshStandardMaterial({ color: '#1c3a3a', metalness: .7, roughness: .4 })); vb.position.y = 1.6; vb.castShadow = true; vault.add(vb);
  for (const y of [.25, 1.6, 2.95]) { const r = new THREE.Mesh(new THREE.TorusGeometry(1.56, .07, 8, 28), brassM); r.rotation.x = Math.PI / 2; r.position.y = y; vault.add(r); }
  const vdoor = new THREE.Mesh(new THREE.CircleGeometry(.85, 24), new THREE.MeshStandardMaterial({ color: '#2a5050', emissive: '#7af0d8', emissiveIntensity: .7, metalness: .5, roughness: .4 })); vdoor.position.set(0, 1.6, 1.53); vault.add(vdoor);
  const vring = new THREE.Mesh(new THREE.TorusGeometry(.88, .08, 8, 28), brassM); vring.position.set(0, 1.6, 1.55); vault.add(vring);
  const spokes = new THREE.Group(); spokes.position.set(0, 1.6, 1.62); vault.add(spokes);
  for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(1.2, .07, .07), brassM); s.rotation.z = i * Math.PI / 3; spokes.add(s); }
  const vSign = sign('DATABASE'); vSign.position.set(0, 3.55, 1.25); vault.add(vSign);
  const vG = glow('#7af0d8', 4.2, .5); vG.position.set(0, 1.6, 1.9); vault.add(vG);
  const vL = new THREE.PointLight('#7af0d8', 6, 9, 2); vL.position.set(0, 1.8, 2.4); vault.add(vL);
  // —— pipes from the vault up into the ceiling (to the town above), with price tags riding them ——
  const pipes = [];
  for (const [x, z, h] of [[-2.2, -4.1, 7], [-.2, -4.1, 7], [1.9, -5.6, 7], [-4.4, -5.8, 7], [4.6, -5.8, 7]]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, h, 12), x === -.2 || x === -2.2 ? copperM : brassM); p.position.set(x, h / 2, z); p.castShadow = true; scene.add(p); pipes.push({ x, z });
    for (let y = .6; y < h; y += 1.6) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .12, 12), ironM); c.position.set(x, y, z); scene.add(c); }
  }
  for (const [y, z] of [[5.6, -5.9], [6.2, -4.6]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, 22, 10).rotateZ(Math.PI / 2), brassM); p.position.set(0, y, z); scene.add(p); }
  function tagTex(txt, hot) { const P = new PX(22, 11); P.fill((x, y) => (x === 0 || y === 0 || x === 21 || y === 10) ? [90, 60, 30] : (hot ? [255, 226, 150] : [214, 200, 170])); ptext(P, txt, 3, 2, hot ? '#a02a10' : '#4a4040'); return texOf(P.done()); }
  const tag0 = tagTex('₹180', false), tag1 = tagTex('₹200', true);
  const tags = [];
  for (let i = 0; i < 12; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tag0 })); s.scale.set(.62, .31, 1); scene.add(s); tags.push({ s, pipe: pipes[i % 2], ph: i / 12 * 2 % 1 }); }
  // —— gears on the back wall ——
  const gears = [[-6.6, 3.8, 1.3, 14, 1], [-4.75, 2.25, .8, 9, -1.55], [6.2, 4.2, 1.1, 12, -1], [7.8, 2.6, .7, 8, 1.6], [3.2, 5.3, .65, 8, 1.5]].map(([x, y, r, n, sp]) => { const g = gear(r, n); g.position.set(x, y, -6.2); scene.add(g); return { g, sp }; });
  // —— conveyor of dish cards (left) ——
  const conv = new THREE.Group(); conv.position.set(-6.2, 0, -1.6); scene.add(conv);
  conv.add(box(.15, .9, .15, ironM).translateX(-2.4), box(.15, .9, .15, ironM).translateX(2.4));
  const belt = new THREE.Mesh(new THREE.BoxGeometry(5.2, .1, .9), new THREE.MeshStandardMaterial({ color: '#1a1a1c', roughness: .9 })); belt.position.y = .95; belt.receiveShadow = true; conv.add(belt);
  const cardCols = ['#e0703a', '#f0c040', '#6aa84a', '#c04a3a'];
  const cards = [...Array(7)].map((_, i) => { const c = new THREE.Mesh(new THREE.BoxGeometry(.5, .1, .6), new THREE.MeshStandardMaterial({ color: cardCols[i % 4], roughness: .7 })); c.castShadow = true; conv.add(c); return c; });
  const convSign = sign('WEB APP'); convSign.position.set(0, 1.9, -.1); conv.add(convSign);
  // —— the lever console (right) ——
  const LEV = new THREE.Vector3(3.0, 0, -1.2);
  const cons = new THREE.Group(); cons.position.copy(LEV); scene.add(cons);
  cons.add(box(1.5, 1.0, .9, mat(woodPlanks(24, 24, { pw: 6, len: 24, seed: 4, nails: false, cols: ['#2a170e', '#46281a', '#62402a', '#7a5434'] }))));
  cons.add(box(1.6, .08, 1.0, brassM).translateY(1.0));
  const lev = new THREE.Group(); lev.position.set(.25, 1.05, .15); cons.add(lev);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .9, 8).translate(0, .45, 0), brassM); shaft.castShadow = true; lev.add(shaft);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(.1, 12, 10), new THREE.MeshStandardMaterial({ color: '#b02a1a', roughness: .4 })); knob.position.y = .92; lev.add(knob);
  const quad = new THREE.Mesh(new THREE.TorusGeometry(.42, .03, 6, 16, Math.PI * .6), brassM); quad.rotation.set(0, Math.PI / 2, Math.PI * .2); quad.position.set(.25, 1.05, .15); cons.add(quad);
  // price screen on a stand above the console
  const scrP = (hot) => { const P = new PX(56, 26); P.fill((x, y) => (x < 2 || y < 2 || x > 53 || y > 23) ? [120, 86, 40] : [10, 30, 28]); ptext(P, 'DOSA', 6, 5, '#9ae8d8'); ptext(P, hot ? '₹200' : '₹180', 6, 14, hot ? '#ffd27a' : '#9ae8d8'); return texOf(P.done()); };
  const scr0 = scrP(false), scr1 = scrP(true);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .65), new THREE.MeshStandardMaterial({ map: scr0, emissive: '#ffffff', emissiveMap: scr0, emissiveIntensity: .9 })); scr.position.set(-.25, 2.05, -.2); cons.add(scr);
  cons.add(box(.08, 1.1, .08, ironM).translateX(-.25).translateY(1.0).translateZ(-.25));
  const scrL = new THREE.PointLight('#9ae8d8', 1.6, 4, 2); scrL.position.set(-.25, 2.0, .4); cons.add(scrL);
  // —— test lamps along the front ——
  const LX = i => -4.9 + i * 1.4, LZ = 1.6;
  const lamps = [...Array(8)].map((_, i) => {
    const g = new THREE.Group(); g.position.set(LX(i), 0, LZ); scene.add(g);
    g.add(box(.12, 1.5, .12, ironM)); const cap = box(.36, .08, .36, brassM); cap.position.y = 1.5; g.add(cap);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.22, 14, 12), new THREE.MeshStandardMaterial({ color: '#3a4440', emissive: '#000000', roughness: .2, transparent: true, opacity: .9 })); bulb.position.y = 1.82; g.add(bulb);
    const hood = new THREE.Mesh(new THREE.ConeGeometry(.28, .16, 12, 1, true), brassM); hood.position.y = 2.08; g.add(hood);
    const gl = glow('#7aff9a', .8, 0); gl.position.y = 1.82; g.add(gl);
    const L = new THREE.PointLight('#7aff9a', 0, 3.2, 2); L.position.set(0, 1.82, .3); g.add(L);
    return { g, bulb, gl, L };
  });
  const testSign = sign('TESTS', { ppm: 26 }); testSign.position.set(1.4, 2.75, LZ - .3); scene.add(testSign);
  const rope = new THREE.Mesh(new THREE.BoxGeometry(11.8, .03, .03), ironM); rope.position.set(0, 2.55, LZ - .3); scene.add(rope);
  // steam + drips
  const steam = particles(70, (i, t, o) => { const ph = (t * .25 + i / 70) % 1, src = i % 2 ? [4.6, 2.2, -5.5] : [-4.4, 3.4, -5.5]; o.x = src[0] + Math.sin(ph * 5 + i) * .25; o.y = src[1] + ph * 2.2; o.z = src[2] + ph * .6; o.a = .22 * (1 - ph) * Math.min(1, ph * 6); o.s = .2 + ph * .5; o.r = .7; o.g = .95; o.b = .9; }, { soft: 1, blend: THREE.NormalBlending });
  scene.add(steam);
  const motes = particles(120, (i, t, o) => { const u = (i * .618) % 1, v = (i * .414) % 1; o.x = -9 + u * 18 + Math.sin(t * .3 + i) * .2; o.y = .5 + ((v + t * .03) % 1) * 5; o.z = -5 + ((i * 7.31) % 1) * 8; o.a = .5; o.s = .02; o.r = .6; o.g = 1; o.b = .9; }, { soft: 1 });
  scene.add(motes);
  // hanging bulbs
  for (const x of [-7, -2.5, 2.5, 7]) { const b = glow('#ffc070', 1.1, 1); b.position.set(x, 5.2, -1.5); scene.add(b); const L = new THREE.PointLight('#ffb060', 3, 8, 2); L.position.set(x, 5.0, -1.5); scene.add(L); scene.add(box(.02, 1.4, .02, ironM).translateX(x).translateY(5.3).translateZ(-1.5)); }

  // —— people ——
  const sum = makeChar('sumanth'); scene.add(sum.root);
  const bot = makeBot(scene);
  const fill = frontFill(scene, '#ffe0c0', 1.2, 6);
  const proj = new THREE.Vector3();
  function noteBox(cam, obj, id, text, wM, hM) { obj.updateMatrixWorld(); obj.getWorldPosition(proj); const d = cam.position.distanceTo(proj); proj.project(cam); const cx = (proj.x * .5 + .5) * 1920, cy = (-proj.y * .5 + .5) * 1080, hpx = 1080 / (2 * Math.tan(cam.fov * Math.PI / 360) * d); NOTES.push({ id, text, x0: cx - wM * hpx / 2, y0: cy - hM * hpx / 2, x1: cx + wM * hpx / 2, y1: cy + hM * hpx / 2 }); }

  // lamp states: 0 off, 1 green, 2 amber
  const LAMP_T = [101.9, 102.32, 102.74, 103.16, 103.58, 103.9, 104.0, 104.42];
  function lampState(i, t) { if (t < LAMP_T[i]) return 0; if (i === 5) return t < T.bonk + .1 ? 2 : 1; return 1; }
  function update(t, shot, cam, post, renderer) {
    const id = shot.id, lt = t - shot.a; cam.fov = 34;
    // —— cameras ——
    if (id === 'engine') { const k = eio(seg(lt, 0, 5.6)), a = lerp(-1.05, .55, k), r = lerp(6.5, 10.5, k), c = new THREE.Vector3(-.4, 1.4, -2.6); cam.position.set(c.x + Math.sin(a) * r, lerp(3.6, 5.4, k), c.z + Math.cos(a) * r); cam.lookAt(c.x, lerp(2.0, 1.5, k), c.z); cam.fov = lerp(40, 36, k); }
    if (id === 'lever') { const k = ss(seg(lt, 0, 2.5)); cam.position.set(LEV.x - .9 + k * .25, 2.7, LEV.z + 3.6 - k * .3); cam.lookAt(LEV.x - .35, 1.75, LEV.z); cam.fov = 34; }
    if (id === 'lamps') { const cx = lerp(-5.0, 2.1, ss(seg(t, 101.25, 105.1))) + Math.max(0, t - 105.1) * .05; cam.position.set(cx + .4, 3.0, LZ + 5.6); cam.lookAt(cx, 1.45, LZ - .4); cam.fov = 32; }
    cam.updateProjectionMatrix();

    // —— machinery ——
    const hot = t > T.pull + .15;
    gears.forEach(({ g, sp }) => g.rotation.z = t * .35 * sp * (id === 'lever' && t > T.pull ? 1.8 : 1));
    spokes.rotation.z = t * .2;
    cards.forEach((c, i) => { const u = ((t * .22 + i / 7) % 1); c.position.set(-2.5 + u * 5, 1.06, 0); c.visible = u > .02 && u < .98; });
    tags.forEach(({ s, pipe, ph }, i) => { const sp = hot ? 1.6 : .12, u = (ph + (t - (hot ? T.pull : 0)) * sp * (hot ? 1 : 1)) % 1; s.position.set(pipe.x + .3, .4 + u * 6.4, pipe.z + .3); s.material.map = hot ? tag1 : tag0; s.material.opacity = Math.min(1, u * 8, (1 - u) * 6); s.material.transparent = true; });
    vdoor.material.emissiveIntensity = .6 + .15 * Math.sin(t * 2) + (hot && t < T.pull + 1.2 ? .8 : 0);
    vL.intensity = 6 * flick(t, 2) * (hot && t < T.pull + 1.2 ? 1.6 : 1);
    steam.userData.update(t); motes.userData.update(t);
    // lever: up until the pull, snaps down with a little bounce
    const pk = backE(seg(t, T.pull - .12, T.pull + .2), 2.2); lev.rotation.z = lerp(.55, -.55, pk);
    scr.material.map = scr.material.emissiveMap = hot ? scr1 : scr0; scrL.color.set(hot ? '#ffd27a' : '#9ae8d8');
    // lamps
    lamps.forEach((L, i) => { const s = lampState(i, t), tl = t - LAMP_T[i], pop = s ? Math.max(0, 1 - tl / .25) : 0;
      let lv = s ? 1 : 0; if (s === 2) lv = t > 104.9 ? (Math.sin(t * 40) > 0 ? .9 : .15) : .6 + .4 * Math.sin(t * 22) * (h2(Math.floor(t * 12), i, 2) > .3 ? 1 : 0);
      if (i === 5 && s === 1) { lv = 1; }
      const col = s === 2 ? '#ffae3a' : '#7aff9a';
      L.bulb.material.emissive.set(col).multiplyScalar(lv * .9); L.gl.material.color.set(col).multiplyScalar(lv * (.4 + pop * .6)); L.L.color.set(col); L.L.intensity = lv * 1.5;
      const bk = i === 5 ? backE(seg(t, T.bonk, T.bonk + .3), 3) : 0; L.g.rotation.z = i === 5 && t > T.bonk && t < T.bonk + .6 ? Math.sin((t - T.bonk) * 30) * .06 * (1 - (t - T.bonk) / .6) : 0; });

    testSign.visible = rope.visible = id === 'lamps';
    // —— S2-K1 ——
    let bp, bf = botIdle(t), bc = MOOD.blue, bl = .9, bflip = false;
    if (id === 'engine') { const a = t * .9; bp = new THREE.Vector3(-1.2 + Math.sin(a) * 2.2, 2.5 + botFloat(t), -2.2 + Math.cos(a) * 1.2); bf = 'happy'; bc = '#7af0d8'; }
    if (id === 'lever') { bp = new THREE.Vector3(LEV.x - .2, 2.6 + botFloat(t), LEV.z + .4); bf = hot ? 'cheer' : 'wide'; bc = hot ? MOOD.gold : '#7af0d8'; }
    if (id === 'lamps') { const lx = LX(5); let x = t < 104.6 ? lerp(LX(0), LX(6), ss(seg(t, 101.6, 104.6))) : lerp(LX(6), lx + .45, ss(seg(t, 104.6, 105.35))); bp = new THREE.Vector3(x, 2.45 + botFloat(t) + (t > T.bonk - .15 && t < T.bonk ? .12 : 0), LZ + .35);
      bf = t > T.bonk - .2 && t < T.bonk + .35 ? 'bonk' : t > T.bonk + .35 ? 'cheer' : t > 104.6 ? 'worry' : 'happy'; bc = t > T.bonk + .2 ? MOOD.gold : '#7af0d8'; bflip = t > 104.6 && t < T.bonk + .35; }
    bot.set(bp, cam, bf, bc, bl, { visible: true, flip: bflip });
    // —— Sumanth ——
    let sp3 = null, sf = idle(t);
    if (id === 'engine') { sp3 = [LEV.x - .95, 0, LEV.z + .55]; sf = idle(t); }
    if (id === 'lever') { sp3 = [LEV.x - .95, 0, LEV.z + .55]; sf = t < T.pull - .45 ? 'pull0' : t < T.pull ? 'pull' : t < T.pull + .5 ? 'pullDown' : 'point'; }
    if (id === 'lamps') { sp3 = [LX(7) + 1.3, 0, LZ + .4]; sf = t > T.bonk + .3 ? 'smile' : idle(t); }
    sum.root.visible = !!sp3; if (sp3) { sum.root.position.set(...sp3); sum.frame(sf); sum.face(cam, id === 'lamps'); }
    if (sp3) { const to = cam.position.clone().sub(sum.root.position).setY(0).normalize(); fill.position.copy(sum.root.position).addScaledVector(to, 2); fill.position.y = 1.7; }
    fill.intensity = id === 'lamps' ? .4 : 1.2;
    // in-world text for the readability check
    if ((id === 'lever' || id === 'engine') && !(id === 'engine' && lt < .4)) noteBox(cam, scr, 'price_screen', hot ? 'DOSA ₹200' : 'DOSA ₹180', 1.4, .65);
    // focus & grade
    const fp = id === 'lamps' ? new THREE.Vector3(cam.position.x - .4, 1.8, LZ) : id === 'lever' ? new THREE.Vector3(LEV.x - .25, 2.2, LEV.z - .2) : new THREE.Vector3(-.8, 1.6, -3.2);
    post.dof.focus = cam.position.distanceTo(fp); post.dof.aper = id === 'engine' ? 70 : 120; post.dof.maxCoc = 14;
    this.hero = id === 'lever' ? sum.root : null; this.heroY = 1.2;
    if (id === 'lever') { this.tiltC = .42; this.tiltW = .3; post.dof.aper = 60; }
    if (id === 'engine') { this.tiltC = .5; this.tiltW = .2; }
    if (id === 'lamps') { this.tiltC = .48; this.tiltW = .14; }
    renderer.toneMappingExposure = 1.2; post.vig.uniforms.warm.value = .02; post.vig.uniforms.sat.value = 1.1;
    post.bloom.strength = .7;
  }
  const S = { scene, update: (...a) => update.call(S, ...a) };
  return S;
}
