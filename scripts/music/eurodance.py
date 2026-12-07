# "Sleep Closet Party" (7 Dec): a crazy 90s eurodance / disco loop for the Sleep Closet in the white bedroom, made from scratch
# in numpy (an original tune, not a cover). 136 BPM, 32 bars (about 56.5 s), a seamless loop: a pounding four-on-the-floor
# kick, claps on 2 and 4, open hi-hats on the off-beats, the bouncy off-beat octave bass of the 90s, organ-piano house stabs
# on Am | F | C | G, a detuned "hoover" rave lead with slides, a 16th-note trance arpeggio, white-noise risers and crashes
# into each 8-bar section and a siren swoop. Rendered three times over and the middle copy kept, so the tails wrap round.
# Usage: python3 eurodance.py  → /home/claude/eurodance.wav, then
#   ffmpeg -i eurodance.wav -c:a aac -b:a 64k -movflags +faststart web/st/music/music-closet.mp4
import numpy as np
from scipy.signal import butter, lfilter, sosfilt

SR = 44100; BPM = 136; BEAT = 60 / BPM; BAR = 4 * BEAT; BARS = 32; LOOP = BARS * BAR
N = int(round(LOOP * SR)); T3 = 3 * N
L = np.zeros(T3); R = np.zeros(T3)
rng = np.random.default_rng(1990)
def hz(m): return 440.0 * 2 ** ((m - 69) / 12)
def place(buf, sig, t, gain=1.0):
    for k in range(3):
        i = int(round((t + k * LOOP) * SR)); j = min(T3, i + len(sig))
        if 0 <= i < T3: buf[i:j] += sig[:j - i] * gain
def env(n, a, d, s, r, hold):
    t = np.arange(n) / SR; e = np.where(t < a, t / max(a, 1e-4), 1.0)
    e = np.where(t >= a, s + (1 - s) * np.exp(-(t - a) / max(d, 1e-4)), e)
    e = np.where(t > hold, e * np.exp(-(t - hold) / max(r, 1e-4)), e); return e
def saw_ph(ph, K):   # band-limited saw from a phase track
    return sum(np.sin(ph * k) / k for k in range(1, K + 1)) * 0.6
def saw(f, n, harm=30):
    ph = 2 * np.pi * f * np.arange(n) / SR; return saw_ph(ph, int(min(harm, 18000 / f)))
def lp(x, fc, order=2): b, a = butter(order, min(fc, SR / 2 - 100) / (SR / 2), 'low'); return lfilter(b, a, x)
def hp(x, fc, order=2): b, a = butter(order, fc / (SR / 2), 'high'); return lfilter(b, a, x)
def bp(x, lo, hi): sos = butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band', output='sos'); return sosfilt(sos, x)

# ---------------------------------------------------------------- drums
def kick():
    n = int(0.36 * SR); t = np.arange(n) / SR; f = 50 + 160 * np.exp(-t / 0.028)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.17); s[:90] += rng.uniform(-1, 1, 90) * np.linspace(0.7, 0, 90)
    return np.tanh(s * 2.2) * 0.95
def clap():
    n = int(0.28 * SR); nz = rng.uniform(-1, 1, n); e = np.zeros(n)
    for off in (0, 0.009, 0.019): i = int(off * SR); e[i:] += np.exp(-np.arange(n - i) / SR / 0.01) * 0.6
    e += np.exp(-np.arange(n) / SR / 0.1) * 0.5
    return bp(nz * e, 1000, 6000) * 1.5
def hat(open_):
    n = int((0.2 if open_ else 0.045) * SR); nz = rng.uniform(-1, 1, n)
    return hp(nz, 8000) * np.exp(-np.arange(n) / SR / (0.06 if open_ else 0.012)) * (0.55 if open_ else 0.25)
def crash():
    n = int(1.8 * SR); t = np.arange(n) / SR; return hp(rng.uniform(-1, 1, n), 5000) * np.exp(-t / 0.6) * 0.35
K, C, HO, HC, CR = kick(), clap(), hat(True), hat(False), crash()
drums = np.zeros(T3)
for bar in range(BARS):
    t0 = bar * BAR; breakdown = 16 <= bar < 20
    for b in range(4):
        if not breakdown: place(drums, K, t0 + b * BEAT)
        if b in (1, 3): place(drums, C, t0 + b * BEAT, 0.75 if not breakdown else 0.4)
        if not breakdown: place(drums, HO, t0 + b * BEAT + BEAT / 2, 0.9)
        for s in range(4): place(drums, HC, t0 + b * BEAT + s * BEAT / 4, 0.6 if s % 2 else 0.3)
    if bar % 8 == 0: place(drums, CR, t0, 1.0)
    if bar % 8 == 7:   # a snare-clap roll speeding up into the next section
        for s in range(8): place(drums, C, t0 + 2 * BEAT + s * BEAT / 4, 0.25 + 0.08 * s)
    if bar == 19:      # the kick comes back with a drum roll after the breakdown
        for s in range(16): place(drums, K, t0 + s * BEAT / 4, 0.3 + 0.04 * s)
L += drums; R += drums

# ---------------------------------------------------------------- harmony: Am | F | C | G, the eurodance turn
CH = {'Am': (45, [57, 60, 64, 69]), 'F': (41, [57, 60, 65, 69]), 'C': (48, [55, 60, 64, 67]), 'G': (43, [55, 59, 62, 67]), 'E': (40, [56, 59, 64, 68])}
PROG = ['Am', 'F', 'C', 'G'] * 7 + ['Am', 'F', 'G', 'E']
# bass: off-beat octaves, round and bouncy
bass = np.zeros(T3)
for bar, cn in enumerate(PROG):
    root = CH[cn][0]
    for b in range(4):
        for half, m in ((0, root), (1, root + 12)):
            if bar >= 16 and bar < 20 and half == 0: continue
            n = int(BEAT / 2 * 0.8 * SR)
            s = lp(saw(hz(m), n, 24), 900 if half else 500) * env(n, 0.003, 0.09, 0.55, 0.03, BEAT / 2 * 0.65)
            place(bass, np.tanh(s * 2) * 0.6, bar * BAR + b * BEAT + half * BEAT / 2, 0.5)
L += bass; R += bass
# house organ-piano stabs: a bright additive tone on a syncopated rhythm (1, the "and" of 2, 4)
def stab(notes, dur):
    n = int(dur * SR); t = np.arange(n) / SR; out = np.zeros(n)
    for m in notes:
        f = hz(m + 12)
        for k, a in ((1, 1), (2, 0.6), (3, 0.35), (4, 0.25), (6, 0.12), (8, 0.08)):
            out += np.sin(2 * np.pi * f * k * t + rng.uniform(0, 6)) * a
    return lp(out, 6000) * env(n, 0.003, 0.12, 0.25, 0.05, dur * 0.7) * 0.11
stL, stR = np.zeros(T3), np.zeros(T3)
RHY = [0, 1.5, 3, 3.5]
for bar, cn in enumerate(PROG):
    if bar < 4: continue
    for i, p in enumerate(RHY):
        s = stab(CH[cn][1], BEAT * 0.45); place(stL, s, bar * BAR + p * BEAT, 1.0 if i % 2 == 0 else 0.6); place(stR, s, bar * BAR + p * BEAT + 0.006, 0.6 if i % 2 == 0 else 1.0)
L += stL; R += stR
# trance pad behind it all
padL, padR = np.zeros(T3), np.zeros(T3)
for bar, cn in enumerate(PROG):
    n = int((BAR + 0.3) * SR)
    for i, m in enumerate(CH[cn][1]):
        e = env(n, 0.25, 1.0, 0.85, 0.3, BAR)
        place(padL, (saw(hz(m) * 1.005, n, 14) + saw(hz(m) * 0.995, n, 14)) * e, bar * BAR, 0.035)
        place(padR, (saw(hz(m) * 1.008, n, 14) + saw(hz(m) * 0.992, n, 14)) * e, bar * BAR, 0.035)
L += lp(padL, 2400); R += lp(padR, 2400)
# 16th trance arpeggio
arp = [np.zeros(T3), np.zeros(T3)]
for bar, cn in enumerate(PROG):
    if bar < 8: continue
    notes = CH[cn][1]; pat = [notes[0], notes[2], notes[3], notes[1] + 12, notes[3], notes[2], notes[0] + 12, notes[2]]
    for s in range(16):
        n = int(0.09 * SR); sig = lp(saw(hz(pat[s % 8] + 12), n, 12), 4200) * env(n, 0.002, 0.04, 0.15, 0.02, 0.06)
        place(arp[s % 2], sig, bar * BAR + s * BEAT / 4, 0.06)
L += arp[0] + arp[1] * 0.4; R += arp[1] + arp[0] * 0.4

# ---------------------------------------------------------------- the hoover lead: an original riff with slides
# (beat position within a 2-bar phrase, length in beats, MIDI note) — Am F | C G
RIFF = [(0, 0.75, 76), (0.75, 0.75, 76), (1.5, 0.5, 74), (2, 1, 72), (3, 0.5, 74), (3.5, 0.5, 76),
        (4, 0.75, 77), (4.75, 0.75, 77), (5.5, 0.5, 76), (6, 0.75, 74), (6.75, 0.75, 71), (7.5, 0.5, 74)]
def hoover(m0, m1, dur):
    n = int((dur * BEAT + 0.12) * SR); t = np.arange(n) / SR
    glide = np.clip(t / 0.06, 0, 1); m = m0 + (m1 - m0) * glide
    f = hz(m) * (1 + 0.006 * np.sin(2 * np.pi * 6 * t))
    out = 0
    for det, g in ((1.0, 0.5), (1.012, 0.35), (0.988, 0.35), (0.5, 0.4), (2.003, 0.15)):
        out = out + saw_ph(2 * np.pi * np.cumsum(f * det) / SR, 16) * g
    return lp(out, 3600) * env(n, 0.01, 0.2, 0.75, 0.08, dur * BEAT * 0.9)
lead = np.zeros(T3)
for ph in range(BARS // 2):
    bar = ph * 2
    if bar < 8 or 16 <= bar < 20: continue
    up = 12 if bar >= 24 else 0; prev = RIFF[-1][2]
    for p, d, m in RIFF:
        place(lead, hoover(prev + up - 2 if p == 0 else prev + up, m + up, d), bar * BAR + p * BEAT, 0.13); prev = m
dly = int(BEAT * 0.75 * SR); eL, eR = np.zeros(T3), np.zeros(T3)
eL[dly:] += lead[:-dly] * 0.3; eR[2 * dly:] += lead[:-2 * dly] * 0.22
L += lead + lp(eL, 3000); R += lead + lp(eR, 3000)
# the breakdown (bars 17-20): the riff alone on a soft piano-like tone, then the build
bk = np.zeros(T3)
for start in (16, 18):
    for p, d, m in RIFF:
        n = int((d * BEAT + 0.4) * SR); t = np.arange(n) / SR; f = hz(m + 12)
        s = (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t) + 0.15 * np.sin(6 * np.pi * f * t)) * np.exp(-t / 0.5)
        place(bk, s, start * BAR + p * BEAT, 0.09)
L += bk; R += bk

# ---------------------------------------------------------------- risers, sirens and a "hey"-like vocal-ish stab
def riser(dur):
    n = int(dur * SR); t = np.arange(n) / SR; nz = rng.uniform(-1, 1, n); out = np.zeros(n); seg = 2205
    for i in range(0, n, seg):
        fc = 400 + 9000 * (i / n) ** 2; out[i:i + seg] = bp(nz[max(0, i - 200):i + seg], fc * 0.7, min(fc * 1.4, 20000))[-len(out[i:i + seg]):]
    return out * (t / dur) ** 2 * 0.5
RS = riser(2 * BAR)
for bar in (6, 14, 18, 22, 30): place(L, RS, bar * BAR, 0.8); place(R, RS, bar * BAR + 0.01, 0.8)
def siren(dur):
    n = int(dur * SR); t = np.arange(n) / SR; m = 72 + 12 * np.sin(2 * np.pi * t / dur * 2 - np.pi / 2) * 0.5 + 6
    f = hz(m); s = saw_ph(2 * np.pi * np.cumsum(f) / SR, 10)
    return lp(s, 3000) * np.minimum(1, np.minimum(t / 0.1, (dur - t) / 0.3)) * 0.12
SI = siren(2 * BAR)
for bar in (8, 24): place(L, SI, bar * BAR, 1.0); place(R, SI, bar * BAR + 0.02, 0.7)
def hey():   # a formant-filtered noise burst, like a shouted "hey!" (no voice)
    n = int(0.22 * SR); t = np.arange(n) / SR; src = saw(220, n, 40) + rng.uniform(-1, 1, n) * 0.3
    s = bp(src, 600, 900) * 1.2 + bp(src, 1700, 2300) * 0.8; return s * np.exp(-t / 0.07) * 0.5
HY = hey()
for bar in range(8, BARS, 4):
    if not 16 <= bar < 20: place(L, HY, bar * BAR + 3.5 * BEAT, 0.8); place(R, HY, bar * BAR + 3.5 * BEAT, 0.8)

# ---------------------------------------------------------------- room, mix, loop
def verb(x, g=0.16):
    y = np.zeros_like(x)
    for d, a in ((0.029, 0.5), (0.043, 0.42), (0.067, 0.33), (0.101, 0.25), (0.157, 0.18), (0.229, 0.12)):
        k = int(d * SR); y[k:] += x[:-k] * a
    return lp(y, 5000) * g
L, R = L + verb(L), R + verb(R, 0.15)
L, R = hp(L, 30), hp(R, 30)
L, R = L[N:2 * N], R[N:2 * N]
pk = max(np.abs(L).max(), np.abs(R).max()); L, R = np.tanh(L / pk * 1.35) * 0.9, np.tanh(R / pk * 1.35) * 0.9
st = np.stack([L, R], 1)
import wave
with wave.open('/home/claude/eurodance.wav', 'wb') as wv:
    wv.setnchannels(2); wv.setsampwidth(2); wv.setframerate(SR); wv.writeframes((st * 32767).astype('<i2').tobytes())
print('seconds', N / SR)
