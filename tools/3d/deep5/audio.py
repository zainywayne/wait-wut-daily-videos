import json, sys, numpy as np, soundfile as sf
W = "/home/claude/shorts_work"
S = json.load(open("script.json")); CB = json.load(open("cb_map.json"))
from faster_whisper import WhisperModel
WM = WhisperModel("small", compute_type="int8")
parts, t, segs, sr = [], 0.55, [], 24000
parts.append(np.zeros(int(0.55 * sr), np.float32))
for sc in S["scenes"]:
    a, r0 = sf.read(CB[sc["shot"]], dtype="float32"); assert r0 == sr
    d = len(a) / sr; pause = sc.get("pause", 0.2)
    # real word timings from whisper (the file path loader is broken here, so pass the array)
    import librosa; a16 = librosa.resample(a, orig_sr=sr, target_sr=16000)
    ws = [w for s_ in WM.transcribe(a16, word_timestamps=True, language="en")[0] for w in s_.words]
    words = sc["text"].split()
    if len(ws) == len(words): wt = [[w, t + max(0, x.start)] for w, x in zip(words, ws)]
    else:
        lens = [len(w) + 1 for w in words]; tot = sum(lens); acc = 0; wt = []
        for w, l in zip(words, lens): wt.append([w, t + d * acc / tot]); acc += l
    segs.append({"shot": sc["shot"], "start": t, "dur": d + pause, "words": wt})
    parts += [a.astype(np.float32), np.zeros(int(pause * sr), np.float32)]; t += d + pause
end = 1.6; total = t + end
segs.append({"shot": "end", "start": t, "dur": end, "words": []})
v = np.concatenate(parts); N = int(total * sr); voice = np.zeros(N); voice[:len(v)] = v
# warmth + gentle compression + small room, so it sounds less synthetic
lo = np.convolve(voice, np.ones(24) / 24, 'same'); voice = voice + 0.15 * lo
voice = np.tanh(voice * 1.2) / 1.2
ir = np.random.default_rng(3).standard_normal(int(0.35 * sr)) * np.exp(-np.arange(int(0.35 * sr)) / sr * 14); ir /= np.abs(ir).sum() / 6
wet = np.convolve(voice, ir)[:N]; voice = voice * 0.95 + wet * 0.07
tt = np.arange(N) / sr; mus = np.zeros(N)
g = lambda n: next(x for x in segs if x["shot"] == n); sec = lambda n: g(n)["start"]
def wt(shot, word, nth=0):
    hits = [t0 for w, t0 in g(shot)["words"] if word in w.lower()]; return hits[nth]
def note(t0, f, amp, dec=9, dur=0.5):
    i0 = int(t0 * sr); n = min(int(dur * sr), N - i0)
    if n <= 0 or i0 < 0: return
    x = np.arange(n) / sr; mus[i0:i0 + n] += (np.sin(2 * np.pi * f * x) + 0.3 * np.sin(4 * np.pi * f * x) * np.exp(-x * 6)) * np.exp(-x * dec) * np.minimum(1, x * 300) * amp
def beep(t0, n_=3, amp=0.07, f=1760):
    for q in range(n_):
        i0 = int((t0 + q * 0.16) * sr); n = int(0.09 * sr)
        if i0 + n >= N: return
        x = np.arange(n) / sr; mus[i0:i0 + n] += np.sign(np.sin(2 * np.pi * f * x)) * amp * np.minimum(1, x * 400) * np.minimum(1, (0.09 - x) * 400)
def bonk(t0, amp=0.5):
    i0 = int(t0 * sr); n = int(0.25 * sr); x = np.arange(n) / sr; mus[i0:i0 + n] += np.sin(2 * np.pi * (90 + 160 * np.exp(-x * 30)) * x) * np.exp(-x * 16) * amp + np.random.default_rng(int(t0 * 50)).standard_normal(n) * np.exp(-x * 70) * amp * 0.4
def noise(t0, dur, amp, smooth, shape):
    i0 = int(t0 * sr); n = min(int(dur * sr), N - i0); x = np.arange(n) / sr; nz = np.convolve(np.random.default_rng(int(t0 * 100)).standard_normal(n), np.ones(smooth) / smooth, 'same'); mus[i0:i0 + n] += nz * shape(x) * amp
EV = {}

names = [x["shot"] for x in segs if x["shot"] != "end"]; T_ = {n: sec(n) for n in names}
def knock(t0, amp=0.55):
    i0 = int(t0 * sr); n = int(0.9 * sr)
    if i0 + n >= N: return
    x = np.arange(n) / sr; th = np.sin(2 * np.pi * (60 + 90 * np.exp(-x * 40)) * x) * np.exp(-x * 9)
    ring = (np.sin(2 * np.pi * 318 * x) + 0.6 * np.sin(2 * np.pi * 517 * x) + 0.3 * np.sin(2 * np.pi * 893 * x)) * np.exp(-x * 4.5) * 0.18
    clk = np.random.default_rng(int(t0 * 77)).standard_normal(n) * np.exp(-x * 120) * 0.5
    mus[i0:i0 + n] += (th + ring + clk) * amp
def ping(t0, amp=0.06):
    for d, a_ in ((0, 1), (0.45, 0.35), (0.9, 0.12)):
        i0 = int((t0 + d) * sr); n = int(0.6 * sr)
        if i0 + n >= N: return
        x = np.arange(n) / sr; mus[i0:i0 + n] += np.sin(2 * np.pi * 1320 * x) * np.exp(-x * 7) * np.minimum(1, x * 400) * amp * a_
def bubbles(t0, d, amp=0.05):
    rng = np.random.default_rng(int(t0 * 31))
    for q in range(int(d * 9)):
        s0 = t0 + rng.random() * d; i0 = int(s0 * sr); n = int(0.06 * sr)
        if i0 + n >= N: continue
        x = np.arange(n) / sr; f = 500 + rng.random() * 900; mus[i0:i0 + n] += np.sin(2 * np.pi * (f + 3000 * x) * x) * np.sin(np.pi * x / 0.06) * amp
def creak(t0, d=1.2, amp=0.06):
    i0 = int(t0 * sr); n = int(d * sr)
    if i0 + n >= N: return
    x = np.arange(n) / sr; f = 70 + 25 * np.sin(2 * np.pi * x * 0.8); ph = np.cumsum(f) / sr; mus[i0:i0 + n] += np.sign(np.sin(2 * np.pi * ph)) * np.sin(np.pi * x / d) * amp * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * x))
def moan(t0, d=2.6, amp=0.1):
    i0 = int(t0 * sr); n = int(d * sr)
    if i0 + n >= N: return
    x = np.arange(n) / sr; f = 140 - 60 * x / d + 10 * np.sin(2 * np.pi * x * 1.3); ph = np.cumsum(f) / sr; mus[i0:i0 + n] += (np.sin(2 * np.pi * ph) + 0.4 * np.sin(4 * np.pi * ph)) * np.sin(np.pi * x / d) ** 2 * amp
# underwater bed
noise(0, total, 0.05, 220, lambda x: 0.7 + 0.3 * np.sin(2 * np.pi * x / 5.0))
EV["h"] = 0.0
# ethereal shimmer + pads for the Under
def shimmer(t0, d, amp=0.02):
    rng = np.random.default_rng(int(t0 * 13))
    for q in range(int(d * 7)):
        s0 = t0 + rng.random() * d; note(s0, [1318.5, 1567.98, 1975.5, 2349.3, 2637.0][rng.integers(5)], amp * (0.5 + rng.random()), 3.5, 1.2)
def pad(t0, d, chord, amp=0.022):
    i0 = int(t0 * sr); n = min(int(d * sr), N - i0)
    if n <= 0: return
    x = np.arange(n) / sr; env = np.minimum(1, x / 0.8) * np.minimum(1, (d - x) / 0.8)
    for f in chord: mus[i0:i0 + n] += (np.sin(2 * np.pi * f * x) + 0.25 * np.sin(2 * np.pi * f * 2.003 * x)) * env * amp
def place(path, t0, gain=1.0, rev=0.0):
    w, r_ = sf.read(path, dtype="float32")
    if r_ != sr:
        import librosa; w = librosa.resample(w, orig_sr=r_, target_sr=sr)
    if rev > 0:
        ir_ = np.random.default_rng(9).standard_normal(int(1.2 * sr)) * np.exp(-np.arange(int(1.2 * sr)) / sr * 4); ir_ /= np.abs(ir_).sum() / 3; w = np.convolve(w, ir_)[:len(w) + int(1.0 * sr)] * rev + np.pad(w, (0, int(1.0 * sr))) * (1 - rev * 0.5)
    i0 = int(t0 * sr); n = min(len(w), N - i0); mus[i0:i0 + n] += w[:n] * gain
for n_ in T_: EV[n_] = T_[n_]
# HOOK: the scream lands on frame one, then again, further away
import os
dad = "dad_0.wav" if os.path.exists("dad_0.wav") else None
if dad: place(dad, 0.03, 0.9, 0.6); place("dad_2.wav" if os.path.exists("dad_2.wav") else dad, T_["h2"] + 0.9, 0.35, 0.9)
noise(0.0, 0.5, 0.25, 3, lambda x: np.exp(-x * 6))
i0 = 0; n = int(1.6 * sr); x = np.arange(n) / sr; mus[i0:i0 + n] += np.sin(2 * np.pi * (36 + 30 * np.exp(-x * 5)) * x) * np.exp(-x * 1.6) * 0.45   # sub hit under the scream
pad(0.0, T_["build"], (55.0, 82.4, 110.0, 130.8), 0.02); noise(0.3, T_["build"], 0.5, 90, lambda x: 0.6 + 0.4 * np.sin(x * 0.9))   # low drone + deep-water rumble
for b in np.arange(T_["air"], T_["build"], 1.0): beep(b, 1, 0.025, 1320)
# build + sponsor: lighter, curious pulse
for t0 in np.arange(T_["build"], T_["launch"], 0.25): note(t0, [392.0, 523.3, 587.3, 659.3][int(t0 / 0.25) % 4], 0.03, 14, 0.25)
for t0 in np.arange(T_["build"], T_["launch"], 0.5): note(t0, 98.0, 0.05, 6, 0.5)
EV["bolt"] = T_["spons2"] + 0.9; bonk(EV["bolt"], 0.35); bonk(EV["bolt"] + 0.6, 0.2); bonk(EV["bolt"] + 0.75, 0.2); bonk(EV["bolt"] + 0.9, 0.2)
noise(T_["spons2"], 0.9, 0.12, 6, lambda x: (x / 0.9) ** 2)
# countdown + ignition
for k_ in range(3): note(wt("launch", ["three", "two", "one"][k_]), 880 if k_ < 2 else 1760, 0.07, 10, 0.3)
EV["ign"] = wt("launch", "one") + 0.5
i0 = int(EV["ign"] * sr); n = int(3.5 * sr); x = np.arange(n) / sr
mus[i0:i0 + n] += np.sin(2 * np.pi * (30 + 45 * np.exp(-x * 4)) * x) * np.exp(-x * 1.2) * 0.55
noise(EV["ign"], T_["win"] - EV["ign"], 0.16, 3, lambda x: np.minimum(1, x * 6) * (0.8 + 0.2 * np.sin(x * 40)) * np.exp(-x * 0.05))
bubbles(EV["ign"], 3, 0.04)
# memories: low drone, flash stings
pad(T_["mem"], T_["win"] - T_["mem"], (110.0, 130.8, 164.8), 0.02)
for w_ in ("woman", "town"):
    tt0 = wt("mem", w_); noise(tt0 - 0.05, 0.6, 0.2, 2, lambda x: np.exp(-x * 5)); note(tt0, 2637, 0.04, 3, 1)
beep(T_["barry"] + 0.05, 3, 0.03, 990)
EV["snap"] = T_["snap"]; i0 = int(EV["snap"] * sr); n = int(1.5 * sr); x = np.arange(n) / sr; mus[i0:i0 + n] += np.sin(2 * np.pi * (40 + 70 * np.exp(-x * 9)) * x) * np.exp(-x * 2.5) * 0.5
# the lighthouse window
shimmer(T_["win"], T_["knock"] - T_["win"], 0.008); pad(T_["win"], T_["knock"] - T_["win"] + 0.5, (138.6, 164.8, 207.7, 277.2), 0.022)
moan(wt("eyes", "thing") - 0.2, 2.6, 0.1)
EV["kn"] = T_["knock"] + 0.05
for q in range(3): knock(EV["kn"] + q * 0.42, 0.75)
EV["o1"] = T_["ask2"]; EV["o2"] = T_["ask3"]; EV["o3"] = T_["ask4"]
for k_ in ("o1", "o2", "o3"): note(EV[k_], 880, 0.06, 12, 0.25)
i0 = int(T_["ask"] * sr); n = int((total - T_["ask"]) * sr); xx = np.arange(n) / sr; mus[i0:i0 + n] += np.sin(2 * np.pi * 46 * xx) * np.minimum(1, xx) * 0.07
mus[int((total - 1.0) * sr):] *= np.linspace(1, 0, N - int((total - 1.0) * sr))
mix = voice + mus; mix *= np.minimum(1, (total - tt) / 0.08); mix /= max(1, np.abs(mix).max() / 0.95)
sf.write("audio.wav", mix.astype(np.float32), sr)
json.dump({"total": total, "ev": EV, "segs": segs}, open("timing.json", "w"), indent=1); print("total", round(total, 1))
