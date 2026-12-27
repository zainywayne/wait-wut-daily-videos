import json, numpy as np, soundfile as sf, librosa
from faster_whisper import WhisperModel
from scipy.signal import butter, sosfilt
S = json.load(open("script.json")); WM = WhisperModel("small", compute_type="int8")
PAUSE = {"h1": 0.75, "h2": 0.3, "a1": 0.3, "a2": 0.4, "b1": 0.35, "b2": 0.4, "b3": 0.4, "b4": 0.4, "b5": 0.45, "c1": 1.7, "c2": 2.7, "d1": 1.2, "d2": 1.1, "d3": 1.5, "k1": 1.7, "k2": 0.7, "k3": 0.45, "k4": 1.0, "vote": 0.2}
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


for a_, b_, w_ in (("sea","h1","sea"),("gone","h1","disappeared"),("coming","h2","coming"),("once","h2","once"),("twenty","a1","twenty"),("daughter","a1","daughter"),("road","a1","road"),("beach","a1","beach"),("wont","a2","won't"),("grab","b1","grab"),("dig","b1","digging"),("trench","b2","trench"),("tips","b2","tips"),("steel","b3","steel"),("hammered","b3","hammered"),("under","b3","underneath"),("bags","b4","sandbags"),("bricks","b4","bricks"),("bend","b5","bend"),("throw","b5","throw"),("hear","c1","hear"),("bigger","c2","bigger"),("leak","d1","leaking"),("bending","d1","bending"),("ram","d1","ram"),("truck","d1","truck"),("holds","d2","holds"),("wake","d3","wake"),("something","k1","something"),("other","k1","other"),("cold","k2","cold"),("man","k3","man"),("water","k3","water"),("five","k3","five"),("bottom","k4","bottom"),("what","vote","what"),("top","vote","top")): E_(a_, b_, w_)
HIT = g("c2")["end"] + 0.55; EV["hit"] = HIT; EV["go"] = T_["a1"]; RAM = g("d1")["end"] + 0.1; EV["ramhit"] = RAM
# the sea leaving: one long falling pull, boats dropping
swell(0, 1.7, 190, 42, 0.34); hit(0.0, 0.8); [thud(0.55 + q * 0.27, 0.4, 85 - q * 7) for q in range(4)]; hit(EV["gone"] + 0.2, 0.5)
# hand cranked flood siren, under the voice
def siren(t0, d, amp=0.03):
    n = int(d * sr); x = np.arange(n) / sr; f = 260 + 190 * (0.5 - 0.5 * np.cos(2 * np.pi * x / 3.2)); ph = 2 * np.pi * np.cumsum(f) / sr; put(t0, (np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)) * np.minimum(1, x / 0.8) * np.minimum(1, (d - x) / 1.2) * amp)
siren(1.3, T_["b1"] - 1.0, 0.03); siren(T_["b1"], T_["c1"] - T_["b1"], 0.012)
# the clock and the heart, both speeding up the whole way to impact
q = EV["go"]; k = 0
while q < HIT - 0.1:
    u = (q - EV["go"]) / (HIT - EV["go"]); tick(q, 0.07 + 0.09 * u, 2300 if k % 2 else 1750); q += lerp_(0.5, 0.17, u ** 1.3); k += 1
q = 0.9
while q < HIT - 0.1:
    u = q / HIT; thud(q, 0.17 + 0.25 * u, 52); thud(q + 0.16, 0.10 + 0.16 * u, 46); q += lerp_(0.95, 0.42, u)
# the rumble that never stops growing
n_ = int((HIT + 0.2 - 2) * sr); x_ = np.arange(n_) / sr; u_ = x_ / x_[-1]; put(2, (np.sin(2 * np.pi * 36 * x_) + 0.8 * np.sin(2 * np.pi * 41.5 * x_) + 0.5 * np.sin(2 * np.pi * 73 * x_ + 2 * np.sin(2 * np.pi * 5.5 * x_))) * (0.015 + 0.2 * u_ ** 3.2))
pad(T_["h2"], T_["b1"] - T_["h2"], (55, 58.3, 82.4), 0.026, 0.4); pad(T_["b1"], T_["c1"] - T_["b1"], (55, 82.4, 87.3, 110), 0.022, 0.4)
hit(EV["once"], 0.5); hit(EV["wont"], 0.6)
EV["digs"] = [EV["grab"] + 0.1 + q * 0.34 for q in range(int((T_["b3"] - EV["grab"] - 0.6) / 0.34))]
for d_ in EV["digs"]: scrape(d_, 0.13, 0.07); thud(d_ + 0.15, 0.2, 95)
ns = 6; h0 = EV["steel"] + 0.12; h1_ = EV["under"] + 0.45; EV["ham"] = [h0 + (h1_ - h0) * q / (ns - 1) for q in range(ns)]
for h_ in EV["ham"]: thud(h_, 0.75, 70); hit(h_, 0.3); tone(h_, 410, 0.7, 0.07, 7); tone(h_, 663, 0.5, 0.045, 9)
EV["bagt"] = [EV["bags"] - 0.1 + q * (T_["b5"] - 0.35 - EV["bags"]) / 17 for q in range(18)]
for q, b_ in enumerate(EV["bagt"]): thud(b_, 0.32, 120 - q * 2)
swell(EV["bend"] - 0.1, 1.0, 120, 260, 0.16); creak(EV["bend"], 0.9, 0.14); thud(EV["throw"], 0.5, 80); tone(EV["throw"], 330, 0.8, 0.07, 6)
# then everything drops out except the water
hit(EV["bigger"], 0.8); swell(HIT - 0.9, 0.95, 60, 210, 0.3)
n_ = int(2.6 * sr); x_ = np.arange(n_) / sr; put(HIT, lp(np.random.default_rng(4).standard_normal(n_), 520) * np.exp(-x_ * 1.7) * 1.5); [hit(HIT + q * 0.07, 1.0 - q * 0.25) for q in range(3)]; thud(HIT, 1.0, 38); put(HIT, np.sin(2 * np.pi * np.cumsum(90 * np.exp(-x_ * 2) + 26) / sr) * np.exp(-x_ * 1.4) * 0.9)
creak(HIT + 0.9, 1.0, 0.16); [tone(HIT + 1.1 + q * 0.33, 240 - q * 14, 0.7, 0.06, 5) for q in range(4)]
q = T_["d1"] - 0.2
while q < RAM: thud(q, 0.4, 55); q += 0.36
creak(EV["bending"] - 0.1, 0.8, 0.2); n_ = int((RAM - EV["ram"] + 0.1) * sr); x_ = np.arange(n_) / sr; f_ = np.linspace(48, 130, n_); ph_ = 2 * np.pi * np.cumsum(f_) / sr; put(EV["ram"] - 0.1, (np.sin(ph_) + 0.6 * np.sin(2 * ph_) + 0.35 * np.sin(3 * ph_)) * 0.09); thud(RAM, 1.0, 60); hit(RAM, 0.9); tone(RAM, 300, 0.9, 0.09, 6)
pad(EV["holds"], T_["k1"] - EV["holds"] - 0.5, (110, 164.8, 220), 0.014, 0.8); [tone(T_["d2"] + 0.9 + q * 0.62, 820 - q * 35, 0.1, 0.045, 45) for q in range(9)]
K1 = g("k1")["end"] + 0.2; EV["kn0"] = [EV["something"] - 0.62 + q * 0.27 for q in range(3)] ; EV["kn"] = [K1 + q * 0.42 for q in range(3)]
for k in EV["kn"]: knock(k, 1.0); thud(k, 0.7, 62); tone(k, 262, 0.8, 0.1, 5); hit(k, 0.3)
pulse(T_["k1"], T_["k2"], 58, 0.14); pad(EV["kn"][2] + 0.2, total - EV["kn"][2], (46.2, 49, 69.3), 0.028, 0.6); hit(EV["man"], 0.4); swell(EV["five"] - 0.6, 1.2, 50, 95, 0.2); hit(EV["bottom"], 1.0); swell(EV["bottom"], 1.6, 100, 38, 0.28); pulse(T_["k3"], total, 84, 0.14)
bed = lp(np.random.default_rng(3).standard_normal(N), 200, 2); sfx += bed * np.where(tt > HIT, 0.022, 0.006)
mix = voice + mus * 1.4 + sfx * 0.6
mix[int((total - 1.0) * sr):] *= np.linspace(1, 0, N - int((total - 1.0) * sr))
mix /= max(1, np.abs(mix).max() / 0.95)
sf.write("audio_raw.wav", mix.astype(np.float32), sr)
json.dump({"total": total, "ev": EV, "segs": segs}, open("timing.json", "w"), indent=1); print("total", round(total, 2))
