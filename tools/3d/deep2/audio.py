import json, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
W = "/home/claude/shorts_work"
S = json.load(open("script.json")); k = Kokoro(W + "/tts/kokoro-v1.0.onnx", W + "/tts/voices-v1.0.bin")
parts, t, segs, sr = [], 0.15, [], 24000
parts.append(np.zeros(int(0.15 * sr), np.float32))
for sc in S["scenes"]:
    vname = sc.get("voice", S["voice"])
    if vname == "blend": vs = k.get_voice_style("am_michael") * 0.65 + k.get_voice_style("am_fenrir") * 0.35
    else: vs = vname
    jit = [0, 0.03, -0.02, 0.04, -0.01, 0.02, -0.03][len(segs) % 7] if "speed" not in sc else 0   # natural pace variation line to line
    if sc["text"].rstrip().endswith("?"): jit -= 0.03
    if not sc["text"].strip(): a = np.zeros(1, np.float32)
    else: a, sr = k.create(sc["text"], voice=vs, speed=sc.get("speed", S["speed"]) + jit, lang="en-us")
    if sc.get("pitch"):
        f = sc["pitch"]; a = np.interp(np.arange(0, len(a), f), np.arange(len(a)), a).astype(np.float32)
    d = len(a) / sr; pause = sc.get("pause", 0.2)
    words = sc["text"].split(); lens = [len(w) + 1 for w in words]; tot = sum(lens); acc = 0; wt = []
    for w, l in zip(words, lens): wt.append([w, t + d * acc / tot]); acc += l
    segs.append({"shot": sc["shot"], "start": t, "dur": d + pause, "words": wt})
    parts += [a.astype(np.float32), np.zeros(int(pause * sr), np.float32)]; t += d + pause
end = 1.2; total = t + end
segs.append({"shot": "end", "start": t, "dur": end, "words": []})
v = np.concatenate(parts); N = int(total * sr); voice = np.zeros(N); voice[:len(v)] = v
# warmth + gentle compression + small room, so it sounds less synthetic
lo = np.convolve(voice, np.ones(24) / 24, 'same'); voice = voice + 0.35 * lo
voice = np.tanh(voice * 1.6) / 1.6
ir = np.random.default_rng(3).standard_normal(int(0.35 * sr)) * np.exp(-np.arange(int(0.35 * sr)) / sr * 14); ir /= np.abs(ir).sum() / 6
wet = np.convolve(voice, ir)[:N]; voice = voice * 0.9 + wet * 0.12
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
EV["h"] = 0.0; EV["dead"] = wt("h", "dead"); beep(EV["dead"] + 0.2, 3, 0.04, 330)
EV["cold"] = T_["cold"]; EV["kills"] = wt("cold", "kills"); creak(EV["cold"] + 0.3, 1.4, 0.04)
EV["warm"] = T_["warm"]; EV["rip"] = wt("warm", "rip"); EV["strap"] = wt("warm", "strap"); EV["heat"] = wt("warm", "heat")
noise(EV["rip"], 0.35, 0.2, 3, lambda x: np.exp(-x * 9)); noise(EV["strap"], 0.5, 0.12, 2, lambda x: np.sin(np.pi * x / 0.5))
for q in range(4): note(EV["heat"] + 0.2 + q * 0.12, 523.3 * (1.26 ** q), 0.04, 12, 0.3)
EV["wire"] = T_["wire"]; EV["flood"] = wt("wire", "floodlights")
for q in range(6): note(EV["wire"] + 0.2 + q * 0.13, 1400 + (q % 2) * 300, 0.04, 40, 0.05)
EV["aim"] = T_["aim"]; EV["knocking"] = wt("aim", "knocking"); creak(EV["aim"] + 0.1, 1.0, 0.04)
EV["count"] = T_["count"]; EV["c3"] = wt("count", "three"); EV["c2"] = wt("count", "two"); EV["c1"] = wt("count", "one")
for k in ("c3", "c2", "c1"): note(EV[k], 880, 0.06, 10, 0.3)
EV["on"] = T_["on"] + 0.05
i0 = int(EV["on"] * sr); n = int(1.8 * sr); x = np.arange(n) / sr; mus[i0:i0 + n] += np.sin(2 * np.pi * (45 + 80 * np.exp(-x * 6)) * x) * np.exp(-x * 2.2) * 0.55 + np.random.default_rng(9).standard_normal(n) * np.exp(-x * 30) * 0.3
for f in (110.0, 164.8, 220.0): note(EV["on"], f, 0.05, 0.9, 2.5)
EV["cable"] = T_["cable"]; EV["tight"] = wt("cable", "tight"); creak(EV["tight"] - 0.2, 1.6, 0.07)
EV["wall"] = T_["wall"]; EV["wallw"] = wt("wall", "wall"); moan(EV["wall"] + 0.3, 2.8, 0.1)
EV["blink"] = T_["blink"]; EV["blinkw"] = wt("blink", "blinks")
i0 = int((EV["blinkw"] + 0.35) * sr); n = int(2.0 * sr); x = np.arange(n) / sr; mus[i0:i0 + n] += np.sin(2 * np.pi * (38 + 70 * np.exp(-x * 7)) * x) * np.exp(-x * 2.0) * 0.65
for f in (220.0, 233.1, 311.1): note(EV["blinkw"] + 0.35, f, 0.05, 0.8, 3)
EV["ask"] = T_["ask"]
# score: low pulse building to the reveal, silence just before lights
for t0 in np.arange(0.05, EV["count"], 0.5): note(t0, 41.2 if int(t0 / 0.5) % 4 else 55.0, 0.06, 5, 0.5)
pad = [(110.0, 130.8, 164.8), (98.0, 116.5, 146.8)]
for k_, t0 in enumerate(np.arange(0.0, EV["count"] - 0.3, 2.0)): [note(t0, f, 0.022, 0.7, 2.2) for f in pad[k_ % 2]]
for t0 in np.arange(EV["cable"], EV["blinkw"], 0.42): note(t0, 46.2, 0.07, 6, 0.4)
i0 = int(EV["ask"] * sr); n = int((total - EV["ask"]) * sr); xx = np.arange(n) / sr; mus[i0:i0 + n] += np.sin(2 * np.pi * 46 * xx) * np.minimum(1, xx) * 0.1
mus[int((total - 1.2) * sr):] *= np.linspace(1, 0, N - int((total - 1.2) * sr))
mix = voice + mus; mix *= np.minimum(1, (total - tt) / 0.08); mix /= max(1, np.abs(mix).max() / 0.95)
sf.write("audio.wav", mix.astype(np.float32), sr)
json.dump({"total": total, "ev": EV, "segs": segs}, open("timing.json", "w"), indent=1); print("total", round(total, 1))
