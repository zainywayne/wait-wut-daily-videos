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
end = 2.6; total = t + end; segs.append({"shot": "end", "start": t, "dur": end, "words": []})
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
# --- spin: decelerating reel ticks, then the land
land = wt("spin", "infinite") - 0.08; EV["land"] = land; s0 = wt("hook", "roll") + 0.1; EV["s0"] = s0; D = 52; EV["reelD"] = D
add(s0 - 0.05, tone(180, 0.15, 0.25, 25)); add(s0 - 0.05, nz(0.06, 0.2, lambda x: np.exp(-x * 80))); whoosh(s0, 0.7, 0.22)
prev = 0
for i in range(int((land - s0) * 2000)):
    tt = s0 + i / 2000; k = (tt - s0) / (land - s0); pos = D * (1 - (1 - k) ** 2.2); idx = int(pos + 0.5)
    if idx != prev: prev = idx; tick(tt, 0.06 + 0.08 * k, 2000 + 700 * k)
x = np.arange(int((land - s0) * sr)) / sr; add(s0, np.sin(2 * np.pi * np.cumsum(220 + 330 * (x / x[-1]) ** 2) / sr) * (x / x[-1]) ** 2 * 0.05)
ding(land, 784, 0.18); boom(land, 0.35); add(land, nz(0.9, 0.1, lambda x: np.exp(-x * 5), 2))
for k in range(10): add(land + 0.05 + k * 0.045, tone(1568 * (1.04 ** k), 0.25, 0.03, 12))
def chaching(t0, amp=0.12):
    add(t0, nz(0.08, amp * 0.8, lambda x: np.exp(-x * 60), 2)); ding(t0 + 0.06, 1318.5, amp); ding(t0 + 0.14, 1760, amp * 0.8)
def coin(t0, amp=0.05): add(t0, tone(2637, 0.18, amp, 22) + tone(3520, 0.18, amp * 0.6, 26))
def pop(t0, amp=0.12): x = np.arange(int(0.12 * sr)) / sr; add(t0, np.sin(2 * np.pi * np.cumsum(300 + 1400 * x / 0.12) / sr) * np.exp(-x * 30) * amp)
EV["poof"] = wt("def", "appears"); chaching(EV["poof"]); whoosh(EV["poof"] - 0.3, 0.4, 0.12)
EV["done"] = wt("u1", "done"); chaching(EV["done"], 0.1); EV["hundred"] = wt("u1", "hundred"); pop(EV["hundred"])
for w_ in ("shoes", "phone", "car"): EV[w_] = wt("u2", w_); pop(EV[w_]); coin(EV[w_] + 0.08)
add(EV["car"] + 0.2, nz(0.9, 0.1, lambda x: np.sin(np.pi * x / 0.9), 4))
EV["ten"] = wt("u3", "ten"); EV["house"] = wt("u3", "house"); chaching(EV["ten"]); ding(EV["house"], 523.3, 0.14)
for q in range(16): coin(EV["ten"] + 0.2 + q * 0.09, 0.03)
# the catch: red reel, slower, heavier
EV["c_spin"] = T_["catch"] + 0.2; EV["c_land"] = T_["catch2"] - 0.25; q = EV["c_spin"]; gap = 0.07
while q < EV["c_land"] - 0.05: tick(q, 0.11, 900); q += gap; gap *= 1.12
boom(EV["c_land"], 0.55); add(EV["c_land"], tone(110, 1.5, 0.12, 2, "sq"))
EV["taken"] = wt("catch2", "taken"); whoosh(EV["taken"] - 0.1, 0.5, 0.2, False); add(EV["taken"], tone(220, 0.6, 0.08, 4, "sq"))
EV["millions"] = wt("fake", "millions"); EV["penny"] = wt("fake", "penny")
for q in range(14): coin(EV["millions"] + 0.1 + q * 0.11, 0.025)
add(T_["fake"] + 0.2, tone(660, 0.3, 0.05, 8)); add(T_["fake"] + 0.5, tone(880, 0.4, 0.05, 6))
EV["ring"] = wt("call", "calls")
for q in range(3):
    for r_ in range(8): add(EV["ring"] - 0.2 + q * 0.5 + r_ * 0.05, tone(1400 if r_ % 2 else 1700, 0.05, 0.05, 10))
EV["declined"] = wt("call", "declined"); add(EV["declined"], tone(180, 0.5, 0.12, 2, "sq")); add(EV["declined"] + 0.25, tone(150, 0.5, 0.1, 2, "sq"))
EV["zero"] = wt("call", "zero"); boom(EV["zero"], 0.5)
EV["strangers"] = wt("twist", "strangers"); EV["loves"] = wt("twist", "loves"); boom(EV["loves"], 0.45); add(EV["loves"], tone(98, 2.2, 0.08, 1.2, "sq"))
EV["paid"] = wt("math", "paid"); EV["owes"] = wt("math", "owes"); EV["nine"] = wt("math", "nine"); boom(EV["paid"], 0.3)
q = EV["owes"]
while q < EV["nine"] + 0.6: tick(q, 0.07, 1500); q += 0.08
boom(EV["nine"] + 0.6, 0.45)
EV["yes"] = wt("ask", "yes"); EV["no"] = wt("ask", "no"); ding(EV["yes"], 988, 0.08); add(EV["no"], tone(196, 0.5, 0.1, 5, "sq"))
# score: bright plucky pulse until the catch, dark bed, fake-calm on the head fake, then the drop at the call
for b in np.arange(0.3, T_["catch"], 0.4): add(b, tone([523.3, 659.3, 784, 659.3][int(b / 0.4) % 4], 0.25, 0.03, 12))
for b in np.arange(0.3, T_["catch"], 0.8): add(b, tone(130.8, 0.4, 0.05, 6))
bed(T_["catch"], T_["fake"], (55, 82.4, 110), 0.03)
bed(T_["fake"], T_["call"], (261.6, 329.6, 392), 0.014)
bed(T_["call"], total - 0.2, (49, 73.4, 98, 116.5), 0.028)
for b in np.arange(T_["call"], T_["ask"], 0.9): add(b, tone(55, 0.3, 0.09, 7)); add(b + 0.22, tone(55, 0.3, 0.06, 7))
mix = voice + mus; mix /= max(1, np.abs(mix).max() / 0.95); sf.write("audio.wav", mix.astype(np.float32), sr)
json.dump({"total": total, "ev": EV, "segs": segs}, open("timing.json", "w"), indent=1); print("total", round(total, 1))
