import json, numpy as np, soundfile as sf, librosa
from faster_whisper import WhisperModel
from scipy.signal import butter, sosfilt
S = json.load(open("script.json")); WM = WhisperModel("small", compute_type="int8")
PAUSE = {"h1": 0.1, "h2": 0.35, "s1": 0.25, "s2": 0.35, "d1": 0.15, "d2": 0.3, "m1": 0.35, "m2": 0.4, "r1": 1.1, "r2": 0.7, "v1": 0.2}
sr = 24000; T0 = 0.85; parts = [np.zeros(int(T0 * sr), np.float32)]; t = T0; segs = []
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
end = 2.4; total = t + end; segs.append({"shot": "end", "start": t, "dur": end, "words": []})
v = np.concatenate(parts); N = int(total * sr); voice = np.zeros(N); voice[:len(v)] = v
lo = np.convolve(voice, np.ones(24) / 24, 'same'); voice = np.tanh((voice + 0.12 * lo) * 1.2) / 1.2
tt = np.arange(N) / sr; mus = np.zeros(N); sfx = np.zeros(N)
g = lambda n: next(x for x in segs if x["shot"] == n); T_ = {x["shot"]: x["start"] for x in segs}
def wt(shot, word, nth=0): return [w[1] for w in g(shot)["words"] if word in w[0].lower()][nth]
def lp(x, fc, o=4): return sosfilt(butter(o, fc, 'low', fs=sr, output='sos'), x)
def knock(t0, amp=0.55, far=0.0, glass=False):
    i0 = int(t0 * sr); n = int(1.0 * sr)
    if i0 + n >= N or i0 < 0: return
    x = np.arange(n) / sr
    if glass:
        th = np.sin(2 * np.pi * (120 + 60 * np.exp(-x * 30)) * x) * np.exp(-x * 10)
        ring = (np.sin(2 * np.pi * 1450 * x) * 0.5 + np.sin(2 * np.pi * 2210 * x) * 0.3) * np.exp(-x * 14) * 0.35
        y = th + ring
    else:
        th = np.sin(2 * np.pi * (55 + 80 * np.exp(-x * 40)) * x) * np.exp(-x * 8)
        ring = (np.sin(2 * np.pi * 240 * x) + 0.6 * np.sin(2 * np.pi * 410 * x)) * np.exp(-x * 7) * 0.14
        clk = np.convolve(np.random.default_rng(int(t0 * 77)).standard_normal(n), np.ones(5) / 5, 'same') * np.exp(-x * 90) * 0.6
        y = th + ring + clk
    if far > 0:   # higher up the tower: duller and with a stone-stairwell echo
        y = lp(y, 900 - 600 * far, 2); e = np.zeros(n); dl = int(0.11 * sr)
        e[dl:] = y[:-dl] * 0.45; y = (y + e) * (1 - 0.55 * far)
    sfx[i0:i0 + n] += y * amp
def noise(t0, dur, amp, fc, shape, seed=1):
    i0 = int(t0 * sr); n = min(int(dur * sr), N - i0)
    if n <= 0: return
    x = np.arange(n) / sr; nz = lp(np.random.default_rng(seed).standard_normal(n), fc); sfx[i0:i0 + n] += nz * shape(x) * amp
def thunder(t0, amp=0.5): noise(t0, 3.8, amp, 180, lambda x: np.minimum(1, x * 8) * np.exp(-x * 1.0) * (0.7 + 0.3 * np.sin(2 * np.pi * 2.7 * x)), int(t0 * 9))
def pad(t0, d, chord, amp=0.02, fade=1.2):
    i0 = int(t0 * sr); n = min(int(d * sr), N - i0)
    if n <= 0: return
    x = np.arange(n) / sr; env = np.minimum(1, x / fade) * np.minimum(1, (d - x) / fade)
    for f in chord: mus[i0:i0 + n] += (np.sin(2 * np.pi * f * x) + 0.3 * np.sin(2 * np.pi * f * 2.002 * x) + 0.12 * np.sin(2 * np.pi * f * 3.01 * x)) * env * amp * (0.85 + 0.15 * np.sin(2 * np.pi * 0.23 * x))
def pulse(t0, t1, bpm, amp=0.08):   # low heartbeat-style tension pulse
    k = t0
    while k < t1:
        i0 = int(k * sr); n = int(0.35 * sr)
        if i0 + n < N: x = np.arange(n) / sr; mus[i0:i0 + n] += np.sin(2 * np.pi * 48 * x) * np.exp(-x * 14) * amp
        k += 60 / bpm
EV = {}
# storm bed (no rain hiss): low wind + ocean swell, muffled inside
rngb = np.random.default_rng(12)
wind = lp(rngb.standard_normal(N), 260) * (0.55 + 0.45 * np.sin(2 * np.pi * tt / 7.0) ** 2)
swell = lp(rngb.standard_normal(N), 140) * (0.35 + 0.65 * np.sin(2 * np.pi * tt / 5.3) ** 4)
bed = wind * 0.22 + swell * 0.35
# hook: three knocks on the door at frame one, then the knocking climbs the wall
EV["kn0"] = [0.03, 0.33, 0.63]; [knock(k, 0.75) for k in EV["kn0"]]
climb = []; k = wt("h2", "knocking") - 0.1; i = 0
while k < wt("h2", "light") + 0.2: climb.append(k); knock(k, 0.6, min(0.85, i * 0.1)); k += 0.42 - min(0.12, i * 0.01); i += 1
EV["climb"] = climb
EV["flash"] = wt("h2", "light") - 0.05; thunder(EV["flash"] + 0.15, 0.45)
# far climbing knocks keep going under the radio / drawing beats, then stop dead at r1
k = T_["s1"]; fk = []
while k < T_["r1"] - 0.2: fk.append(k); knock(k, 0.3, 0.9); k += 1.6
EV["farKnocks"] = fk
EV["radio"] = T_["s1"]; noise(T_["s1"] - 0.3, g("s1")["dur"], 0.03, 5000, lambda x: 0.6 + 0.4 * np.sin(2 * np.pi * 7 * x) ** 2, 77)
noise(T_["s1"] - 0.3, 0.25, 0.12, 6000, lambda x: np.exp(-x * 12), 78)
pad(0.8, T_["s2"] + 3 - 0.8, (73.4, 110.0, 146.8), 0.016)
pulse(T_["s2"], T_["r1"] - 0.2, 70, 0.1)
EV["paper"] = wt("d1", "slid"); noise(EV["paper"], 0.5, 0.06, 3000, lambda x: np.exp(-x * 6), 90)
EV["mira"] = wt("d2", "mira"); pad(EV["mira"] - 0.1, 3.2, (55.0, 82.4, 130.8), 0.03, 0.12)
EV["remember"] = T_["m1"]; pad(T_["m1"], T_["r1"] - T_["m1"], (69.3, 103.8, 138.6), 0.018)
# r1: everything stops — even the swell dips
EV["stop"] = T_["r1"]
duck = np.ones(N); a0, a1 = int((T_["r1"] - 0.05) * sr), int((T_["r2"] + 0.2) * sr); duck[a0:a1] = 0.25
duck = np.convolve(duck, np.ones(int(0.12 * sr)) / int(0.12 * sr), 'same')
gl = wt("r2", "glass") + 0.35; EV["glass"] = [gl, gl + 0.45, gl + 0.9]; [knock(x, 0.85, 0, True) for x in EV["glass"]]
noise(gl + 0.92, 0.6, 0.08, 7000, lambda x: np.exp(-x * 9), 99)   # the crack
pad(gl + 0.9, total - gl - 0.9, (61.7, 92.5, 123.5), 0.024)
EV["vote"] = T_["v1"]
sfx += bed * duck * 0.9
mix = voice + mus * 1.4 + sfx * 0.6
mix[int((total - 1.0) * sr):] *= np.linspace(1, 0, N - int((total - 1.0) * sr))
mix /= max(1, np.abs(mix).max() / 0.95)
sf.write("audio_raw.wav", mix.astype(np.float32), sr)
json.dump({"total": total, "ev": EV, "segs": segs}, open("timing.json", "w"), indent=1); print("total", round(total, 2))
