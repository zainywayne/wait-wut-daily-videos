import json, numpy as np, soundfile as sf, librosa
from faster_whisper import WhisperModel
from scipy.signal import butter, sosfilt
S = json.load(open("script.json")); WM = WhisperModel("small", compute_type="int8")
PAUSE = {"h1": 0.35, "s1": 0.25, "s2": 0.3, "s3": 0.25, "s4": 0.3, "s5": 0.3, "s6": 0.35, "s7": 0.45, "s8": 0.45, "s9": 0.2}
sr = 24000; T0 = 0.25; parts = [np.zeros(int(T0 * sr), np.float32)]; t = T0; segs = []
for sc in S:
    a, _ = sf.read(f"vof/{sc['id']}.wav", dtype="float32"); d = len(a) / sr; p = PAUSE[sc["id"]]
    ws = [w for s_ in WM.transcribe(librosa.resample(a, orig_sr=sr, target_sr=16000), word_timestamps=True, language="en", vad_filter=True)[0] for w in s_.words]
    words = sc["t"].split()
    if len(ws) == len(words): wt_ = [[w, t + max(0, x.start), t + x.end] for w, x in zip(words, ws)]
    else:
        import difflib
        hw = [x.word.strip().lower().strip('.,?!') for x in ws]; sw = [w.lower().strip('.,?!') for w in words]
        sm_ = difflib.SequenceMatcher(None, sw, hw); mp = {}
        for b in sm_.get_matching_blocks():
            for k in range(b.size): mp[b.a + k] = b.b + k
        lens = [len(w) + 1 for w in words]; tot = sum(lens); acc = 0; wt_ = []
        for j, (w, l) in enumerate(zip(words, lens)):
            if j in mp: x = ws[mp[j]]; wt_.append([w, t + x.start, t + x.end])
            else: wt_.append([w, t + d * acc / tot, t + d * (acc + l) / tot])
            acc += l
        print("aligned", sc["id"], len(ws), len(words), len(mp))
    segs.append({"shot": sc["id"], "v": sc["v"], "start": t, "dur": d + p, "end": t + d, "words": wt_})
    parts += [a, np.zeros(int(p * sr), np.float32)]; t += d + p
end = 1.6; total = t + end; segs.append({"shot": "end", "start": t, "dur": end, "words": []})
v = np.concatenate(parts); N = int(total * sr); voice = np.zeros(N); voice[:len(v)] = v
tt = np.arange(N) / sr; mus = np.zeros(N); sfx = np.zeros(N)
g = lambda n: next(x for x in segs if x["shot"] == n); T_ = {x["shot"]: x["start"] for x in segs}
def wt(shot, word, nth=0): return [w[1] for w in g(shot)["words"] if word in w[0].lower()][nth]
def lp(x, fc, o=4): return sosfilt(butter(o, fc, 'low', fs=sr, output='sos'), x)
def bp(x, f0, f1, o=2): return sosfilt(butter(o, [f0, f1], 'band', fs=sr, output='sos'), x)
def put(buf, t0, y):
    i0 = int(t0 * sr)
    if i0 < 0 or i0 >= N: return
    n = min(len(y), N - i0); buf[i0:i0 + n] += y[:n]
def pluck(t0, f, amp=0.12, d=0.5):   # soft plucked string (Karplus-ish, low, no shimmer)
    n = int(d * sr); x = np.arange(n) / sr; y = (np.sin(2 * np.pi * f * x) + 0.35 * np.sin(2 * np.pi * 2 * f * x)) * np.exp(-x * 7) * (1 - np.exp(-x * 400)); put(mus, t0, lp(y, 1800, 2) * amp)
def ratchet(t0, amp=0.1, n=4):
    for k in range(n):
        m = int(0.03 * sr); x = np.arange(m) / sr; put(sfx, t0 + k * 0.045, bp(np.random.default_rng(int(t0 * 100) + k).standard_normal(m), 1500, 5000) * np.exp(-x * 140) * amp)
def whistle(t0, d=0.45, amp=0.09):
    n = int(d * sr); x = np.arange(n) / sr; f = 2100 + 60 * np.sin(2 * np.pi * 28 * x); ph = np.cumsum(f) / sr
    env = np.minimum(1, x / 0.03) * np.minimum(1, (d - x) / 0.06); put(sfx, t0, (np.sin(2 * np.pi * ph) + 0.15 * bp(np.random.default_rng(3).standard_normal(n), 1800, 2600)) * env * amp)
def thud(t0, amp=0.3, f=60):
    n = int(0.5 * sr); x = np.arange(n) / sr; put(sfx, t0, np.sin(2 * np.pi * (f + 30 * np.exp(-x * 30)) * x) * np.exp(-x * 9) * amp)
def squelch(t0, amp=0.08):
    n = int(0.35 * sr); x = np.arange(n) / sr; put(sfx, t0, lp(np.random.default_rng(int(t0 * 7)).standard_normal(n), 500) * np.sin(np.pi * x / 0.35) * amp * (1 + np.sin(2 * np.pi * 18 * x)))
def crowd(t0, d, amp=0.03):
    n = min(int(d * sr), N - int(t0 * sr)); x = np.arange(n) / sr; put(sfx, t0, bp(np.random.default_rng(int(t0)).standard_normal(n), 250, 1600) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.7 * x)) * np.minimum(1, np.minimum(x, d - x) / 0.5) * amp)
EV = {}
# light quirky plucked ostinato (D dorian), muted under the voice; brightens for the Tremont, drops out on the deadpan
bpm = 104; beat = 60 / bpm; notes = [146.8, 220.0, 174.6, 220.0, 130.8, 196.0, 164.8, 196.0]
k = 0; x = 0.0
while x < total - 1.0:
    sec = "quiet" if (T_["s2"] <= x < T_["s3"]) else "drop" if (T_["s7"] <= x < T_["s8"] + 0.6) else "on"
    if sec != "drop": pluck(x, notes[k % 8] * (1 if sec == "on" else 0.5), 0.11 if sec == "on" else 0.06); 
    if sec == "on" and k % 2 == 0: pluck(x, notes[k % 8] / 2, 0.08, 0.7)
    x += beat / 2; k += 1
# hook: the hotel creaks up, jacks ratchet in unison
EV["lift"] = 0.25
for q in range(6): ratchet(0.4 + q * 0.6, 0.12)
crowd(0.0, T_["s1"], 0.025)
EV["swamp"] = wt("s1", "swamp"); squelch(EV["swamp"]); squelch(EV["swamp"] + 0.5)
EV["sewage"] = T_["s2"]; EV["cholera"] = wt("s2", "cholera"); thud(EV["cholera"], 0.25, 45)
EV["pipes"] = wt("s3", "pipes"); thud(EV["pipes"] + 0.2, 0.25, 70); EV["dirt"] = wt("s3", "dirt"); [squelch(EV["dirt"] + q * 0.18, 0.06) for q in range(4)]
EV["raise"] = wt("s3", "raise")
EV["up"] = wt("s4", "up"); thud(EV["up"], 0.2, 90)
EV["block"] = wt("s5", "block"); [ratchet(EV["block"] + q * 0.5, 0.1) for q in range(6)]; EV["never"] = wt("s5", "never"); crowd(T_["s5"], g("s5")["dur"], 0.03)
EV["tremont"] = wt("s6", "tremont"); EV["signal"] = wt("s6", "signal"); EV["turn"] = wt("s6", "turn")
for q in range(3): whistle(EV["turn"] - 0.9 + q * 0.75, 0.3, 0.07); ratchet(EV["turn"] - 0.75 + q * 0.75, 0.13, 6)
EV["luckily"] = T_["s7"]; EV["steps"] = wt("s8", "steps"); EV["day"] = wt("s8", "day"); EV["checkout"] = wt("s8", "checkout"); EV["windows"] = wt("s8", "windows")
for q in range(3): thud(EV["steps"] + 0.1 + q * 0.35, 0.12, 120)
EV["pullman"] = wt("s9", "pullman"); EV["trains"] = wt("s9", "trains"); whistle(EV["trains"] + 0.3, 0.9, 0.08)
mix = voice * 1.0 + mus * 1.41 + sfx * 0.5
mix[int((total - 0.8) * sr):] *= np.linspace(1, 0, N - int((total - 0.8) * sr))
mix /= max(1, np.abs(mix).max() / 0.95)
sf.write("audio_raw.wav", mix.astype(np.float32), sr)
json.dump({"total": total, "ev": EV, "segs": segs}, open("timing.json", "w"), indent=1); print("total", round(total, 2))
