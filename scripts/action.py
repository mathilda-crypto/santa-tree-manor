# "Rooftop Chase" - an action-movie cue for the X-In room's TV and cinema lights. Original, synthesised here: driving
# sixteenth-note string ostinato, taiko and toms, deep brass "braams", staccato brass stabs, risers and impacts, in D minor
# at 128 bpm. A seamless 60-second loop.
import numpy as np
from scipy.signal import fftconvolve, butter, lfilter
SR = 44100
rng = np.random.default_rng(21)
BPM = 128; BEAT = 60 / BPM; S16 = BEAT / 4; BAR = 4 * BEAT; BARS = 32
L = int(BARS * BAR * SR); TAIL = int(3 * SR)
mixL = np.zeros(L + TAIL); mixR = np.zeros(L + TAIL)
def lp(x, f): b, a = butter(2, min(f, SR / 2 - 100) / (SR / 2)); return lfilter(b, a, x)
def hp(x, f): b, a = butter(2, f / (SR / 2), 'high'); return lfilter(b, a, x)
def midi(n): return 440.0 * 2 ** ((n - 69) / 12)
def add(x, at, pan=0.0, g=1.0):
    i = int(at * SR); n = min(len(x), len(mixL) - i)
    if n <= 0: return
    mixL[i:i + n] += x[:n] * g * np.sqrt(0.5 * (1 - pan)); mixR[i:i + n] += x[:n] * g * np.sqrt(0.5 * (1 + pan))
def saw(f, t, ph=0): return 2 * ((f * t + ph) % 1) - 1

def spiccato(f, vel=0.2):   # a short bowed string note: detuned saws, filtered, quick envelope
    n = int(0.16 * SR); t = np.arange(n) / SR
    x = sum(saw(f * 2 ** (d / 1200), t, rng.random()) for d in (-9, 0, 8))
    x = lp(x, 2600) * np.minimum(1, t / 0.006) * np.exp(-t / 0.05)
    return vel * x / 3
def taiko(vel=1.0, f0=70):
    n = int(1.2 * SR); t = np.arange(n) / SR
    f = f0 * (1 + 1.4 * np.exp(-t / 0.03)); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.35)
    x += lp(rng.standard_normal(n), 900) * np.exp(-t / 0.04) * 0.6
    return vel * 0.7 * np.tanh(1.6 * x)
def tom(f0=140, vel=0.5):
    n = int(0.5 * SR); t = np.arange(n) / SR
    f = f0 * (1 + 0.6 * np.exp(-t / 0.02)); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.18) + lp(rng.standard_normal(n), 2500) * np.exp(-t / 0.02) * 0.4
    return vel * x
def snare(vel=0.35):
    n = int(0.3 * SR); t = np.arange(n) / SR
    return vel * (hp(rng.standard_normal(n), 1500) * np.exp(-t / 0.07) + 0.5 * np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.05))
def braam(fs, dur=3.2, vel=0.3):   # the deep brass blast: saws through a filter that opens and closes, a growl
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for f in fs:
        for d in (-12, 0, 11): x += saw(f * 2 ** (d / 1200), t, rng.random())
    cut = 300 + 2400 * np.exp(-t / 0.5) * np.minimum(1, t / 0.08)
    y = np.zeros(n); blk = 512
    for i in range(0, n, blk): y[i:i + blk] = lp(x[max(0, i - 2048):i + blk], cut[i])[-len(x[i:i + blk]):]
    e = np.minimum(1, t / 0.05) * np.exp(-t / 1.6)
    return vel * np.tanh(y * e * 0.8)
def stab(fs, vel=0.22):
    n = int(0.3 * SR); t = np.arange(n) / SR; x = sum(saw(f, t, rng.random()) + saw(f * 1.004, t, rng.random()) for f in fs)
    return vel * lp(x, 3200) * np.minimum(1, t / 0.008) * np.exp(-t / 0.09) / len(fs)
def riser(dur):
    n = int(dur * SR); t = np.arange(n) / SR; k = t / dur
    x = hp(rng.standard_normal(n), 400) * k ** 2 * 0.18
    f = 200 + 1600 * k ** 2; x += np.sin(2 * np.pi * np.cumsum(f) / SR) * k ** 3 * 0.08
    return x
def impact():
    n = int(2.5 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * np.cumsum(45 * (1 + 2 * np.exp(-t / 0.05))) / SR) * np.exp(-t / 0.6)
    x += lp(rng.standard_normal(n), 3000) * np.exp(-t / 0.25) * 0.5
    return 0.8 * np.tanh(1.5 * x)
def subbass(f, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    return 0.32 * np.sin(2 * np.pi * f * t) * np.minimum(1, t / 0.01) * np.exp(-t / 0.4)

# harmony: D minor, Bb, F, C (two bars each), last eight bars: Dm, Bb, Gm, A
PROG = [38, 34, 41, 36] * 3 + [38, 34, 31, 33]
for b in range(BARS):
    root = PROG[b // 2]; t0 = b * BAR; sect = b // 8   # four sections of 8 bars, building
    # the ostinato: root-root-fifth-octave, sixteenths, accents on the beats
    pat = [0, 0, 7, 0, 12, 0, 7, 0, 0, 0, 7, 12, 10, 7, 3, 0]
    for k in range(16):
        acc = 1.0 if k % 4 == 0 else 0.62
        add(spiccato(midi(root + 24 + pat[k]), 0.2 * acc), t0 + k * S16, -0.35, 1)
        if sect >= 1: add(spiccato(midi(root + 36 + pat[(k + 2) % 16]), 0.1 * acc), t0 + k * S16, 0.4, 1)
    for k in range(0, 16, 2): add(subbass(midi(root), S16 * 2), t0 + k * S16, 0, 0.8 if k % 4 else 1)
    # drums
    add(taiko(1.0), t0, -0.1); add(taiko(0.7, 62), t0 + 2.5 * BEAT, 0.15)
    if sect >= 1: add(taiko(0.8), t0 + 2 * BEAT, 0.1); add(snare(0.3), t0 + BEAT, 0.2); add(snare(0.32), t0 + 3 * BEAT, 0.2)
    if sect >= 2:
        for k in (6, 7, 14, 15): add(tom(160 if k % 2 else 120, 0.35), t0 + k * S16, -0.4 + 0.8 * (k % 2))
    if b % 4 == 3:   # a drum fill at the end of each four bars
        for k in range(8): add(tom(180 - k * 12, 0.3 + 0.03 * k), t0 + 3 * BEAT + k * S16 / 2, -0.6 + 0.15 * k)
    # brass: a braam at the top of each two bars, stabs answering
    if b % 2 == 0 and sect != 0 or b % 8 == 0: add(braam([midi(root + 12), midi(root + 19)], 3.4, 0.32), t0, 0, 1)
    if sect >= 1 and b % 2 == 1:
        third = 3 if root in (38, 31) else 4
        for k in (2, 3, 6): add(stab([midi(root + 24), midi(root + 24 + third), midi(root + 31)]), t0 + k * S16 * 2, 0.25, 1)
    if sect == 3 and b % 2 == 1: add(stab([midi(root + 36), midi(root + 43)], 0.18), t0 + 3.5 * BEAT, -0.3, 1)
# risers into each section, impacts at each section start
for s in range(1, 4): add(riser(2 * BAR), (8 * s - 2) * BAR, 0, 1); add(impact(), 8 * s * BAR, 0, 1)
add(impact(), 0, 0, 0.8)
# a short hall
irn = int(1.8 * SR); tir = np.arange(irn) / SR
irL = lp(rng.standard_normal(irn), 6000) * np.exp(-tir / 0.45); irR = lp(rng.standard_normal(irn), 6000) * np.exp(-tir / 0.45)
irL /= np.sqrt((irL ** 2).sum()); irR /= np.sqrt((irR ** 2).sum())
outL = mixL * 0.85 + fftconvolve(mixL, irL)[:len(mixL)] * 0.3; outR = mixR * 0.85 + fftconvolve(mixR, irR)[:len(mixR)] * 0.3
outL[:TAIL] += outL[L:L + TAIL]; outR[:TAIL] += outR[L:L + TAIL]
out = np.stack([outL[:L], outR[:L]], 1)
rms = np.sqrt((out ** 2).mean()); out *= 10 ** (-15.5 / 20) / rms
out = np.tanh(out / 0.9) * 0.9
import wave
w = wave.open('/home/claude/music/action.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(out, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
print('length', L / SR)
