import json, numpy as np, soundfile as sf, librosa
from faster_whisper import WhisperModel
S = json.load(open("script.json")); WM = WhisperModel("small", compute_type="int8")
PAUSE = {"h1": 0.2, "h2": 0.15, "r1": 0.15, "r2": 0.35, "k1": 0.15, "k2": 1.15, "n1": 0.3, "m1": 0.4, "n2": 0.25, "n3": 0.45, "v1": 0.2}
sr = 24000; T0 = 0.95; parts = [np.zeros(int(T0 * sr), np.float32)]; t = T0; segs = []
for sc in S:
    a, r0 = sf.read(f"vof/{sc['id']}.wav", dtype="float32"); d = len(a) / sr; p = PAUSE[sc["id"]]
    ws = [w for s_ in WM.transcribe(librosa.resample(a, orig_sr=sr, target_sr=16000), word_timestamps=True, language="en")[0] for w in s_.words]
    words = sc["t"].split()
    if len(ws) == len(words): wt = [[w, t + max(0, x.start), t + x.end] for w, x in zip(words, ws)]
    else:
        print("mismatch", sc["id"], len(ws), len(words)); lens = [len(w) + 1 for w in words]; tot = sum(lens); acc = 0; wt = []
        for w, l in zip(words, lens): wt.append([w, t + d * acc / tot, t + d * (acc + l) / tot]); acc += l
    segs.append({"shot": sc["id"], "v": sc["v"], "start": t, "dur": d + p, "end": t + d, "words": wt})
    parts += [a, np.zeros(int(p * sr), np.float32)]; t += d + p
end = 2.6; total = t + end; segs.append({"shot": "end", "start": t, "dur": end, "words": []})
v = np.concatenate(parts); N = int(total * sr); voice = np.zeros(N); voice[:len(v)] = v
lo = np.convolve(voice, np.ones(24) / 24, 'same'); voice = np.tanh((voice + 0.12 * lo) * 1.2) / 1.2
ir = np.random.default_rng(3).standard_normal(int(0.4 * sr)) * np.exp(-np.arange(int(0.4 * sr)) / sr * 11); ir /= np.abs(ir).sum() / 6
voice = voice * 0.95 + np.convolve(voice, ir)[:N] * 0.08
tt = np.arange(N) / sr; mus = np.zeros(N); sfx = np.zeros(N)
g = lambda n: next(x for x in segs if x["shot"] == n); T_ = {x["shot"]: x["start"] for x in segs}
def wt(shot, word, nth=0): return [w[1] for w in g(shot)["words"] if word in w[0].lower()][nth]
def knock(t0, amp=0.55, wet=1.0):
    i0 = int(t0 * sr); n = int(0.9 * sr)
    if i0 + n >= N: return
    x = np.arange(n) / sr; th = np.sin(2 * np.pi * (55 + 80 * np.exp(-x * 40)) * x) * np.exp(-x * 8)
    ring = (np.sin(2 * np.pi * 240 * x) + 0.6 * np.sin(2 * np.pi * 410 * x)) * np.exp(-x * 7) * 0.14
    clk = np.convolve(np.random.default_rng(int(t0 * 77)).standard_normal(n), np.ones(5) / 5, 'same') * np.exp(-x * 90) * 0.6
    sfx[i0:i0 + n] += (th + ring + clk) * amp
def noise(t0, dur, amp, smooth, shape, seed=None):
    i0 = int(t0 * sr); n = min(int(dur * sr), N - i0)
    if n <= 0: return
    x = np.arange(n) / sr; nz = np.convolve(np.random.default_rng(seed or int(t0 * 100) + 1).standard_normal(n), np.ones(smooth) / smooth, 'same'); sfx[i0:i0 + n] += nz * shape(x) * amp
def thunder(t0, amp=0.35):
    noise(t0, 3.5, amp, 90, lambda x: np.minimum(1, x * 6) * np.exp(-x * 1.1) * (0.7 + 0.3 * np.sin(2 * np.pi * 3.1 * x)))
    noise(t0, 0.25, amp * 0.5, 6, lambda x: np.exp(-x * 20))
def pad(t0, d, chord, amp=0.02, fade=1.2):
    i0 = int(t0 * sr); n = min(int(d * sr), N - i0)
    if n <= 0: return
    x = np.arange(n) / sr; env = np.minimum(1, x / fade) * np.minimum(1, (d - x) / fade)
    for f in chord: mus[i0:i0 + n] += (np.sin(2 * np.pi * f * x) + 0.3 * np.sin(2 * np.pi * f * 2.002 * x) + 0.15 * np.sin(2 * np.pi * f * 3.01 * x)) * env * amp * (0.85 + 0.15 * np.sin(2 * np.pi * 0.23 * x))
def creak(t0, d=1.0, amp=0.05):
    i0 = int(t0 * sr); n = int(d * sr)
    if i0 + n >= N: return
    x = np.arange(n) / sr; f = 75 + 20 * np.sin(2 * np.pi * x * 0.9); ph = np.cumsum(f) / sr; sfx[i0:i0 + n] += np.sign(np.sin(2 * np.pi * ph)) * np.sin(np.pi * x / d) * amp * (0.6 + 0.4 * np.sin(2 * np.pi * 21 * x))
def drip(t0, amp=0.05):
    i0 = int(t0 * sr); n = int(0.12 * sr); x = np.arange(n) / sr; sfx[i0:i0 + n] += np.sin(2 * np.pi * (700 + 1400 * x / 0.12) * x) * np.sin(np.pi * x / 0.12) * amp
EV = dict(T_)
# storm bed, no rain hiss: a low wind swell and slow ocean swells (heavily low-passed), muffled indoors
from scipy.signal import butter, sosfilt
def lp(x, fc, o=4): return sosfilt(butter(o, fc, 'low', fs=sr, output='sos'), x)
rngb = np.random.default_rng(12)
wind = lp(rngb.standard_normal(N), 260) * (0.55 + 0.45 * np.sin(2 * np.pi * tt / 7.0) ** 2)
swell = lp(rngb.standard_normal(N), 140) * (0.35 + 0.65 * np.sin(2 * np.pi * tt / 5.3) ** 4)
bed = wind * 0.22 + swell * 0.35
INS = [(T_["k1"], T_["end"] + 9)] + [(0, T_["h2"])]
ins = np.zeros(N)
for a_, b_ in INS: ins[int(a_ * sr):int(min(b_, total) * sr)] = 1
ins = np.convolve(ins, np.ones(int(0.15 * sr)) / int(0.15 * sr), 'same')
sfx += bed * (1 - 0.55 * ins)
# hook: three knocks on frame one
EV["kn0"] = [0.04, 0.36, 0.68]; [knock(k, 0.7) for k in EV["kn0"]]
EV["thunder1"] = wt("h2", "town"); thunder(EV["thunder1"] - 0.2, 0.3)
pad(T_["h2"], T_["k1"] - T_["h2"] + 0.5, (73.4, 110.0, 146.8), 0.016)       # D minor drone under the town
EV["give"] = wt("r2", "give", 1); pad(EV["give"], 2.0, (55.0, 82.4), 0.03, 0.15)
pad(T_["k1"], T_["n1"] - T_["k1"], (98.0, 146.8, 185.0), 0.012)             # interior: lighter
EV["watch"] = wt("k2", "watch"); [drip(EV["watch"] + 0.2 + q * 0.5, 0.012) for q in range(4)]
EV["kn1"] = T_["n1"] - 1.05; [knock(EV["kn1"] + q * 0.33, 0.55) for q in range(3)]
EV["bolt"] = wt("n1", "bolt"); noise(EV["bolt"], 0.2, 0.1, 3, lambda x: np.exp(-x * 30))
EV["dont"] = wt("m1", "don't"); pad(T_["m1"], T_["n3"] - T_["m1"], (69.3, 103.8, 138.6), 0.02)
EV["crying"] = wt("n2", "crying")
EV["kn2"] = wt("n3", "knocks") + 0.05; [knock(EV["kn2"] + q * 0.4, 0.8) for q in range(3)]; creak(EV["kn2"] + 1.2, 1.2, 0.05)
EV["water"] = wt("n3", "water"); noise(EV["water"], 3.5, 0.06, 30, lambda x: np.minimum(1, x * 2))
thunder(EV["kn2"] + 1.4, 0.25)
EV["vote"] = T_["v1"]; pad(T_["v1"], total - T_["v1"], (73.4, 110.0, 174.6), 0.018)
mus *= 1.4
mix = voice + mus + sfx * 0.6
mix[int((total - 1.2) * sr):] *= np.linspace(1, 0, N - int((total - 1.2) * sr))
mix /= max(1, np.abs(mix).max() / 0.95)
sf.write("audio_raw.wav", mix.astype(np.float32), sr)
json.dump({"total": total, "ev": EV, "segs": segs}, open("timing.json", "w"), indent=1); print("total", round(total, 2))
