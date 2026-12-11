// 2D overlay: subtitles, owner dialogue boxes, chapter cards, title, end card, flashes; TEXTS for readcheck
import { T, DLG, CHAPTERS } from './story.js';
import { SUBS } from './timeline.js';

const cv = document.getElementById('ov'), g = cv.getContext('2d');
const W = 1920, H = 1080;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const GOLD = '#e2c989';
let texts = [];

export async function overlayReady() {
  await Promise.all(['500 40px Cinzel', '700 40px Cinzel', 'italic 500 40px "Cormorant Garamond"', '600 40px "Cormorant Garamond"', '500 40px "Cormorant Garamond"'].map(f => document.fonts.load(f)));
}
function ornament(cx, y, w, a) {
  g.save(); g.globalAlpha = a; g.fillStyle = GOLD; g.lineWidth = 1.5;
  for (const s of [-1, 1]) {
    const gr = g.createLinearGradient(cx, 0, cx + s * w, 0); gr.addColorStop(0, 'rgba(226,201,137,1)'); gr.addColorStop(1, 'rgba(226,201,137,0)');
    g.strokeStyle = gr; g.beginPath(); g.moveTo(cx + s * 16, y); g.lineTo(cx + s * w, y); g.stroke(); g.beginPath(); g.arc(cx + s * 26, y, 2.5, 0, 7); g.fill();
  }
  g.strokeStyle = GOLD; g.beginPath(); g.moveTo(cx, y - 8); g.lineTo(cx + 8, y); g.lineTo(cx, y + 8); g.lineTo(cx - 8, y); g.closePath(); g.stroke();
  g.beginPath(); g.moveTo(cx, y - 3.5); g.lineTo(cx + 3.5, y); g.lineTo(cx, y + 3.5); g.lineTo(cx - 3.5, y); g.closePath(); g.fill(); g.restore();
}
function spaced(text, x, y, sp, align = 'center') {
  const ws = [...text].map(c => g.measureText(c).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
  let cx = align === 'center' ? x - tot / 2 : x; const ta = g.textAlign; g.textAlign = 'center';
  [...text].forEach((c, i) => { g.fillText(c, cx + ws[i] / 2, y); cx += ws[i] + sp; }); g.textAlign = ta; return tot;
}
function glowText(fn, col, blur) { g.save(); g.shadowColor = col; g.shadowBlur = blur; fn(); g.restore(); fn(); }
function wrap(text, maxW) { const words = text.split(' '), lines = []; let cur = ''; for (const w of words) { const n = cur ? cur + ' ' + w : w; if (g.measureText(n).width > maxW && cur) { lines.push(cur); cur = w; } else cur = n; } if (cur) lines.push(cur); return lines; }

// —— Narration subtitles (italic serif, low, soft band) ——
function subtitles(t) {
  SUBS.forEach((s, i) => {
    const nx = SUBS[i + 1], t1 = nx && nx.t0 < s.t1 ? nx.t0 : s.t1, fo = t1 < s.t1 ? .1 : .25;   // an interruption cuts the card short
    const a = ss(seg(t, s.t0, s.t0 + .2)) * (1 - ss(seg(t, t1 - fo, t1)));
    if (a <= 0) return;
    g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = 'italic 500 50px "Cormorant Garamond"';
    const lines = wrap(s.text, 1250), lh = 58, y0 = H - 82 - (lines.length - 1) * lh, tw = Math.max(...lines.map(l => g.measureText(l).width));
    const sh = g.createLinearGradient(0, y0 - 70, 0, H - 40); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(.45, 'rgba(0,0,0,.4)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = sh; g.fillRect(W / 2 - tw / 2 - 170, y0 - 70, tw + 340, H - 40 - (y0 - 70));
    g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 10; g.shadowOffsetY = 2; g.fillStyle = '#f6f0e2';
    lines.forEach((l, i) => g.fillText(l, W / 2, y0 + i * lh));
    g.restore();
  });
}

// —— Owner's dialogue box: upper third, typewriter at 28 cps, chime on entry ——
function dialog(t, v) {
  const a = ss(seg(t, v.t, v.t + .3)) * (1 - ss(seg(t, v.t1 - .3, v.t1)));
  if (a <= 0) return;
  const bw = 1060, bh = 150, x = (W - bw) / 2, y = 96 - (1 - a) * 12;
  g.save(); g.globalAlpha = a;
  const bgr = g.createLinearGradient(0, y, 0, y + bh); bgr.addColorStop(0, 'rgba(16,20,36,.88)'); bgr.addColorStop(1, 'rgba(6,8,18,.92)');
  g.fillStyle = bgr; g.fillRect(x, y, bw, bh);
  g.strokeStyle = 'rgba(214,190,130,.9)'; g.lineWidth = 2; g.strokeRect(x + .5, y + .5, bw - 1, bh - 1);
  g.strokeStyle = 'rgba(214,190,130,.35)'; g.lineWidth = 1; g.strokeRect(x + 7.5, y + 7.5, bw - 15, bh - 15);
  for (const [cx, cy] of [[x, y], [x + bw, y], [x, y + bh], [x + bw, y + bh]]) { g.fillStyle = GOLD; g.beginPath(); g.moveTo(cx, cy - 7); g.lineTo(cx + 7, cy); g.lineTo(cx, cy + 7); g.lineTo(cx - 7, cy); g.fill(); }
  g.font = '600 32px "Cormorant Garamond"'; const nw = g.measureText(v.who).width + 52;
  g.fillStyle = 'rgba(10,12,24,.96)'; g.fillRect(x + 36, y - 24, nw, 46); g.strokeStyle = 'rgba(214,190,130,.9)'; g.lineWidth = 1.5; g.strokeRect(x + 36.5, y - 23.5, nw - 1, 45);
  g.fillStyle = '#e8d5a4'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(v.who, x + 62, y - 1);
  g.font = '500 46px "Cormorant Garamond"'; g.fillStyle = '#f4efe4';
  const n = v.text.length, shown = Math.floor(clamp((t - v.t - .15) * 28, 0, n));
  const lines = wrap(v.text, bw - 150); let k = shown;
  lines.forEach((L, i) => { const s = L.slice(0, Math.max(0, k)); k -= L.length + 1; g.fillText(s, x + 66, y + 76 + i * 56); });
  if (shown >= n && Math.floor(t * 2.5) % 2 === 0) { g.fillStyle = GOLD; const tx = x + bw - 52, ty = y + bh - 30; g.beginPath(); g.moveTo(tx - 9, ty - 5); g.lineTo(tx + 9, ty - 5); g.lineTo(tx, ty + 6); g.fill(); }
  g.restore();
  texts.push({ id: v.id, text: v.text, x0: x, y0: y - 24, x1: x + bw, y1: y + bh });
}

// —— Chapter card: inset upper-left, gold rules, a light sweep ——
function chapter(t, c) {
  const a = ss(seg(t, c.t, c.t + .45)) * (1 - ss(seg(t, c.t1 - .45, c.t1)));
  if (a <= 0) return;
  const x = 96, y = 96;
  g.save(); g.globalAlpha = a;
  const bg = g.createLinearGradient(x - 40, 0, x + 620, 0); bg.addColorStop(0, 'rgba(6,8,16,.62)'); bg.addColorStop(1, 'rgba(6,8,16,0)');
  g.fillStyle = bg; g.fillRect(x - 40, y - 10, 660, 150);
  g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#d8c28e'; g.font = '500 26px Cinzel';
  spaced('CHAPTER  ' + c.n, x, y + 22, 8, 'left');
  const gr = g.createLinearGradient(x, 0, x + 520, 0); gr.addColorStop(0, 'rgba(226,201,137,1)'); gr.addColorStop(1, 'rgba(226,201,137,0)');
  g.fillStyle = gr; g.fillRect(x, y + 44, 520 * ss(seg(t, c.t, c.t + .8)), 2); g.fillRect(x, y + 128, 520 * ss(seg(t, c.t + .2, c.t + 1)), 1);
  g.font = '700 70px Cinzel'; const tg = g.createLinearGradient(0, y + 56, 0, y + 120); tg.addColorStop(0, '#fff3cf'); tg.addColorStop(.6, '#e2c27c'); tg.addColorStop(1, '#a8803e'); g.fillStyle = tg;
  const tw = spaced(c.name, x, y + 88, 12, 'left');
  // light sweep across the word
  const u = seg(t, c.t + .2, c.t + 1.1); if (u > 0 && u < 1) { g.globalCompositeOperation = 'lighter'; const sx = x + u * (tw + 200) - 100, sg = g.createLinearGradient(sx - 60, 0, sx + 60, 0); sg.addColorStop(0, 'rgba(255,240,200,0)'); sg.addColorStop(.5, 'rgba(255,240,200,.55)'); sg.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = sg; g.fillRect(sx - 60, y + 50, 120, 76); }
  g.restore();
  texts.push({ id: 'ch' + c.n, text: 'CHAPTER ' + c.n + ' ' + c.name, x0: x, y0: y, x1: x + 560, y1: y + 130 });
}

// —— Name card: S2-K1 introduces itself (same language as the chapter cards) ——
function nameCard(t) {
  const [t0, t1] = T.card, a = ss(seg(t, t0, t0 + .45)) * (1 - ss(seg(t, t1 - .45, t1)));
  if (a <= 0) return;
  const x = 96, y = 96;
  g.save(); g.globalAlpha = a;
  const bg = g.createLinearGradient(x - 40, 0, x + 640, 0); bg.addColorStop(0, 'rgba(6,8,16,.62)'); bg.addColorStop(1, 'rgba(6,8,16,0)');
  g.fillStyle = bg; g.fillRect(x - 40, y - 10, 680, 196);
  g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#d8c28e'; g.font = '500 26px Cinzel';
  spaced('YOUR  GUIDE', x, y + 22, 8, 'left');
  const gr = g.createLinearGradient(x, 0, x + 520, 0); gr.addColorStop(0, 'rgba(226,201,137,1)'); gr.addColorStop(1, 'rgba(226,201,137,0)');
  g.fillStyle = gr; g.fillRect(x, y + 44, 520 * ss(seg(t, t0, t0 + .8)), 2);
  g.font = '700 70px Cinzel'; const tg = g.createLinearGradient(0, y + 56, 0, y + 120); tg.addColorStop(0, '#fff3cf'); tg.addColorStop(.6, '#e2c27c'); tg.addColorStop(1, '#a8803e'); g.fillStyle = tg;
  spaced('S2-K1', x, y + 88, 12, 'left');
  g.globalAlpha = a * ss(seg(t, t0 + .4, t0 + 1.0)); g.font = 'italic 500 44px "Cormorant Garamond"'; g.fillStyle = '#f2e8d2';
  g.fillText('Sumanth’s assistant', x, y + 152);
  g.restore();
  texts.push({ id: 'name_s2k1', text: 'YOUR GUIDE S2-K1 Sumanth’s assistant', x0: x, y0: y, x1: x + 560, y1: y + 176 });
}

// —— Title card ——
function title(t) {
  const a = ss(seg(t, T.title0, T.title0 + .9)), out = 1 - ss(seg(t, T.title1 - .5, T.title1));
  if (a * out <= 0) return;
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  const vg = g.createRadialGradient(W / 2, 470, 80, W / 2, 470, 700); vg.addColorStop(0, 'rgba(10,8,20,.45)'); vg.addColorStop(1, 'rgba(10,8,20,0)');
  g.globalAlpha = a * out; g.fillStyle = vg; g.fillRect(0, 0, W, H);
  g.font = '700 124px Cinzel'; const gr = g.createLinearGradient(0, 400, 0, 520); gr.addColorStop(0, '#fff6dc'); gr.addColorStop(.55, '#ecca86'); gr.addColorStop(1, '#b08844');
  g.fillStyle = gr; glowText(() => spaced('ONE CLICK', W / 2, 452, 18), 'rgba(255,200,120,.6)', 44);
  ornament(W / 2, 536, 340 * (.3 + .7 * a), a * out);
  g.globalAlpha = ss(seg(t, T.title0 + .7, T.title0 + 1.5)) * out; g.font = 'italic 500 52px "Cormorant Garamond"'; g.fillStyle = '#f6eedc';
  glowText(() => g.fillText('From an idea to people’s phones', W / 2, 604), 'rgba(0,0,0,.7)', 12);
  g.restore();
  texts.push({ id: 'title', text: 'ONE CLICK From an idea to people’s phones', x0: 560, y0: 380, x1: 1360, y1: 640 });
}

// —— End card ——
function endCard(t) {
  const a = ss(seg(t, T.end0, T.end0 + 1)), out = 1 - ss(seg(t, 149.3, 150));
  if (a <= 0) return;
  g.save(); g.globalAlpha = a * .62; g.fillStyle = '#04050a'; g.fillRect(0, 0, W, H);
  g.globalAlpha = a * out; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '700 104px Cinzel'; const gr = g.createLinearGradient(0, 420, 0, 520); gr.addColorStop(0, '#fff6dc'); gr.addColorStop(.55, '#ecca86'); gr.addColorStop(1, '#b08844');
  g.fillStyle = gr; glowText(() => spaced('SUMANTH KUMAR', W / 2, 470, 14), 'rgba(255,200,120,.5)', 40);
  ornament(W / 2, 548, 380 * (.3 + .7 * a), a * out);
  g.globalAlpha = ss(seg(t, T.end0 + .6, T.end0 + 1.5)) * out; g.font = 'italic 500 50px "Cormorant Garamond"'; g.fillStyle = '#f6eedc';
  g.fillText('Sketch  ·  Design  ·  Build  ·  Launch', W / 2, 618);
  g.restore();
  texts.push({ id: 'end', text: 'SUMANTH KUMAR Sketch · Design · Build · Launch', x0: 480, y0: 400, x1: 1440, y1: 660 });
}

// —— Flashes (lightning, the freeze, the through-screen pass) and fades ——
const FLASH = [[T.flash, '#e8f0ff', .03, .22, .4], [15.5, '#ffffff', .25, .55, 1], [T.through, '#bff4ee', .35, .45, 1], [T.click + .02, '#fff4dc', .02, .5, .35]];
const FADE = [[0, 0, .9], [28.75, .2, .3], [42.5, .25, .35], [107.5, .25, .3], [123.75, .2, .3], [131.25, .2, .3], [137.5, .25, .35]];
function flashes(t) {
  let a = 0;
  for (const [c, o, i] of FADE) { if (t < c && t > c - o) a = Math.max(a, ss((t - (c - o)) / o)); if (t >= c && t < c + i) a = Math.max(a, 1 - ss((t - c) / i)); }
  a = Math.max(a, ss(seg(t, 149.3, 150)));
  if (a > 0) { g.fillStyle = `rgba(0,0,0,${a})`; g.fillRect(0, 0, W, H); }
  for (const [c, col, up, down, k] of FLASH) { const f = t < c ? ss(seg(t, c - up, c)) : 1 - ss(seg(t, c, c + down)); if (f > 0) { g.globalAlpha = f * k; g.fillStyle = col; g.fillRect(0, 0, W, H); g.globalAlpha = 1; } }
}

// in-world label drawn by a set (screen-space), e.g. landmark names in the map pass
export const LABELS = [];
// in-world text drawn into the 3D scene (notes, price tags): sets push {id, text, x0, y0, x1, y1} each frame for readcheck
export const NOTES = [];
function labels() {
  for (const L of LABELS) {
    g.save(); g.globalAlpha = L.a; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 40px "Cormorant Garamond"';
    const w = g.measureText(L.text).width + 48; g.fillStyle = 'rgba(8,10,20,.78)'; g.fillRect(L.x - w / 2, L.y - 26, w, 48);
    g.strokeStyle = 'rgba(214,190,130,.85)'; g.lineWidth = 1.5; g.strokeRect(L.x - w / 2 + .5, L.y - 25.5, w - 1, 47);
    g.fillStyle = '#f2e6c4'; g.fillText(L.text, L.x, L.y); g.restore();
    if (L.a > .99) texts.push({ id: 'lb_' + L.text, text: L.text, x0: L.x - w / 2, y0: L.y - 26, x1: L.x + w / 2, y1: L.y + 22, pass: L.pass });
  }
  LABELS.length = 0;
  for (const n of NOTES) texts.push(n); NOTES.length = 0;
}

export function drawOverlay(t) {
  g.clearRect(0, 0, W, H); texts = [];
  labels();
  for (const c of CHAPTERS) chapter(t, c);
  nameCard(t);
  for (const v of DLG) dialog(t, v);
  title(t); endCard(t);
  subtitles(t);
  flashes(t);
}
export const overlayTexts = () => texts;
