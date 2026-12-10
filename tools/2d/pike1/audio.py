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
def thud(t0, amp=0.5):
    x = np.arange(int(0.5 * sr)) / sr; add(t0, np.sin(2 * np.pi * (60 + 90 * np.exp(-x * 30)) * x) * np.exp(-x * 9) * amp); add(t0, nz(0.06, amp * 0.5, lambda x: np.exp(-x * 60), 1))
    add(t0, tone(2400, 0.4, amp * 0.06, 9)); add(t0, tone(3200, 0.5, amp * 0.04, 8))  # glass ring
def ting(t0, amp=0.06): add(t0, tone(2637, 1.2, amp, 3.5)); add(t0, tone(3951, 1.0, amp * 0.5, 4))
def bub(t0, d, amp=0.02):
    rng = np.random.default_rng(int(t0 * 11))
    for q in range(int(d * 5)): s0 = t0 + rng.random() * d; x = np.arange(int(0.06 * sr)) / sr; add(s0, np.sin(2 * np.pi * np.cumsum(500 + 1800 * x / 0.06 + rng.random() * 300) / sr) * np.exp(-x * 50) * amp)
def piano(t0, f, amp=0.05, d=3): add(t0, tone(f, d, amp, 1.6) + tone(f * 2, d, amp * 0.3, 2.6) + tone(f * 3, d, amp * 0.1, 4))
def chomp(t0, amp=0.25): add(t0, nz(0.09, amp, lambda x: np.exp(-x * 40), 1)); add(t0 + 0.02, tone(140, 0.15, amp * 0.5, 20))
EV["h0"] = 0.05; hits = [0.05, 0.95, 1.75, 2.45, 3.05, 3.55]; EV["hits"] = hits
for k, h in enumerate(hits): thud(h, 0.38 + 0.04 * k)
bub(0, T_["s4"], 0.012); bub(T_["s4"], T_["s10"] - T_["s4"], 0.012)
EV["glass1"] = wt("s1", "glass"); ting(EV["glass1"], 0.05)
EV["charged"] = wt("s2", "charged"); whoosh(EV["charged"] - 0.15, 0.35, 0.12); EV["hit"] = wt("s2", "hit"); thud(EV["hit"], 0.45)
EV["again1"] = wt("s2", "again", 0); thud(EV["again1"], 0.45); EV["again2"] = wt("s2", "again", 1); thud(EV["again2"], 0.5); EV["knocked"] = wt("s2", "knocked"); thud(EV["knocked"], 0.7); add(EV["knocked"] + 0.15, tone(1800, 1.2, 0.03, 2.5))
EV["months"] = wt("s3", "months"); EV["stopped"] = wt("s3", "stopped")
EV["pulled"] = wt("s4", "pulled"); add(EV["pulled"], nz(1.0, 0.09, lambda x: np.sin(np.pi * x / 1.0) * (0.6 + 0.4 * np.sin(x * 90)), 6)); ting(EV["pulled"] + 0.9, 0.05)
EV["mouth"] = wt("s5", "mouth"); EV["move"] = wt("s5", "move")
EV["strange"] = wt("s7", "strange"); add(EV["strange"], tone(880, 0.4, 0.05, 6)); add(EV["strange"] + 0.15, tone(1175, 0.5, 0.05, 5))
EV["dropped"] = wt("s7", "dropped"); add(EV["dropped"] + 0.2, nz(0.5, 0.15, lambda x: np.exp(-x * 7), 3)); EV["instantly"] = wt("s7", "instantly"); chomp(EV["instantly"]); chomp(EV["instantly"] + 0.25, 0.18)
EV["darwin"] = wt("s9", "darwin"); EV["name"] = wt("s9", "name"); EV["learned"] = wt("s9", "learned"); boom(EV["learned"], 0.45); ting(EV["learned"] + 0.1, 0.06)
EV["walls"] = wt("s10", "walls"); ting(EV["walls"], 0.07)
for w_ in ("test", "person", "tryout"): EV[w_] = wt("s11", w_); thud(EV[w_] + 0.1, 0.3)
EV["smaller"] = wt("s12", "smaller"); thud(EV["smaller"], 0.25); EV["anymore"] = wt("s12", "anymore")
EV["easy"] = wt("s13", "easy"); ding(EV["easy"], 988, 0.06)
EV["swim"] = wt("s14", "swim"); add(EV["swim"] - 0.8, nz(1.2, 0.06, lambda x: (x / 1.2) ** 2, 6))
EV["years"] = wt("s15", "years"); whoosh(EV["years"] + 0.3, 0.7, 0.14); ting(EV["years"] + 1.0, 0.07); ting(EV["years"] + 1.25, 0.05)
# score: cold dark pad under the experiment, a held breath at "stopped", piano from the twist, warm swell at the end
bed(0.0, T_["s3"] + 2.5, (55, 82.4, 110), 0.026)
for b in np.arange(0.2, T_["s3"], 1.6): add(b, tone(41.2, 0.8, 0.08, 3))
bed(T_["s4"], T_["s7"], (73.4, 110, 138.6), 0.022)
Am = [(220, 261.6, 329.6), (174.6, 220, 261.6), (261.6, 329.6, 392), (196, 246.9, 293.7)]
b = T_["s8"]; i = 0
while b < T_["s14"]:
    ch = Am[i % 4]; piano(b, ch[0] / 2, 0.05); [piano(b + 0.45 * (j + 1), f, 0.028) for j, f in enumerate(ch)]; b += 2.7; i += 1
C = [(261.6, 329.6, 392), (220, 261.6, 329.6), (174.6, 220, 261.6), (196, 246.9, 392)]; b = T_["s14"]; i = 0
while b < total - 0.5:
    ch = C[i % 4]; piano(b, ch[0] / 2, 0.06); [piano(b + 0.35 * (j + 1), f, 0.032) for j, f in enumerate(ch)]; b += 2.2; i += 1
bed(T_["s14"], total - 0.2, (130.8, 196, 261.6), 0.016)
mix = voice + mus; mix /= max(1, np.abs(mix).max() / 0.95); sf.write("audio.wav", mix.astype(np.float32), sr)
json.dump({"total": total, "ev": EV, "segs": segs}, open("timing.json", "w"), indent=1); print("total", round(total, 1))
