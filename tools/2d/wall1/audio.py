import json, numpy as np, soundfile as sf, librosa
from faster_whisper import WhisperModel
from scipy.signal import butter, sosfilt
S = json.load(open("script.json")); WM = WhisperModel("small", compute_type="int8")
PAUSE = {"h1": 0.25, "s1": 0.35, "s2": 0.35, "s3": 0.55, "s5": 0.4, "s6": 0.35, "s7": 3.1, "s8": 0.45, "s10": 0.55, "s11": 0.4, "s12": 0.5, "s13": 0.45, "s14": 0.75, "s15": 1.5, "s16": 0.55, "vote": 0.2}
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
end = 2.2; total = t + end; segs.append({"shot": "end", "start": t, "dur": end, "words": []})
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

for a_, b_, w_ in (("sea","h1","sea"),("name","h1","name"),("june","s1","june"),("town","s1","town"),("pier","s1","pier"),("switch","s1","switch"),("other","s2","other"),("hello","s3","hello"),("never","s5","never"),("drunk","s5","drunk"),("light","s6","light"),("out6","s6","out"),("count","s7","count"),("out","s8","out"),("screams","s8","screams"),("doesnt","s8","turn"),("back","s10","back"),("town10","s10","town"),("photo","s11","photo"),("old","s11","old"),("baby","s11","baby"),("neck","s11","necklace"),("turn","s12","turn"),("june2","s12","june"),("who","s13","who"),("me","s14","me"),("three","s15","three"),("under","s15","under"),("right","s15","right"),("light16","s16","light"),("what","vote","what"),("top","vote","top")): E_(a_, b_, w_)
def drip(t0): tone(t0, 820, 0.1, 0.045, 45)
hit(0.0, 0.7); splash(0.05, 0.3, 1.0); swell(0, 1.6, 55, 105, 0.14); hit(EV["name"], 0.5); [drip(0.9 + q * 0.37) for q in range(5)]
pad(0, T_["s1"], (55, 82.4, 87.3), 0.024, 0.4)
# a small harbour band, soft and round
S0 = T_["s1"]; COUNT0 = g("s7")["end"] + 0.12; EV["cd"] = [COUNT0 + q * 0.28 for q in range(10)]; EV["dark"] = COUNT0 + 10 * 0.28
bt = S0; k = 0; mel = [392, 392, 440, 392, 523.3, 493.9, 392, 392, 440, 392, 587.3, 523.3]
while bt < EV["dark"]:
    far = 1.0 if bt < T_["s2"] else 0.35
    tone(bt, 98 if k % 2 == 0 else 146.8, 0.22, 0.07 * far, 12); tone(bt + 0.2, 294, 0.12, 0.03 * far, 18); tone(bt + 0.2, 370, 0.12, 0.025 * far, 18); tone(bt, mel[k % 12], 0.36, 0.035 * far, 6); bt += 0.4; k += 1
EV["on"] = EV["switch"] + 0.05; swell(EV["on"] - 0.35, 0.8, 90, 330, 0.16); thud(EV["on"], 0.5, 70)
FW = [EV["on"] + 0.25, EV["on"] + 0.7, EV["on"] + 1.15, T_["s5"] + 0.5, T_["s5"] + 1.7, T_["s6"] + 0.6, EV["cd"][0], EV["cd"][3], EV["cd"][6]]; EV["fw"] = FW
for q, f_ in enumerate(FW): swell(f_ - 0.45, 0.45, 300, 900, 0.02); thud(f_, 0.28, 75)
hit(EV["hello"], 0.4); pulse(T_["s6"], EV["cd"][0], 72, 0.1); pad(T_["s3"], T_["s5"] - T_["s3"], (61.7, 92.5), 0.025, 0.4)
for q, c_ in enumerate(EV["cd"]): tick(c_, 0.13, 2300 if q % 2 else 1800); thud(c_, 0.12 + q * 0.03, 60)
n_ = int(1.1 * sr); x_ = np.arange(n_) / sr; put(EV["dark"], np.sin(2 * np.pi * np.cumsum(260 * np.exp(-x_ * 3) + 28) / sr) * np.exp(-x_ * 2.6) * 0.5); hit(EV["dark"], 0.9)
for q in range(14): f0 = 500 + 420 * np.random.default_rng(q).random(); swell(EV["screams"] + q * 0.06, 0.8, f0, f0 * 1.25, 0.012)
pad(EV["dark"] + 0.4, T_["s11"] - EV["dark"], (51.9, 77.8, 82.4), 0.026, 0.6)
swell(EV["back"] - 0.4, 0.7, 80, 300, 0.12); thud(EV["back"] + 0.1, 0.5, 60); hit(EV["town10"], 0.6)
flip(EV["photo"], 0.1); pad(T_["s11"], T_["s15"] - T_["s11"], (98, 146.8, 185), 0.018, 0.8); hit(EV["neck"], 0.45); flip(EV["turn"], 0.12); hit(EV["june2"], 0.5); pulse(T_["s12"], T_["s14"], 66, 0.12); hit(EV["me"], 0.95); swell(EV["me"], 1.4, 110, 45, 0.2)
K0 = EV["three"] - 1.0; K1 = g("s15")["end"] + 0.12; EV["kn1"] = [EV["three"] - 0.05 + q * 0.27 for q in range(3)]; EV["kn"] = [K1 + q * 0.42 for q in range(3)]
for k in EV["kn1"]: knock(k, 0.6)
for k in EV["kn"]:
    knock(k, 1.0); hit(k, 0.55)
    for r_ in range(5): knock(k + 0.02 + r_ * 0.02, 0.2, 0.8)
pad(T_["s15"], total - T_["s15"], (46.2, 69.3, 73.4), 0.028, 0.5); hit(EV["light16"], 0.6); pulse(T_["s15"], total, 96, 0.12)
bed = lp(np.random.default_rng(3).standard_normal(N), 240, 2); sfx += bed * (0.4 + 0.3 * np.sin(2 * np.pi * 0.17 * tt)) * 0.02
mix = voice + mus * 1.4 + sfx * 0.6
mix[int((total - 1.0) * sr):] *= np.linspace(1, 0, N - int((total - 1.0) * sr))
mix /= max(1, np.abs(mix).max() / 0.95)
sf.write("audio_raw.wav", mix.astype(np.float32), sr)
json.dump({"total": total, "ev": EV, "segs": segs}, open("timing.json", "w"), indent=1); print("total", round(total, 2))
