// One Click: shots and key event times (seconds). Locked to TREATMENT.md §5–7. Grid: 96 BPM, bar = 2.5 s.
// Story time runs 0–150; S2-K1's introduction (the "hello" shot, story time -OFF..0) is played mid-film, at story INS (after the title).
// FT: story → film time; ST: film → story time.
import { OFF, INS } from './timeline.js';
export { OFF, INS };
export const FT = s => s < 0 ? INS + OFF + s : (s < INS ? s : s + OFF);
export const ST = f => f < INS ? f : (f < INS + OFF ? f - INS - OFF : f - OFF);
export const DUR = 150;
export const BAR = 2.5, BEAT = .625;
// set: which diorama renders the shot
export const SHOTS = [
  { id: 'hello', set: 'coast', a: -OFF, b: 0 },
  { id: 'dive', set: 'coast', a: 0, b: 2.5 },
  { id: 'insert', set: 'studio', a: 2.5, b: 5 },
  { id: 'ots', set: 'studio', a: 5, b: 12.5 },
  { id: 'wait', set: 'studio', a: 12.5, b: 15.5 },
  { id: 'rewind', set: 'coast', a: 15.5, b: 17.5 },
  { id: 'seafront', set: 'coast', a: 17.5, b: INS },
  { id: 'street', set: 'coast', a: INS, b: 28.75 },
  { id: 'cafe', set: 'cafe', a: 28.75, b: 36.25 },
  { id: 'idea', set: 'cafe', a: 36.25, b: 42.5 },
  { id: 'desk', set: 'town', a: 42.5, b: 47.5 },
  { id: 'rise', set: 'town', a: 47.5, b: 58.75 },
  { id: 'colour', set: 'town', a: 58.75, b: 66.25 },
  { id: 'tester', set: 'town', a: 66.25, b: 71.25 },
  { id: 'turn', set: 'town', a: 71.25, b: 78.75 },
  { id: 'fix', set: 'town', a: 78.75, b: 87.5 },
  { id: 'push', set: 'studio', a: 87.5, b: 89.4 },
  { id: 'engine', set: 'engine', a: 89.4, b: 95 },
  { id: 'lever', set: 'engine', a: 95, b: 97.5 },
  { id: 'phones', set: 'cafe', a: 97.5, b: 101.25 },
  { id: 'lamps', set: 'engine', a: 101.25, b: 107.5 },
  { id: 'ots2', set: 'studio', a: 107.5, b: 112.5 },
  { id: 'launch', set: 'coast', a: 112.5, b: 123.75 },
  { id: 'cafe2', set: 'cafe', a: 123.75, b: 131.25 },
  { id: 'map', set: 'coast', a: 131.25, b: 137.5 },
  { id: 'end', set: 'studio', a: 137.5, b: 150 },
];
export const T = {
  hello0: -OFF, hi: -OFF + 1.0, card: [-OFF + 1.4, -OFF + 5.0], turn: -OFF + 4.75, look: -OFF + 7.0,   // on the words of L00
  flash: .3, rain0: 0,
  freeze: 12.5, rew0: 13.75, rew1: 17.5,
  title0: 17.5, title1: 21.5,
  bell1: 28.2, dlg1: [29.4, 36.0], topple: 31.9, idea: 38.0,
  ch1: [42.5, 46.5], paper: [47.5, 51.25], move1: 55.0,
  ch2: [58.75, 62.75], wave: [58.9, 63.5],
  silence1: [71.25, 78.75], dlg2: [71.9, 76.1], drain: [71.4, 73.2],
  lift: [78.75, 81.25], flood: 81.25, dlg3: [81.5, 84.4],
  ch3: [88.75, 92.75], through: 89.4,
  pull: 95.3, flip: 97.5, bonk: 105.6,
  silence2: [107.5, 112.5], click: 112.5, pops: [114, 122], dawn: [115, 124],
  bell2: 124.0, beep: 143.6, end0: 144.0, end1: 149.0,
};
// Owner's dialogue boxes (typed, unvoiced): typed at 28 cps, then held
export const DLG = [
  { id: 'o1', who: 'Owner', t: T.dlg1[0], t1: T.dlg1[1], text: 'Prices changed. Again. Reprint all of them… again?' },
  { id: 'o2', who: 'Owner', t: T.dlg2[0], t1: T.dlg2[1], text: '…Where do I change a price?' },
  { id: 'o3', who: 'Owner', t: T.dlg3[0], t1: T.dlg3[1], text: 'Oh! That’s it?' },
];
export const CHAPTERS = [
  { n: 'I', name: 'SKETCH', t: T.ch1[0], t1: T.ch1[1] },
  { n: 'II', name: 'DESIGN', t: T.ch2[0], t1: T.ch2[1] },
  { n: 'III', name: 'BUILD', t: T.ch3[0], t1: T.ch3[1] },
];
export const shotAt = t => SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
