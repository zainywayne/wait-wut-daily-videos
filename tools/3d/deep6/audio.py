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
# hook: three knocks on the bunker hatch on frame one, thunder
for q in range(3): knock(0.05 + q * 0.42, 0.6)
EV["kn0"] = 0.05; noise(1.5, 2.5, 0.18, 40, lambda x: np.exp(-x * 1.2) * np.minimum(1, x * 8))
noise(0, T_["r3"], 0.05, 6, lambda x: 0.6 + 0.4 * np.sin(2 * np.pi * x / 3.0))   # rain
EV["flash1"] = T_["h2"] + 0.3; noise(EV["flash1"], 2.0, 0.22, 60, lambda x: np.exp(-x * 1.6))
EV["dig"] = wt("r1", "dug"); [noise(EV["dig"] + k_ * 0.35, 0.15, 0.12, 4, lambda x: np.exp(-x * 25)) for k_ in range(5)]
EV["me"] = wt("r2", "me"); note(EV["me"], 220, 0.08, 3, 1.5); bubbles(EV["me"] + 0.2, 1.0, 0.04)
pad(T_["r3"], T_["r5"] - T_["r3"], (110.0, 164.8, 196.0), 0.018)
EV["k1"] = wt("r3", "three"); [knock(wt("r3", "knocks") + 0.1 + q * 0.38, 0.45) for q in range(3)]
EV["lights"] = wt("r4", "lights"); bonk(EV["lights"], 0.3); EV["eye"] = wt("r4", "eye"); moan(EV["eye"] - 0.1, 2.4, 0.09)
EV["drag"] = wt("r5", "dragged"); noise(EV["drag"], 1.6, 0.2, 30, lambda x: np.sin(np.pi * np.minimum(1, x / 1.6)))
pad(T_["r5"], T_["c4"] - T_["r5"], (220.0, 277.2, 329.6, 415.3), 0.016); shimmer(T_["r5"], T_["c4"] - T_["r5"], 0.012)
EV["lunge"] = wt("c1", "lunges"); noise(EV["lunge"] - 0.1, 0.8, 0.3, 20, lambda x: np.exp(-x * 4)); moan(EV["lunge"], 1.8, 0.1)
for q in range(4): note(T_["c1"] + 0.3 + q * 0.6, 659.3, 0.02, 10, 0.2)
EV["push"] = wt("c2", "pushing"); noise(EV["push"], 1.4, 0.12, 40, lambda x: np.sin(np.pi * np.minimum(1, x / 1.4)))
EV["glass"] = wt("c3", "glass"); note(EV["glass"], 1975.5, 0.04, 4, 1.2)
EV["w1"] = T_["w1"]; note(EV["w1"], 523.3, 0.03, 2, 2.5); note(EV["w1"] + 0.05, 659.3, 0.025, 2, 2.5)
EV["wrap"] = wt("c4", "wraps"); noise(EV["wrap"], 3.4, 0.2, 30, lambda x: np.minimum(1, x * 2) * np.exp(-x * 0.4)); bubbles(EV["wrap"], 3.0, 0.05)
EV["kh"] = wt("c5", "knocks") + 0.15; [knock(EV["kh"] + q * 0.38, 0.5) for q in range(3)]; EV["open"] = wt("c5", "open"); creak(EV["open"] - 0.3, 1.0, 0.06); noise(EV["open"] + 0.1, 1.2, 0.15, 10, lambda x: np.exp(-x * 2))
EV["sat"] = T_["sat"]; pad(T_["sat"], T_["bed"] - T_["sat"], (261.6, 329.6, 392.0, 523.3), 0.02)
for q in range(6): note(T_["sat"] + 0.1 + q * 0.45, [523.3, 659.3, 784.0, 659.3, 587.3, 523.3][q], 0.025, 6, 0.6)
pad(T_["bed"], T_["flood"] - T_["bed"] + 1.0, (196.0, 246.9, 293.7), 0.016)
EV["flood"] = wt("flood", "floods"); EV["2069"] = wt("flood", "twenty"); moan(EV["2069"] + 0.3, 2.6, 0.08); note(EV["2069"] + 0.2, 98.0, 0.1, 0.8, 3.0)
EV["next"] = T_["next"]; [knock(T_["next"] - 0.9 + q * 0.38, 0.35) for q in range(3)]
mus[int((total - 1.0) * sr):] *= np.linspace(1, 0, N - int((total - 1.0) * sr))
mix = voice + mus; mix *= np.minimum(1, (total - tt) / 0.08); mix /= max(1, np.abs(mix).max() / 0.95)
sf.write("audio.wav", mix.astype(np.float32), sr)
json.dump({"total": total, "ev": EV, "segs": segs}, open("timing.json", "w"), indent=1); print("total", round(total, 1))
