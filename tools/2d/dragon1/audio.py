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
end = 1.2; total = t + end; segs.append({"shot": "end", "start": t, "dur": end, "words": []})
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
def mar(t0, f, amp=0.05, d=0.6): add(t0, tone(f, d, amp, 9) + tone(f * 4, d, amp * 0.25, 25))
def crack(t0, amp=0.3):
    for k in range(4): add(t0 + k * 0.05, nz(0.05, amp * (1 - k * 0.2), lambda x: np.exp(-x * 120), 1))
def sneeze(t0, amp=0.2): x = np.arange(int(0.35 * sr)) / sr; add(t0, np.sin(2 * np.pi * np.cumsum(500 + 900 * x) / sr) * np.sin(np.pi * x / 0.35) * amp * 0.4); add(t0 + 0.35, nz(0.25, amp, lambda x: np.exp(-x * 14), 2))
def fire(t0, d=1.5, amp=0.12): add(t0, nz(d, amp, lambda x: np.minimum(1, x * 8) * np.exp(-x * 1.2) * (0.7 + 0.3 * np.sin(x * 60)), 5))
def clink(t0, amp=0.07, f=2400): add(t0, tone(f, 0.25, amp, 18) + tone(f * 1.51, 0.25, amp * 0.5, 22))
def splash(t0, amp=0.2): add(t0, nz(0.7, amp, lambda x: np.exp(-x * 5), 3)); [add(t0 + 0.1 + k * 0.07, tone(800 + k * 300, 0.06, 0.03, 40)) for k in range(5)]
def crunch(t0, n=6, amp=0.14): [add(t0 + k * 0.13, nz(0.08, amp, lambda x: np.exp(-x * 40), 1)) for k in range(n)]
def flap(t0, amp=0.25): add(t0, nz(0.35, amp, lambda x: np.sin(np.pi * x / 0.35) ** 3, 20))
EV["crack"] = 0.05; crack(0.05); crack(0.5, 0.2); EV["hatch"] = wt("s1", "hatches"); pop(EV["hatch"] + 0.1, 0.1)
EV["shiver"] = wt("s1", "shivering"); [add(EV["shiver"] + k * 0.06, tone(300 + (k % 2) * 40, 0.05, 0.02, 30)) for k in range(18)]
EV["bbq"] = wt("s2", "barbecue"); add(EV["bbq"], tone(220, 0.5, 0.12, 6) + tone(330, 0.5, 0.06, 6)); add(EV["bbq"], nz(0.6, 0.05, lambda x: np.exp(-x * 4), 8))
EV["curl"] = wt("s2", "curls"); fire(EV["curl"] + 0.1, 2.0, 0.04); EV["nest"] = wt("s2", "nest"); ding(EV["nest"], 784, 0.06)
EV["sneeze1"] = wt("s3", "sneezes") - 0.3; sneeze(EV["sneeze1"]); EV["fencefire"] = wt("s3", "fire"); fire(EV["fencefire"], 2.2, 0.12)
EV["pool"] = wt("s3", "kiddie"); splash(EV["pool"] + 0.2)
EV["dogfood"] = wt("s4", "dog"); pop(EV["dogfood"]); EV["charcoal"] = wt("s4", "charcoal"); crunch(EV["charcoal"], 8)
EV["sneeze2"] = wt("s4", "bigger") + 0.2; sneeze(EV["sneeze2"], 0.3); fire(EV["sneeze2"] + 0.5, 1.8, 0.2)
for w_ in ("spoons", "keys", "hubcaps"): EV[w_] = wt("s5", w_); clink(EV[w_], 0.08, 2200 if w_ != "hubcaps" else 1300)
EV["pile"] = wt("s5", "pile"); [clink(EV["pile"] + k * 0.08, 0.04, 2000 + 300 * k) for k in range(6)]
EV["lock"] = wt("s6", "lock"); add(EV["lock"] + 0.3, tone(140, 0.2, 0.18, 20, "sq")); add(EV["lock"] + 0.45, nz(0.06, 0.2, lambda x: np.exp(-x * 80), 1))
EV["night"] = wt("s6", "night"); EV["melt"] = wt("s6", "melts"); fire(EV["melt"], 2.0, 0.14); add(EV["melt"] + 0.4, nz(1.4, 0.06, lambda x: np.exp(-x * 2), 1))
for b in np.arange(EV["night"], T_["s7"], 0.55): add(b, tone(4200, 0.04, 0.012, 60)); add(b + 0.08, tone(4200, 0.04, 0.012, 60))
EV["friday"] = T_["s7"]; EV["dead"] = wt("s7", "dead")
EV["behind"] = wt("s8", "behind"); boom(EV["behind"], 0.45); EV["garage"] = wt("s8", "garage"); flap(EV["garage"] - 0.2, 0.2)
EV["film"] = wt("s9", "films"); add(EV["film"] + 0.2, nz(0.05, 0.15, lambda x: np.exp(-x * 90), 1)); EV["truck"] = wt("s9", "truck"); add(EV["truck"], tone(380, 0.25, 0.06, 4, "sq")); add(EV["truck"] + 0.3, tone(380, 0.25, 0.06, 4, "sq"))
EV["net"] = wt("s9", "net")
EV["tarp"] = wt("s10", "tarp"); whoosh(EV["tarp"] - 0.2, 0.5, 0.18); EV["balloon"] = wt("s10", "balloon"); EV["ride"] = wt("s10", "ride"); pop(EV["ride"], 0.08)
EV["breath"] = wt("s11", "breathes"); fire(EV["breath"], 1.6, 0.22); EV["fills"] = wt("s11", "fills"); add(EV["fills"], nz(1.0, 0.08, lambda x: x, 8)); EV["floats"] = wt("s11", "floats")
for k in range(5): mar(EV["floats"] + 0.2 + k * 0.22, [784, 880, 988, 1175, 1318][k], 0.04)
EV["orange"] = wt("s12", "orange"); boom(EV["orange"], 0.35); EV["circling"] = wt("s12", "circling")
for k in range(5): flap(EV["circling"] - 0.4 + k * 0.7, 0.3)
EV["mom"] = wt("s12", "mom"); add(EV["mom"], tone(73.4, 2.5, 0.12, 1.5, "sq"))
EV["wont"] = T_["s13"]; EV["cave"] = T_["s14"]; EV["gold"] = wt("s14", "gold"); [clink(EV["gold"] + k * 0.05, 0.03, 1800 + 200 * k) for k in range(8)]
EV["shiniest"] = wt("s15", "shiniest"); ding(EV["shiniest"], 1046.5, 0.08); ding(EV["shiniest"] + 0.15, 1568, 0.06)
# score: playful marimba waltz-ish loop while things are fine, softer at Friday, tense pulse for the truck, wonder at the end
C = [(523.3, 659.3, 784), (587.3, 698.5, 880), (523.3, 659.3, 784), (493.9, 587.3, 784)]
def loop(t0, t1, amp=0.035, step=0.3):
    b = t0; i = 0
    while b < t1:
        ch = C[(i // 8) % 4]; mar(b, ch[i % 3] / (2 if i % 4 == 0 else 1), amp if i % 2 == 0 else amp * 0.6); 
        if i % 4 == 0: add(b, tone(ch[0] / 4, 0.4, amp * 1.4, 6))
        b += step; i += 1
loop(0.4, T_["s7"], 0.032)
bed(T_["s7"], T_["s8"] + 0.6, (220, 261.6, 329.6), 0.014)
loop(T_["s8"] + 1.8, T_["s9"], 0.03)
for b in np.arange(T_["s9"], T_["s10"], 0.5): add(b, tone(98, 0.3, 0.07, 7)); add(b + 0.25, tone(98, 0.15, 0.035, 9))
loop(T_["s10"], T_["s12"], 0.03, 0.28)
bed(T_["s12"], T_["s14"], (73.4, 110, 146.8), 0.03)
bed(T_["s13"], T_["s14"], (293.7, 370, 440), 0.012)
loop(T_["s14"], total - 0.6, 0.026, 0.36); bed(T_["s14"], total - 0.3, (261.6, 329.6, 392), 0.012)
mix = voice + mus; mix /= max(1, np.abs(mix).max() / 0.95); sf.write("audio.wav", mix.astype(np.float32), sr)
json.dump({"total": total, "ev": EV, "segs": segs}, open("timing.json", "w"), indent=1); print("total", round(total, 1))
