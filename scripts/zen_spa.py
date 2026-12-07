# "Bamboo Water" - a soft Asian spa melody for the X-In room's Clean White light (Wellness Care). Original, synthesised here:
# a plucked zither (guzheng / koto-like, Karplus-Strong strings), a breathy bamboo flute, a warm drone, singing bowls and
# a quiet trickle of water, on the Chinese major pentatonic (D E F# A B). Slow (about 56 bpm), a seamless 68-second loop.
import numpy as np
from scipy.signal import fftconvolve, butter, lfilter
SR = 44100
rng = np.random.default_rng(11)
BEAT = 60 / 56
BARS = 16; BAR = 4 * BEAT; L = int(BARS * BAR * SR); TAIL = int(5 * SR)
mixL = np.zeros(L + TAIL); mixR = np.zeros(L + TAIL)
def lp(x, f): b, a = butter(2, f / (SR / 2)); return lfilter(b, a, x)
def hp(x, f): b, a = butter(2, f / (SR / 2), 'high'); return lfilter(b, a, x)
def midi(n): return 440.0 * 2 ** ((n - 69) / 12)
def add(x, at, pan=0.0, g=1.0):
    i = int(at * SR); n = min(len(x), len(mixL) - i)
    if n <= 0: return
    mixL[i:i + n] += x[:n] * g * np.sqrt(0.5 * (1 - pan)); mixR[i:i + n] += x[:n] * g * np.sqrt(0.5 * (1 + pan))

def zither(f, dur=3.5, vel=0.5):   # Karplus-Strong pluck with a bright attack and a soft pitch bend at the start, like a guzheng
    n = int(dur * SR); p = int(SR / f); buf = rng.uniform(-1, 1, p) * np.hanning(p) ** 0.3
    out = np.zeros(n); damp = 0.996 - 0.0006 * (f / 400)
    for i in range(n):
        j = i % p; nxt = buf[(j + 1) % p]; v = damp * 0.5 * (buf[j] + nxt); out[i] = buf[j]; buf[j] = v
    t = np.arange(n) / SR
    out = lp(out, min(9000, f * 14)) * np.exp(-t / (dur * 0.5))
    return vel * out / (np.abs(out).max() + 1e-9)

def flute(f, dur, vel=0.22):       # a breathy bamboo flute: sine with slow vibrato, breath noise, a gentle swell
    n = int((dur + 0.6) * SR); t = np.arange(n) / SR
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.0 * t) * np.minimum(1, t / 0.6)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    x = np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.06 * np.sin(3 * ph)
    br = lp(hp(rng.standard_normal(n), f * 0.8), f * 3) * 0.22
    e = np.minimum(1, t / 0.18) * np.where(t < dur, 1, np.exp(-(t - dur) / 0.25)) * (0.85 + 0.15 * np.sin(np.pi * np.minimum(t / dur, 1)))
    return vel * (x + br) * e

def bowl(f, dur=9, vel=0.18):       # a singing bowl: inharmonic partials, long ring with beating
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for r, a, d in [(1, 1, 6), (1.003, 0.6, 6), (2.71, 0.45, 3.5), (2.715, 0.3, 3.5), (5.1, 0.2, 1.8), (8.2, 0.08, 1)]:
        x += a * np.sin(2 * np.pi * f * r * t + rng.random() * 6) * np.exp(-t / d)
    return vel * x * np.minimum(1, t / 0.005)

def drone(fs, dur):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for f in fs:
        for d in (-0.05, 0, 0.06): x += np.sin(2 * np.pi * f * 2 ** (d / 12) * t + rng.random() * 6)
    return lp(x, 700) * 0.035 * (0.8 + 0.2 * np.sin(2 * np.pi * t / 17))

# the scale: D pentatonic D E F# A B
P = [62, 64, 66, 69, 71]
def deg(k): o, i = divmod(k, 5); return P[i] + 12 * o
# the melody in scale degrees (0 = D4), beats; a calm phrase, answered, then rising and coming home
MEL = [(2, 1.5), (3, .5), (4, 2), (3, 1), (2, 1), (1, 2), (0, 2),
       (1, 1.5), (2, .5), (3, 2), (5, 2), (4, 1), (3, 1), (2, 4),
       (3, 1.5), (4, .5), (5, 2), (6, 1), (5, 1), (4, 2), (3, 2),
       (2, 1.5), (1, .5), (2, 1), (3, 1), (1, 2), (0, 6)]
# the drone underneath (two bars each)
for b in range(0, BARS, 2):
    fs = [midi(38), midi(45)] if (b // 2) % 4 != 2 else [midi(43), midi(50)]
    add(drone(fs, 2 * BAR + 2), b * BAR, 0, 1)
# zither arpeggios: a slow rolling pattern, more of it in the second half
for b in range(BARS):
    root = 0 if (b // 2) % 4 != 2 else 3
    pat = [root - 5, root, root + 2, root + 4] if b % 2 == 0 else [root - 5, root + 1, root + 3, root + 2]
    for k, d in enumerate(pat):
        if b < 4 and k % 2: continue
        add(zither(midi(deg(d)), 3.0, 0.32 - 0.04 * (k % 2)), b * BAR + k * BEAT + rng.uniform(0, 0.02), -0.35 + 0.2 * k, 1)
# the melody: zither in the first half, the flute in the second, with the zither echoing softly
t = 4 * BAR * 0.5
def play(start, inst, gain, pan, oct=0):
    t = start
    for d, du in MEL:
        f = midi(deg(d) + 12 * oct)
        if inst == 'z': add(zither(f, 3.2, 0.55), t, pan, gain);
        else: add(flute(f, du * BEAT * 0.95), t, pan, gain)
        t += du * BEAT
    return t
play(2 * BAR, 'z', 0.95, 0.15)
play(9 * BAR, 'f', 1.0, -0.1)
play(9 * BAR + 1.5 * BEAT, 'z', 0.25, 0.45, 1)
# singing bowls every four bars, and a few soft high zither "drops" like water
for b in range(0, BARS, 4): add(bowl(midi(50 if b % 8 == 0 else 57)), b * BAR + 0.2, 0.3 if b % 8 else -0.3, 1)
for k in range(14):
    add(zither(midi(deg(rng.integers(8, 12))), 1.6, 0.1), rng.uniform(0, BARS * BAR), rng.uniform(-0.8, 0.8), 1)
# a quiet trickle of water all the way through
wn = len(mixL); w = hp(lp(rng.standard_normal(wn), 3800), 900)
wmod = 0.6 + 0.4 * np.abs(np.sin(np.cumsum(rng.normal(0, 0.0004, wn)) * 3)); w *= wmod * 0.012
mixL += w; mixR += np.roll(w, 3000)
# reverb: a soft wooden hall
irn = int(3.4 * SR); tir = np.arange(irn) / SR
irL = lp(rng.standard_normal(irn), 4500) * np.exp(-tir / 1.0); irR = lp(rng.standard_normal(irn), 4500) * np.exp(-tir / 1.0)
irL[:int(0.02 * SR)] = 0; irR[:int(0.026 * SR)] = 0; irL /= np.sqrt((irL ** 2).sum()); irR /= np.sqrt((irR ** 2).sum())
outL = mixL * 0.7 + fftconvolve(mixL, irL)[:len(mixL)] * 0.5; outR = mixR * 0.7 + fftconvolve(mixR, irR)[:len(mixR)] * 0.5
outL[:TAIL] += outL[L:L + TAIL]; outR[:TAIL] += outR[L:L + TAIL]
out = np.stack([outL[:L], outR[:L]], 1)
rms = np.sqrt((out ** 2).mean()); out *= 10 ** (-18 / 20) / rms
pk = np.abs(out).max()
if pk > 0.89: out = np.tanh(out / 0.89) * 0.89
import wave
w = wave.open('/home/claude/music/zen_spa.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(out, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
print('length', L / SR)
