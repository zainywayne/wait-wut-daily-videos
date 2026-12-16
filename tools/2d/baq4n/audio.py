import json, numpy as np, soundfile as sf, librosa
from faster_whisper import WhisperModel
S = json.load(open("script.json")); CB = json.load(open("cb_map.json")); WM = WhisperModel("small", compute_type="int8")
parts, t, segs, sr = [np.zeros(int(0.12 * 24000), np.float32)], 0.12, [], 24000
for sc in S["scenes"]:
    a, r0 = sf.read(CB[sc["shot"]], dtype="float32"); d = len(a) / sr; pause = sc.get("pause", 0.2)
    ws = [w for s_ in WM.transcribe(librosa.resample(a, orig_sr=sr, target_sr=16000), word_timestamps=True, language="en")[0] for w in s_.words]
    words = sc["text"].split()
    if len(ws) == len(words): wt = [[w, t + max(0, x.start)] for w, x in zip(words, ws)]
    else:
        lens = [len(w) + 1 for w in words]; tot = sum(lens); acc = 0; wt = []
        for w, l in zip(words, lens): wt.append([w, t + d * acc / tot]); acc += l
    segs.append({"shot": sc["shot"], "start": t, "dur": d + pause, "words": wt}); parts += [a, np.zeros(int(pause * sr), np.float32)]; t += d + pause
end = 3.4; total = t + end; segs.append({"shot": "end", "start": t, "dur": end, "words": []})
v = np.concatenate(parts); N = int(total * sr); voice = np.zeros(N); voice[:len(v)] = v
voice = np.tanh(voice * 1.15) / 1.15
ir = np.random.default_rng(3).standard_normal(int(0.3 * sr)) * np.exp(-np.arange(int(0.3 * sr)) / sr * 16); ir /= np.abs(ir).sum() / 6
voice = voice * 0.96 + np.convolve(voice, ir)[:N] * 0.05
mus = np.zeros(N); G = {s["shot"]: s for s in segs}; T_ = {k: v_["start"] for k, v_ in G.items()}
def wt(shot, word, nth=0): return [t0 for w, t0 in G[shot]["words"] if word in w.lower()][nth]
def add(t0, y):
    i0 = int(t0 * sr); n = min(len(y), N - i0)
    if n > 0 and i0 >= 0: mus[i0:i0 + n] += y[:n]
def tone(f, d, amp, dec=6, wave="sin"):
    x = np.arange(int(d * sr)) / sr; ph = 2 * np.pi * np.cumsum(np.full(len(x), f) if np.isscalar(f) else f) / sr
    y = np.sin(ph) if wave == "sin" else np.sign(np.sin(ph)) * 0.5
    return y * np.exp(-x * dec) * np.minimum(1, x * 400) * amp
def nz(d, amp, shape, smooth=1):
    n = int(d * sr); y = np.random.default_rng(int(d * 1000)).standard_normal(n)
    if smooth > 1: y = np.convolve(y, np.ones(smooth) / smooth, "same")
    return y * shape(np.arange(n) / sr) * amp
def tick(t0, amp=0.12, f=2600): add(t0, tone(f, 0.04, amp, 90)); add(t0, nz(0.02, amp * 0.5, lambda x: np.exp(-x * 300)))
def ding(t0, base=880, amp=0.12):
    for k, m in enumerate((1, 1.5, 2)): add(t0 + k * 0.06, tone(base * m, 1.2, amp / (k + 1), 3))
def whoosh(t0, d=0.6, amp=0.25, up=True): add(t0, nz(d, amp, lambda x: np.sin(np.pi * x / d) ** 2, 6 if up else 12))
def boom(t0, amp=0.5): x = np.arange(int(1.8 * sr)) / sr; add(t0, np.sin(2 * np.pi * (40 + 60 * np.exp(-x * 6)) * x) * np.exp(-x * 2.2) * amp)
def freeze(t0):  # pitch-falling "vwoom" + glassy shimmer + the world's sound cutting out
    x = np.arange(int(1.2 * sr)) / sr; f = 600 * np.exp(-x * 2.4) + 80; add(t0, np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-x * 2) * 0.22)
    for k, fr in enumerate((1568, 2093, 2637)): add(t0 + 0.05 * k, tone(fr, 1.0, 0.035, 4))
def unfreeze(t0): x = np.arange(int(0.6 * sr)) / sr; f = 120 + 900 * x; add(t0, np.sin(2 * np.pi * np.cumsum(f) / sr) * np.sin(np.pi * x / 0.6) * 0.14)
def clockticks(t0, d, amp=0.05):
    for q in np.arange(0, d, 0.5): tick(t0 + q, amp, 1800 if int(q * 2) % 2 else 2400)
def bed(t0, t1, chord, amp=0.018, wave="sin"):
    i0 = int(t0 * sr); n = int((t1 - t0) * sr); x = np.arange(n) / sr; env = np.minimum(1, x / 0.5) * np.minimum(1, (t1 - t0 - x) / 0.5)
    for f in chord: mus[i0:i0 + n] += np.sin(2 * np.pi * f * x) * env * amp
EV = {k: v_ for k, v_ in T_.items()}
def bonk(t0, amp=0.12): add(t0, tone(1900, 0.12, amp, 40)); add(t0, tone(950, 0.18, amp * 0.6, 30))
def click(t0, amp=0.3): add(t0, nz(0.012, amp, lambda x: np.exp(-x * 400))); add(t0 + 0.008, tone(3200, 0.03, amp * 0.3, 120)); add(t0 + 0.04, nz(0.01, amp * 0.6, lambda x: np.exp(-x * 400)))
def hum(t0, t1, amp=0.012): n = int((t1 - t0) * sr); x = np.arange(n) / sr; add(t0, (np.sin(2 * np.pi * 120 * x) + 0.4 * np.sin(2 * np.pi * 240 * x)) * np.minimum(1, x * 3) * np.minimum(1, (t1 - t0 - x) * 3) * amp)
def crickets(t0, t1, amp=0.008):
    for c in np.arange(t0, t1, 0.9):
        for k in range(3): add(c + k * 0.06, tone(4200, 0.04, amp, 40))
def ping(t0, amp=0.05): add(t0, tone(1568, 0.5, amp, 8)); add(t0 + 0.07, tone(2093, 0.6, amp, 7))
def piano(t0, f, amp=0.05, d=3): add(t0, tone(f, d, amp, 1.6) + tone(f * 2, d, amp * 0.3, 2.6) + tone(f * 3, d, amp * 0.1, 4))
def coin(t0, amp=0.1): add(t0, tone(2637, 0.5, amp, 9)); add(t0 + 0.05, tone(3520, 0.6, amp * 0.7, 8)); add(t0, nz(0.03, amp * 0.6, lambda x: np.exp(-x * 200)))
def poof(t0, amp=0.1): add(t0, nz(0.5, amp, lambda x: np.exp(-x * 7) * np.minimum(1, x * 60), 8))
def scratch(t0, d=0.5, amp=0.05):
    for q in np.arange(0, d, 0.09): add(t0 + q, nz(0.07, amp, lambda x: np.sin(np.pi * x / 0.07), 2))
def murmur(t0, t1, amp=0.02): n = int((t1 - t0) * sr); y = np.convolve(np.random.default_rng(5).standard_normal(n), np.ones(40) / 40, 'same'); x = np.arange(n) / sr; add(t0, y * (0.7 + 0.3 * np.sin(x * 2.3)) * np.minimum(1, x * 2) * np.minimum(1, (t1 - t0 - x) * 2) * amp * 6)
def clink(t0, amp=0.04): add(t0, tone(3200, 0.3, amp, 14)); add(t0 + 0.02, tone(4100, 0.25, amp * 0.6, 16))
def wind(t0, t1, amp=0.03):
    n = int((t1 - t0) * sr); r = np.random.default_rng(11).standard_normal(n); y = np.convolve(r, np.ones(160) / 160, 'same'); x = np.arange(n) / sr
    add(t0, y * (0.6 + 0.4 * np.sin(x * 0.7) * np.sin(x * 0.23 + 1)) * np.minimum(1, x / 1.5) * np.minimum(1, (t1 - t0 - x) / 1.5) * amp * 14)
def sweep(t0, f0, f1, d, amp=0.06): f = np.linspace(f0, f1, int(d * sr)); ph = np.cumsum(f) / sr * 2 * np.pi; x = np.arange(len(f)) / sr; add(t0, np.sin(ph) * np.sin(np.pi * x / d) * amp)
def stamp(t0, amp=0.35): add(t0, tone(70, 0.5, amp, 7)); add(t0, nz(0.08, 0.12, lambda x: np.exp(-x * 60), 3)); add(t0 + 0.02, tone(140, 0.25, amp * 0.4, 12))
def crack(t0, amp=0.1):
    for q in range(5): add(t0 + q * 0.025, nz(0.05, amp * (1 - q * 0.15), lambda x: np.exp(-x * 90), 1))
def bell(t0, f=196, amp=0.07): add(t0, tone(f, 2.4, amp, 1.6)); add(t0, tone(f * 2.01, 1.6, amp * 0.35, 2.4)); add(t0, tone(f * 2.76, 1.0, amp * 0.15, 3.5))

def chimes(t0, n=6, base=1568, gap=0.07, amp=0.025):
    sc = [1, 9/8, 5/4, 3/2, 5/3, 2, 9/4, 5/2]
    for k in range(n): add(t0 + k * gap, tone(base * sc[k % 8] * (2 if k >= 8 else 1), 0.9, amp, 5))
def drone(t0, t1, amp=0.016): bed(t0, t1, [55, 82.4, 110.2], amp)
wind(0, total, 0.02)
EV["chain"] = wt("h1", "chain"); [clink(EV["chain"] + k * 0.09, 0.05) for k in range(4)]
EV["forgot"] = wt("h1", "forgot"); bell(EV["forgot"], 147, 0.06); drone(EV["forgot"], T_["s1"] + 4, 0.014)
EV["abraham"] = wt("h1", "abraham")
EV["slaughtered"] = wt("s1", "slaughtered"); EV["slaves"] = wt("s1", "slaves"); stamp(EV["slaves"], 0.15)
EV["moses"] = wt("s1", "moses"); bell(EV["moses"], 294, 0.07); chimes(EV["moses"] + 0.1, 6, 1319, 0.08, 0.02); EV["out"] = wt("s1", "out")
for k in range(4): clink(EV["out"] + 0.1 + k * 0.12, 0.05)
EV["sea"] = wt("s2", "sea"); EV["split"] = wt("s2", "split"); whoosh(EV["split"] - 0.3, 1.6, 0.16); boom(EV["split"], 0.2)
EV["dry"] = wt("s2", "dry"); EV["drown"] = wt("s2", "drown"); whoosh(EV["drown"] - 0.4, 1.4, 0.2); boom(EV["drown"], 0.35)
EV["renewed"] = wt("s3", "renewed"); stamp(EV["renewed"], 0.2); EV["favour"] = wt("s3", "favour"); chimes(EV["favour"], 6)
EV["fulfil"] = wt("s3", "fulfil"); EV["yours"] = wt("s3", "yours"); stamp(EV["yours"], 0.3); chimes(EV["yours"] + 0.1, 8, 1319, 0.05, 0.02)
EV["clouds"] = wt("s4", "clouds"); whoosh(EV["clouds"] - 0.2, 1.2, 0.05); EV["manna"] = wt("s4", "manna"); EV["quail"] = wt("s4", "quail")
for k in range(5): ping(EV["manna"] + k * 0.12, 0.02)
EV["rock"] = wt("s4", "rock"); crack(EV["rock"] + 0.2, 0.1); EV["tw"] = wt("s4", "twelve")
for k in range(12): add(EV["tw"] + 0.05 + k * 0.09, tone(1047 * [1, 9/8, 5/4, 4/3, 3/2, 5/3, 15/8, 2, 9/4, 5/2, 8/3, 3][k], 0.7, 0.02, 5))
EV["tribes"] = wt("s4", "tribes")
EV["rescued"] = wt("s5", "rescued"); EV["fed"] = wt("s5", "fed"); EV["watered"] = wt("s5", "watered")
for q in (EV["rescued"], EV["fed"], EV["watered"]): stamp(q, 0.22)
EV["loyalty"] = wt("s5", "loyalty"); bell(EV["loyalty"], 196, 0.07)
EV["forty"] = wt("s6", "forty"); clockticks(EV["forty"], 2.2, 0.03); EV["calf"] = wt("s6", "calf"); drone(EV["calf"] - 0.3, T_["s7"] + 0.5, 0.022); crack(EV["calf"], 0.08)
EV["forgave"] = wt("s7", "forgave"); bell(EV["forgave"], 262, 0.07); chimes(EV["forgave"] + 0.1, 8); EV["grateful"] = wt("s7", "grateful")
EV["mountain"] = wt("s8", "mountain"); boom(EV["mountain"], 0.45); drone(EV["mountain"] - 0.2, total, 0.02)
EV["end"] = T_["end"]; stamp(EV["end"] + 0.2, 0.18); bell(EV["end"] + 0.25, 147, 0.06)
mix = voice + mus; mix /= max(1, np.abs(mix).max() / 0.95); sf.write("audio.wav", mix.astype(np.float32), sr)
json.dump({"total": total, "ev": EV, "segs": segs}, open("timing.json", "w"), indent=1); print("total", round(total, 1))
