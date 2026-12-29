import json, numpy as np, soundfile as sf, librosa
from faster_whisper import WhisperModel
from scipy.signal import butter, sosfilt
S = json.load(open("script.json")); WM = WhisperModel("small", compute_type="int8")
PAUSE = {"h1": 1.35, "h2": 0.45, "a1": 1.1, "a2": 1.35, "a3": 0.4, "a4": 0.45, "a5": 0.4, "b0": 0.5, "b1": 0.45, "b2": 0.5, "c1": 0.35, "b3": 0.45, "c2": 0.7, "d1": 1.3, "d2": 2.9, "d3": 1.2, "e1": 1.0, "e2": 1.5, "f1": 0.8, "f2": 0.5, "f3": 1.0, "vote": 0.2}
sr = 24000; T0 = 0.12; parts = [np.zeros(int(T0 * sr), np.float32)]; t = T0; segs = []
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
end = 1.9; total = t + end; segs.append({"shot": "end", "start": t, "dur": end, "words": []})
v = np.concatenate(parts); N = int(total * sr); voice = np.zeros(N); voice[:len(v)] = v
lo = np.convolve(voice, np.ones(24) / 24, 'same'); voice = np.tanh((voice + 0.12 * lo) * 1.2) / 1.2
tt = np.arange(N) / sr; mus = np.zeros(N); lerp_ = lambda a, b, u: a + (b - a) * u; sfx = np.zeros(N)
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



for a_, b_, w_ in (("sound","h1","sound"),("man2","h2","man"),("knocking","h2","knocking"),("silent","a1","silent"),("stops","a1","stops"),("again","a2","again"),("further","a2","further"),("follow","a3","following"),("way","a3","way"),("one","a4","one"),("door","a4","door"),("wood","a4","wood"),("forty","a5","forty"),("hammer","b0","hammer"),("boots","b0","boots"),("clay","b1","clay"),("pushed","b1","pushed"),("hiss","b1","hissing"),("bricks","b2","bricks"),("laid","b2","laid"),("click","b2","click"),("twenty","c1","twenty"),("nails","b3","nails"),("beam","b3","beam"),("twist","b3","twist"),("every","b3","every"),("tighter","b3","tighter"),("five","c2","five"),("make","c2","make"),("heard","d2","heard"),("found","d3","found"),("cracks","e1","cracks"),("creaks","e1","creaks"),("hold","e1","hold"),("without","e1","without"),("nothing","e2","nothing"),("gone","e2","gone"),("people","f1","people"),("tall","f2","tall"),("looking","f2","looking"),("daughter","f3","daughter"),("waving","f3","waving"),("what","vote","what")): E_(a_, b_, w_)
# part 1 already happened: everything there sits far in the past
for k_, v_ in dict(hit=-100, ramhit=-90, ram=-92, bending=-95, holds=-80, tips=-120, under=-118, throw=-110, bend=-111, steel=-130, bigger=-104, bottom=-60, hear=-105, other=-70, something=-71, grab=-140, coming=-150, road=-145, wont=-144, beach=-145, five1=-62).items(): EV[k_] = float(v_)
EV["digs"] = [-140 + q * 0.3 for q in range(15)]; EV["ham"] = [-129 + q * 0.3 for q in range(6)]; EV["bagt"] = [-125 + q * 0.2 for q in range(18)]; EV["kn"] = [-50.0, -49.6, -49.2]
def metal(t0, a=1.0): knock(t0, 0.8 * a); thud(t0, 0.55 * a, 62); tone(t0, 262, 0.8, 0.09 * a, 5); tone(t0, 417, 0.5, 0.03 * a, 7)
def wood(t0, a=1.0): thud(t0, 0.95 * a, 105); knock(t0, 0.9 * a, 0.7); tone(t0, 148, 0.22, 0.2 * a, 22); hit(t0, 0.35 * a)
def heart(a_, b_, p0, p1, amp0, amp1):
    q = a_
    while q < b_: u = (q - a_) / (b_ - a_); am = lerp_(amp0, amp1, u); thud(q, am, 52); thud(q + 0.17, am * 0.6, 46); q += lerp_(p0, p1, u)
e1_ = g("h1")["end"]; EV["k1"] = [e1_ + 0.2 + q * 0.38 for q in range(3)]; [metal(k, 1.0) for k in EV["k1"]]
EV["k1b"] = [EV["knocking"] + 0.05 + q * 0.3 for q in range(3)]; [metal(k, 0.4) for k in EV["k1b"]]
e2_ = g("a2")["end"]; EV["k2"] = [e2_ + 0.25 + q * 0.34 for q in range(3)]; [metal(k, 0.75) for k in EV["k2"]]
FR = T_["d1"] + 0.1; q = T_["a3"] + 0.3; W = []
while q < FR - 0.35: W.append(q); u = (q - T_["a3"]) / (FR - T_["a3"]); q += lerp_(1.55, 0.72, u)
EV["walk"] = W; [metal(k, lerp_(0.22, 0.5, i / len(W))) for i, k in enumerate(W)]
A5 = EV["forty"]; EV["path"] = [[T_["a2"] - 0.6, 44], [T_["a3"], 42], [A5, 40], [EV["twenty"], 20], [EV["five"], 5], [FR, 3], [g("d2")["end"] + 0.75, 3], [g("d2")["end"] + 1.45, 0]]; EV["frz"] = FR
D0 = g("d2")["end"] + 0.75; [thud(D0 + q * 0.12, 0.22 + q * 0.03, 58) for q in range(6)]
EV["wk"] = [D0 + 0.98 + q * 0.4 for q in range(3)]; [wood(k, 1.0) for k in EV["wk"]]
B0 = g("d3")["end"]; EV["push"] = [B0 + 0.3, EV["cracks"] - 0.05, EV["creaks"] + 0.05, EV["hold"], EV["without"] + 0.2]
for q, k in enumerate(EV["push"]): wood(k, 0.95); hit(k, 0.7); creak(k + 0.12, 0.6, 0.15)
# the world: heart, low held notes, almost nothing else
hit(0.0, 0.55); heart(0.0, T_["a1"], 0.95, 0.85, 0.3, 0.3); heart(T_["a2"], FR, 0.92, 0.42, 0.22, 0.46); heart(FR + 0.5, EV["wk"][0] - 0.1, 0.62, 0.36, 0.42, 0.62); heart(EV["wk"][2] + 0.3, EV["nothing"] - 0.2, 0.34, 0.34, 0.5, 0.5); heart(EV["gone"] + 0.6, T_["f1"], 0.95, 1.1, 0.24, 0.16)
pad(0, T_["a1"], (46.2, 69.3, 73.4), 0.024, 0.5); pad(T_["a2"], T_["a5"] - T_["a2"], (49, 73.4, 77.8), 0.024, 0.6); pad(T_["a5"], FR - T_["a5"], (51.9, 77.8, 82.4, 103.8), 0.026, 0.8)
n_ = int((FR - T_["a5"]) * sr); x_ = np.arange(n_) / sr; u_ = x_ / x_[-1]; put(T_["a5"], (np.sin(2 * np.pi * 38 * x_) + 0.8 * np.sin(2 * np.pi * 43 * x_)) * 0.10 * u_ ** 2.2)
hit(EV["wood"], 0.5); swell(EV["door"] - 0.5, 0.7, 70, 150, 0.16); hit(EV["forty"], 0.5)
q = A5
while q < FR: tick(q, 0.05 + 0.08 * (q - A5) / (FR - A5), 1500); q += lerp_(0.55, 0.24, (q - A5) / (FR - A5))
thud(EV["boots"], 0.16, 120); thud(EV["boots"] + 0.35, 0.14, 120)
EV["clayt"] = [EV["pushed"] - 0.5 + q * (EV["hiss"] + 0.35 - EV["pushed"]) / 11 for q in range(12)]
for q, k in enumerate(EV["clayt"]): thud(k, 0.12, 150 + (q % 3) * 14)
EV["brt"] = [EV["bricks"] - 0.1 + q * (g("b2")["end"] + 0.3 - EV["bricks"]) / 12 for q in range(13)]
for q, k in enumerate(EV["brt"]): thud(k, 0.16, 190 + (q % 2) * 20)
thud(EV["beam"], 0.3, 110); EV["tw"] = [EV["twist"] - 0.05 + q * (EV["tighter"] + 0.3 - EV["twist"]) / 4 for q in range(5)]
for q, k in enumerate(EV["tw"]): creak(k, 0.42, 0.07 + 0.012 * q); tone(k + 0.3, 170 + q * 26, 0.25, 0.035, 14)
hit(T_["d1"] + 0.12, 0.8); swell(EV["heard"] - 0.2, 1.2, 90, 48, 0.18); hit(EV["heard"], 0.4); pad(EV["heard"], EV["wk"][0] - EV["heard"], (46.2, 49), 0.03, 0.3)
pad(EV["wk"][0], EV["nothing"] - EV["wk"][0], (41.2, 43.7, 61.7, 65.4), 0.034, 0.2)
pad(EV["gone"], T_["f1"] - EV["gone"] - 0.3, (110, 164.8, 220), 0.013, 0.6); [tone(EV["gone"] + 0.7 + q * 0.5, 820 - q * 30, 0.1, 0.045, 45) for q in range(3)]
hit(EV["people"], 0.6); swell(EV["people"] - 0.2, 2.2, 42, 104, 0.24); pad(T_["f1"], total - T_["f1"], (46.2, 69.3, 92.5, 98), 0.028, 0.6); hit(EV["looking"], 0.95); heart(T_["f2"], total, 0.7, 0.5, 0.3, 0.42); hit(EV["waving"], 0.9); swell(EV["waving"], 1.6, 100, 40, 0.24)
bed = lp(np.random.default_rng(3).standard_normal(N), 190, 2); sfx += bed * 0.013
mix = voice + mus * 1.4 + sfx * 0.6
mix[int((total - 1.0) * sr):] *= np.linspace(1, 0, N - int((total - 1.0) * sr))
mix /= max(1, np.abs(mix).max() / 0.95)
sf.write("audio_raw.wav", mix.astype(np.float32), sr)
json.dump({"total": total, "ev": EV, "segs": segs}, open("timing.json", "w"), indent=1); print("total", round(total, 2))
