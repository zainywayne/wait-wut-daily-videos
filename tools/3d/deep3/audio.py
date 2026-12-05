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
end = 2.2; total = t + end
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
EV["h"] = 0.0; beep(0.15, 3, 0.035, 660)
EV["why"] = T_["why"]; EV["eye"] = T_["eye"]; moan(EV["eye"] + 0.3, 2.4, 0.08)
EV["q"] = T_["q"]
EV["b1"] = T_["b1"]; EV["rip"] = wt("b1", "rips"); noise(EV["rip"] + 0.1, 0.4, 0.22, 3, lambda x: np.exp(-x * 8))
EV["b2"] = T_["b2"]; EV["bolts"] = wt("b2", "spare")
for q in range(4): note(EV["bolts"] + 0.1 + q * 0.18, 1500 + q * 200, 0.05, 40, 0.06)
EV["b3"] = T_["b3"]; EV["punch"] = wt("b3", "punches"); creak(EV["b3"] + 0.2, 1.6, 0.06); noise(EV["punch"], 0.6, 0.15, 1, lambda x: np.sin(np.pi * x / 0.6))
EV["b4"] = T_["b4"]; EV["seal"] = wt("b4", "seals"); noise(EV["seal"] + 0.1, 0.9, 0.08, 2, lambda x: np.sin(np.pi * x / 0.9))
EV["push"] = T_["push"]; EV["pushw"] = wt("push", "pushes")
for q in range(6): note(EV["pushw"] + q * 0.09, 200 + q * 40, 0.05, 20, 0.08)
EV["fake"] = T_["fake"]; EV["catches"] = wt("fake", "catches"); knock(EV["catches"] + 0.1, 0.3)
EV["reveal"] = T_["reveal"]
for f in (110.0, 130.8, 164.8): note(EV["reveal"] + 0.2, f, 0.04, 0.9, 2.2)
EV["stuck"] = T_["stuck"]; moan(EV["stuck"] + 0.3, 2.6, 0.1)
EV["means"] = T_["means"]; EV["lift"] = T_["lift"]
i0 = int(EV["lift"] * sr); n = int(2.2 * sr); x = np.arange(n) / sr; mus[i0:i0 + n] += np.sin(2 * np.pi * (36 + 40 * np.exp(-x * 4)) * x) * np.exp(-x * 1.2) * 0.55 + np.random.default_rng(3).standard_normal(n) * np.exp(-x * 2) * 0.12
creak(EV["lift"] + 0.1, 1.8, 0.08)
EV["hatch"] = T_["hatch"]; creak(EV["hatch"] + 0.4, 2.0, 0.07)
EV["where"] = T_["where"]; bubbles(EV["where"], 2.0, 0.04)
EV["depth"] = T_["depth"]; EV["down"] = wt("depth", "dropping")
for q in range(6): note(EV["down"] + q * 0.35, 880, 0.03, 30, 0.1)
EV["up"] = T_["up"]
for f in (220.0, 277.2, 329.6): note(EV["up"] + 0.2, f, 0.04, 0.9, 2.4)
EV["pop"] = T_["pop"]; EV["pops"] = wt("pop", "pops") + 0.15; knock(EV["pops"], 0.6); noise(EV["pops"], 1.2, 0.2, 1, lambda x: np.exp(-x * 2))
EV["ask"] = T_["ask"]; EV["o1"] = wt("ask", "one"); EV["o2"] = wt("ask", "two"); EV["o3"] = wt("ask", "three")
for k in ("o1", "o2", "o3"): note(EV[k], 880, 0.06, 12, 0.25)
# score: tense pulse in loop 1, drops at the head fake, rises in loop 2, hit on the pop
for t0 in np.arange(0.05, EV["fake"], 0.5): note(t0, 41.2 if int(t0 / 0.5) % 4 else 55.0, 0.05, 5, 0.5)
pad = [(110.0, 130.8, 164.8), (98.0, 116.5, 146.8)]
for k_, t0 in enumerate(np.arange(0.0, EV["fake"] - 0.3, 2.0)): [note(t0, f, 0.018, 0.7, 2.2) for f in pad[k_ % 2]]
for t0 in np.arange(EV["lift"], EV["pop"], 0.34): note(t0, 55.0 if int(t0 / 0.34) % 2 else 82.4, 0.05, 6, 0.3)
i0 = int(EV["ask"] * sr); n = int((total - EV["ask"]) * sr); xx = np.arange(n) / sr; mus[i0:i0 + n] += np.sin(2 * np.pi * 46 * xx) * np.minimum(1, xx) * 0.08
mus[int((total - 1.0) * sr):] *= np.linspace(1, 0, N - int((total - 1.0) * sr))
mix = voice + mus; mix *= np.minimum(1, (total - tt) / 0.08); mix /= max(1, np.abs(mix).max() / 0.95)
sf.write("audio.wav", mix.astype(np.float32), sr)
json.dump({"total": total, "ev": EV, "segs": segs}, open("timing.json", "w"), indent=1); print("total", round(total, 1))
