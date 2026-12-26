import json, numpy as np, soundfile as sf, librosa
from faster_whisper import WhisperModel
from scipy.signal import butter, sosfilt
S = json.load(open("script.json")); WM = WhisperModel("small", compute_type="int8")
PAUSE = {"h1": 0.25, "h2": 0.3, "b1": 0.25, "b2": 0.25, "b3": 0.45, "g1": 0.4, "d1": 0.55, "d2": 0.35, "d3": 0.5, "e1": 0.45, "e2": 1.3, "m1": 0.4, "m2": 0.45, "j1": 0.45, "m3": 0.5, "j2": 0.6, "f1": 0.45, "f2": 0.5, "f3": 0.5, "f4": 0.9, "f5": 0.3}
sr = 24000; T0 = 0.15; parts = [np.zeros(int(T0 * sr), np.float32)]; t = T0; segs = []
for sc in S:
    a, _ = sf.read(f"vof/{sc['id']}.wav", dtype="float32"); d = len(a) / sr; p = PAUSE[sc["id"]]
    ws = [w for s_ in WM.transcribe(librosa.resample(a, orig_sr=sr, target_sr=16000), word_timestamps=True, language="en")[0] for w in s_.words]
    words = sc["t"].split()
    if len(ws) == len(words): wt_ = [[w, t + max(0, x.start), t + x.end] for w, x in zip(words, ws)]
    else:
        import difflib, re as _r
        NUM = {"three": "3", "twelve": "12"}; nm = lambda w: _r.sub(r"[^a-z0-9]", "", w.lower()); A = [nm(w) for w in words]; B = [nm(x.word) for x in ws]; wt_ = [[w, None, 0] for w in words]
        for m in difflib.SequenceMatcher(None, A, B, autojunk=False).get_matching_blocks():
            for q in range(m.size): wt_[m.a + q][1] = t + max(0, ws[m.b + q].start)
        kn = [(-1, t - 0.25)] + [(q, w[1]) for q, w in enumerate(wt_) if w[1] is not None] + [(len(wt_), t + d)]
        for (a0, ta), (a1, tb) in zip(kn, kn[1:]):
            for q in range(a0 + 1, a1): wt_[q][1] = max(t, ta + (tb - ta) * (q - a0) / (a1 - a0))
    segs.append({"shot": sc["id"], "v": sc["v"], "start": t, "dur": d + p, "end": t + d, "words": wt_})
    parts += [a, np.zeros(int(p * sr), np.float32)]; t += d + p
end = 5.4; total = t + end; segs.append({"shot": "end", "start": t, "dur": end, "words": []})
v = np.concatenate(parts); N = int(total * sr); voice = np.zeros(N); voice[:len(v)] = v
lo = np.convolve(voice, np.ones(24) / 24, 'same'); voice = np.tanh((voice + 0.12 * lo) * 1.2) / 1.2
tt = np.arange(N) / sr; mus = np.zeros(N); sfx = np.zeros(N)
g = lambda n: next(x for x in segs if x["shot"] == n); T_ = {x["shot"]: x["start"] for x in segs}
def wt(shot, word, nth=0):
    import re
    ex = [w[1] for w in g(shot)["words"] if re.sub(r"[^a-z0-9']", "", w[0].lower()) == word]
    return ex[nth] if len(ex) > nth else [w[1] for w in g(shot)["words"] if word in w[0].lower()][nth]
def lp(x, fc, o=4): return sosfilt(butter(o, fc, 'low', fs=sr, output='sos'), x)
def bp(x, f0, f1, o=2): return sosfilt(butter(o, [f0, f1], 'band', fs=sr, output='sos'), x)
def put(t0, y):
    i0 = int(t0 * sr)
    if i0 < 0 or i0 >= N: return
    n = min(len(y), N - i0); sfx[i0:i0 + n] += y[:n]
def knock(t0, amp=0.6, far=0.0, glass=False):
    n = int(0.9 * sr); x = np.arange(n) / sr
    if glass: y = np.sin(2 * np.pi * (130 + 60 * np.exp(-x * 30)) * x) * np.exp(-x * 11) + (np.sin(2 * np.pi * 1450 * x) * 0.5 + np.sin(2 * np.pi * 2210 * x) * 0.3) * np.exp(-x * 16) * 0.3
    else:
        y = np.sin(2 * np.pi * (55 + 80 * np.exp(-x * 40)) * x) * np.exp(-x * 8) + (np.sin(2 * np.pi * 240 * x) + 0.6 * np.sin(2 * np.pi * 410 * x)) * np.exp(-x * 7) * 0.14
        y += np.convolve(np.random.default_rng(int(t0 * 77)).standard_normal(n), np.ones(5) / 5, 'same') * np.exp(-x * 90) * 0.6
    if far: y = lp(y, 700, 2) * (1 - 0.5 * far)
    put(t0, y * amp)
def thud(t0, amp=0.5, f=70):
    n = int(0.6 * sr); x = np.arange(n) / sr; put(t0, (np.sin(2 * np.pi * (f + 40 * np.exp(-x * 30)) * x) * np.exp(-x * 9) + lp(np.random.default_rng(int(t0 * 31)).standard_normal(n), 400) * np.exp(-x * 14) * 0.5) * amp)
def roll(t0, d=0.9, amp=0.12):
    n = int(d * sr); x = np.arange(n) / sr; nz = lp(np.random.default_rng(int(t0 * 13)).standard_normal(n), 300) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * x)); put(t0, nz * np.sin(np.pi * x / d) * amp)
def chain(t0, d=1.0, amp=0.1):
    n = int(d * sr); y = np.zeros(n); r = np.random.default_rng(int(t0 * 17))
    for k in range(22):
        i0 = int(r.random() * (n - 2400)); x = np.arange(2400) / sr; f = 2500 + r.random() * 2500; y[i0:i0 + 2400] += np.sin(2 * np.pi * f * x) * np.exp(-x * 60) * (0.5 + r.random() * 0.5)
    put(t0, y * amp)
def scrape(t0, d=1.4, amp=0.22):
    n = int(d * sr); x = np.arange(n) / sr; nz = bp(np.random.default_rng(int(t0 * 19)).standard_normal(n), 600, 2400)
    env = np.sin(np.pi * x / d) * (0.55 + 0.45 * np.abs(np.sin(2 * np.pi * 3.2 * x))); put(t0, nz * env * amp)
def rustle(t0, d=0.6, amp=0.07):
    n = int(d * sr); x = np.arange(n) / sr; put(t0, bp(np.random.default_rng(int(t0 * 23)).standard_normal(n), 1500, 6000) * np.exp(-x * 5) * amp)
def hit(t0, amp=0.5):
    n = int(2.5 * sr); x = np.arange(n) / sr; put(t0, (np.sin(2 * np.pi * 41 * x) * np.exp(-x * 1.6) + lp(np.random.default_rng(5).standard_normal(n), 120) * np.exp(-x * 3) * 0.8) * amp)
def pad(t0, d, chord, amp=0.02, fade=1.2):
    i0 = int(t0 * sr); n = min(int(d * sr), N - i0)
    if n <= 0: return
    x = np.arange(n) / sr; env = np.minimum(1, x / fade) * np.minimum(1, (d - x) / fade)
    for f in chord: mus[i0:i0 + n] += (np.sin(2 * np.pi * f * x) + 0.3 * np.sin(2 * np.pi * f * 2.002 * x) + 0.12 * np.sin(2 * np.pi * f * 3.01 * x)) * env * amp * (0.85 + 0.15 * np.sin(2 * np.pi * 0.23 * x))
def pulse(t0, t1, bpm, amp=0.08):
    k = t0
    while k < t1:
        n = int(0.35 * sr); x = np.arange(n) / sr; i0 = int(k * sr)
        if i0 + n < N: mus[i0:i0 + n] += np.sin(2 * np.pi * 48 * x) * np.exp(-x * 14) * amp
        k += 60 / bpm
EV = {}
def splash(t0, amp=0.3, d=1.4):
    n = int(d * sr); x = np.arange(n) / sr; put(t0, (lp(np.random.default_rng(int(t0 * 41)).standard_normal(n), 1800) * np.exp(-x * 3.5) * np.minimum(1, x * 30) + np.sin(2 * np.pi * (60 + 30 * np.exp(-x * 8)) * x) * np.exp(-x * 4) * 0.6) * amp)
def tick(t0, amp=0.08, f=2400): n = int(0.05 * sr); x = np.arange(n) / sr; put(t0, np.sin(2 * np.pi * f * x) * np.exp(-x * 120) * amp)
def steps(t0, t1, gap=0.32, amp=0.18):
    k = t0
    while k < t1: thud(k, amp, 110); k += gap
def creak(t0, d=1.2, amp=0.08):
    n = int(d * sr); x = np.arange(n) / sr; f = 180 + 60 * np.sin(2 * np.pi * 0.7 * x); put(t0, bp(np.sin(2 * np.pi * np.cumsum(f) / sr) * (1 + 0.6 * np.sign(np.sin(2 * np.pi * 23 * x))), 200, 1800) * np.sin(np.pi * x / d) * amp)
EV = {}
rngb = np.random.default_rng(12)
bed = lp(rngb.standard_normal(N), 260) * (0.55 + 0.45 * np.sin(2 * np.pi * tt / 7.0) ** 2) * 0.2 + lp(rngb.standard_normal(N), 140) * (0.35 + 0.65 * np.sin(2 * np.pi * tt / 5.3) ** 4) * 0.32
def E_(k, shot, w, n=0): EV[k] = wt(shot, w, n)
def flip(t0, amp=0.1): rustle(t0, 0.22, amp)
def write_(t0, d=0.9, amp=0.035):
    for q in np.arange(0, d, 0.13): put(t0 + q, bp(np.random.default_rng(int((t0 + q) * 97)).standard_normal(int(0.09 * sr)), 2200, 5200) * np.sin(np.pi * np.arange(int(0.09 * sr)) / (0.09 * sr)) * amp)

def tone(t0, f, d=1.2, amp=0.08, dec=3): n = int(d * sr); x = np.arange(n) / sr; put(t0, np.sin(2 * np.pi * f * x) * np.exp(-x * dec) * np.minimum(1, x * 200) * amp)
def bub(t0, amp=0.05):
    for q in range(5): n = int(0.09 * sr); x = np.arange(n) / sr; f = 300 + 90 * q; put(t0 + q * 0.07, np.sin(2 * np.pi * (f * x + 1800 * x * x)) * np.sin(np.pi * x / 0.09) * amp)
def swell(t0, d, f0, f1, amp=0.1): n = int(d * sr); x = np.arange(n) / sr; ph = 2 * np.pi * np.cumsum(np.linspace(f0, f1, n)) / sr; put(t0, np.sin(ph) * np.sin(np.pi * x / d) ** 1.5 * amp)
for s_ in segs: EV[s_["shot"]] = s_["start"]
hit(0.0, 0.5); bub(0.1); swell(0, 1.4, 60, 110, 0.12)
for a_, b_, w_ in (("night_", "h1", "night"), ("wrong", "h2", "wrong"), ("year", "h2", "year"), ("sub", "b1", "submarine"), ("town", "b2", "town"), ("fire", "b2", "fire"), ("old", "b3", "old"), ("like", "b3", "looks"), ("hands", "d1", "hands"), ("hundreds", "d1", "hundreds"), ("coming", "d1", "coming"), ("drag", "d2", "drag"), ("pass", "d2", "pass"), ("next", "d2", "next"), ("out1", "d3", "out"), ("get2", "d3", "so"), ("giant", "e1", "giant"), ("opens", "e1", "opens"), ("lights", "e1", "lights"), ("see", "e2", "see"), ("breathing", "m1", "breathing"), ("made", "m1", "made"), ("boat", "m2", "boat"), ("hook", "m2", "hook"), ("was", "j1", "was"), ("soak", "m3", "soaking"), ("lie", "m3", "lie"), ("never", "m3", "never"), ("puddle", "j2", "puddle"), ("lowers", "j2", "lowers"), ("watch", "f1", "watch"), ("back", "f1", "back"), ("love", "f1", "love"), ("logbook", "f2", "logbook"), ("fill", "f2", "fill"), ("lives", "f2", "lives"), ("rem", "f3", "remember"), ("storm", "f3", "storm"), ("hatch", "f3", "hatch"), ("boy", "f3", "boy"), ("shovel", "f3", "shovel"), ("sign", "f4", "sign"), ("walt", "f4", "walt"), ("turn", "f4", "turn"), ("draw", "f4", "drawing"), ("bunker", "f4", "bunker"), ("over", "f5", "over"), ("stops", "f5", "stops")): E_(a_, b_, w_)
for k in ("sub", "town", "old"): swell(EV[k] - 0.55, 0.7, 90, 190, 0.12); thud(EV[k], 0.35, 60)
for q in range(3): knock(EV["sub"] + 0.35 + q * 0.26, 0.4, 0.5); knock(EV["old"] + 0.5 + q * 0.3, 0.5, 0.3)
hit(EV["like"], 0.5); bub(T_["g1"], 0.08); bub(T_["g1"] + 0.5, 0.08); pulse(T_["b3"], T_["d2"], 100, 0.13)
pad(0, T_["d1"], (55, 82.4, 110, 130.8), 0.02); hit(EV["hands"], 0.75); [thud(EV["hundreds"] + q * 0.22, 0.3, 50) for q in range(7)]; pad(T_["d1"], EV["pass"] - T_["d1"], (51.9, 73.4, 77.8), 0.026, 0.6)
pad(EV["pass"] - 0.2, T_["m1"] - EV["pass"] + 0.3, (98, 146.8, 196, 246.9, 293.7), 0.019, 0.9); [swell(EV["pass"] + q * 0.62, 0.8, 120 + q * 18, 170 + q * 22, 0.1) for q in range(9)]; hit(EV["get2"], 0.35)
hit(EV["opens"], 0.8); swell(EV["opens"], 2.2, 55, 98, 0.2); pad(EV["opens"], T_["m1"] - EV["opens"], (73.4, 110, 220, 370), 0.016, 0.8)
t_b = T_["m1"] - 0.75; EV["burst"] = t_b; swell(t_b - 0.6, 0.9, 120, 420, 0.16); splash(t_b, 0.45, 1.3); hit(t_b, 0.6)
pad(T_["m1"], T_["m2"] - T_["m1"], (130.8, 164.8, 196, 246.9), 0.02, 0.5)
hit(EV["hook"], 0.6); scrape(EV["hook"], 0.5, 0.08); pulse(T_["m2"], EV["lowers"], 92, 0.13); pad(T_["m2"], EV["lowers"] - T_["m2"], (55, 58.3, 82.4), 0.024, 0.6); thud(EV["boat"] + 0.3, 0.4, 90); hit(EV["lie"], 0.4); thud(EV["lowers"] + 0.45, 0.5, 100)
[tone(EV["soak"] + 0.1 + q * 0.42, 900 - q * 60, 0.12, 0.05, 40) for q in range(6)]
pad(EV["lowers"], T_["f3"] - EV["lowers"], (110, 164.8, 196, 261.6), 0.017, 1.0); tone(EV["watch"], 660, 0.8, 0.05, 6); thud(EV["back"], 0.25, 160); hit(EV["love"], 0.45)
thud(EV["logbook"], 0.3, 140); write_(EV["lives"] - 0.05, 0.9, 0.03); tone(EV["lives"] + 0.9, 392, 1.6, 0.05, 2)
for k in ("storm", "hatch", "boy"): hit(EV[k], 0.55); thud(EV[k], 0.5, 55)
swell(EV["rem"] - 0.3, 2.2, 70, 150, 0.12); pad(T_["f3"], T_["f4"] - T_["f3"], (61.7, 65.4, 92.5), 0.026, 0.5); thud(EV["shovel"] + 0.35, 0.45, 120)
write_(EV["walt"], 1.1, 0.03); flip(EV["turn"], 0.12); write_(EV["draw"] - 0.2, 3.2, 0.03); pad(T_["f4"], T_["f5"] - T_["f4"], (73.4, 110, 146.8, 174.6), 0.02, 1.0); hit(EV["bunker"], 0.5)
pad(T_["f5"], total - T_["f5"], (55, 82.4, 110, 164.8), 0.022, 1.2)
K0 = g("f5")["end"] + 0.35; EV["kn"] = [K0 + q * 0.45 for q in range(3)]; [(knock(k, 0.9), hit(k, 0.25)) for k in EV["kn"]]; EV["card"] = K0 + 1.75; hit(EV["card"], 0.8)
bed = lp(np.random.default_rng(3).standard_normal(N), 260, 2); env_ = 0.35 + 0.25 * np.sin(2 * np.pi * 0.16 * tt); sfx += bed * env_ * np.where(tt > T_["m1"] - 0.2, 0.02, 0.01)
mix = voice + mus * 1.4 + sfx * 0.6
mix[int((total - 1.0) * sr):] *= np.linspace(1, 0, N - int((total - 1.0) * sr))
mix /= max(1, np.abs(mix).max() / 0.95)
sf.write("audio_raw.wav", mix.astype(np.float32), sr)
json.dump({"total": total, "ev": EV, "segs": segs}, open("timing.json", "w"), indent=1); print("total", round(total, 2))
