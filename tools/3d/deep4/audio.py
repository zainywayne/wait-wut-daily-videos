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
end = 1.6; total = t + end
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
EV["h"] = 0.0
# ethereal shimmer for the stars (hook + Under)
def shimmer(t0, d, amp=0.02):
    rng = np.random.default_rng(int(t0 * 13))
    for q in range(int(d * 7)):
        s0 = t0 + rng.random() * d; note(s0, [1318.5, 1567.98, 1975.5, 2349.3, 2637.0][rng.integers(5)], amp * (0.5 + rng.random()), 3.5, 1.2)
def pad(t0, d, chord, amp=0.022):
    i0 = int(t0 * sr); n = min(int(d * sr), N - i0)
    if n <= 0: return
    x = np.arange(n) / sr; env = np.minimum(1, x / 0.8) * np.minimum(1, (d - x) / 0.8)
    for f in chord: mus[i0:i0 + n] += (np.sin(2 * np.pi * f * x) + 0.25 * np.sin(2 * np.pi * f * 2.003 * x)) * env * amp
EV["rec"] = T_["rec"]; EV["b1"] = T_["b1"]; EV["b2"] = T_["b2"]; EV["barry"] = T_["barry"]; EV["ride"] = T_["ride"]
EV["fake"] = T_["fake"]; EV["dive"] = T_["dive"]; EV["floor"] = T_["floor"]; EV["surf"] = T_["surf"]; EV["below"] = T_["below"]
EV["under"] = T_["under"]; EV["her"] = T_["her"]; EV["eye"] = T_["eye"]; EV["watch"] = T_["watch"]; EV["knock"] = T_["knock"]
shimmer(0.05, EV["rec"] - 0.1, 0.018); pad(0.0, EV["rec"], (220.0, 277.2, 329.6, 415.3), 0.016)
creak(EV["rec"] + 0.3, 1.8, 0.06); moan(EV["rec"] + 0.8, 2.2, 0.06)
# straps + buckles
EV["s1"] = wt("b1", "cargo"); noise(EV["s1"], 0.35, 0.16, 2, lambda x: np.sin(np.pi * x / 0.35))
EV["s2"] = EV["s1"] + 0.45; noise(EV["s2"], 0.35, 0.16, 2, lambda x: np.sin(np.pi * x / 0.35))
EV["bolt"] = wt("b2", "bolted")
for q in range(3): note(EV["bolt"] + 0.1 + q * 0.14, 1700 + q * 150, 0.05, 40, 0.06)
EV["k1"] = wt("b2", "two") + 0.05; EV["k2"] = EV["k1"] + 0.32
for k in ("k1", "k2"): note(EV[k], 2400, 0.09, 60, 0.05); note(EV[k] + 0.03, 1200, 0.06, 50, 0.06)
beep(EV["barry"] + 0.05, 2, 0.03, 990)
# depth going the wrong way
EV["dep"] = T_["fake"] - 0.2
for q in range(8): note(EV["dep"] + q * 0.28, 660 + q * 40, 0.035, 30, 0.1)
# the dive: whoosh + groan
EV["turn"] = T_["dive"]; noise(EV["turn"], 2.4, 0.22, 4, lambda x: np.sin(np.pi * x / 2.4) * (0.4 + x / 2.4)); moan(EV["turn"] + 0.2, 2.0, 0.12)
creak(EV["turn"], 2.0, 0.08)
# rushing floor then the flash at the cut word
EV["flash"] = T_["surf"] - 0.05
noise(EV["floor"], EV["flash"] - EV["floor"], 0.3, 3, lambda x: (x / max(0.01, EV["flash"] - EV["floor"])) ** 2)
i0 = int(EV["flash"] * sr); n = int(3.0 * sr); x = np.arange(n) / sr
mus[i0:i0 + n] += np.sin(2 * np.pi * (34 + 50 * np.exp(-x * 5)) * x) * np.exp(-x * 1.1) * 0.5
note(EV["flash"], 1760, 0.05, 1.2, 3); note(EV["flash"], 2637, 0.03, 1.0, 3)
# the Under: wide, calm, wrong
pad(EV["surf"], EV["knock"] - EV["surf"] + 1.0, (110.0, 164.8, 246.9, 329.6), 0.02)
shimmer(EV["surf"] + 0.4, EV["eye"] - EV["surf"], 0.016)
beep(wt("under", "ocean") + 0.6, 2, 0.025, 990)
moan(EV["her"] + 0.1, 3.0, 0.11)
for f in (138.6, 164.8, 207.7): note(EV["eye"] + 0.3, f, 0.05, 0.8, 2.6)
# watch ticks then stops
EV["stop"] = wt("watch", "stops") + 0.1
for q in range(5): note(EV["watch"] - 0.2 + q * 0.25, 3200, 0.03, 80, 0.03)
note(EV["stop"] + 0.25, 3200, 0.04, 80, 0.03)
# three knocks under the floor
EV["kn"] = wt("knock", "floor") + 0.55
for q in range(3): knock(EV["kn"] + q * 0.42, 0.7)
EV["ask"] = T_["ask"]; EV["o1"] = wt("ask", "one"); EV["o2"] = wt("ask", "two"); EV["o3"] = wt("ask", "three")
for k in ("o1", "o2", "o3"): note(EV[k], 880, 0.06, 12, 0.25)
# score: low pulse until the flash, silence beat, then the pad carries it
for t0 in np.arange(EV["rec"], EV["dive"], 0.5): note(t0, 41.2 if int(t0 / 0.5) % 4 else 55.0, 0.05, 5, 0.5)
for t0 in np.arange(EV["dive"], EV["flash"], 0.25): note(t0, 55.0 if int(t0 / 0.25) % 2 else 73.4, 0.06, 6, 0.25)
i0 = int(EV["ask"] * sr); n = int((total - EV["ask"]) * sr); xx = np.arange(n) / sr; mus[i0:i0 + n] += np.sin(2 * np.pi * 46 * xx) * np.minimum(1, xx) * 0.07
mus[int((total - 1.0) * sr):] *= np.linspace(1, 0, N - int((total - 1.0) * sr))
mix = voice + mus; mix *= np.minimum(1, (total - tt) / 0.08); mix /= max(1, np.abs(mix).max() / 0.95)
sf.write("audio.wav", mix.astype(np.float32), sr)
json.dump({"total": total, "ev": EV, "segs": segs}, open("timing.json", "w"), indent=1); print("total", round(total, 1))
