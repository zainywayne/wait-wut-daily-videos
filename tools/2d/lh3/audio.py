import json, numpy as np, soundfile as sf, librosa
from faster_whisper import WhisperModel
from scipy.signal import butter, sosfilt
S = json.load(open("script.json")); WM = WhisperModel("small", compute_type="int8")
PAUSE = {"p_hook": 0.3, "p_calm": 0.3, "p_hand": 0.45, "p_rule": 0.35, "p_tale": 0.4, "p_laugh": 0.5, "p_watch": 0.45, "p_radio": 0.35, "p_swing": 0.3, "p_eye": 0.5, "p_roll": 0.35, "p_hooks": 0.6, "p_ask": 0.2}
sr = 24000; T0 = 0.95; parts = [np.zeros(int(T0 * sr), np.float32)]; t = T0; segs = []
for sc in S:
    a, _ = sf.read(f"vof/{sc['id']}.wav", dtype="float32"); d = len(a) / sr; p = PAUSE[sc["id"]]
    ws = [w for s_ in WM.transcribe(librosa.resample(a, orig_sr=sr, target_sr=16000), word_timestamps=True, language="en")[0] for w in s_.words]
    words = sc["t"].split()
    if len(ws) == len(words): wt_ = [[w, t + max(0, x.start), t + x.end] for w, x in zip(words, ws)]
    else:
        print("mismatch", sc["id"], len(ws), len(words)); lens = [len(w) + 1 for w in words]; tot = sum(lens); acc = 0; wt_ = []
        for w, l in zip(words, lens): wt_.append([w, t + d * acc / tot, t + d * (acc + l) / tot]); acc += l
    segs.append({"shot": sc["id"], "v": sc["v"], "start": t, "dur": d + p, "end": t + d, "words": wt_})
    parts += [a, np.zeros(int(p * sr), np.float32)]; t += d + p
end = 2.6; total = t + end; segs.append({"shot": "end", "start": t, "dur": end, "words": []})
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
EV["gk0"] = [0.03, 0.36, 0.69]; [knock(k, 0.7, 0, True) for k in EV["gk0"]]
EV["woke"] = wt("p_hook", "woke"); rustle(EV["woke"] - 0.1, 0.7, 0.09)
pulse(0.03, T_["p_rule"], 72, 0.07)
EV["climbed"] = wt("p_calm", "climbed"); steps(EV["climbed"] - 0.1, T_["p_hand"] - 0.1)
EV["years"] = wt("p_calm", "years"); EV["tonight"] = wt("p_calm", "tonight")
EV["glass"] = wt("p_hand", "glass"); knock(EV["glass"] - 0.05, 0.35, 0, True); EV["same"] = wt("p_hand", "same"); knock(EV["same"] - 0.05, 0.45, 0, True)
EV["letgo"] = wt("p_hand", "let"); scrape(EV["letgo"], 1.2, 0.18); EV["sank"] = wt("p_hand", "sank"); splash(EV["sank"] + 0.2, 0.35)
EV["rule"] = T_["p_rule"]; pad(T_["p_rule"] - 0.2, T_["p_laugh"] - T_["p_rule"] + 0.6, (55.0, 82.4, 110.0), 0.022)
EV["sky"] = wt("p_tale", "sky"); EV["star"] = wt("p_tale", "star"); pad(EV["sky"] - 0.3, T_["p_laugh"] - EV["sky"] + 0.4, (220.0, 277.2, 329.6), 0.012, 0.8)
EV["laugh"] = wt("p_laugh", "laugh"); EV["doesnt"] = wt("p_laugh", "doesn't")
EV["watch"] = wt("p_watch", "watch"); EV["twelve1"] = wt("p_watch", "twelve"); EV["yours"] = wt("p_watch", "yours"); EV["eleven"] = wt("p_watch", "eleven")
k = EV["watch"]
while k < wt("p_roll", "twelve"): tick(k, 0.07, 2400 if int(k * 2) % 2 else 1900); k += 0.5
EV["radio"] = T_["p_radio"]; put(T_["p_radio"] - 0.3, bp(np.random.default_rng(77).standard_normal(int(g("p_radio")["dur"] * sr)), 2000, 6000) * 0.02)
EV["hollow"] = wt("p_radio", "hollow"); EV["lifting"] = wt("p_radio", "lifting"); hit(EV["lifting"] + 0.2, 0.25)
EV["swing"] = wt("p_swing", "swing"); creak(EV["swing"] - 0.1, 1.3, 0.1); EV["beam"] = wt("p_swing", "beam")
EV["huge"] = wt("p_eye", "huge"); hit(EV["huge"] - 0.1, 0.5); EV["bigger"] = wt("p_eye", "bigger"); EV["tower"] = wt("p_eye", "tower")
pad(T_["p_eye"] - 0.2, T_["p_ask"] - T_["p_eye"] + 0.2, (69.3, 103.8, 138.6), 0.02); pulse(T_["p_eye"], T_["p_ask"], 84, 0.09)
EV["twelve2"] = wt("p_roll", "twelve"); thud(EV["twelve2"], 0.5, 60); EV["rolls"] = wt("p_roll", "rolls"); roll(EV["rolls"] - 0.2, 1.0, 0.18); splash(EV["rolls"] + 0.4, 0.45, 1.8); EV["five"] = wt("p_roll", "five")
EV["boats"] = wt("p_hooks", "boats"); EV["ropes"] = wt("p_hooks", "ropes"); EV["hooks"] = wt("p_hooks", "hooks"); chain(EV["hooks"] - 0.1, 1.0, 0.12); hit(EV["hooks"], 0.3)
EV["vote"] = T_["p_ask"]; pad(T_["p_ask"], total - T_["p_ask"], (61.7, 92.5, 123.5), 0.022)
sfx += bed * 0.9
mix = voice + mus * 1.4 + sfx * 0.6
mix[int((total - 1.0) * sr):] *= np.linspace(1, 0, N - int((total - 1.0) * sr))
mix /= max(1, np.abs(mix).max() / 0.95)
sf.write("audio_raw.wav", mix.astype(np.float32), sr)
json.dump({"total": total, "ev": EV, "segs": segs}, open("timing.json", "w"), indent=1); print("total", round(total, 2))
