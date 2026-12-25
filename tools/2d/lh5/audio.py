import json, numpy as np, soundfile as sf, librosa
from faster_whisper import WhisperModel
from scipy.signal import butter, sosfilt
S = json.load(open("script.json")); WM = WhisperModel("small", compute_type="int8")
PAUSE = {"p_hook": 0.3, "p_book": 0.2, "p_not": 0.35, "p_last": 0.35, "p_l1": 0.25, "p_l2": 0.35, "p_watch": 0.4, "p_l3": 0.9, "p_dark": 0.35, "p_all": 0.45, "p_tat": 0.4, "p_l4": 1.5, "p_no": 0.4, "p_l5": 0.55, "p_floor": 0.7, "p_fall": 0.3, "p_blank": 0.45, "p_ask": 0.2}
sr = 24000; T0 = 0.55; parts = [np.zeros(int(T0 * sr), np.float32)]; t = T0; segs = []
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
end = 2.0; total = t + end; segs.append({"shot": "end", "start": t, "dur": end, "words": []})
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
EV["slam"] = 0.2; thud(0.2, 0.7, 60); hit(0.2, 0.3); creak(0.0, 0.25, 0.1); splash(0.22, 0.15, 0.6); chain(0.45, 0.4, 0.07)
E_("knew", "p_hook", "knew"); thud(EV["knew"], 0.35, 60)
E_("floor", "p_book", "floor"); E_("logbook", "p_book", "logbook"); E_("nights", "p_book", "nights"); E_("same", "p_book", "same"); thud(EV["logbook"] - 0.05, 0.25, 140)
for q in range(9): flip(EV["nights"] - 0.6 + q * 0.17, 0.09)
EV["not"] = T_["p_not"]; E_("except", "p_last", "except"); flip(EV["except"], 0.16); E_("date", "p_last", "date"); E_("ink", "p_last", "ink"); hit(EV["date"], 0.25)
pad(T_["p_book"], T_["p_l3"] - T_["p_book"], (55.0, 82.4, 110.0), 0.02); pulse(T_["p_last"], T_["p_l3"] + 1.0, 72, 0.09)
for k_ in ("p_l1", "p_l2", "p_l3", "p_l4", "p_l5"): EV[k_] = T_[k_]; write_(T_[k_], 1.1)
E_("shuts", "p_l2", "shuts"); E_("watch", "p_watch", "watch"); hit(T_["p_watch"] + 1.0, 0.3)
k = T_["p_watch"]
while k < T_["p_l3"] + 0.6: tick(k, 0.08, 2400 if int(k * 2) % 2 else 1900); k += 0.5
EV["out"] = g("p_l3")["end"] + 0.12; thud(EV["out"], 0.7, 48); n_ = int(0.9 * sr); x_ = np.arange(n_) / sr; put(EV["out"], np.sin(2 * np.pi * np.cumsum(170 * np.exp(-x_ * 3) + 30) / sr) * np.exp(-x_ * 3) * 0.4)
E_("see", "p_dark", "see"); EV["rise"] = EV["see"] - 0.3; roll(EV["rise"], 2.4, 0.18); splash(EV["rise"], 0.2, 2.4); hit(EV["rise"], 0.45)
E_("hundreds", "p_all", "hundreds"); E_("looking", "p_all", "looking"); hit(EV["looking"], 0.5); pad(EV["out"] + 0.5, T_["p_no"] - EV["out"], (61.7, 73.4, 92.5), 0.024, 1.5)
E_("monsters", "p_tat", "monsters"); E_("tattoo", "p_tat", "tattoo")
EV["big"] = [g("p_l4")["end"] + 0.15 + q * 0.42 for q in range(3)]
for k in EV["big"]:
    knock(k, 1.0); hit(k, 0.5)
    for r_ in range(6): knock(k + 0.02 + r_ * 0.018, 0.22, 0.8)
E_("bar", "p_no", "bar"); E_("block", "p_no", "block"); E_("nothing", "p_no", "nothing"); thud(EV["bar"] + 0.1, 0.5, 130); roll(EV["block"] - 0.2, 0.9, 0.22); scrape(EV["block"] - 0.1, 0.8, 0.12); pulse(T_["p_no"], T_["p_l5"], 104, 0.1)
E_("never", "p_l5", "never"); q0 = g("p_l5")["end"]
E_("opens", "p_floor", "opens"); creak(q0, 1.2, 0.16); scrape(q0 + 0.1, 0.9, 0.14); hit(EV["opens"], 0.7); roll(EV["opens"], 1.6, 0.25); [thud(EV["opens"] + q * 0.12, 0.35, 90) for q in range(4)]
EV["whoosh"] = EV["opens"] + 0.2; n_ = int(2.4 * sr); x_ = np.arange(n_) / sr; put(EV["whoosh"], lp(np.random.default_rng(9).standard_normal(n_), 900) * np.sin(np.pi * x_ / 2.4) ** 2 * 0.35)
E_("stars", "p_fall", "stars"); E_("girl", "p_fall", "girl"); E_("grab", "p_fall", "grab"); E_("hand", "p_fall", "hand"); thud(EV["hand"], 0.4, 110); pad(EV["opens"] + 0.3, T_["p_ask"] - EV["opens"] + 0.6, (110.0, 164.8, 220.0, 277.2), 0.014, 0.8)
E_("falls", "p_blank", "falls"); E_("line", "p_blank", "line"); E_("blank", "p_blank", "blank"); flip(EV["falls"], 0.12); hit(EV["blank"], 0.4); pulse(T_["p_blank"], T_["p_ask"], 60, 0.09)
E_("true", "p_ask", "true"); E_("write", "p_ask", "write"); pad(T_["p_ask"], total - T_["p_ask"], (61.7, 92.5, 123.5), 0.022)
q_ = np.clip((tt - EV["out"]) / 0.1, 0, 1) * np.clip((EV["rise"] - tt) / 0.3, 0, 1); d_ = np.clip((EV["opens"] + 1 - tt) / 1.0, 0.12, 1); sfx += bed * 0.9 * (1 - 0.9 * q_) * d_
mix = voice + mus * 1.4 + sfx * 0.6
mix[int((total - 1.0) * sr):] *= np.linspace(1, 0, N - int((total - 1.0) * sr))
mix /= max(1, np.abs(mix).max() / 0.95)
sf.write("audio_raw.wav", mix.astype(np.float32), sr)
json.dump({"total": total, "ev": EV, "segs": segs}, open("timing.json", "w"), indent=1); print("total", round(total, 2))
