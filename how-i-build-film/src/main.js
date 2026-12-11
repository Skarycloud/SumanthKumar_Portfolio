// One Click: page contract (window.DUR, render, READY, EV, TEXTS). ?tilt=1 = the tilt-shift cut (the delivered film)
import * as THREE from 'three';
const Q = new URLSearchParams(location.search);
await document.fonts.load('600 26px "Cormorant Garamond"'); await document.fonts.load('500 40px Cinzel');

if (Q.has('sheet')) { const { sheetMode } = await import('./sheet.js'); sheetMode(); }
else {
  const { makePost } = await import('./post_ts.js');
  const { DUR, OFF, FT, ST, shotAt, SHOTS } = await import('./story.js');
  const { drawOverlay, overlayReady, overlayTexts } = await import('./ui.js');
  const { EVENTS } = await import('./events.js');
  const W = 1920, H = 1080, SS = +(Q.get('ss') ?? 2);
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.getElementById('stage').appendChild(renderer.domElement);
  const camera = new THREE.PerspectiveCamera(32, W / H, .1, 2000);
  const ONLY = Q.get('only'), needed = [...new Set(SHOTS.map(s => s.set))].filter(id => !ONLY || ONLY === id);
  const sets = {};
  for (const id of needed) { const m = await import(`./set_${id}.js`); sets[id] = await m.build(renderer); }
  const post = makePost(renderer, Object.values(sets)[0].scene, camera, W, H, { ssaa: SS });
  const V = post.vig.uniforms;
  if (Q.has('nobloom')) post.bloom.enabled = false;
  await overlayReady();
  const TILT = Q.has('tilt'), _v = new THREE.Vector3();
  function tiltCenter(S) {
    if (S.tiltC != null) return S.tiltC;
    const o = S.hero; if (!o || !o.visible) return .45;
    camera.updateMatrixWorld(); o.updateMatrixWorld(); o.getWorldPosition(_v); _v.y += S.heroY ?? .7; _v.project(camera);
    return Math.min(.8, Math.max(.2, _v.y * .5 + .5));
  }
  window.DUR = DUR + OFF;   // the hello shot (OFF long) is played inside the film, at story INS
  window.EV = EVENTS.map(e => ({ ...e, t: +FT(e.t).toFixed(3) }));
  window.TEXTS = () => overlayTexts();
  window.render = tf => {
    const t = ST(tf), shot = shotAt(t), S = sets[shot.set];
    if (S) {
      post.dof.scene = S.scene; if (post.dof.ao) post.dof.ao.scene = S.scene;
      post.vig.uniforms.fade.value = 1; post.bloom.strength = .55; post.bloom.radius = .75; post.bloom.threshold = .85; renderer.toneMappingExposure = 1.15;
      V.amt.value = .62; V.warm.value = .1; V.contrast.value = .2; V.sat.value = 1.05;
      post.dof.maxCoc = 18; S.tiltC = null; S.hero = null; S.heroY = null; S.tiltW = null;
      S.update(t, shot, camera, post, renderer);
      post.dof.aper *= .25; post.bloom.strength *= .6;   // v2: much less blur and glow, so what matters stays readable
      if (TILT) { post.dof.tiltAmt = 5; post.dof.tiltC = tiltCenter(S); post.dof.tiltW = Math.max(.22, S.tiltW ?? .22); post.dof.tiltF = .45; V.sat.value *= 1.12; V.contrast.value = .26; }
      else post.dof.tiltAmt = 0;
      post.dof.maxCoc = Math.min(post.dof.maxCoc, 7);
      if (Q.has('nodof')) post.dof.maxCoc = 0;
      post.composer.render();
    } else { renderer.setRenderTarget(null); renderer.setClearColor('#000'); renderer.clear(); }
    drawOverlay(t);
  };
  window.READY = true;
}
