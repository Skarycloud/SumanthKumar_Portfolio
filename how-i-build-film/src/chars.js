// Pixel characters for One Click: Sumanth, S2-K1, the café owner, guests, a cat.
// Procedural pixel drawings (3/4 view facing right), one frame per pose, packed into an atlas; lit billboards.
import * as THREE from 'three';
import { PX, ramp, hex, texOf, billboard, blob } from './px.js';

export const SPX = 1 / 30;   // sprite pixel → metres
const R = (c) => ramp(c, .22);
const C = {
  skin: R(['#7a4632', '#a8654a', '#d08a68', '#eab08c']),
  hair: R(['#07070b', '#11121c', '#1d2030', '#2e3550']),
  hood: R(['#0b0b10', '#15151d', '#21212b', '#30303c', '#45455a']),
  jean: R(['#0b0c12', '#14151e', '#1e2030', '#2c2f44']),
  shoe: R(['#7c8090', '#b4b8c4', '#e2e4ec', '#fafbfd']),
  tee: R(['#08080c', '#121218']),
  oskin: R(['#8a5238', '#b8784f', '#dca07a', '#f0c49c']),
  shirt: R(['#9c8e74', '#c8bb9e', '#e6dac2', '#f6efe2']),
  apron: R(['#2a1810', '#44281a', '#5e3826', '#784a34']),
  denim: R(['#161a26', '#232a3c', '#343e58', '#4e5a76']),
  saree: R(['#0c3a3c', '#146066', '#1f8a8c', '#36b0a8', '#62d0c0']),
  border: R(['#7a5410', '#b8861c', '#e6b83a']),
  blouse: R(['#5a1a22', '#8a2a32', '#b0403e']),
  ohair: R(['#120a0a', '#22140f', '#38221a', '#4c3024']),
  cat: R(['#5a2a10', '#a0521e', '#d0782c', '#eeaa5c']),
  bot: R(['#a9a8a4', '#cfcecb', '#e8e7e3', '#f7f7f4']),
  phone: R(['#0e1016', '#23283a']),
  scr: R(['#3a7ad0', '#7ab8ff', '#d6eeff']),
  cup: R(['#6a6a74', '#a8a8b0', '#dcdce2']),
  chai: R(['#7a4a22', '#b07a44']),
};
const INK = hex('#120c10'), WHITE = hex('#f4f4f8');

// —— Sumanth (front 3/4, facing right) ——
// p: { step 0..3 | -1, bob, arm: 'low'|'type'|'cup'|'phone'|'lift'|'pull'|'stretch'|'point', sit, blink, smile, look }
function drawSumanth(P, E, p) {
  const by = (p.bob || 0), sit = !!p.sit, hipY = sit ? 40 : 40;
  // legs + shoes
  if (!sit) {
    const st = p.step ?? -1;
    const legs = st < 0 ? [[15, 0], [21, 0]] : [[[13, 0], [23, -1]], [[16, -1], [20, 0]], [[23, -1], [13, 0]], [[20, 0], [16, -1]]][st];
    legs.forEach(([lx, ly], i) => {
      const sh = i ? .55 : .8;
      for (let y = 41; y < 51 + ly; y++) for (let x = lx; x < lx + 5; x++) P.set(x, y, C.jean(sh - (x === lx ? .25 : 0) + ((x + y * 2) % 7 === 0 ? -.12 : 0), x, y));
      for (let x = lx; x < lx + 5; x++) P.set(x, 49 + ly, C.jean(sh - .3, x, 0));                       // the jogger cuff
      for (let x = lx - 1; x < lx + 6; x++) { P.set(x, 51 + ly, C.shoe(x < lx + 1 ? .7 : .95, x, 0)); P.set(x, 52 + ly, C.shoe(x === lx + 2 || x === lx + 3 ? .35 : .75, x, 0)); P.set(x, 53 + ly, C.shoe(.98, x, 0)); }
      for (let x = lx - 1; x < lx + 6; x++) P.set(x, 54 + ly, C.shoe(.1, x, 0));
    });
  } else {   // seated, 3/4: thighs forward, shins down
    for (const [ox, sh] of [[0, .55], [3, .8]]) {
      for (let y = 39; y < 43; y++) for (let x = 16 + ox; x < 27 + ox; x++) P.set(x, y, C.jean(sh - (y === 42 ? .2 : 0), x, y));
      for (let y = 43; y < 52; y++) for (let x = 23 + ox; x < 27 + ox; x++) P.set(x, y, C.jean(sh - .1, x, y));
      for (let x = 23 + ox; x < 29 + ox; x++) { P.set(x, 51, C.shoe(.95, x, 0)); P.set(x, 52, C.shoe(x === 25 + ox ? .35 : .75, x, 0)); P.set(x, 53, C.shoe(.98, x, 0)); P.set(x, 54, C.shoe(.1, x, 0)); }
    }
  }
  // hoodie body
  const top = 22 + by, bot = sit ? 41 : 42;
  P.poly([[13, top + 1], [27, top], [29, bot], [12, bot]], (x, y) => {
    const u = (y - top) / (bot - top), l = 13 - u, r = 27 + 2 * u, s = (x - l) / (r - l);
    let v = .55 - s * .3 + (1 - u) * .2; if ((x * 3 + y) % 7 === 0 && u > .3) v -= .12; if (y >= bot - 2) v -= .15; return C.hood(v, x, y);
  });
  // kangaroo pocket + drawstrings + hood bunched behind the neck
  for (let x = 18; x < 27; x++) P.set(x, top + 12, C.hood(.12, x, 0));
  for (let y = top + 1; y < top + 9; y++) { P.set(22, y, hex('#c9c9d2')); if (y < top + 7) P.set(25, y + 1, hex('#a8a8b2')); }
  P.set(22, top + 9, hex('#e6e6ee')); P.set(25, top + 8, hex('#c9c9d2'));
  P.ellipse(15, top + 1, 5, 3, (x, y, dx, dy) => C.hood(.62 - dy * .3, x, y));
  for (let x = 20; x < 26; x++) P.set(x, top, C.tee(.3, x, 0));   // the black tee at the neckline
  // neck
  P.rect(20, top - 3, 5, 3, C.skin(.35, 0, 0));
  // head
  const hx = 22 + (p.look ? 1 : 0), hy = 13 + by + (p.look || 0);
  P.ellipse(hx, hy, 5.6, 6.8, (x, y, dx, dy) => C.skin(.66 - dx * .05 - dy * .25 + (dx > .6 ? -.2 : 0) + (dx < -.55 ? -.15 : 0), x, y));
  // ear (left side, partly under hair)
  P.rect(hx - 6, hy, 2, 3, C.skin(.3, 0, 0));
  // curly hair: a full, rounded mop on top (wider than the head), short above the ear and at the nape, a curl or two over the brow
  const hair = (x, y, v) => P.set(x, y, C.hair(v, x, y));
  const mx = hx - .8, my = hy - 3.9;
  for (let y = hy - 14; y < hy + 3; y++) for (let x = hx - 10; x < hx + 9; x++) {
    const a = Math.atan2(y - my, x - mx), bump = 1 + .09 * Math.sin(a * 9 + 2) + .05 * Math.sin(a * 5);
    const mop = ((x - mx) / (7.1 * bump)) ** 2 + ((y - my) / (4.7 * bump)) ** 2 < 1;
    const side = x >= hx - 7 && x <= hx - 3 && y >= hy - 4 && y < hy - (x < hx - 5 ? 0 : 1);   // above the ear, back toward the nape
    const face = x > hx - 3 && y > hy - 4;
    if ((mop && !face && y < hy) || side) {
      const e = mop ? ((x - mx) / 7.1) ** 2 + ((y - my) / 4.7) ** 2 : .5;
      let v = .4 + (h(x, y) - .5) * .3 - (y - my) * .015;
      if ((x * 2 + y * 3) % 5 === 0 && h(x + 7, y) > .35) v += .38;          // curl highlights
      if ((x + y * 2) % 6 === 0) v -= .15;
      if (e > .78) v -= .1;
      hair(x, y, v);
    }
  }
  for (const [dx, dy, v] of [[1, -4, .45], [2, -4, .6], [4, -4, .4], [3, -3, .3], [-1, -4, .5]]) hair(hx + dx, hy + dy, v);   // the fringe curls
  // brows, eyes, nose, goatee
  const ey = Math.round(hy - 1);
  P.rect(hx - 1, ey - 2, 3, 1, INK); P.rect(hx + 3, ey - 2, 2, 1, INK);
  if (p.blink) { P.rect(hx - 1, ey, 2, 1, C.skin(.2, 0, 0)); P.rect(hx + 3, ey, 2, 1, C.skin(.2, 0, 0)); }
  else { P.set(hx, ey, INK); P.set(hx - 1, ey, WHITE); P.set(hx + 4, ey, INK); P.set(hx + 3, ey, WHITE); }
  P.set(hx + 5, ey + 2, C.skin(.4, 0, 0)); P.set(hx + 6, ey + 2, C.skin(.6, 0, 0));          // nose tip
  if (p.smile) { P.set(hx + 1, ey + 5, C.skin(.2, 0, 0)); P.set(hx + 4, ey + 5, C.skin(.2, 0, 0)); P.rect(hx + 2, ey + 6, 2, 1, C.skin(.12, 0, 0)); }
  else P.rect(hx + 2, ey + 5, 3, 1, C.skin(.12, 0, 0));
  P.rect(hx + 1, ey + 7, 3, 2, C.hair(.25, 0, 0)); P.set(hx + 2, ey + 9, C.hair(.2, 0, 0));    // goatee
  // arms
  const arm = p.arm || 'low';
  const sl = pts => pts.forEach(([x, y]) => { P.set(x, y, C.hood(.6, x, y)); P.set(x, y + 1, C.hood(.35, x, y)); P.set(x - 1, y + 1, C.hood(.25, x, y)); });
  const hand = (x, y) => P.rect(x, y, 2, 2, C.skin(.6, 0, 0));
  if (arm === 'low') { sl([[27, top + 2], [28, top + 4], [28, top + 6], [28, top + 8], [27, top + 10], [26, top + 11]]); P.rect(24, top + 11, 2, 1, C.hood(.08, 0, 0)); }   // hand tucked into the pocket
  if (arm === 'type') { sl([[27, top + 2], [28, top + 4], [29, top + 6], [30, top + 8], [31, top + 9], [32, top + 9]]); hand(33, top + 9 + (p.k ? 1 : 0)); }
  if (arm === 'cup' || arm === 'phone') {
    sl([[27, top + 2], [28, top + 4], [29, top + 6], [29, top + 8], [30, top + 9]]); hand(30, top + 10);
    if (arm === 'cup') { P.rect(31, top + 7, 3, 4, C.cup(.7, 0, 0)); P.rect(31, top + 7, 3, 1, C.chai(.6, 0, 0)); }
    else { P.rect(31, top + 5, 3, 5, C.phone(.5, 0, 0)); for (let y = top + 6; y < top + 9; y++) { P.set(32, y, C.scr(.6, 0, y)); E.set(32, y, C.scr(.6, 0, y)); } }
  }
  if (arm === 'lift' || arm === 'stretch') { const k = arm === 'stretch' ? 2 : 0; sl([[27, top + 1], [28, top - 1], [28, top - 3], [29, top - 5 - k], [29, top - 7 - k]]); hand(28 + (k ? 1 : 0), top - 10 - k);
    for (const [x, y] of [[13, top + 1], [12, top - 1], [12, top - 3], [12, top - 5 - k]]) { P.set(x, y, C.hood(.4, x, y)); P.set(x + 1, y, C.hood(.3, x, y)); } hand(11, top - 8 - k); }
  if (arm === 'pull') { sl([[27, top + 2], [29, top + 3], [31, top + 4], [33, top + 5]]); hand(34, top + 5); }
  if (arm === 'point') { sl([[27, top + 2], [29, top + 2], [31, top + 1], [33, top]]); hand(34, top - 1); }
}
// —— Sumanth from behind (for over-the-shoulder shots), seated at the desk, arms forward ——
function drawSumanthBack(P, E, p) {
  const by = p.bob || 0, top = 22 + by;
  P.poly([[11, top + 2], [29, top + 2], [30, 46], [10, 46]], (x, y) => { const s = (x - 10) / 20; let v = .5 - Math.abs(s - .45) * .5 + (y < top + 6 ? .12 : 0); if ((x + y * 3) % 9 === 0) v -= .1; return C.hood(v, x, y); });
  P.ellipse(20, top + 3, 7, 3.5, (x, y, dx, dy) => C.hood(.7 - dy * .3, x, y));          // hood bunched at the nape
  P.rect(17, top - 2, 6, 3, C.skin(.3, 0, 0));                                             // neck
  // the back of the head: a curly mop on top, cut short at the nape, the neck and ears showing
  P.rect(17, 14 + by, 6, top - 13, C.skin(.3, 0, 0));
  for (let y = by - 1; y < 17 + by; y++) for (let x = 9; x < 32; x++) {
    const my = 9.6 + by, a = Math.atan2(y - my, x - 20), bump = 1 + .09 * Math.sin(a * 9 + 1) + .05 * Math.sin(a * 4);
    const mop = ((x - 20) / (8.4 * bump)) ** 2 + ((y - my) / (5.8 * bump)) ** 2 < 1;
    const nape = y >= 12 + by && Math.abs(x - 20) < 6.5 - (y - 12 - by) * .7;
    if (mop || nape) { let v = .4 + (h(x, y) - .5) * .3 - (y - my) * .02; if ((x * 2 + y * 3) % 5 === 0 && h(x + 7, y) > .35) v += .36; if ((x + y * 2) % 6 === 0) v -= .15; P.set(x, y, C.hair(v, x, y)); }
  }
  P.rect(11, 12 + by, 2, 3, C.skin(.35, 0, 0)); P.rect(27, 12 + by, 2, 3, C.skin(.35, 0, 0));   // ears
  // arms reaching forward (shortened)
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x = 20 + s * (9 - i * .6), y = top + 4 + i; P.set(Math.round(x), y, C.hood(.45, x, y)); P.set(Math.round(x) + s, y, C.hood(.3, x, y)); }
}

// —— S2-K1 (from Sumanth's sprite sheet): a smooth off-white ball with a thin dark outline and two black pill eyes.
// No arms: emotion is in the eyes, a bob, and little "spark" ticks at the top right when it speaks up.
// p: { eyes: 'n'|'blink'|'happy'|'wide'|'small'|'squint', look: -1..1, sparks, bob }
function drawBot(P, E, p) {
  const cx = 14, cy = 17 + (p.bob || 0), r = 10.5;
  P.ellipse(cx, cy, r, r * .97, (x, y, dx, dy) => {
    let v = .74 - dy * .16 - dx * .1 - (dx * dx + dy * dy > .78 ? .12 : 0) + (h(x, y) - .5) * .05;
    if (dx < -.15 && dy < -.25 && dx * dx + dy * dy < .55) v += .12;         // soft top-left sheen
    E.set(x, y, C.bot(Math.min(.95, v), x, y)); return C.bot(v, x, y);
  });
  const e = p.eyes || 'n', lk = Math.round((p.look || 0) * 3.5), ey = cy - 1, X1 = cx - 4 + lk, X2 = cx + 2 + lk;
  const pill = (x, hgt, w = 2) => { const y0 = ey - (hgt >> 1); for (let y = y0; y < y0 + hgt; y++) for (let i = 0; i < w; i++) if (!(w > 2 && i !== 1 && (y === y0 || y === y0 + hgt - 1))) P.set(x + i, y, INK); };
  if (e === 'n') { pill(X1, 5); pill(X2, 5); }
  if (e === 'wide') { pill(X1 - 1, 7, 3); pill(X2, 7, 3); }
  if (e === 'small') { pill(X1, 3); pill(X2, 3); }
  if (e === 'blink') for (const x of [X1 - 1, X2 - 1]) { P.set(x, ey, INK); P.set(x + 1, ey + 1, INK); P.set(x + 2, ey + 1, INK); P.set(x + 3, ey, INK); }
  if (e === 'happy') for (const x of [X1 - 1, X2 - 1]) { P.set(x, ey + 1, INK); P.set(x + 1, ey, INK); P.set(x + 2, ey, INK); P.set(x + 3, ey + 1, INK); }
  if (e === 'squint') { for (const [x, d] of [[X1, 1], [X2 + 1, -1]]) { P.set(x, ey - 1, INK); P.set(x + d, ey, INK); P.set(x, ey + 1, INK); } }
  if (p.sparks) for (const [x0, y0, x1, y1] of [[24, 2, 25, 4], [27, 5, 29, 6], [27, 9, 30, 9]]) { P.line(x0, y0, x1, y1, WHITE); E.line(x0, y0, x1, y1, WHITE); }
}

// —— The café owner (from the reference sheet; front 3/4, facing right): curly hair in a high bun, gold hoops,
// cream shirt with rolled sleeves, brown apron with a coffee-cup mark, rolled dark jeans, white sneakers ——
// p: { step, arm: 'low'|'pen'|'phone'|'head'|'joy'|'tap', bob, blink, smile, tired }
function drawOwner(P, E, p) {
  const by = (p.bob || 0) + (p.tired ? 1 : 0), top = 23 + by;
  const st = p.step ?? -1;
  const legs = st < 0 ? [[15, 0], [21, 0]] : [[[13, 0], [23, -1]], [[16, -1], [20, 0]], [[23, -1], [13, 0]], [[20, 0], [16, -1]]][st];
  legs.forEach(([lx, ly], i) => {
    const sh = i ? .5 : .75;
    for (let y = top + 14; y < 49 + ly; y++) for (let x = lx; x < lx + 4; x++) P.set(x, y, C.denim(sh - (x === lx ? .2 : 0), x, y));
    for (let x = lx; x < lx + 4; x++) { P.set(x, 47 + ly, C.denim(sh + .3, x, 0)); P.set(x, 48 + ly, C.denim(sh + .18, x, 0)); }   // rolled cuffs
    for (let x = lx; x < lx + 4; x++) P.set(x, 49 + ly, C.oskin(.4, x, 0));
    for (let x = lx - 1; x < lx + 5; x++) { P.set(x, 50 + ly, C.shoe(.95, x, 0)); P.set(x, 51 + ly, C.shoe(.8, x, 0)); P.set(x, 52 + ly, C.shoe(.15, x, 0)); }
  });
  // shirt
  P.poly([[14, top + 1], [26, top], [27, top + 13], [13, top + 13]], (x, y) => C.shirt(.7 - (x - 13) * .025 + (y < top + 3 ? .1 : 0), x, y));
  P.rect(19, top - 1, 4, 2, C.shirt(.85, 0, 0));                                                        // collar
  // apron: bib with straps, waist tie, skirt to the knee, a pocket and a cream coffee-cup mark
  P.rect(16, top + 3, 10, 7, C.apron(.55, 0, 0));
  for (let y = top; y < top + 3; y++) { P.set(16 + (y - top) * 0, y, C.apron(.4, 0, 0)); P.set(25, y, C.apron(.4, 0, 0)); }
  P.poly([[14, top + 9], [27, top + 9], [28, top + 19], [13, top + 19]], (x, y) => { let v = .55 - (x - 13) * .02; if ((x + y) % 5 === 0) v -= .08; return C.apron(v, x, y); });
  for (let x = 14; x < 28; x++) P.set(x, top + 9, C.apron(.2, 0, 0));
  for (let x = 17; x < 25; x++) P.set(x, top + 14, C.apron(.3, 0, 0)); P.set(17, top + 15, C.apron(.3, 0, 0)); P.set(24, top + 15, C.apron(.3, 0, 0));
  for (const [x, y] of [[19, 5], [20, 5], [21, 5], [22, 5], [19, 6], [20, 6], [21, 6], [22, 6], [23, 6], [20, 7], [21, 7], [20, 4], [22, 4]]) P.set(x, top + y, C.shirt(.85, 0, 0));
  // neck + head
  P.rect(19, top - 3, 4, 3, C.oskin(.4, 0, 0));
  const hx = 21, hy = 14 + by + (p.tired ? 1 : 0);
  P.ellipse(hx, hy, 5.3, 6.2, (x, y, dx, dy) => C.oskin(.74 - dy * .2 + (dx > .6 ? -.2 : 0), x, y));
  // hair: curly, swept up into a big bun at the crown; a few curls loose at the temple and nape
  const curl = (x, y, v) => P.set(x, y, C.ohair(v + ((x * 2 + y * 3) % 5 === 0 ? .3 : 0) + (h(x, y) - .5) * .2, x, y));
  P.ellipse(hx - 1.5, hy - 3.5, 5.8, 4.2, (x, y, dx, dy) => ((dx > .42 && dy > -.15) || (x > hx - 2 && y > hy - 5)) ? null : C.ohair(.45 - dy * .25 + ((x * 2 + y * 3) % 5 === 0 ? .3 : 0), x, y));
  for (let y = hy - 11; y < hy - 5; y++) for (let x = hx - 7; x < hx + 2; x++) { const a = Math.atan2(y - (hy - 7.6), x - (hx - 3)), r = 2.9 + .35 * Math.sin(a * 7); if (Math.hypot(x - (hx - 3), (y - (hy - 7.6)) * 1.1) < r) curl(x, y, .45); }
  for (const [dx, dy] of [[-5, 0], [-5, 1], [-6, 2], [-5, 3], [-6, 4], [3, -4], [4, -3]]) curl(hx + dx, hy + dy, .4);
  P.set(hx - 3, hy + 2, hex('#e0b040')); P.set(hx - 3, hy + 3, hex('#b88a28'));                          // gold hoop
  // brows, big dark eyes, nose, mouth
  const ey = hy - 1;
  P.rect(hx, ey - 2, 2, 1, C.ohair(.3, 0, 0)); P.rect(hx + 3, ey - 2, 2, 1, C.ohair(.3, 0, 0));
  if (p.blink) { P.rect(hx, ey, 2, 1, C.oskin(.2, 0, 0)); P.rect(hx + 3, ey, 2, 1, C.oskin(.2, 0, 0)); }
  else { P.rect(hx + 1, ey - 1, 1, 2, INK); P.rect(hx + 4, ey - 1, 1, 2, INK); P.set(hx, ey, WHITE); P.set(hx + 3, ey, WHITE); }
  P.set(hx + 5, ey + 2, C.oskin(.45, 0, 0));
  if (p.smile) { P.set(hx + 1, ey + 3, hex('#9a4a44')); P.rect(hx + 2, ey + 4, 2, 1, hex('#9a4a44')); P.set(hx + 4, ey + 3, hex('#9a4a44')); }
  else if (p.tired) P.rect(hx + 1, ey + 4, 3, 1, hex('#7a3a38')); else P.rect(hx + 2, ey + 4, 2, 1, hex('#9a4a44'));
  // arms: a cream rolled sleeve, then the forearm
  const arm = p.arm || 'low';
  const sk = pts => pts.forEach(([x, y], i) => { const c = i === 0 ? C.shirt : C.oskin; P.set(x, y, c(.6, x, y)); P.set(x, y + 1, c(.38, x, y)); });
  const hand = (x, y) => P.rect(x, y, 2, 2, C.oskin(.65, 0, 0));
  if (arm === 'low') { sk([[26, top + 2], [27, top + 5], [27, top + 8], [27, top + 11]]); hand(27, top + 13); }
  if (arm === 'pen') { sk([[26, top + 2], [27, top + 5], [29, top + 7], [31, top + 8]]); P.line(32, top + 9, 33, top + 6, hex('#2a5ad0')); hand(31, top + 9); }
  if (arm === 'phone' || arm === 'tap') { sk([[26, top + 2], [27, top + 5], [28, top + 7], [29, top + 8]]); P.rect(30, top + 5, 3, 5, C.phone(.5, 0, 0));
    for (let y = top + 6; y < top + 9; y++) { P.set(31, y, C.scr(.6, 0, y)); E.set(31, y, C.scr(.6, 0, y)); } if (arm === 'tap') P.set(33, top + 6, C.oskin(.6, 0, 0)); }
  if (arm === 'head') { sk([[26, top + 1], [27, top - 2], [26, top - 5], [25, hy - 6]]); P.rect(23, hy - 7, 3, 2, C.oskin(.6, 0, 0)); }
  if (arm === 'joy') { sk([[26, top + 1], [28, top - 2], [29, top - 5]]); P.rect(29, top - 8, 2, 2, C.oskin(.6, 0, 0)); sk([[13, top + 1], [11, top - 2], [10, top - 5]]); P.rect(9, top - 8, 2, 2, C.oskin(.6, 0, 0)); }
}

// —— Guests (seated, holding phones), simple variants ——
function drawGuest(P, E, p) {
  const top = 26, sh = R(p.shirt), hr = R(p.hair), sk = R(p.skin);
  for (let y = 38; y < 42; y++) for (let x = 15; x < 26; x++) P.set(x, y, R(['#1a1a24', '#2a2e3e', '#3a4258'])(.5, x, y));
  for (let y = 42; y < 52; y++) for (let x = 22; x < 26; x++) P.set(x, y, R(['#1a1a24', '#2a2e3e', '#3a4258'])(.4, x, y));
  P.rect(22, 52, 5, 2, hex('#2a2224'));
  P.poly([[14, top + 1], [25, top], [26, 39], [13, 39]], (x, y) => sh(.6 - (x - 13) * .025, x, y));
  P.rect(18, top - 3, 4, 3, sk(.35, 0, 0));
  P.ellipse(20, 18, 5, 6, (x, y, dx, dy) => sk(.6 - dy * .25, x, y));
  P.ellipse(19, 15, 5.4, 3.6 + (p.long ? 1 : 0), (x, y, dx, dy) => (dx > .55 && dy > 0) ? null : hr(.5 - dy * .3, x, y));
  if (p.long) { P.rect(14, 15, 3, 10, hr(.4, 0, 0)); P.rect(13, 18, 2, 8, hr(.3, 0, 0)); for (const y of [17, 20, 23]) P.set(13, y, hr(.6, 0, 0)); }
  if (p.curly) for (const [x, y] of [[14, 11], [16, 10], [18, 9], [20, 9], [22, 10], [24, 12], [13, 13], [15, 9], [21, 8]]) P.set(x, y, hr(.55 + ((x + y) % 3) * .15, 0, 0));
  if (p.flower) { for (const [x, y] of [[15, 12], [14, 13], [16, 13], [15, 14]]) P.set(x, y, hex('#f6f2ea')); P.set(15, 13, hex('#e8b030')); }
  if (p.hood) { P.rect(16, top, 8, 2, hex('#e2d6c0')); P.rect(19, top + 2, 2, 6, hex('#e2d6c0')); }
  if (p.apron) { P.rect(16, top + 3, 9, 11, C.apron(.55, 0, 0)); P.set(16, top + 1, C.apron(.4, 0, 0)); P.set(16, top + 2, C.apron(.4, 0, 0)); for (let x = 15; x < 26; x++) P.set(x, top + 8, C.apron(.25, 0, 0)); }
  if (p.beard) for (let y = 20; y < 25; y++) for (let x = 19; x < 25; x++) if (!(y === 21 && x > 20 && x < 24) && ((x - 21.5) ** 2) / 12 + ((y - 20) ** 2) / 22 < 1) P.set(x, y, hr(.35 + (h(x, y) - .5) * .2, 0, 0));
  P.set(23, 17, INK); P.set(21, 17, INK);
  for (const [x, y] of [[24, 28], [25, 30], [26, 32]]) { P.set(x, y, sh(.4, x, y)); P.set(x, y + 1, sh(.3, x, y)); }
  P.rect(26, 34, 2, 2, sk(.6, 0, 0)); P.rect(27, 30, 3, 5, C.phone(.5, 0, 0));
  const lit = p.lit ?? 1; for (let y = 31; y < 34; y++) { const c = C.scr(lit ? .7 : .05, 0, y); P.set(28, y, c); if (lit) E.set(28, y, c); }
}

// —— Cat: a ginger loaf, breathing ——
function drawCat(P, E, p) {
  const b = p.b || 0;
  P.ellipse(9, 8 - b * .5, 7, 3 + b * .5, (x, y, dx, dy) => C.cat(.65 - dy * .3 + ((x + y) % 3 === 0 ? -.2 : 0), x, y));
  P.ellipse(15, 6, 3, 2.6, (x, y, dx, dy) => C.cat(.7 - dy * .3, x, y));
  P.set(13, 3, C.cat(.5, 0, 0)); P.set(16, 3, C.cat(.5, 0, 0)); P.rect(14, 6, 1, 1, INK); P.rect(16, 6, 1, 1, INK);
  P.rect(2, 10, 6, 1, C.cat(.4, 0, 0));
}

function h(x, y) { let k = (x * 374761393 + y * 668265263) | 0; k = (k ^ (k >>> 13)) * 1274126177; return ((k ^ (k >>> 16)) >>> 0) / 4294967296; }

// —— Pose tables ——
const SUM = {
  idle0: {}, idle1: { bob: 1 }, blink: { blink: 1 }, smile: { smile: 1 },
  w0: { step: 0 }, w1: { step: 1, bob: -1 }, w2: { step: 2 }, w3: { step: 3, bob: -1 },
  cup: { arm: 'cup', sit: 1 }, cupLook: { arm: 'cup', sit: 1, look: 1 }, phone: { arm: 'phone', sit: 1, look: 1 }, idea: { arm: 'phone', sit: 1, smile: 1 },
  sitType: { arm: 'type', sit: 1 }, sitType1: { arm: 'type', sit: 1, k: 1 },
  lift: { arm: 'lift' }, lift1: { arm: 'lift', bob: -1 }, liftSmile: { arm: 'lift', smile: 1 },
  pull0: { arm: 'point' }, pull: { arm: 'pull' }, pullDown: { arm: 'pull', bob: 1 },
  stretch: { arm: 'stretch', smile: 1 }, point: { arm: 'point', smile: 1 },
};
const SUMB = { back: {}, back1: { bob: 1 } };
const BOT = {
  n0: {}, n1: { bob: 1 }, blink: { eyes: 'blink' }, cover: { eyes: 'squint' }, cover1: { eyes: 'squint', bob: 1 }, wait: { eyes: 'wide', sparks: 1 },
  happy: { eyes: 'happy' }, cheer: { eyes: 'happy', sparks: 1, bob: -1 }, worry: { eyes: 'small', look: -.4 }, bonk: { eyes: 'squint', sparks: 1 }, wide: { eyes: 'wide' },
  lookL: { look: -1 }, lookR: { look: 1 }, talk: { sparks: 1 },
};
const OWN = {
  idle0: {}, idle1: { bob: 1 }, blink: { blink: 1 }, tired: { tired: 1 }, tired1: { tired: 1, bob: 1 },
  pen: { arm: 'pen', tired: 1 }, pen1: { arm: 'pen', tired: 1, bob: 1 },
  w0: { step: 0, arm: 'phone' }, w1: { step: 1, arm: 'phone', bob: -1 }, w2: { step: 2, arm: 'phone' }, w3: { step: 3, arm: 'phone', bob: -1 },
  phone: { arm: 'phone' }, head: { arm: 'head' }, tap: { arm: 'tap', smile: 1 }, joy: { arm: 'joy', smile: 1 }, smile: { arm: 'phone', smile: 1 },
};
const GUESTS = [   // Arjun, Meera, Raghu (from the side-character sheet)
  { shirt: ['#1a3022', '#284a32', '#3a6446'], hair: ['#0a0a0e', '#1c1612', '#30261e'], skin: ['#7a4a32', '#a8704e', '#d09470', '#eab490'], curly: 1, hood: 1 },
  { shirt: ['#8a5e14', '#c08a24', '#e0b040'], hair: ['#100a08', '#24160e', '#3a2618'], skin: ['#7a4a30', '#a87250', '#d29a72', '#ecbc94'], long: 1, flower: 1 },
  { shirt: ['#9c8e74', '#c8bb9e', '#e6dac2'], hair: ['#0a0a0e', '#1a1410', '#2c221a'], skin: ['#6e4029', '#9a6444', '#c88a62', '#e0aa82'], curly: 1, beard: 1, apron: 1 },
];

// —— Atlas + character object ——
function atlas(table, draw, FW, FH, ol = .3) {
  const names = Object.keys(table), n = names.length, P = new PX(FW * n, FH), E = new PX(FW * n, FH);
  names.forEach((k, i) => {
    const p1 = new PX(FW, FH), e1 = new PX(FW, FH); draw(p1, e1, table[k]); p1.outline(ol);
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const c = p1.get(x, y); if (c) P.set(i * FW + x, y, c); const e = e1.get(x, y); if (e) E.set(i * FW + x, y, e); }
  });
  const tex = texOf(P.done()), em = texOf(E.done()); tex.repeat.set(1 / n, 1); em.repeat.set(1 / n, 1);
  return { tex, em, names, n, canvas: P.c, FW, FH };
}
const KINDS = {
  sumanth: () => atlas(SUM, drawSumanth, 40, 56),
  sumanthBack: () => atlas(SUMB, drawSumanthBack, 40, 56),
  bot: () => atlas(BOT, drawBot, 32, 32, .08),
  owner: () => atlas(OWN, drawOwner, 40, 56),
  guest0: () => atlas({ g: GUESTS[0], off: { ...GUESTS[0], lit: 0 } }, drawGuest, 40, 56),
  guest1: () => atlas({ g: GUESTS[1], off: { ...GUESTS[1], lit: 0 } }, drawGuest, 40, 56),
  guest2: () => atlas({ g: GUESTS[2], off: { ...GUESTS[2], lit: 0 } }, drawGuest, 40, 56),
  cat: () => atlas({ c0: {}, c1: { b: 1 } }, drawCat, 20, 12),
};
const _cache = {};
export function getAtlas(kind) { return _cache[kind] ?? (_cache[kind] = KINDS[kind]()); }

export function makeChar(kind, o = {}) {
  const A0 = getAtlas(kind), tex = A0.tex.clone(), em = A0.em.clone(); tex.needsUpdate = em.needsUpdate = true;
  const A = { ...A0, tex, em };
  const mesh = billboard(tex, A.FW * SPX, A.FH * SPX, { em, emCol: o.emCol ?? '#ffffff', emI: o.emI ?? 2 });
  const root = new THREE.Group(); root.add(mesh); root.userData.char = kind;
  if (o.blob !== false) { const sh = blob(o.blobR ?? .4, .5); sh.position.y = .015; root.add(sh); root.userData.blob = sh; }
  return {
    root, mesh, atlas: A,
    frame(name) { const i = A.names.indexOf(name); if (i < 0) throw new Error(kind + ' frame ' + name); tex.offset.x = em.offset.x = i / A.n; },
    face(cam, flip = false) { const p = new THREE.Vector3(); root.updateMatrixWorld(true); root.getWorldPosition(p); root.rotation.y = Math.atan2(cam.position.x - p.x, cam.position.z - p.z) - (root.parent?.rotation?.y ?? 0); mesh.scale.x = flip ? -1 : 1; },
  };
}
// Helpers for stepped animation
export const step = (t, fps, frames) => frames[Math.floor(t * fps) % frames.length];
export const idle = (t, a = 'idle0', b = 'idle1', blinkF = 'blink', seed = 0) => { const k = (t + seed) % 4.1; return k < .14 ? blinkF : (Math.floor((t + seed) * 1.5) % 2 ? b : a); };
export { SUM, BOT, OWN };
