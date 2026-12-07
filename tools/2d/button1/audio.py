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
def click(t0, amp=0.2): add(t0, nz(0.03, amp, lambda x: np.exp(-x * 200))); add(t0, tone(1200, 0.05, amp * 0.5, 60)); add(t0 + 0.06, tone(800, 0.05, amp * 0.4, 60))
def erase(t0):  # reversed swell + glass shimmer, the memory being pulled out
    d = 0.9; x = np.arange(int(d * sr)) / sr; add(t0 - d, nz(d, 0.12, lambda x: (x / d) ** 3, 8)); 
    for k, fr in enumerate((2093, 1568, 1046.5)): add(t0 + 0.04 * k, tone(fr, 1.2, 0.04, 3))
def heart(t0, amp=0.35): x = np.arange(int(0.25 * sr)) / sr; y = np.sin(2 * np.pi * 52 * x) * np.exp(-x * 18) * amp; add(t0, y); add(t0 + 0.22, y * 0.7)
def paper(t0, amp=0.08): add(t0, nz(0.25, amp, lambda x: np.sin(np.pi * x / 0.25) * (0.6 + 0.4 * np.sin(x * 90)), 2))
def piano(t0, f, amp=0.05, d=2.5): add(t0, tone(f, d, amp, 1.8) + tone(f * 2, d, amp * 0.3, 3) + tone(f * 3, d, amp * 0.12, 5))
# hook: press #47 lands at frame 0, then counting ghosts
EV["press0"] = 0.35; click(0.35, 0.25); erase(0.45); EV["dont"] = wt("hook", "remember")
for k in range(10): add(EV["dont"] + k * 0.05, tone(900 + 60 * k, 0.05, 0.02, 40))
EV["erase"] = wt("rule", "gone"); erase(EV["erase"]); EV["press_r"] = wt("rule", "press"); click(EV["press_r"], 0.15)
EV["drawer"] = T_["note1"] + 0.15; add(EV["drawer"], nz(0.4, 0.1, lambda x: np.sin(np.pi * x / 0.4), 12)); EV["n1"] = wt("note1", "don't"); paper(EV["n1"] - 0.5)
EV["n2"] = wt("note2", "press"); paper(T_["note2"] + 0.2); boom(EV["n2"], 0.25)
EV["chair"] = wt("empty", "chair"); EV["dad"] = wt("empty", "dad"); add(EV["chair"], tone(98, 2.0, 0.06, 1.2, "sq"))
EV["hits"] = wt("reveal", "hits"); boom(EV["hits"], 0.45); EV["one"] = wt("reveal", "one."); EV["fs"] = wt("reveal", "forty", 1)
q = EV["one"] + 0.2
for k in range(47): tick(q + k * 0.045, 0.05, 1600)
EV["gone"] = wt("loop", "gone"); EV["pressL"] = wt("loop", "press"); click(EV["pressL"], 0.15); EV["again"] = wt("loop", "again"); erase(EV["pressL"] + 0.6)
EV["v1"] = wt("notes", "remember"); EV["v2"] = wt("notes", "couldn't")
EV["thumb"] = wt("dilemma", "thumb"); EV["rem"] = wt("dilemma", "remember"); EV["forget"] = wt("dilemma", "forget")
for b in np.arange(T_["dilemma"], T_["ask"] + 1.0, 0.85): heart(b, 0.3)
EV["press_a"] = wt("ask", "press"); EV["keep"] = wt("ask", "keep"); pop(EV["press_a"]); pop(EV["keep"])
# score: sparse minor piano, warm on the fake, empty at the chair, a swell into the loop, heartbeat under the dilemma
Am = (220, 261.6, 329.6); F = (174.6, 220, 261.6); C_ = (261.6, 329.6, 392); E = (164.8, 207.7, 246.9)
prog = [Am, F, C_, E]; b = 0.3; i = 0
while b < T_["fake"]:
    ch = prog[i % 4]; piano(b, ch[0] / 2, 0.05); [piano(b + 0.5 + 0.5 * j, f, 0.03) for j, f in enumerate(ch)]; b += 2.4; i += 1
b = T_["fake"]
while b < T_["empty"]: piano(b, 523.3, 0.025, 1.5); piano(b + 0.4, 659.3, 0.02, 1.5); b += 0.8
bed(T_["empty"], T_["reveal"], (110, 164.8), 0.02)
bed(T_["reveal"], T_["notes"], (55, 82.4, 110, 130.8), 0.03)
b = T_["notes"]; i = 0
while b < total - 0.5:
    ch = prog[i % 4]; piano(b, ch[0] / 2, 0.045, 3); [piano(b + 0.6 * j, f, 0.025, 3) for j, f in enumerate(ch)]; b += 2.4; i += 1
mix = voice + mus; mix /= max(1, np.abs(mix).max() / 0.95); sf.write("audio.wav", mix.astype(np.float32), sr)
json.dump({"total": total, "ev": EV, "segs": segs}, open("timing.json", "w"), indent=1); print("total", round(total, 1))
