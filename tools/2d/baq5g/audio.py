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
        import difflib, re as _r
        nm = lambda w: _r.sub(r"[^a-z0-9]", "", w.lower()).replace("favour", "favor"); A = [nm(w) for w in words]; B = [nm(x.word) for x in ws]; wt = [[w, None] for w in words]
        for m in difflib.SequenceMatcher(None, A, B, autojunk=False).get_matching_blocks():
            for q in range(m.size): wt[m.a + q][1] = t + max(0, ws[m.b + q].start)
        kn = [(-1, t)] + [(q, w[1]) for q, w in enumerate(wt) if w[1] is not None] + [(len(wt), t + d)]
        for (a0, ta), (a1, tb) in zip(kn, kn[1:]):
            for q in range(a0 + 1, a1): wt[q][1] = ta + (tb - ta) * (q - a0) / (a1 - a0)
    segs.append({"shot": sc["shot"], "start": t, "dur": d + pause, "words": wt}); parts += [a, np.zeros(int(pause * sr), np.float32)]; t += d + pause
end = 2.8; total = t + end; segs.append({"shot": "end", "start": t, "dur": end, "words": []})
v = np.concatenate(parts); N = int(total * sr); voice = np.zeros(N); voice[:len(v)] = v
voice = np.tanh(voice * 1.15) / 1.15
ir = np.random.default_rng(3).standard_normal(int(0.3 * sr)) * np.exp(-np.arange(int(0.3 * sr)) / sr * 16); ir /= np.abs(ir).sum() / 6
voice = voice * 0.96 + np.convolve(voice, ir)[:N] * 0.05
mus = np.zeros(N); G = {s["shot"]: s for s in segs}; T_ = {k: v_["start"] for k, v_ in G.items()}
def wt(shot, word, nth=0):
    import re
    ex = [t0 for w, t0 in G[shot]["words"] if re.sub(r"[^a-z0-9'-]", "", w.lower()) == word]
    return ex[nth] if len(ex) > nth else [t0 for w, t0 in G[shot]["words"] if word in w.lower()][nth]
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

def E_(k, shot, w, n=0): EV[k] = wt(shot, w, n); return EV[k]
def rumble(t0, d, amp=0.05):
    n = int(d * sr); y = np.convolve(np.random.default_rng(int(t0 * 9) + 1).standard_normal(n), np.ones(220) / 220, 'same'); x = np.arange(n) / sr; add(t0, y * np.minimum(1, x * 3) * np.minimum(1, (d - x) * 2) * amp * 16)
def snuff(t0, amp=0.06): add(t0, nz(0.4, amp, lambda x: np.exp(-x * 9) * np.minimum(1, x * 80), 5))
def lowbell(t0, f=147, amp=0.07): bell(t0, f, amp)
wind(0, total, 0.02)
boom(0.02, 0.45); rumble(0.0, T_["s1"], 0.05); drone(0, T_["s3"], 0.018)
E_("mountain", "h1", "mountain"); E_("heads", "h1", "heads"); E_("hold", "h1", "hold"); E_("given", "h1", "given"); stamp(EV["hold"], 0.18)
E_("answer", "s1", "answer"); E_("hear", "s1", "hear"); E_("disobey", "s1", "disobey"); lowbell(EV["hear"], 196, 0.07); boom(EV["disobey"], 0.4); crack(EV["disobey"], 0.12); rumble(EV["disobey"], 1.6, 0.07)
E_("still", "s3", "still"); E_("favour", "s3", "favour"); E_("mercy", "s3", "mercy"); E_("lost", "s3", "lost"); lowbell(EV["still"], 262, 0.06); whoosh(EV["mercy"] - 0.4, 1.6, 0.08); lowbell(EV["mercy"], 294, 0.07)
E_("cycle", "s4", "cycle"); E_("drift", "s4", "drift"); E_("prophet", "s4", "prophet"); E_("renewed", "s4", "renewed"); E_("drift2", "s4", "drift", 1); E_("again", "s4", "again")
q = EV["cycle"]
while q < T_["s5"]: add(q, tone(120, 0.12, 0.09, 30)); add(q, nz(0.02, 0.05, lambda x: np.exp(-x * 200), 2)); q += 0.42
lowbell(EV["prophet"], 294, 0.07); stamp(EV["renewed"], 0.25); snuff(EV["drift"], 0.05); snuff(EV["drift2"], 0.06)
E_("rose", "s5", "rose"); E_("david", "s5", "david"); E_("kingdom", "s5", "kingdom"); E_("wisdom", "s5", "wisdom"); E_("solomon", "s5", "solomon"); E_("well", "s5", "well"); E_("peak", "s5", "peak")
sweep(EV["rose"] - 0.2, 110, 220, 2.6, 0.03); [stamp(EV[k], 0.16) for k in ("kingdom", "wisdom")]; lowbell(EV["david"], 196, 0.07); lowbell(EV["solomon"], 220, 0.07); lowbell(EV["peak"], 294, 0.09); boom(EV["peak"], 0.25)
E_("split", "s6", "split"); E_("two", "s6", "two"); E_("idols", "s6", "idols"); E_("assyr", "s6", "assyrians"); E_("north", "s6", "north"); E_("baby", "s6", "babylonians"); E_("south", "s6", "south"); E_("marched", "s6", "marched"); E_("exile", "s6", "exile")
crack(EV["split"], 0.16); boom(EV["split"], 0.4); rumble(EV["split"], 1.5, 0.07); drone(EV["idols"], T_["s8"], 0.018); whoosh(EV["assyr"], 1.4, 0.16); [snuff(EV["north"] - 0.5 + k * 0.08, 0.04) for k in range(10)]; whoosh(EV["baby"], 1.3, 0.14); boom(EV["south"], 0.25)
[clink(EV["marched"] + k * 0.28, 0.05) for k in range(6)]
E_("guidance", "s7", "guidance"); E_("without", "s7", "without"); E_("gift", "s7", "gift"); E_("stopped", "s7", "stopped"); stamp(EV["gift"], 0.2); poof(EV["stopped"], 0.1); stamp(EV["stopped"] + 0.15, 0.22)
E_("messenger", "s8", "messenger"); E_("back", "s8", "back"); E_("liars", "s8", "liars"); E_("killed", "s8", "killed"); [lowbell(EV["messenger"] + k * 0.3, 196 + k * 10, 0.03) for k in range(6)]; scratch(EV["liars"], 0.4, 0.07); [snuff(EV["killed"] + k * 0.16, 0.08) for k in range(3)]; boom(EV["killed"], 0.3)
E_("jesus", "s10", "jesus"); E_("last", "s10", "last"); E_("chance", "s10", "chance"); lowbell(EV["jesus"], 294, 0.08); boom(EV["last"], 0.4); drone(EV["last"], total, 0.02)
EV["end"] = T_["end"]; stamp(EV["end"] + 0.2, 0.18); lowbell(EV["end"] + 0.25, 147, 0.06)
mix = voice + mus; mix /= max(1, np.abs(mix).max() / 0.95); sf.write("audio_raw.wav", mix.astype(np.float32), sr)
json.dump({"total": total, "ev": EV, "segs": segs}, open("timing.json", "w"), indent=1); print("total", round(total, 1))
