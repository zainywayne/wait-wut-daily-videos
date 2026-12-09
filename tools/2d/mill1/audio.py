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
def pop(t0, amp=0.12): x = np.arange(int(0.12 * sr)) / sr; add(t0, np.sin(2 * np.pi * np.cumsum(300 + 1400 * x / 0.12) / sr) * np.exp(-x * 30) * amp)
def piano(t0, f, amp=0.05, d=2.5): add(t0, tone(f, d, amp, 1.8) + tone(f * 2, d, amp * 0.3, 3) + tone(f * 3, d, amp * 0.12, 5))
def crawl(t0, t1, amp=0.05):  # thousands of tiny legs: dense soft ticks
    rng = np.random.default_rng(int(t0 * 7)); n = int((t1 - t0) * 260)
    for q in range(n): add(t0 + rng.random() * (t1 - t0), tone(3000 + rng.random() * 3000, 0.008, amp * (0.3 + rng.random()), 400))
crawl(0.0, T_["turn"], 0.035); add(0.0, nz(0.5, 0.18, lambda x: np.exp(-x * 7), 3)); boom(0.0, 0.3)
EV["nowall"] = wt("hook2", "wall"); pop(EV["nowall"], 0.1); EV["notrap"] = wt("hook2", "trap"); pop(EV["notrap"], 0.1)
EV["front"] = wt("hook2", "front"); ding(EV["front"], 660, 0.08)
whoosh(T_["turn"] - 0.25, 0.4, 0.2); add(T_["turn"], tone(160, 0.25, 0.1, 10, "sq"))
EV["card"] = wt("asch1", "three"); pop(EV["card"]); EV["which"] = wt("asch1", "which"); ding(EV["which"], 880, 0.07)
EV["actor"] = wt("asch2", "actor"); boom(EV["actor"], 0.3); EV["obo"] = wt("asch2", "one")
for k in range(7): pop(EV["obo"] + k * 0.3, 0.09)
EV["wrong"] = wt("asch2", "wrong"); add(EV["wrong"], tone(196, 0.4, 0.1, 5, "sq"))
EV["tof"] = wt("asch3", "three")
for k in range(4): pop(EV["tof"] + k * 0.18, 0.1)
EV["recall"] = T_["recall"]; boom(EV["recall"], 0.4); crawl(T_["recall"], T_["you"], 0.03)
for w_ in ("laugh", "shoes", "plans"): EV[w_] = wt("you", w_); pop(EV[w_])
EV["right"] = wt("out1", "right"); ding(EV["right"], 1046.5, 0.12); ding(EV["right"] + 0.12, 1318.5, 0.1)
EV["eighty"] = wt("out2", "eighty"); whoosh(EV["eighty"] - 0.5, 0.5, 0.15, False); ding(EV["eighty"] + 0.05, 1568, 0.1)
EV["can"] = wt("phil", "can.") if any("can." in w.lower() for w, _ in G["phil"]["words"]) else wt("phil", "can"); add(EV["can"] - 0.6, nz(0.6, 0.12, lambda x: (x / 0.6) ** 3, 6)); ding(EV["can"], 784, 0.12)
crawl(T_["phil"], EV["can"], 0.025)
EV["first"] = wt("phil2", "first"); ding(EV["first"], 1046.5, 0.08)
EV["who"] = wt("ask", "who"); pop(EV["who"])
# score: low tense pulse, a dark drop at the recall, then warm major piano from the way out
for b in np.arange(0.3, T_["recall"], 0.5): add(b, tone(73.4, 0.3, 0.06, 7)); add(b + 0.25, tone(110, 0.15, 0.025, 12))
bed(T_["asch2"], T_["recall"], (146.8, 174.6, 220), 0.012)
bed(T_["recall"], T_["out1"], (55, 82.4, 98), 0.03)
Cmaj = [(261.6, 329.6, 392), (220, 261.6, 329.6), (174.6, 220, 261.6), (196, 246.9, 293.7)]; b = T_["out1"]; i = 0
while b < total - 0.6:
    ch = Cmaj[i % 4]; piano(b, ch[0] / 2, 0.05, 3); [piano(b + 0.35 * j, f, 0.028, 3) for j, f in enumerate(ch)]; b += 1.8; i += 1
mix = voice + mus; mix /= max(1, np.abs(mix).max() / 0.95); sf.write("audio.wav", mix.astype(np.float32), sr)
json.dump({"total": total, "ev": EV, "segs": segs}, open("timing.json", "w"), indent=1); print("total", round(total, 1))
