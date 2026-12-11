"""Original score for One Click: a small folk band in D pentatonic, 96 BPM (bar = 2.5 s).
Flute (the motif A-B-D'-A), plucked nylon arpeggios, a soft reed-organ pad, hand drum / conga / shaker, pizzicato bass,
a sitar-like buzzed strum at the flood, and a square-wave chiptune voice for S2-K1. Follows TREATMENT.md §8 (cue map).
Run from the library root:  .venv/Scripts/python.exe <project>/tools/score.py   →  <project>/music/score.wav
"""
import os, sys
sys.path.insert(0, '.')
import numpy as np, soundfile as sf
from core.audio import sampler as S, pluck as P
from core.audio.sfx import SR, add, limit, t_, env_exp, lp

D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DUR = 150.0; N = int(DUR * SR); BAR = 2.5; Q = .625; E8 = Q / 2
S.seed(7); rng = np.random.default_rng(7)
EV = []          # sampler events
buf = np.zeros((N, 2))   # plucks, chip, specials
def ev(t, inst, pitch, dur, vel, pan=0, **k): EV.append(dict(t=t, inst=inst, pitch=pitch, dur=dur, vel=vel, pan=pan, **k))

CH = {  # chord tones for arpeggio (8 eighths), pad, bass root
  'D':  (['D3', 'A3', 'D4', 'F#4', 'A4', 'F#4', 'D4', 'A3'], ['D4', 'F#4', 'A4'], 'D2'),
  'Bm': (['B2', 'F#3', 'B3', 'D4', 'F#4', 'D4', 'B3', 'F#3'], ['D4', 'F#4', 'B4'], 'B1'),
  'G':  (['G2', 'D3', 'G3', 'B3', 'D4', 'B3', 'G3', 'D3'], ['D4', 'G4', 'B4'], 'G1'),
  'A':  (['A2', 'E3', 'A3', 'C#4', 'E4', 'C#4', 'A3', 'E3'], ['C#4', 'E4', 'A4'], 'A1'),
  'Em': (['E3', 'B3', 'E4', 'G4', 'B4', 'G4', 'E4', 'B3'], ['E4', 'G4', 'B4'], 'E2'),
}
def arp(t0, t1, ch, vel=.42, pan=-.25):
    notes = CH[ch][0]; k = 0; t = t0
    while t < t1 - 1e-6:
        add(buf, P.pluck('nylon_guitar', notes[k % 8], 1.4, vel * (1 if k % 4 == 0 else .82)), t, .55, pan); k += 1; t += E8
def pad(t0, t1, ch, vel=.2, inst='organ_soft'):
    for p in CH[ch][1]: ev(t0, inst, p, t1 - t0, vel, .15, attack=.25)
def bass(t0, t1, ch, vel=.55, every=BAR / 2):
    t = t0
    while t < t1 - 1e-6: ev(t, 'contrabass_pizz', S.name(S.midi(CH[ch][2]) + 12), 1.0, vel, 0); t += every
def prog(t0, seq):   # seq: [(chord, bars), ...] → returns the end time and a list of (t0, t1, chord)
    out = []; t = t0
    for c, b in seq: out.append((t, t + b * BAR, c)); t += b * BAR
    return out
def flute(notes, t0, vel=.5, pan=.2, inst='flute'):
    t = t0
    for p, beats in notes:
        if p: ev(t, inst, p, beats * Q * .96, vel, pan, attack=.04)
        t += beats * Q
    return t
def drums(t0, t1, kind='hand', vel=.5):
    t = t0; i = 0
    while t < t1 - 1e-6:
        b = i % 8   # eighths in a bar
        if kind in ('hand', 'groove'):
            if b in (0, 4): ev(t, 'frame_drum', 'large', None, vel * .9, -.1)
            if b in (2, 6): ev(t, 'frame_drum', 'small', None, vel * .6, .15)
            ev(t, 'shaker', 'down' if b % 2 == 0 else 'up', None, vel * (.45 if b % 2 == 0 else .3), .35)
        if kind == 'groove':   # tabla-like conga figure on top
            pat = {0: ('tumba', .8), 1: ('muted', .4), 3: ('conga', .6), 4: ('tumba', .5), 5: ('quinto', .55), 6: ('muted', .4), 7: ('quinto', .5)}
            if b in pat: ev(t, 'conga', pat[b][0], None, vel * pat[b][1], -.3)
        t += E8; i += 1
def square(f, d, duty=.25, v=1.0):
    tt = t_(d); ph = (tt * f) % 1; x = np.where(ph < duty, 1.0, -1.0) * v
    return lp(x * env_exp(d, d * .45) * np.minimum(1, tt / .004), 6000)
def chip(notes, t0, step=E8 / 2, vel=.05, pan=.3):
    t = t0
    for p in notes:
        if p: add(buf, square(S.hz(p), step * 1.6), t, vel, pan)
        t += step
def addst(b, x, at, g=1.0):
    s = int(round(at * SR)); e = min(len(b), s + len(x)); b[s:e] += x[:e - s] * g
def heartbeat(t, v):
    ev(t, 'frame_drum', 'large_muted', None, v, 0); ev(t + .24, 'frame_drum', 'large_muted', None, v * .6, 0)

# ===== Hook 0–12.5: launch night. A piano ostinato in B minor (Bm–G–D–A–Bm), one bar each, building bar by bar:
# low strings, then a spiccato cello pulse, high violins, timpani, and a tremolo crescendo cut dead on "Wait!" at 12.5 =====
HK = [('Bm', ['B2', 'F#3', 'B3', 'D4'], 'D5'), ('G', ['G2', 'D3', 'G3', 'B3'], 'B4'), ('D', ['D2', 'A2', 'D3', 'F#3'], 'A4'),
      ('A', ['A2', 'E3', 'A3', 'C#4'], 'C#5'), ('Bm', ['B2', 'F#3', 'B3', 'D4'], 'D5')]
PAT = [0, 1, 2, 3, 2, 1, 2, 3]
for i, (c, ns, top) in enumerate(HK):
    t0 = i * BAR; g = i / 4
    for k in range(8): ev(t0 + k * E8, 'piano', ns[PAT[k]], E8 * 2.2, .26 + .14 * g + (.06 if k % 4 == 0 else 0), -.15)
    ev(t0, 'cellos', ns[0], BAR - .02, .2 + .2 * g, -.25, attack=.5); ev(t0, 'contrabass', ns[0], BAR - .02, .12 + .2 * g, -.1, attack=.6)
    if i >= 1: ev(t0, 'violas', ns[2], BAR - .02, .12 + .18 * g, .25, attack=.7)
    if i >= 2:
        for k in range(8): ev(t0 + k * E8, 'cellos_spic', ns[1], E8, .28 + .2 * g + (.08 if k % 2 == 0 else 0), -.05)
        ev(t0, 'violins', top, BAR - .02, .1 + .14 * g, .3, attack=.9)
    if i >= 3: ev(t0, 'timpani', 'B2' if c == 'Bm' else 'E3' if c == 'A' else 'D3', None, .35 + .2 * g, 0)
ev(4 * BAR, 'violins_trem', 'F#5', BAR, .32, .3, attack=2.2); ev(4 * BAR, 'violins_trem', 'B4', BAR, .28, -.3, attack=2.2)
ev(4 * BAR + BAR / 2, 'sus_cymbal', None, None, .22, 0)
# the theme's first four notes, high on the piano, over bars 3–4 (the cursor shakes over DEPLOY)
for k, (p, b) in enumerate([('A5', 1), ('B5', 1), ('D6', 2), ('A5', 4)]): ev(2 * BAR + sum(x for _, x in [('A5', 1), ('B5', 1), ('D6', 2), ('A5', 4)][:k]) * Q, 'piano', p, b * Q, .42, .15)
ev(4 * BAR, 'piano', 'B5', BAR, .4, .15); ev(4 * BAR, 'piano', 'F#5', BAR, .32, .1)
# ===== Title 17.5–22.5: the motif as a question (ends on B): flute over piano and harp, a soft string pad =====
flute([('A4', 1), ('B4', 1), ('D5', 2), ('B4', 3)], 17.5, .46)
pad(17.5, 22.5, 'D', .14); add(buf, P.strum('harp', ['D3', 'A3', 'D4', 'F#4'], 3, .5, spread=.05), 17.5, .5, -.2)
for k, p in enumerate(['D3', 'A3', 'E4', 'F#4', 'A4', 'F#4', 'E4', 'A3'] * 2): ev(17.5 + k * E8, 'piano', p, E8 * 3, .22 + (.05 if k % 4 == 0 else 0), -.2)
ev(17.5, 'violins', 'F#5', 5.0, .1, .3, attack=1.5); ev(17.5, 'violas', 'A4', 5.0, .1, -.1, attack=1.5)
# ===== Café 22.5–42.5 =====
for a, b, c in prog(22.5, [('D', 2), ('Bm', 2), ('G', 2), ('A', 2)]):
    arp(a, b, c, .4); pad(a, b, c, .15)
    if a >= 27.5: bass(a, b, c, .42)
chip(['A5', 'B5', 'D6', None, 'A5'], 38.0, vel=.06)   # S2-K1's idea
# ===== Sketch 42.5–58.75 =====
for a, b, c in prog(42.5, [('D', 2), ('Bm', 2), ('G', 1.5), ('A', 1)]):
    arp(a, b, c, .42); pad(a, b, c, .15); bass(a, b, c, .45)
drums(42.5, 58.75, 'hand', .42)
# ===== Design 58.75–71.25: flute melody, full pad =====
for a, b, c in prog(58.75, [('D', 2), ('Bm', 1), ('G', 1), ('A', 1)]):
    arp(a, b, c, .42); pad(a, b, c, .2); bass(a, b, c, .5)
drums(58.75, 71.25, 'hand', .48)
flute([('A4', 1), ('B4', 1), ('D5', 2), ('E5', 1), ('D5', 1), ('B4', 2), ('A4', 1), ('B4', 1), ('D5', 1), ('E5', 1), ('F#5', 2), ('E5', 1), ('D5', 1), ('B4', 2), ('A4', 2)], 58.75, .5)
# ===== Fix 78.75–87.5: a low string swell, then the band returns on 81.25 =====
ev(78.75, 'cellos', 'A2', 2.6, .5, -.2, attack=2.3); ev(78.75, 'cellos', 'E3', 2.6, .4, .2, attack=2.3); ev(78.75, 'violins', 'A4', 2.6, .25, .3, attack=2.4)
for a, b, c in prog(81.25, [('D', 1), ('G', 1), ('Em', .5)]):
    arp(a, b, c, .45); pad(a, b, c, .22); bass(a, b, c, .5)
drums(81.25, 87.5, 'hand', .5)
add(buf, P.strum('shamisen', ['D3', 'A3', 'D4', 'F#4', 'A4'], 3.0, .75, spread=.03), 81.25, .55, .1)   # the flood: a buzzed, sitar-like strum
flute([('A4', 1), ('B4', 1), ('D5', 2), ('A4', 2), ('D5', 4)], 81.25, .55)
# ===== Build 87.5–107.5: tabla-like groove, chiptune arpeggio, bass pulse, teal pad =====
for a, b, c in prog(87.5, [('Bm', 2), ('G', 2), ('D', 2), ('A', 2)]):
    pad(a, b, c, .2); bass(a, b, c, .55, every=E8 * 2)
    tones = [S.name(S.midi(p) + 24) for p in CH[c][0][:4]]
    t = a
    while t < b - 1e-6: chip([tones[int((t - a) / (E8 / 2)) % 4]], t, vel=.035, pan=.4); t += E8 / 2
drums(87.5, 107.5, 'groove', .5)
flute([('D5', 2), ('B4', 2), ('A4', 4)], 97.5, .38, inst='flute')   # the phones flip: the motif's tail, soft
# ===== Silence 107.5–112.5; a faint heartbeat returns at 110 (added after the gates) =====
# ===== Launch 112.5–125: the full theme =====
add(buf, P.strum('harp', ['D3', 'A3', 'D4', 'F#4', 'A4', 'D5'], 4, .55, spread=.06), 112.6, .55, -.2)
pad(112.5, 115.0, 'D', .18)
for a, b, c in prog(115.0, [('D', 1), ('Bm', 1), ('G', 1), ('A', 1)]):
    arp(a, b, c, .48); pad(a, b, c, .24); bass(a, b, c, .58)
drums(115.0, 125.0, 'groove', .55)
flute([('A4', 1), ('B4', 1), ('D5', 2), ('E5', 1), ('D5', 1), ('B4', 2), ('A4', 1), ('B4', 1), ('D5', 1), ('E5', 1), ('F#5', 2), ('A5', 2)], 115.0, .56)
chip(['D6', 'A5', 'B5', 'A5', 'F#5', 'A5', 'B5', 'D6'] * 4, 117.5, step=E8, vel=.03, pan=-.35)
# ===== Café return 125–132.5: thin reprise =====
for a, b, c in prog(125.0, [('D', 1), ('Bm', 1), ('G', 1)]):
    arp(a, b, c, .36, pan=-.15); pad(a, b, c, .12)
flute([('A4', 1), ('B4', 1), ('D5', 2), ('A4', 4)], 127.5, .4)
# ===== Coda 132.5–150: cadence to D at 144.0 =====
for a, b, c in prog(132.5, [('G', 1), ('A', 1), ('Bm', 1), ('G', 1)]):
    arp(a, b, c, .4); pad(a, b, c, .18); bass(a, b, c, .45)
drums(132.5, 142.5, 'hand', .38)
ev(142.5, 'organ_soft', 'C#4', 1.5, .18, .1); ev(142.5, 'organ_soft', 'E4', 1.5, .18, .1); ev(142.5, 'organ_soft', 'A4', 1.5, .18, .1)
arp(142.5, 144.0, 'A', .4)
flute([('D5', 1), ('E5', 1), ('F#5', 2), ('E5', 1), ('D5', 1), ('B4', 2), ('A4', 2.4)], 137.5, .48)
# the final chord, ringing out on the end card
for p, v in [('D3', .3), ('A3', .26), ('D4', .26), ('F#4', .24), ('A4', .22)]: ev(144.0, 'organ_soft', p, 5.6, v, 0, attack=.05)
ev(144.0, 'cellos', 'D3', 5.6, .32, -.2, attack=.3); ev(144.0, 'tubular_bells', 'D5', 5.8, .45, .2)
ev(144.0, 'flute', 'D5', 4.0, .45, .2, attack=.05)
add(buf, P.strum('harp', ['D2', 'A2', 'D3', 'F#3', 'A3', 'D4', 'F#4', 'A4'], 6, .6, spread=.07), 144.0, .6, -.1)
chip(['D6', 'F#6', 'A6', 'D7'], 144.05, step=.09, vel=.03)

# ===== render =====
mix = S.render(EV, dur=DUR) + buf
def gate(a, b, fade=.06):
    s, e = int(a * SR), int(b * SR); f = int(fade * SR)
    m = np.ones(N); m[s:e] = 0; m[max(0, s - f):s] = np.linspace(1, 0, min(f, s)); m[e:e + f] *= np.linspace(0, 1, len(m[e:e + f]))
    return m
g = gate(12.5, 13.75, .02) * gate(71.25, 78.75) * gate(107.5, 112.5)
mix *= g[:, None]
# the rewind: a swell rendered forwards, then reversed so it sucks up into 17.5
sw = S.render([dict(t=0, inst='cellos', pitch='D3', dur=.4, vel=.6, pan=-.2), dict(t=0, inst='cellos', pitch='A3', dur=.4, vel=.5, pan=.2),
               dict(t=0, inst='organ_soft', pitch='D4', dur=.4, vel=.4, pan=0), dict(t=0, inst='tubular_bells', pitch='A4', dur=3.4, vel=.6, pan=.1),
               dict(t=0, inst='sus_cymbal', pitch=None, dur=None, vel=.5, pan=0)], dur=3.75)
sw = S.room(sw, size=.6, mix=.35)[::-1] * np.linspace(.2, 1, int(3.75 * SR))[:, None] ** 2
addst(mix, sw, 13.75, .8)
for t in (110.0, 110.625, 111.25, 111.875): addst(mix, S.render([dict(t=0, inst='piano', pitch='B2', dur=.6, vel=.22, pan=-.1), dict(t=0, inst='piano', pitch='F#3', dur=.6, vel=.16, pan=-.1)], dur=1.4), t, 1.0)
mix = S.room(mix, size=.42, mix=.16)
fe = int(149.0 * SR); mix[fe:] *= np.linspace(1, 0, N - fe)[:, None] ** 1.5
mix = limit(mix, .92)
# ===== Intro (the hello shot, spliced in at story INS, after the title): S2-K1 says hello on the promenade. Bright and small:
# harp, a soft D string bed (it grows out of the title's D pad), the chip voice, a plucked arpeggio; it thins out into the café cue =====
import json
_TM = json.load(open(os.path.join(D, 'timing.json'))); OFF, INS = _TM['OFF'], _TM['INS']; T_HI, T_TURN, T_LOOK = 1.0, 4.75, 7.0
NI = int(round(OFF * SR)); ib = np.zeros((NI, 2)); IE = []
# a warm string bed in D, entering under the boot-up
IE += [dict(t=.2, inst=n, pitch=p, dur=OFF - .6, vel=v, pan=pn, attack=a) for n, p, v, pn, a in
       [('cellos', 'D3', .14, -.25, 1.6), ('violas', 'A3', .12, .1, 1.8), ('violins', 'F#4', .1, .3, 2.2), ('violins', 'D5', .07, -.3, 2.6)]]
# piano: an open Dmaj9 broken chord, then Gmaj7 as the camera turns to Sumanth, back home to D under the window
CHS = [(.6, T_TURN, ['D3', 'A3', 'E4', 'F#4', 'A4', 'F#4', 'E4', 'A3']), (T_TURN, T_LOOK, ['G2', 'D3', 'A3', 'B3', 'F#4', 'B3', 'A3', 'D3']),
       (T_LOOK, OFF - 1.2, ['D3', 'A3', 'E4', 'F#4', 'A4', 'F#4', 'E4', 'A3'])]
for a, b, ns in CHS:
    t = a; k = 0
    while t < b - 1e-6: IE.append(dict(t=t, inst='piano', pitch=ns[k % 8], dur=E8 * 3, vel=.2 + (.05 if k % 4 == 0 else 0), pan=-.2)); t += E8; k += 1
# "Hi!": a harp sweep and S2-K1's chip voice doubled on glockenspiel
add(ib, P.strum('harp', ['D4', 'F#4', 'A4', 'D5', 'F#5'], 3, .45, spread=.06), T_HI - .2, .45, -.2)
for i, p in enumerate(['A5', 'B5', 'D6', 'A5']):
    add(ib, square(S.hz(p), .12), T_HI + .35 + i * .14, .02, .3); IE.append(dict(t=T_HI + .35 + i * .14, inst='glockenspiel', pitch=p if p != 'A5' else 'A6', dur=1.2, vel=.3, pan=.3))
# the theme on the piano's right hand as we meet Sumanth (A–B–D'–A … E'–D'–B–A)
t = T_TURN + .1
for p, b in [('A4', 1), ('B4', 1), ('D5', 2), ('E5', 1), ('D5', 1), ('B4', 1), ('A4', 3)]: IE.append(dict(t=t, inst='piano', pitch=p, dur=b * Q * 1.4, vel=.34, pan=.1)); t += b * Q
ib += S.render(IE, dur=OFF)[:NI]
ib = S.room(ib, size=.42, mix=.18)
fo = int((OFF - 1.8) * SR); ib[fo:] *= np.linspace(1, 0, NI - fo)[:, None] ** 1.5
ib = limit(ib, .92); si = int(INS * SR); XF = int(1.2 * SR); FI = int(.8 * SR)
head, tail = mix[:si].copy(), mix[si:].copy()
ib[:XF] += tail[:XF] * np.linspace(1, 0, XF)[:, None] ** 1.5      # the title's pad dissolves into the intro
tail[:FI] *= np.linspace(0, 1, FI)[:, None]                        # and comes back softly under the café cue
mix = np.concatenate([head, ib, tail])
os.makedirs(os.path.join(D, 'music'), exist_ok=True)
sf.write(os.path.join(D, 'music', 'score.wav'), mix.astype(np.float32), SR)
used = sorted({e['inst'] for e in EV + IE} | {'cellos', 'organ_soft', 'tubular_bells', 'sus_cymbal', 'frame_drum', 'piano'})
open(os.path.join(D, 'music', 'instruments.txt'), 'w').write('\n'.join(used) + '\n\n' + '\n'.join(S.credits(used)))
print('score.wav', mix.shape, 'peak', float(np.abs(mix).max()), 'instruments', used)
