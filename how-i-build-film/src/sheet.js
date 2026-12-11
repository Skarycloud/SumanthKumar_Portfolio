import { getAtlas } from './chars.js';

const c = document.getElementById('ov'), g = c.getContext('2d'); g.imageSmoothingEnabled = false;
const rows = [['sumanth', 3], ['sumanthBack', 3], ['owner', 3], ['bot', 5], ['guest0', 3], ['guest1', 3], ['guest2', 3], ['cat', 5]];
function draw() {
  g.fillStyle = '#1b1d26'; g.fillRect(0, 0, 1920, 1080);
  // palette swatch backgrounds: sky blue (portrait), night, café gold
  const bgs = ['#2a6ad8', '#101830', '#c8a060'];
  let y = 60, x0 = 40; g.font = '500 30px Cinzel'; g.fillStyle = '#e2c989'; g.fillText('ONE CLICK · MODEL SHEET', 40, 40);
  let x = x0;
  for (const [k, s] of rows) {
    const A = getAtlas(k), cv = A.canvas, fw = A.FW, fh = A.FH, w = fw * s, hgt = fh * s;
    if (x > x0 && x + Math.min(A.n, 4) * (w + 4) > 1910) { x = x0; y += 56 * 3 + 50; }
    g.font = '600 22px "Cormorant Garamond"'; g.fillStyle = '#cfc6b2'; g.fillText(k, x, y + 18);
    for (let i = 0; i < A.n; i++) {
      if (x + w > 1910) { x = x0; y += 56 * 3 + 50; }
      g.fillStyle = bgs[i % 3]; g.fillRect(x, y + 24, w, hgt);
      g.drawImage(cv, i * fw, 0, fw, fh, x, y + 24, w, hgt);
      g.font = '500 14px "Cormorant Garamond"'; g.fillStyle = '#ddd'; g.fillText(A.names[i], x + 2, y + 24 + hgt + 14);
      x += w + 4;
    }
    x += 26;
  }
}
export function sheetMode(){ draw(); window.DUR = 1; window.render = () => draw(); window.READY = true; }
