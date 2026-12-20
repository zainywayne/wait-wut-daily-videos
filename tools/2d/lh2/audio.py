import json, numpy as np, soundfile as sf, librosa
from faster_whisper import WhisperModel
from scipy.signal import butter, sosfilt
S = json.load(open("script.json")); WM = WhisperModel("small", compute_type="int8")
PAUSE = {"p_hook": 0.35, "p_knock": 1.0, "p_barr": 0.35, "p_mirror": 0.3, "p_look": 0.5, "p_gone": 0.6, "p_draw": 0.45, "p_radio": 0.4, "p_sound": 0.9, "p_scrape": 0.7, "p_reveal": 0.45, "p_close": 0.8, "p_ask": 0.2}
sr = 24000; T0 = 0.75; parts = [np.zeros(int(T0 * sr), np.float32)]; t = T0; segs = []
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
def wt(shot, word, nth=0): return [w[1] for w in g(shot)["words"] if word in w[0].lower()][nth]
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
rngb = np.random.default_rng(12)
bed = lp(rngb.standard_normal(N), 260) * (0.55 + 0.45 * np.sin(2 * np.pi * tt / 7.0) ** 2) * 0.2 + lp(rngb.standard_normal(N), 140) * (0.35 + 0.65 * np.sin(2 * np.pi * tt / 5.3) ** 4) * 0.32
EV["kn0"] = [0.03, 0.31, 0.59]; [knock(k, 0.75) for k in EV["kn0"]]
kk = []; k = T_["p_knock"] + 0.05
while k < wt("p_knock", "then") - 0.25: kk.append(k); knock(k, 0.45 + 0.1 * np.sin(k * 7)); k += 0.27
EV["knocks"] = kk; EV["silence"] = wt("p_knock", "silence")
duck = np.ones(N); a0, a1 = int((kk[-1] + 0.3) * sr), int((T_["p_barr"] + 0.2) * sr); duck[a0:a1] = 0.3
EV["barrels"] = wt("p_barr", "barrels"); roll(EV["barrels"] - 0.1, 1.0, 0.14); thud(EV["barrels"] + 0.75, 0.4)
EV["table"] = wt("p_barr", "table"); roll(EV["table"] - 0.1, 0.6, 0.1); thud(EV["table"] + 0.4, 0.45, 90)
EV["chain"] = wt("p_barr", "chain"); chain(EV["chain"] - 0.1, 1.2, 0.1)
EV["mirror"] = wt("p_mirror", "mirror"); EV["rod"] = wt("p_mirror", "rod"); EV["hang"] = wt("p_mirror", "hang")
EV["look"] = T_["p_look"]; EV["gone"] = T_["p_gone"]
pad(T_["p_look"], T_["p_draw"] - T_["p_look"] + 0.5, (110.0, 164.8, 220.0), 0.014)
EV["drawing"] = wt("p_draw", "drawing"); rustle(EV["drawing"])
EV["mira"] = wt("p_draw", "mira"); pad(EV["mira"] - 0.1, 3.0, (55.0, 82.4, 130.8), 0.03, 0.12)
EV["mac"] = wt("p_draw", "mac")
EV["radio"] = T_["p_radio"]; put(T_["p_radio"] - 0.3, bp(np.random.default_rng(77).standard_normal(int(g("p_radio")["dur"] * sr)), 2000, 6000) * 0.02)
EV["three"] = T_["p_sound"]; pulse(T_["p_sound"], T_["p_reveal"], 64, 0.1)
pad(T_["p_sound"], T_["p_ask"] - T_["p_sound"], (69.3, 103.8, 138.6), 0.018)
EV["scrape"] = wt("p_scrape", "scraping"); scrape(EV["scrape"] - 0.1, 1.5, 0.25); scrape(EV["scrape"] + 1.6, 1.6, 0.2)
EV["never"] = T_["p_reveal"]; hit(T_["p_reveal"] - 0.05, 0.45)
scrape(T_["p_reveal"] + 1.4, 2.4, 0.12)
EV["glass"] = wt("p_close", "glass"); [knock(EV["glass"] + 0.45 + q * 0.38, 0.6, 0, True) for q in range(3)]
EV["vote"] = T_["p_ask"]; pad(T_["p_ask"], total - T_["p_ask"], (61.7, 92.5, 123.5), 0.022)
sfx += bed * duck * 0.9
mix = voice + mus * 1.4 + sfx * 0.6
mix[int((total - 1.0) * sr):] *= np.linspace(1, 0, N - int((total - 1.0) * sr))
mix /= max(1, np.abs(mix).max() / 0.95)
sf.write("audio_raw.wav", mix.astype(np.float32), sr)
json.dump({"total": total, "ev": EV, "segs": segs}, open("timing.json", "w"), indent=1); print("total", round(total, 2))
