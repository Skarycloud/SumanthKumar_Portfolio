// Foley events (exported by core/render/events.mjs → events.json → mix.py). Music lives in the score, not here.
import { T } from './story.js';
const E = [];
const ev = (t, id, o = {}) => E.push({ t: +t.toFixed(3), id, ...o });
// S2-K1's introduction (story time is negative here)
ev(T.hello0 + .3, 'hover', { g: .5 }); ev(T.hi + .1, 'hi'); ev(T.turn, 'hover', { g: .6 });
// Act 0
ev(T.flash, 'thunder', { g: 1 }); ev(8.4, 'thunder', { g: .45 });
ev(5.9, 'hover'); ev(7.3, 'squeak'); ev(10.6, 'mouse'); ev(T.freeze, 'pop'); ev(T.freeze + .05, 'freeze'); ev(T.rew0, 'rewind');
// Act 1
ev(T.bell1, 'bell'); ev(29.0, 'pen'); ev(30.4, 'printer'); ev(T.topple, 'topple'); ev(37.0, 'sip'); ev(T.idea, 'idea'); ev(39.1, 'paper'); ev(39.7, 'paper');
// Sketch
ev(43.4, 'pencil'); ev(45.3, 'string'); ev(46.2, 'string'); ev(T.paper[0], 'rise'); ev(T.move1 - .5, 'lift'); ev(T.move1 + .6, 'thunk');
// Design
ev(T.wave[0], 'shimmer'); for (let i = 0; i < 6; i++) ev(66.6 + i * .52, 'step', { s: 'stone', g: .7 });
// The turn
for (let i = 0; i < 7; i++) ev(71.6 + i * .6, 'step', { s: 'stone', g: .55 - i * .05 });
ev(72.6, 'flicker'); ev(T.lift[0], 'lift'); ev(80.6, 'thunk'); ev(81.0, 'tap'); ev(T.flood, 'strum'); ev(81.9, 'cheer');
// Build
ev(88.6, 'whoosh'); ev(T.pull, 'lever'); ev(T.flip + .25, 'ping'); ev(T.flip + .32, 'ping', { p: 1.12 }); ev(T.flip + .39, 'ping', { p: 1.26 });
for (let i = 0; i < 7; i++) ev(101.9 + i * .42, 'lampbell', { p: 1 + i * .06 });
ev(104.9, 'buzz'); ev(T.bonk, 'bonk'); ev(T.bonk + .25, 'lampbell', { p: 1.5 });
// One click
ev(111.7, 'mouse'); ev(T.click, 'click');
for (let i = 0; i < 16; i++) ev(T.pops[0] + i * .5, 'pop_light', { p: i });
ev(T.bell2, 'bell'); ev(127.0, 'tap');
// Coda
ev(139.3, 'cloth'); ev(141.2, 'chime'); ev(T.beep, 'beep');
// owner's dialogue boxes
for (const t of [T.dlg1[0], T.dlg2[0], T.dlg3[0]]) ev(t, 'dlg');
export const EVENTS = E.sort((a, b) => a.t - b.t);
