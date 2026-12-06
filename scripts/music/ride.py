# "Valkyrie Ride" (6 Dec): a happy disco loop for the snowmobile, made from scratch in numpy like "Disco Sleigh"
# (disco.py). 128 BPM, 32 bars (60 s), a seamless loop in G major over G | D | Em | C, with an original melody (written
# here, not taken from any song): four-on-the-floor kick, claps, open hi-hats, octave bass, string pads, a 16th-note
# arpeggio, sleigh bells, and a bright brassy lead with a ping-pong echo.
import numpy as np
from scipy.signal import butter, lfilter, sosfilt

SR = 44100; BPM = 128; BEAT = 60 / BPM; BAR = 4 * BEAT; BARS = 32; LOOP = BARS * BAR
N = int(round(LOOP * SR)); T3 = 3 * N
L = np.zeros(T3); R = np.zeros(T3)
rng = np.random.default_rng(612)
def hz(m): return 440.0 * 2 ** ((m - 69) / 12)
def place(buf, sig, t, gain=1.0):
    for k in range(3):   # the loop three times over
        i = int(round((t + k * LOOP) * SR)); j = min(T3, i + len(sig))
        if i < T3: buf[i:j] += sig[:j - i] * gain
def env(n, a, d, s, r, hold):   # attack, decay, sustain level, release (s), hold time (s)
    t = np.arange(n) / SR; e = np.where(t < a, t / max(a, 1e-4), 1.0)
    e = np.where(t >= a, s + (1 - s) * np.exp(-(t - a) / max(d, 1e-4)), e)
    e = np.where(t > hold, e * np.exp(-(t - hold) / max(r, 1e-4)), e); return e
def saw(f, n, phase=0.0, harm=None):   # band-limited saw (additive)
    t = np.arange(n) / SR; out = np.zeros(n); K = int(min(harm or 40, 18000 / f))
    for k in range(1, K + 1): out += np.sin(2 * np.pi * f * k * t + phase * k) / k
    return out * 0.6
def square(f, n):
    t = np.arange(n) / SR; out = np.zeros(n); K = int(min(31, 18000 / f))
    for k in range(1, K + 1, 2): out += np.sin(2 * np.pi * f * k * t) / k
    return out * 0.8
def lp(x, fc, order=2): b, a = butter(order, min(fc, SR / 2 - 100) / (SR / 2), 'low'); return lfilter(b, a, x)
def hp(x, fc, order=2): b, a = butter(order, fc / (SR / 2), 'high'); return lfilter(b, a, x)
def bp(x, lo, hi): sos = butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band', output='sos'); return sosfilt(sos, x)

# ---------------------------------------------------------------- the drums
def kick():
    n = int(0.42 * SR); t = np.arange(n) / SR; f = 46 + 110 * np.exp(-t / 0.035)
    ph = 2 * np.pi * np.cumsum(f) / SR; s = np.sin(ph) * np.exp(-t / 0.2); s[:120] += rng.uniform(-1, 1, 120) * np.linspace(0.5, 0, 120)
    return np.tanh(s * 1.6) * 0.95
def clap():
    n = int(0.3 * SR); nz = rng.uniform(-1, 1, n); e = np.zeros(n)
    for off in (0, 0.011, 0.022): i = int(off * SR); e[i:] += np.exp(-np.arange(n - i) / SR / 0.012) * 0.6
    e += np.exp(-np.arange(n) / SR / 0.11) * 0.45
    return bp(nz * e, 900, 5000) * 1.4
def hat(open_):
    n = int((0.22 if open_ else 0.05) * SR); nz = rng.uniform(-1, 1, n)
    return hp(nz, 7500) * np.exp(-np.arange(n) / SR / (0.07 if open_ else 0.014)) * (0.5 if open_ else 0.28)
def bells():   # sleigh bells: a cluster of little jingles
    n = int(0.16 * SR); t = np.arange(n) / SR; out = np.zeros(n)
    for f in (5200, 6300, 7400, 8800):
        out += np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * np.exp(-t / 0.05) * rng.uniform(0.5, 1)
    return (out + bp(rng.uniform(-1, 1, n), 6000, 12000) * np.exp(-t / 0.03) * 1.5) * 0.12
K, C, HO, HC, SB = kick(), clap(), hat(True), hat(False), bells()
drums = np.zeros(T3)
for bar in range(BARS):
    t0 = bar * BAR
    intro = bar < 2
    for b in range(4):
        if not intro or b >= 2: place(drums, K, t0 + b * BEAT)
        if b in (1, 3) and not intro: place(drums, C, t0 + b * BEAT, 0.8)
        place(drums, HO, t0 + b * BEAT + BEAT / 2, 0.9 if not intro else 0.5)
        for s in range(4): place(drums, HC, t0 + b * BEAT + s * BEAT / 4, 0.7 if s % 2 else 0.4)
    if bar >= 8:
        for s in range(16): place(drums, SB, t0 + s * BEAT / 4 + (0.012 if s % 2 else 0), 1.0 if s % 4 == 2 else 0.55)
    if bar % 8 == 7 and bar > 0:   # a little clap roll into the next section
        for s in range(4): place(drums, C, t0 + 3 * BEAT + s * BEAT / 4, 0.35 + 0.12 * s)
L += drums; R += drums

# ---------------------------------------------------------------- harmony: G | D | Em | C, with a lift in the middle
CH = {'G': (43, [62, 67, 71, 74]), 'D': (38, [62, 66, 69, 74]), 'Em': (40, [59, 64, 67, 71]), 'C': (36, [60, 64, 67, 72])}
chords = ['G', 'D', 'Em', 'C'] * 2 + ['G', 'D', 'Em', 'C', 'G', 'D', 'C', 'D'] + ['Em', 'C', 'G', 'D', 'Em', 'C', 'D', 'D'] + ['G', 'D', 'Em', 'C'] * 2
# bass: disco octaves on the 8ths, a squelchy filtered saw
bass = np.zeros(T3)
for bar, cn in enumerate(chords):
    root = CH[cn][0]
    for e in range(8):
        m = root + (12 if e % 2 else 0); n = int(BEAT / 2 * 0.85 * SR)
        s = saw(hz(m), n, harm=30) * env(n, 0.004, 0.08, 0.5, 0.03, BEAT / 2 * 0.7)
        t = np.arange(n) / SR; fc = 300 + 2200 * np.exp(-t / 0.06)
        # a stepped sweep for the filter envelope
        out = np.zeros(n); seg = 441
        zi = None
        for i in range(0, n, seg):
            b, a = butter(2, fc[i] / (SR / 2), 'low')
            if zi is None: from scipy.signal import lfilter_zi; zi = lfilter_zi(b, a) * 0
            out[i:i + seg], zi = lfilter(b, a, s[i:i + seg], zi=zi)
        place(bass, out, bar * BAR + e * BEAT / 2, 0.55 if bar >= 1 else 0.0)
L += bass; R += bass
# pads: detuned saws, slow in, low-passed; slightly different in each ear
padL, padR = np.zeros(T3), np.zeros(T3)
for bar, cn in enumerate(chords):
    n = int(BAR * SR) + int(0.4 * SR)
    for i, m in enumerate(CH[cn][1]):
        e = env(n, 0.35, 1.0, 0.85, 0.35, BAR)
        a = saw(hz(m) * 1.004, n, phase=i, harm=16) + saw(hz(m) * 0.996, n, phase=2 * i, harm=16)
        b2 = saw(hz(m) * 1.007, n, phase=3 * i, harm=16) + saw(hz(m) * 0.993, n, phase=i + 1, harm=16)
        place(padL, a * e, bar * BAR, 0.05); place(padR, b2 * e, bar * BAR, 0.05)
padL, padR = lp(padL, 2600), lp(padR, 2600)
L += padL; R += padR
# arpeggio: 16ths up and down the chord, a plucky square, panned a little left and right in turns
arp = [np.zeros(T3), np.zeros(T3)]
for bar, cn in enumerate(chords):
    if 8 <= bar < 24 and bar % 2 == 0: continue   # thinner under the melody
    notes = CH[cn][1] + [CH[cn][1][0] + 12]; pat = notes + notes[-2:0:-1]
    for s in range(16):
        m = pat[s % len(pat)] + 12; n = int(0.11 * SR)
        sig = lp(square(hz(m), n), 3800) * env(n, 0.002, 0.05, 0.2, 0.02, 0.07)
        place(arp[s % 2], sig, bar * BAR + s * BEAT / 4, 0.07)
L += arp[0] * 1.0 + arp[1] * 0.45; R += arp[1] * 1.0 + arp[0] * 0.45

# ---------------------------------------------------------------- the melody (original): bars 9-16 (A), 17-24 (B), and A again softly in 25-32
D5, E5, Fs5, G5, A5, B5, C6, D6 = 74, 76, 78, 79, 81, 83, 84, 86
q, h, w, e8 = 1, 2, 4, 0.5
A = [(D5, e8), (G5, e8), (G5, q), (A5, e8), (G5, e8), (B5, q),   (A5, q), (Fs5, e8), (D5, e8), (A5, h),
     (G5, e8), (E5, e8), (G5, q), (B5, e8), (A5, e8), (G5, q),   (E5, q), (G5, q), (E5, h),
     (D5, e8), (G5, e8), (G5, q), (A5, e8), (G5, e8), (B5, q),   (D6, q), (B5, e8), (A5, e8), (Fs5, h),
     (E5, e8), (G5, e8), (C6, q), (B5, e8), (A5, e8), (G5, q),   (A5, h), (D5, q), (Fs5, q)]
B = [(B5, q), (G5, e8), (E5, e8), (B5, q), (A5, q),   (G5, e8), (A5, e8), (G5, e8), (E5, e8), (60 + 12, h),
     (D5, e8), (G5, e8), (B5, q), (D6, q), (B5, q),   (A5, q * 3), (Fs5, q),
     (B5, q), (G5, e8), (E5, e8), (B5, q), (D6, q),   (C6, q), (B5, e8), (A5, e8), (G5, h),
     (A5, e8), (A5, e8), (A5, q), (B5, e8), (A5, e8), (Fs5, q),   (G5, w)]
assert abs(sum(d for _, d in A) - 32) < 1e-6 and abs(sum(d for _, d in B) - 32) < 1e-6
MEL = A + B
# the chords under the melody follow it
lead = np.zeros(T3)
def synth_lead(m, dur):
    n = int((dur * BEAT + 0.25) * SR); t = np.arange(n) / SR
    vib = 1 + 0.004 * np.sin(2 * np.pi * 5.5 * t) * np.clip((t - 0.15) / 0.2, 0, 1)
    f = hz(m) * vib; ph = 2 * np.pi * np.cumsum(f) / SR
    s = sum(np.sin(ph * k) / k for k in range(1, 14)) * 0.55 + sum(np.sin(ph * k * 1.003) / k for k in range(1, 9)) * 0.35   # brassy, a bit chorused
    s = lp(s, 4200) * env(n, 0.012, 0.25, 0.7, 0.12, dur * BEAT * 0.92)
    return s
t = 8 * BAR
for m, d in MEL: place(lead, synth_lead(m, d), t, 0.22); t += d * BEAT
# the last 8 bars: the A tune again, softer, so the loop rolls round to the start
t = 24 * BAR
for m, d in A:
    place(lead, synth_lead(m, d) * 0.6, t, 0.16); t += d * BEAT
# ping-pong echo (3/8 of a beat… a dotted eighth) on the lead
dly = int(BEAT * 0.75 * SR); eL, eR = np.zeros(T3), np.zeros(T3)
eL[dly:] += lead[:-dly] * 0.35; eR[2 * dly:] += lead[:-2 * dly] * 0.28; eL[3 * dly:] += lead[:-3 * dly] * 0.18
L += lead + lp(eL, 3500); R += lead + lp(eR, 3500)

# ---------------------------------------------------------------- a little room, the mix and the loop
def verb(x, g=0.18):
    y = np.zeros_like(x)
    for d, a in ((0.031, 0.5), (0.047, 0.42), (0.071, 0.33), (0.113, 0.25), (0.167, 0.18), (0.241, 0.12)):
        k = int(d * SR); y[k:] += x[:-k] * a
    return lp(y, 5000) * g
L, R = L + verb(L), R + verb(R, 0.17)
L, R = hp(L, 28), hp(R, 28)
L, R = L[N:2 * N], R[N:2 * N]   # the middle copy: tails wrap round
pk = max(np.abs(L).max(), np.abs(R).max()); L, R = np.tanh(L / pk * 1.25) * 0.89, np.tanh(R / pk * 1.25) * 0.89
st = np.stack([L, R], 1)
import wave
with wave.open('/home/claude/ride.wav', 'wb') as wv:
    wv.setnchannels(2); wv.setsampwidth(2); wv.setframerate(SR); wv.writeframes((st * 32767).astype('<i2').tobytes())
print('seconds', N / SR)
