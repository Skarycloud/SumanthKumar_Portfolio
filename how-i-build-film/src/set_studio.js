// Set A: the rooftop studio, monsoon night (and the morning coda). Shots: insert, ots, wait, push, ots2, end
import * as THREE from 'three';
import { PX, ramp, texOf, woodPlanks, plaster, cobbles, glow } from './px.js';
import { mat, mesh, box } from './kit.js';
import { sky, rain, particles, flick, beamCard } from './fx.js';
import { makeChar } from './chars.js';
import { makeBot, botFloat, botIdle, MOOD, flashCurve, coastHouse, windowField, rainGlass, frontFill, palm } from './common.js';
import { ctext } from './font.js';
import { track, seg, ss, eio, clamp, lerp, back as backE } from '/core/lib.js';
import { T } from './story.js';

export async function build() {
  const scene = new THREE.Scene(); const fogC = new THREE.Color('#0e1630'); scene.fog = new THREE.FogExp2(fogC, .035);
  const SK = sky({ top: '#03060f', mid: '#0b1430', hor: '#1c2c4a', moonI: 0 }); scene.add(SK.mesh);
  const hemi = new THREE.HemisphereLight('#3a4c80', '#0a0a14', .7); scene.add(hemi);
  const moon = new THREE.DirectionalLight('#8fa8e0', .5); moon.position.set(-6, 14, -12); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048);
  Object.assign(moon.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 50 }); moon.shadow.bias = -.0008; scene.add(moon);

  // —— the room (cutaway: no front wall, no ceiling) ——
  const floorM = mat(woodPlanks(96, 96, { pw: 5, len: 44, seed: 7, cols: ['#2a1a12', '#46301e', '#62442a', '#7e5a38', '#9a7048'] }));
  const wallM = mat(plaster(96, 96, { seed: 4, wall: ['#4a4e60', '#5e6276', '#72778c', '#868ba0'], beams: [{ t: 'h', y: 0 }] }));
  const outerM = mat(plaster(96, 96, { seed: 9, wall: ['#a49c88', '#bcb4a0', '#d2cab6', '#e4dccb'], beams: [] }));
  const room = new THREE.Group(); scene.add(room);
  room.add(box(6.4, .2, 4.8, floorM).translateZ(.7).translateY(-.2));
  const bw = mesh(new THREE.BoxGeometry(6.4, 3.2, .2).translate(0, 1.6, -1.7), wallM);   // window wall, with a hole cut by two pieces
  room.add(box(1.5, 3.2, .2, wallM).translateX(-2.45).translateZ(-1.7), box(1.5, 3.2, .2, wallM).translateX(2.45).translateZ(-1.7));
  room.add(box(3.4, .9, .2, wallM).translateZ(-1.7), box(3.4, .5, .2, wallM).translateZ(-1.7).translateY(2.7));
  room.add(box(.2, 3.2, 4.8, wallM).translateX(-3.1).translateZ(.7), box(.2, 1.1, 4.8, wallM).translateX(3.1).translateZ(.7));
  // window frame + mullions + glass with rain
  const frameM = mat(woodPlanks(24, 24, { pw: 24, len: 48, seed: 2, nails: false, cols: ['#1a100a', '#2e1e14', '#44301e'] }));
  for (const x of [-1.7, -.57, .57, 1.7]) room.add(box(.08, 1.8, .14, frameM).translateX(x).translateY(.9).translateZ(-1.66));
  room.add(box(3.5, .08, .2, frameM).translateY(.86).translateZ(-1.62), box(3.5, .08, .14, frameM).translateY(2.68).translateZ(-1.66), box(3.4, .05, .1, frameM).translateY(1.8).translateZ(-1.66));
  const RG = rainGlass(3.4, 1.8); RG.mesh.position.set(0, 1.8, -1.62); room.add(RG.mesh);
  // the building under the room (rooftop)
  room.add(box(7.2, 9, 5.6, outerM).translateY(-9.2).translateZ(.7));
  const parapet = box(7.4, .5, .25, outerM); parapet.position.set(0, -.2, 3.2); room.add(parapet);

  // —— desk, monitor, props ——
  const deskM = mat(woodPlanks(48, 48, { pw: 48, len: 96, seed: 3, nails: false, cols: ['#2a170e', '#46281a', '#5e3a24', '#764c30'] }));
  room.add(box(2.2, .06, .85, deskM).translateY(.72).translateZ(-1.1));
  for (const [x, z] of [[-1, -.75], [1, -.75], [-1, -1.45], [1, -1.45]]) room.add(box(.06, .72, .06, deskM).translateX(x).translateZ(z));
  const scrC = document.createElement('canvas'); scrC.width = 160; scrC.height = 96; const sg = scrC.getContext('2d');
  const scrT = texOf(scrC); const scrM = new THREE.MeshBasicMaterial({ map: scrT, toneMapped: false });
  const bez = box(1.0, .62, .05, mat(plaster(8, 8, { seed: 1, wall: ['#101014', '#1a1a20', '#26262e'], beams: [] }))); bez.position.set(0, .86, -1.3); room.add(bez);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.94, .564), scrM); scr.position.set(0, 1.17, -1.27); room.add(scr);
  room.add(box(.08, .15, .08, deskM).translateY(.75).translateZ(-1.32), box(.3, .02, .2, deskM).translateY(.75).translateZ(-1.32));
  const scrGlow = glow('#9ec4ff', 2.2, .35); scrGlow.position.set(0, 1.17, -1.2); room.add(scrGlow);
  const scrL = new THREE.PointLight('#a8c8ff', 2.2, 6, 2); scrL.position.set(0, 1.2, -.85); scrL.castShadow = true; scrL.shadow.mapSize.set(1024, 1024); scrL.shadow.bias = -.003; room.add(scrL);
  // desk lamp (amber practical)
  const lampM = mat(plaster(8, 8, { seed: 5, wall: ['#1a1a1e', '#2e2e34', '#46464e'], beams: [] }));
  const lb = box(.16, .03, .16, lampM); lb.position.set(-.85, .75, -1.2); const la = box(.03, .45, .03, lampM); la.position.set(-.85, .78, -1.2); la.rotation.z = .25;
  const lh = box(.16, .1, .12, lampM); lh.position.set(-.76, 1.2, -1.12); room.add(lb, la, lh);
  const lampL = new THREE.PointLight('#ffb050', 2.4, 4, 2); lampL.position.set(-.7, 1.08, -.85); lampL.castShadow = true; lampL.shadow.mapSize.set(512, 512); room.add(lampL);
  const lampG = glow('#ffb860', .7, .9); lampG.position.set(-.74, 1.12, -1.08); room.add(lampG);
  // steel tumbler of filter coffee, phone face-down, notebook, laptop
  const steel = new THREE.MeshStandardMaterial({ color: '#b8bcc4', metalness: .8, roughness: .35 });
  const tum = new THREE.Mesh(new THREE.CylinderGeometry(.045, .038, .12, 10), steel); tum.position.set(.62, .81, -.95); tum.castShadow = true; room.add(tum);
  const ph = box(.08, .012, .16, lampM); ph.position.set(-.4, .75, -.9); ph.rotation.y = .3; room.add(ph);
  const nb = box(.24, .02, .32, mat(plaster(8, 8, { seed: 6, wall: ['#7a2a2a', '#a43a34', '#c4523e'], beams: [] }))); nb.position.set(.95, .75, -1.0); nb.rotation.y = -.2; room.add(nb);
  // chair
  const chairM = mat(plaster(8, 8, { seed: 2, wall: ['#14161e', '#22252f', '#323644'], beams: [] }));
  const chair = new THREE.Group(); chair.add(box(.55, .08, .5, chairM).translateY(.45), box(.55, .6, .07, chairM).translateY(.5).translateZ(.24), box(.06, .45, .06, chairM).translateX(-.2).translateZ(-.2), box(.06, .45, .06, chairM).translateX(.2).translateZ(-.2), box(.06, .45, .06, chairM).translateX(-.2).translateZ(.2), box(.06, .45, .06, chairM).translateX(.2).translateZ(.2));
  chair.position.set(0, 0, -.25); room.add(chair);
  // shelf with books + sticky-note board on the left wall (a hint of what's coming)
  room.add(box(.3, .04, 1.4, deskM).translateX(-2.85).translateY(1.6).translateZ(.2));
  const bookCols = ['#a43a34', '#2e5aa0', '#d4b04a', '#3a7a4a', '#e6e0d0', '#6a3a7a'];
  for (let i = 0; i < 12; i++) { const bk = box(.18, .22 + (i * 37 % 5) * .03, .06, mat(plaster(4, 8, { seed: i, wall: [bookCols[i % 6], bookCols[i % 6], bookCols[i % 6]], beams: [] }))); bk.position.set(-2.85, 1.62, -.4 + i * .1); room.add(bk); }
  const board = box(.04, .9, 1.4, mat(plaster(24, 24, { seed: 8, wall: ['#7a5a3a', '#8e6c48', '#a07c54'], beams: [] }))); board.position.set(-2.98, 2.2, 1.6); room.add(board);
  const noteCols = ['#ffe680', '#ff9ec0', '#9ee6ff', '#b4f0a0'];
  for (let i = 0; i < 9; i++) { const n = box(.01, .14, .14, new THREE.MeshStandardMaterial({ color: noteCols[i % 4], roughness: .9 })); n.position.set(-2.95, 1.95 + (i % 3) * .24, 1.1 + Math.floor(i / 3) * .42 + (i * 13 % 7) * .01); room.add(n); }
  // potted plant in the corner
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(.16, .12, .3, 10), mat(plaster(8, 8, { seed: 3, wall: ['#7a3a20', '#a04e2c', '#c0663a'], beams: [] }))); pot.position.set(2.6, .15, -1.25); pot.castShadow = true; room.add(pot);
  const plant = palm(.45, .05, .4); plant.scale.setScalar(.38); plant.position.set(2.6, .28, -1.25); room.add(plant);

  // —— outside: the sleeping street below, rain, distant sea of roofs ——
  const town = new THREE.Group(); scene.add(town);
  const WF = windowField(600); town.add(WF.mesh);
  const gnd = mesh(new THREE.BoxGeometry(160, .4, 160).translate(0, -9.4, -40), mat(cobbles(96, 96, { seed: 5, cols: ['#141418', '#24242c', '#34343e', '#46464f', '#5a5a64'] })), { cast: false });
  town.add(gnd);
  const rnd = (i, k) => (Math.sin(i * 127.1 + k * 311.7) * 43758.5453) % 1;
  let hi = 0;
  for (let row = 0; row < 7; row++) for (let col = -7; col <= 7; col++) {
    if (row === 0 && Math.abs(col) < 2) continue;
    const r1 = Math.abs(rnd(++hi, 1)), r2 = Math.abs(rnd(hi, 2)), w = 3.4 + r1 * 2.2, d = 3.6 + r2 * 2, hgt = 3.5 + Math.abs(rnd(hi, 3)) * 4.5;
    const x = col * 6.4 + (r1 - .5) * 1.5, z = -9 - row * 8 + (r2 - .5) * 2;
    const H = coastHouse(x, z, w, d, hgt, { y: -9.2, wall: hi % 5, roof: hi % 2 }); town.add(H); WF.add(H);
  }
  for (let i = 0; i < WF.n; i++) WF.set(i, 0);
  const LIT = [3, 11, 17, 26, 34, 47, 52, 61, 70, 88, 95, 120, 141]; LIT.forEach(i => WF.set(i % WF.n, .9)); WF.done();
  for (let i = 0; i < 10; i++) { const p = palm(6 + (i % 3), .4, i); p.position.set(-30 + i * 6.5 + (i % 2) * 2, -9.2, -12 - (i % 3) * 9); town.add(p); }
  const streetLamp = new THREE.PointLight('#ffb060', 3, 14, 2); streetLamp.position.set(3, -6, -6); town.add(streetLamp);
  const slG = glow('#ffc070', 1.2, 1); slG.position.copy(streetLamp.position); town.add(slG);
  const RN = rain(900, [-14, -9, -30, 14, 7, -2.2], { speed: 20, len: .7, opacity: .32 }); scene.add(RN);
  const drops = particles(140, (i, t, o) => { const k = (i * 7.31) % 1, x = (k - .5) * 3.2, ph = ((t * (.5 + (i % 5) * .1) + i * .37) % 1); o.x = x; o.y = 2.6 - ph * 1.8; o.z = -1.58; o.a = .25 * (1 - ph); o.s = .012; o.r = .7; o.g = .8; o.b = 1; }, { soft: 1 });
  scene.add(drops);

  // —— people ——
  const back = makeChar('sumanthBack', { blob: false }); scene.add(back.root);
  const sum = makeChar('sumanth'); scene.add(sum.root);
  const bot = makeBot(scene);
  const fill = frontFill(scene, '#9fb2e8', 1.4, 6);
  // morning sun through the window
  const sun = new THREE.DirectionalLight('#ffd8a0', 0); sun.position.set(3, 7, -14); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 40 }); scene.add(sun);
  const shaftA = beamCard(6, 1.2, 3, '#ffd8a0', { k: 0, fall: 1.4 }); scene.add(shaftA);
  const motes = particles(90, (i, t, o) => { o.x = -1.6 + ((i * 3.7) % 3.2) + Math.sin(t * .2 + i) * .1; o.y = .4 + ((i * 1.93) % 2.2) + Math.sin(t * .3 + i * 2) * .08; o.z = -1.2 + ((i * 2.71) % 2.6); o.a = .5; o.s = .02; o.r = 1; o.g = .9; o.b = .7; }, { soft: 1 });
  scene.add(motes);
  const portrait = await new Promise(r => { const im = new Image(); im.onload = () => r(im); im.src = 'assets/portrait64.png'; });

  // —— the monitor: 160×96 pixel screen ——
  function drawScreen(mode, t, o = {}) {
    sg.imageSmoothingEnabled = false;
    if (mode === 'site') {
      sg.fillStyle = '#0d1020'; sg.fillRect(0, 0, 160, 96);
      sg.fillStyle = '#1a2040'; sg.fillRect(0, 0, 160, 10); ctext(sg, 'SUMANTH KUMAR', 4, 2, '#f2e6c4');
      sg.fillStyle = '#e46ad8'; sg.fillRect(4, 16, 66, 3); sg.fillStyle = '#7ab8ff'; sg.fillRect(4, 22, 50, 3); sg.fillStyle = '#3a4060'; for (let i = 0; i < 5; i++) sg.fillRect(4, 30 + i * 5, 40 + (i * 17 % 25), 2);
      sg.fillStyle = '#2a3560'; sg.fillRect(4, 60, 30, 26); sg.fillStyle = '#3a2a50'; sg.fillRect(38, 60, 30, 26);
      // chat window: S2-K1 face + prompt
      const a = o.chat ?? 1, cy = 96 - Math.round(84 * a);
      sg.fillStyle = '#f4f1ea'; sg.fillRect(78, cy, 78, 82); sg.fillStyle = '#20263e'; sg.fillRect(78, cy, 78, 12);
      sg.fillStyle = '#ffffff'; sg.fillRect(82, cy + 2, 8, 8); sg.fillStyle = '#111'; sg.fillRect(84, cy + 4, 1, 3); sg.fillRect(87, cy + 4, 1, 3);
      ctext(sg, 'S2-K1', 93, cy + 3, '#e2c989');
      sg.fillStyle = '#e4e8f2'; sg.fillRect(82, cy + 18, 70, 20); ctext(sg, 'GOT AN', 85, cy + 20, '#20263e'); ctext(sg, 'IDEA?', 85, cy + 29, '#20263e');
      const bl = Math.floor(t * 2) % 2; sg.fillStyle = bl ? '#e46ad8' : '#c050b8'; sg.fillRect(82, cy + 44, 70, 13); ctext(sg, '> START', 86, cy + 47, '#ffffff');
      sg.fillStyle = '#c8ccd8'; sg.fillRect(82, cy + 64, 70, 11); ctext(sg, 'SAY HI', 85, cy + 66, '#5a6078');
    } else {
      sg.fillStyle = '#0a0e1c'; sg.fillRect(0, 0, 160, 96);
      const cols = ['#5a7ad0', '#c87ad8', '#7ad0a0', '#d0b05a', '#6a7090'];
      for (let i = 0; i < 13; i++) { const w = 20 + ((i * 37) % 70), ind = (i % 4) * 6; sg.fillStyle = cols[i % 5]; sg.fillRect(6 + ind, 4 + i * 7, w, 3); sg.fillStyle = '#2a3050'; sg.fillRect(2, 4 + i * 7, 2, 3); }
      if (mode === 'deploy' || mode === 'live') {
        sg.fillStyle = 'rgba(4,6,14,.6)'; sg.fillRect(0, 0, 160, 96);
        sg.fillStyle = '#161c34'; sg.fillRect(10, 22, 140, 54); sg.fillStyle = '#e2c989'; sg.fillRect(10, 22, 140, 1); sg.fillRect(10, 75, 140, 1); sg.fillRect(10, 22, 1, 54); sg.fillRect(149, 22, 1, 54);
        if (mode === 'deploy') {
          ctext(sg, 'DEPLOY TO', 53, 30, '#f4efe4'); ctext(sg, 'PRODUCTION?', 47, 40, '#f4efe4');
          sg.fillStyle = '#2a3050'; sg.fillRect(22, 56, 50, 13); ctext(sg, 'CANCEL', 29, 59, '#9aa0b8');
          const hov = o.hover ?? 0; sg.fillStyle = hov > .5 ? '#ff7a3a' : '#e0602a'; sg.fillRect(88, 56, 50, 13); ctext(sg, 'DEPLOY', 95, 59, '#ffffff');
          if (o.press) { sg.fillStyle = 'rgba(255,255,255,.35)'; sg.fillRect(88, 56, 50, 13); }
        } else { ctext(sg, 'LIVE', 68, 40, '#7ae0a0', 1); sg.fillStyle = '#7ae0a0'; sg.fillRect(60, 56, 40, 3); }
        // cursor arrow
        const cx = Math.round(o.cx ?? 120), cy = Math.round(o.cy ?? 70);
        const ar = [[0, 0], [0, 1], [1, 1], [0, 2], [1, 2], [2, 2], [0, 3], [1, 3], [2, 3], [3, 3], [0, 4], [1, 4], [2, 4], [3, 4], [4, 4], [0, 5], [1, 5], [2, 5], [0, 6], [2, 6], [3, 6], [3, 7]];
        sg.fillStyle = '#000'; for (const [x, y] of ar) sg.fillRect(cx + x - 1, cy + y, 3, 1); sg.fillStyle = '#ffffff'; for (const [x, y] of ar) sg.fillRect(cx + x, cy + y, 1, 1);
      }
    }
    if (o.reflect) { sg.globalAlpha = o.reflect; sg.drawImage(portrait, 0, 0, 64, 64, 96, 18, 60, 60); sg.globalAlpha = 1; }
    scrT.needsUpdate = true;
  }

  const camOTS = track([[0, [1.2, 2.5, 1.6]], [7.5, [.98, 2.2, .98]]]), lookOTS = track([[0, [-.12, 1.05, -1.15]], [7.5, [-.1, 1.1, -1.25]]]);   // v2: further right, so his head sits low-left and the screen stays clear
  function update(t, shot, cam, post, renderer) {
    const lt = t - shot.a, morning = shot.id === 'end';
    // time for rain: freezes at "Wait!", then runs backwards (the rewind)
    const rt = t < T.freeze ? t : t < T.rew0 ? T.freeze : T.freeze - (t - T.rew0) * 5;
    const fl = morning ? 0 : Math.max(flashCurve(t, 8.2) * .6, t > T.rew0 && t < 15.5 ? flashCurve(T.rew0 + 1.2 - (t - T.rew0), T.rew0) : 0);
    // lights
    SK.u.k.value = morning ? 1 : 1 + fl * 3;
    if (morning) { SK.u.top.value.set('#4a8ad8'); SK.u.mid.value.set('#8ab8e8'); SK.u.hor.value.set('#f0d8b8'); scene.fog.color.set('#c8d0dc'); scene.fog.density = .012; }
    else { SK.u.top.value.set('#03060f'); SK.u.mid.value.set('#0b1430'); SK.u.hor.value.set('#1c2c4a'); scene.fog.color.copy(fogC); scene.fog.density = .035; }
    hemi.intensity = morning ? 2.6 : 1.0 + fl * 2.5; hemi.color.set(morning ? '#cfe0ff' : '#3a4c80'); hemi.groundColor.set(morning ? '#6a5a48' : '#0a0a14');
    moon.intensity = morning ? 0 : .45 + fl * 3.5;
    sun.intensity = morning ? 3.4 : 0; shaftA.visible = morning; motes.visible = morning; RN.visible = !morning; drops.visible = !morning; RG.mesh.visible = !morning;
    scrL.intensity = morning ? .8 : 2.3; scrGlow.material.opacity = morning ? .5 : 1;
    lampL.intensity = morning ? 0 : 2.2 * flick(t, 2) * .5 + 1.2; lampG.visible = !morning;
    streetLamp.intensity = morning ? 0 : 3; slG.visible = !morning;
    RG.u.t.value = rt; RG.u.k.value = 1;
    RN.userData.update(rt, [-3, 0]); drops.userData.update(rt); motes.userData.update(t);
    if (morning) shaftA.userData.aim(new THREE.Vector3(.2, 2.6, -1.6), new THREE.Vector3(.1, -.55, 1).normalize(), cam), shaftA.material.uniforms.k.value = .22;
    // screen
    const id = shot.id;
    let mode = 'deploy', so = {};
    if (id === 'insert' || id === 'ots' || id === 'wait' || id === 'ots2') {
      const tremble = Math.sin(t * 31) * 1.2 + Math.sin(t * 47) * .8;
      let cx = 118 + tremble, cy = 66 + Math.cos(t * 29) * 1;
      if (id === 'ots') cy += ss(seg(lt, 3, 7.3)) * -2;
      if (id === 'ots2') { const k = ss(seg(lt, 2.5, 4.6)); cx = lerp(130, 112, k) + tremble * (1 - k); cy = lerp(80, 62, k); }
      so = { cx, cy, hover: 1, press: id === 'ots2' && lt > 4.85, reflect: id === 'insert' ? .16 : 0 };
    }
    if (id === 'push' || id === 'hello') mode = 'code';
    if (id === 'end') { mode = 'site'; so = { chat: ss(seg(t, 140.6, 141.6)) }; }
    drawScreen(mode, t, so);

    // cameras
    cam.fov = 32;
    if (id === 'insert') { const k = ss(seg(lt, 0, 2.5)); cam.position.set(lerp(.1, .06, k), lerp(1.36, 1.31, k), lerp(-.38, -.5, k)); cam.lookAt(.02, 1.15, -1.27); cam.fov = 34; }
    if (id === 'ots') { cam.position.set(...camOTS(lt)); cam.lookAt(...lookOTS(lt)); }
    if (id === 'hello') {   // S2-K1 introduces itself: close on the bot, rack to Sumanth at the desk, rise to the rainy window
      const a = eio(seg(t, T.turn - .3, T.turn + 1.2)), b = eio(seg(t, T.look, 0));
      const p0 = [lerp(-1.05, -.95, seg(t, T.hello0, T.turn)), lerp(1.86, 1.8, seg(t, T.hello0, T.turn)), lerp(2.3, 1.95, seg(t, T.hello0, T.turn))];
      const p1 = [.45, 2.2, 1.85], p2 = [.3, 2.3, 1.05];
      const l0 = [-.72, 1.58, .55], l1 = [-.15, 1.08, -.85], l2 = [0, 1.6, -2.6];
      const P = [0, 1, 2].map(i => lerp(lerp(p0[i], p1[i], a), p2[i], b)), L = [0, 1, 2].map(i => lerp(lerp(l0[i], l1[i], a), l2[i], b));
      cam.position.set(...P); cam.lookAt(...L); cam.fov = lerp(32, 36, b);
    }
    if (id === 'wait') {
      const k = ss(seg(t, T.rew0, 15.5)), p0 = camOTS(7.5), l0 = lookOTS(7.5);
      cam.position.set(lerp(p0[0], 1.2, k), lerp(p0[1], 7.5, k), lerp(p0[2], 7.5, k)); cam.lookAt(lerp(l0[0], 0, k), lerp(l0[1], .2, k), lerp(l0[2], -1, k)); cam.fov = 32 + k * 8;
    }
    if (id === 'push') { const k = eio(seg(lt, 0, 1.9)); cam.position.set(lerp(.42, .0, k), lerp(2.0, 1.2, k), lerp(1.05, -1.0, k)); cam.lookAt(0, lerp(1.1, 1.17, k), -1.27); }
    if (id === 'ots2') { cam.position.set(...camOTS(Math.min(7.5, lt * 1.2))); cam.lookAt(...lookOTS(Math.min(7.5, lt * 1.2))); }
    if (id === 'end') {
      const k = eio(seg(lt, 3.5, 12.5));
      cam.position.set(lerp(2.7, .35, k), lerp(2.7, 1.42, k), lerp(3.3, -.42, k)); cam.lookAt(lerp(-.15, .1, k), lerp(1.0, 1.15, k), lerp(-.5, -1.27, k));
    }
    cam.updateProjectionMatrix();
    // characters
    back.root.visible = !morning; sum.root.visible = morning;
    back.root.position.set(.05, -.36, -.18); back.frame(Math.floor(t * 1.2) % 2 ? 'back1' : 'back'); back.face(cam);
    let bp = new THREE.Vector3(.62, 1.45, -.55), bf = botIdle(t), bc = MOOD.dim, bl = .55, bvis = true;
    if (id === 'insert') bvis = false;
    if (id === 'hello') {
      const k = eio(seg(t, T.turn - .2, T.turn + 1.4)), k2 = eio(seg(t, T.look, T.look + 2.2));   // drifts beside the desk as we turn to Sumanth, then up toward the window
      bp.set(lerp(-.75, -.42, k), 1.6 + k2 * .25 + botFloat(t) * (t > T.hi ? 1 : .3), lerp(.55, -.3, k) - k2 * .3); bc = MOOD.blue;
      bl = lerp(.08, .42, ss(seg(t, T.hello0 + .5, T.hi))) + .25 * seg(t, T.turn, T.turn + 1);
      bf = t < T.hello0 + .9 ? 'blink' : t < T.hi + 1.4 ? (Math.floor(t * 4) % 2 ? 'cheer' : 'happy') : t < T.turn ? botIdle(t) : t < T.look ? 'n0' : 'happy';
    }
    if (id === 'ots') { const k = eio(seg(lt, .7, 1.9)); bp.set(lerp(2.4, 1.02, k), 1.5 + botFloat(t) + (1 - k) * .3, lerp(.2, -.42, k)); bvis = lt > .6; if (lt > 2.3) bf = Math.floor(t * 2) % 2 ? 'cover1' : 'cover'; }
    if (id === 'wait') { const k = backE(seg(lt, -.05, .25), 2.2); bp.set(lerp(1.02, .92, k), lerp(1.5, 1.66, k), lerp(-.42, -.2, k)); bf = 'wait'; bl = lerp(.55, .9, seg(lt, 0, .2)); if (lt > 1.25) bp.y += Math.sin((lt - 1.25) * 9) * .03; }
    if (id === 'push') { bp.set(.62, 1.45 + botFloat(t), -.55); bc = MOOD.blue; bl = .8; }
    if (id === 'ots2') { bp.set(.62, 1.45 + botFloat(t), -.55); bc = MOOD.blue; bl = 1; bf = lt > 4.3 ? 'happy' : botIdle(t); }
    if (id === 'end') {
      const k = eio(seg(t, 139.0, 141.2)); bp.set(lerp(-.1, .55, k), 1.55 + botFloat(t) + Math.sin(k * Math.PI) * .25, lerp(.6, -.75, k)); bc = MOOD.gold; bl = 1.1;
      bf = t > T.beep - .1 && t < T.beep + .6 ? 'happy' : (t < 139 ? 'happy' : botIdle(t));
      sum.root.position.set(-.75, 0, .55);
      sum.frame(t < 139 ? 'idle0' : t < 141.5 ? 'stretch' : t < 142.4 ? 'smile' : (Math.floor(t * 1.4) % 2 ? 'idle1' : 'smile')); sum.face(cam);
    }
    bot.set(bp, cam, bf, bc, bl, { visible: bvis, flip: id === 'hello' && t > T.turn && t < T.look + .6, ...(id === 'hello' && t < T.turn ? { hs: .45, li: 1.2 } : {}) });
    WF.mesh.visible = !morning;
    plant.userData.face?.(cam);
    for (const c of town.children) c.userData.face?.(cam);

    // fill light: in front of the hero, toward the camera
    const hero = morning ? sum.root.position : new THREE.Vector3(0, 1.0, -.2);
    const to = cam.position.clone().sub(hero).setY(0).normalize(); fill.position.copy(hero).addScaledVector(to, 1.6); fill.position.y = 1.8; fill.intensity = morning ? 1.6 : 1.0;
    // focus + grade
    const fp = id === 'hello' ? (t < T.turn + .2 ? bp.clone() : t < T.look + .4 ? new THREE.Vector3(.05, 1.0, -.6) : new THREE.Vector3(0, -3, -14)) : id === 'insert' || id === 'push' ? scr.position : id === 'end' && t > 141 ? new THREE.Vector3(0, 1.17, -1.27) : (morning ? sum.root.position.clone().setY(1) : new THREE.Vector3(.2, 1.2, -.95));
    post.dof.focus = cam.position.distanceTo(fp); post.dof.aper = id === 'insert' ? 40 : 110; post.dof.maxCoc = 14;
    post.vig.uniforms.warm.value = morning ? .16 : .02; post.vig.uniforms.sat.value = morning ? 1.1 : .95;
    if (id === 'insert' || id === 'push' || (id === 'end' && t > 143)) post_tilt(this);
    if (id === 'wait' && t > T.rew0) post.vig.uniforms.sat.value = .7 - .3 * seg(t, T.rew0, 15.5);
    renderer.toneMappingExposure = morning ? 1.3 : 1.3 + fl * .4;
    if (id === 'hello') { post.dof.aper = 90; if (t < T.turn + .2) { this.hero = bot.root; this.heroY = .25; } else this.tiltC = t < T.look + .4 ? .45 : .55; this.tiltW = .16; }
    if (this.tiltC == null && this.hero == null) this.tiltC = id === 'end' ? .5 : .56;
  }
  function post_tilt(S) { S.tiltC = .5; S.tiltW = .3; }
  const S = { scene, update: (...a) => update.call(S, ...a) };
  return S;
}
