"""Mix: score + narration (ElevenLabs) + foley + ambience → out/mix.wav
Run from the library root: .venv/Scripts/python.exe <project>/tools/mix.py   (needs events.json, voice/final/, vo_times.json, music/score.wav)
Ambience follows the sets (rain at night, sea and birds by day, café room tone, desk quiet, engine hum).
The two silences (71.25–78.75, 107.5–112.5) keep only rain and wind; the click at 112.5 is the first sound after the second.
"""
import json, os, sys
sys.path.insert(0, '.')
import numpy as np, soundfile as sf, soxr
from core.audio.sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, brown, click, clack, whoosh, thump, ding, pop, step, creak, add, compress
from core.audio import sampler as S, pluck as P
from scipy.ndimage import maximum_filter1d, uniform_filter1d

D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
E = json.load(open(os.path.join(D, 'events.json'))); VT = json.load(open(os.path.join(D, 'vo_times.json')))
DUR = E['dur']; N = int(round(DUR * SR)); EV = E['ev']
_TM = json.load(open(os.path.join(D, 'timing.json'))); O, INS = _TM['OFF'], _TM['INS']   # the S2-K1 intro (O long) plays at story INS
FT = lambda s: INS + O + s if s < 0 else (s if s < INS else s + O)   # story -> film time
rng = np.random.default_rng(42); S.seed(3)
def nz(d): return rng.standard_normal(len(t_(d)))
def sine(f, d): return np.sin(2 * np.pi * np.cumsum(np.broadcast_to(f, len(t_(d))).astype(float)) / SR)
def M(*xs): n = max(len(x) for x in xs); return sum(np.pad(x, (0, n - len(x))) for x in xs)
def win(d, a=.01, r=.05): tt = t_(d); return np.minimum(1, tt / a) * np.minimum(1, np.maximum(0, d - tt) / r)
def addst(b, x, at, g=1.0):
    s = int(round(at * SR)); e = min(len(b), s + len(x)); b[s:e] += x[:e - s] * g
PENT = ['D', 'E', 'F#', 'A', 'B']
def pent(i, base=5): return f'{PENT[i % 5]}{base + i // 5}'

# ---------------- foley ----------------
def thunder(v=1.0):
    d = 4.0; tt = t_(d); crack = hp(nz(d), 1500) * env_exp(d, .05) * (tt < .25)
    roll = lp(brown(d), 260) * (np.minimum(1, tt / .08) * env_exp(d, 1.3)) * (1 + .5 * np.sin(2 * np.pi * 1.7 * tt))
    return norm(roll + crack * .5) * v
def hover(): d = 1.2; tt = t_(d); return norm(sine(220 + 60 * np.sin(2 * np.pi * 3 * tt), d) * .3 + bp(nz(d), 300, 1200) * .4) * np.sin(np.pi * tt / d) ** 2
def squeak(): d = .22; tt = t_(d); return norm(sine(1800 + 1400 * tt / d, d) * win(d, .01, .08))
def mouse(): return norm(M(click(1.8, 1)[:int(.05 * SR)], click(2.2, .5)[:int(.04 * SR)]))
def freeze(): d = .9; tt = t_(d); return norm(sine(880 * (1 - .5 * tt / d), d) * env_exp(d, .25) * .6 + hp(nz(d), 4000) * env_exp(d, .05) * .4)
def rewind(): d = 3.6; tt = t_(d); f = 300 + 2200 * (tt / d) ** 2; return norm(bp(nz(d), 500, 6000) * .5 + sine(f, d) * .25 * (np.sin(2 * np.pi * 18 * tt) > 0)) * (tt / d) ** 1.5
def bell(): return norm(sum(sine(f, 1.6) * env_exp(1.6, .5 / (1 + i)) * a for i, (f, a) in enumerate([(1320, 1), (2640, .5), (3530, .35), (4980, .2)])))
def pen(d=1.4): tt = t_(d); return norm(bp(nz(d), 2000, 7000) * (.5 + .5 * np.abs(np.sin(2 * np.pi * 9 * tt)))) * np.sin(np.pi * tt / d)
def printer(d=1.3):
    tt = t_(d); x = bp(nz(d), 300, 2500) * (.4 + .6 * (np.sin(2 * np.pi * 14 * tt) > .3)) + sine(120, d) * .3
    return norm(x) * win(d, .05, .2)
def topple():
    d = 1.0; x = np.zeros(int(d * SR))
    for k in range(8): o = int((k * .09 + rng.random() * .04) * SR); s = bp(nz(.25), 1500, 7000) * env_exp(.25, .05); x[o:o + len(s)] += s[:len(x) - o] * (1 - k * .08)
    return norm(x)
def sip(): d = .6; tt = t_(d); return norm(bp(nz(d), 500, 3000) * np.sin(np.pi * tt / d) ** 2 * (.6 + .4 * np.sin(2 * np.pi * 7 * tt)))
def sparkle(n=4):
    d = .9; out = np.zeros(int((d + .3) * SR))
    for i, f in enumerate([2349, 2793, 3520, 4699][:n]): x = sine(f, d) * env_exp(d, .15 + .06 * i); o = int(i * .06 * SR); out[o:o + len(x)] += x
    return norm(out)
def paper(d=.35): return norm(bp(nz(d), 1800, 8000)) * np.sin(np.pi * t_(d) / d) ** 2
def pencil(d=1.9): tt = t_(d); return norm(bp(nz(d), 2500, 9000) * (.4 + .6 * np.abs(np.sin(2 * np.pi * 7 * tt)))) * np.sin(np.pi * tt / d) ** .7
def string(): d = .5; tt = t_(d); return norm(sine(196 * (1 + .02 * env_exp(d, .05)), d) * env_exp(d, .15) + hp(nz(d), 3000) * env_exp(d, .01) * .5)
def rise(d=3.75): tt = t_(d); return norm(bp(nz(d), 800, 7000) * (.5 + .5 * np.abs(np.sin(2 * np.pi * 5 * tt)))) * (tt / d) ** .8 * win(d, .05, .3)
def thunk(): d = .5; return norm(M(lp(nz(.2), 700) * env_exp(.2, .03), thump(1, 85)[:int(.4 * SR)]))
def shimmer(): d = 4.6; tt = t_(d); return norm(sum(sine(f * (1 + .003 * np.sin(2 * np.pi * (3 + i) * tt)), d) for i, f in enumerate([1175, 1480, 1760, 2349]))) * np.sin(np.pi * tt / d) ** 2
def stone_step(): d = .18; return norm(M(lp(nz(d), 2500) * env_exp(d, .02), thump(.4, 140)[:int(d * SR)] * .5))
def flicker(): d = .8; tt = t_(d); return norm(bp(nz(d), 2000, 6000) * (rng.random(len(tt)) > .8) + sine(100, d) * .2 * (np.sin(2 * np.pi * 13 * tt) > 0)) * win(d)
def tap(): return norm(click(2.6, 1)[:int(.04 * SR)])
def bleeps(notes, step=.09, v=.6):
    out = np.zeros(int((len(notes) * step + .2) * SR))
    for i, p in enumerate(notes):
        f = S.hz(p); d = step * 1.3; tt = t_(d); x = np.where((tt * f) % 1 < .25, 1.0, -1.0) * env_exp(d, d * .4)
        o = int(i * step * SR); out[o:o + len(x)] += lp(x, 6000)[:len(out) - o] * v
    return out
def whoosh2(d=1.4): tt = t_(d); return norm(bp(nz(d), 300, 5000) * np.sin(np.pi * tt / d) ** 2 + sine(80 + 300 * tt / d, d) * .3 * np.sin(np.pi * tt / d))
def lever(): d = .7; return norm(M(lp(nz(.1), 3000) * env_exp(.1, .02) * .6, sine(310, d) * env_exp(d, .2), sine(780, d) * env_exp(d, .1) * .5, thump(.6, 70)[:int(.3 * SR)]))
def ping(p=1.0): d = .5; return norm(sine(1568 * p, d) * env_exp(d, .12) + sine(3136 * p, d) * env_exp(d, .05) * .3)
def buzz(): d = .7; tt = t_(d); return norm(lp(np.sign(np.sin(2 * np.pi * 110 * tt)), 2500) * (.5 + .5 * (np.sin(2 * np.pi * 9 * tt) > 0))) * win(d)
def bonk(): d = .35; return norm(M(thump(1, 240)[:int(d * SR)], sine(660 * (1 - .3 * t_(d) / d), d) * env_exp(d, .08)))
def bigclick(): d = .12; return norm(M(clack(1.0, 1)[:int(d * SR)], click(1.4, 1)[:int(.05 * SR)], lp(nz(d), 4000) * env_exp(d, .006) * .6))
def cloth(d=.9): return norm(lp(bp(nz(d), 300, 3500), 3000)) * np.sin(np.pi * t_(d) / d) ** 1.5
def beep(): d = .3; return norm(M(sine(1760, .12) * win(.12, .005, .02), np.pad(sine(2349, .14) * win(.14, .005, .04), (int(.13 * SR), 0))))
def dlg(): d = .4; return norm(sine(1047, d) * env_exp(d, .08) + sine(1568, d) * env_exp(d, .05) * .4)

fx = np.zeros((N, 2)); vo = np.zeros((N, 2)); amb = np.zeros((N, 2))
for e in EV:
    t, ty, g = e['t'], e['id'], e.get('g', 1.0)
    if ty == 'thunder': add(fx, thunder(), t, .5 * g, -.2)
    elif ty == 'hover': add(fx, hover(), t, .06, .2)
    elif ty == 'squeak': add(fx, bleeps(['A5', 'E6'], .07, .6), t, .1, .25)
    elif ty == 'mouse': add(fx, mouse(), t, .22, .1)
    elif ty == 'pop': add(fx, pop(1), t, .2, .2)
    elif ty == 'freeze': add(fx, freeze(), t, .18, 0)
    elif ty == 'rewind': add(fx, rewind(), t, .14, 0)
    elif ty == 'bell': add(fx, bell(), t, .16, .5)
    elif ty == 'pen': add(fx, pen(1.6), t, .1, -.3)
    elif ty == 'printer': add(fx, printer(), t, .16, -.5)
    elif ty == 'topple': add(fx, topple(), t, .22, -.4)
    elif ty == 'sip': add(fx, sip(), t, .08, .4)
    elif ty == 'idea': add(fx, sparkle(), t, .08, .2)
    elif ty == 'paper': add(fx, paper(), t, .14, .2)
    elif ty == 'pencil': add(fx, pencil(1.8), t, .1, -.1)
    elif ty == 'string': add(fx, string(), t, .14, .2)
    elif ty == 'rise': add(fx, rise(), t, .14, 0)
    elif ty == 'lift': add(fx, norm(creak(1)), t, .12, 0)
    elif ty == 'thunk': add(fx, thunk(), t, .3, 0)
    elif ty == 'shimmer': add(fx, shimmer(), t, .05, 0)
    elif ty == 'step': add(fx, stone_step(), t, .14 * g, (rng.random() - .5) * .3)
    elif ty == 'flicker': add(fx, flicker(), t, .1, -.2)
    elif ty == 'tap': add(fx, tap(), t, .2, 0)
    elif ty == 'strum': pass   # the flood strum is in the score
    elif ty == 'cheer': add(fx, bleeps(['D6', 'F#6', 'A6', 'D7'], .07), t, .09, .1)
    elif ty == 'whoosh': add(fx, whoosh2(1.6), t, .22, 0)
    elif ty == 'lever': add(fx, lever(), t, .32, .3)
    elif ty == 'ping': add(fx, ping(e.get('p', 1)), t, .14, (e.get('p', 1) - 1.12) * 3)
    elif ty == 'lampbell':
        i = int(round((e.get('p', 1) - 1) / .06)); p = 'D7' if e.get('p', 1) > 1.4 else pent(i, 5)
        add(fx, S.note('hand_chimes', p, 1.2, .55), t, .32, -.4 + i * .1)
    elif ty == 'buzz': add(fx, buzz(), t, .07, .2)
    elif ty == 'bonk': add(fx, bonk(), t, .28, .2)
    elif ty == 'click': add(fx, bigclick(), t, .55, 0)
    elif ty == 'pop_light': p = e.get('p', 0); add(fx, P.pluck('kalimba', pent(p, 4 + (p > 7)), 1.2, .6), t, .3, -.6 + (p % 8) * .17)
    elif ty == 'cloth': add(fx, cloth(), t, .09, -.2)
    elif ty == 'chime': add(fx, sparkle(3), t, .07, .3)
    elif ty == 'beep': add(fx, beep(), t, .12, .2)
    elif ty == 'dlg': add(fx, dlg(), t, .08, -.3)
    elif ty == 'boot': add(fx, bleeps(['D5', 'A5', 'D6'], .11, .6), t, .07, -.2); add(fx, hover(), t + .2, .04, -.2)
    elif ty == 'hi': add(fx, bleeps(['A5', 'D6'], .08, .6), t, .06, -.25)

# ---------------- voice ----------------
voice_env = np.zeros(N)
for lid, t in VT.items():
    y, sr = sf.read(os.path.join(D, 'voice', 'final', lid + '.wav'))
    if y.ndim > 1: y = y.mean(1)
    y = soxr.resample(y, sr, SR); y = hp(y, 80); y = compress(norm(y, .9), thr=.3, ratio=3.0)
    add(vo, y, t, .9, -.03); s = int(t * SR); voice_env[s:s + len(y)] = 1

# ---------------- ambience by set ----------------
def seg_env(a, b, fa=.6, fb=.6):   # a, b in story time
    m = np.zeros(N); s, e = int(FT(a) * SR), int(FT(b) * SR); m[s:e] = 1
    if fa: m[s:s + int(fa * SR)] *= np.linspace(0, 1, int(fa * SR))[:len(m[s:s + int(fa * SR)])]
    if fb: m[max(s, e - int(fb * SR)):e] *= np.linspace(1, 0, len(m[max(s, e - int(fb * SR)):e]))
    return m
def st(x, sh=401): return np.stack([x, np.roll(x, sh)], 1)
def rain_bed(): x = bp(noise(DUR), 700, 9000) * .6 + lp(brown(DUR), 500) * .4; drops = hp(noise(DUR), 2500) * (rng.random(N) > .9985) * 4; return x + lp(drops, 8000)
def sea_bed(): tt = np.arange(N) / SR; return lp(brown(DUR), 900) * (.55 + .45 * np.sin(2 * np.pi * tt / 7.5) ** 2)
def birds():
    x = np.zeros(N)
    for _ in range(int(DUR * 1.6)):
        t0 = rng.random() * DUR; n = rng.integers(2, 6); f0 = 2600 + rng.random() * 2600
        for k in range(n):
            d = .05 + rng.random() * .06; tt = t_(d); c = sine(f0 * (1 + .25 * np.sin(np.pi * tt / d)), d) * np.sin(np.pi * tt / d) ** 2
            o = int((t0 + k * (.09 + rng.random() * .05)) * SR); x[o:o + len(c)] += c[:max(0, N - o)] * (.3 + rng.random() * .7)
    return x
def hum_bed(): tt = np.arange(N) / SR; return (np.sin(2 * np.pi * 55 * tt) * .5 + np.sin(2 * np.pi * 110 * tt) * .25 + np.sin(2 * np.pi * 165 * tt) * .1) * (.85 + .15 * np.sin(2 * np.pi * .3 * tt)) + lp(brown(DUR), 300) * .5
def room_bed(): return lp(brown(DUR), 1200) * .6 + bp(noise(DUR), 300, 2000) * .05
R, SEA, B, H, RM = rain_bed(), sea_bed(), birds(), hum_bed(), room_bed()
rain_m = seg_env(0, 12.5, .6, .02) + seg_env(13.75, 15.5, .02, 1.6) * .6 + seg_env(71.8, 81.25, 1.2, .4) * .7 + seg_env(87.5, 89.4, .3, .3) + seg_env(107.5, 112.5, .3, .05) * .9 + seg_env(112.5, 118.5, 0, 4.0) * .8
sea_m = seg_env(17.5, 28.75, 1.0, .4) + seg_env(112.5, 123.75, 3.0, .4) * .7 + seg_env(131.25, 137.5, .4, .4)
bird_m = seg_env(17.5, 28.75, 1.5, .4) * .7 + seg_env(28.75, 42.5, .3, .3) * .25 + seg_env(58.75, 71.25, .5, .2) * .5 + seg_env(81.25, 87.5, .3, .3) * .6 + seg_env(116, 123.75, 3, .4) * .6 + seg_env(123.75, 150, .3, 2.0) * .35
hum_m = seg_env(89.4, 97.5, .4, .1) + seg_env(101.25, 107.5, .1, .05)
room_m = seg_env(28.75, 42.5, .3, .3) + seg_env(42.5, 58.75, .3, .3) * .6 + seg_env(97.5, 101.25, .1, .1) + seg_env(123.75, 131.25, .3, .3) + seg_env(137.5, 150, .3, 2.0) * .7
amb += st(R * rain_m) * .05 + st(SEA * sea_m) * .06 + st(B * bird_m, 911) * .02 + st(H * hum_m) * .045 + st(RM * room_m) * .03

# ---------------- music + ducking ----------------
mus, msr = sf.read(os.path.join(D, 'music', 'score.wav'))
if msr != SR: mus = soxr.resample(mus, msr, SR)
mus = mus[:N] if len(mus) >= N else np.pad(mus, ((0, N - len(mus)), (0, 0)))
mus = mus - lp(mus.T, 110).T * .35      # tame the low end a little
k = int(.2 * SR); sm = np.convolve(voice_env, np.ones(k) / k, 'same')
mus = mus * (1 - sm * (1 - 10 ** (-8 / 20)))[:, None]
v_rms = np.sqrt(np.mean(vo[voice_env > 0] ** 2)) + 1e-9; m_rms = np.sqrt(np.mean(mus[voice_env > 0] ** 2)) + 1e-9
mus *= (v_rms / 10 ** (10 / 20)) / m_rms
# silences: only rain and wind (amb) stay; fx too, since the turn's steps and flicker are the point
def gate(buf, a, b, keep=0.0, fade=.04):
    s, e = int(a * SR), int(b * SR); f = int(fade * SR); m = np.ones(N); m[s:e] = keep
    m[max(0, s - f):s] = np.linspace(1, keep, min(f, s)); m[e:e + f] = np.linspace(keep, 1, len(m[e:e + f])); buf *= m[:, None]
gate(amb, FT(12.5), FT(13.75), .0, .02)
fe = int((DUR - 1.2) * SR); amb[fe:] *= np.linspace(1, 0, N - fe)[:, None] ** 2
mix = mus + fx * .9 + vo + amb
def limit2(x, ceil=.95, look=.005):
    n = int(look * SR); pk = np.abs(x).max(1); m = maximum_filter1d(pk, size=2 * n + 1); g = np.minimum(1, ceil / np.maximum(m, 1e-9)); g = uniform_filter1d(g, size=n); return x * g[:, None]
mix = limit2(mix, .95)
os.makedirs(os.path.join(D, 'out'), exist_ok=True)
sf.write(os.path.join(D, 'out', 'mix.wav'), mix.astype(np.float32), SR)
print('mix.wav', mix.shape, 'peak', float(np.abs(mix).max()), 'voice/music dB', round(20 * np.log10(v_rms / (np.sqrt(np.mean(mus[voice_env > 0] ** 2)) + 1e-9)), 1))
