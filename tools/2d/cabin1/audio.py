import json, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
W = "/home/claude/shorts_work"
S = json.load(open("script.json")); k = Kokoro(W + "/tts/kokoro-v1.0.onnx", W + "/tts/voices-v1.0.bin")
parts, t, segs, sr = [], 0.15, [], 24000
parts.append(np.zeros(int(0.15 * sr), np.float32))
for sc in S["scenes"]:
    vname = sc.get("voice", S["voice"])
    if vname == "blend": vs = k.get_voice_style("am_michael") * 0.65 + k.get_voice_style("am_fenrir") * 0.35
    else: vs = vname
    jit = [0, 0.03, -0.02, 0.04, -0.01, 0.02, -0.03][len(segs) % 7] if "speed" not in sc else 0   # natural pace variation line to line
    if sc["text"].rstrip().endswith("?"): jit -= 0.03
    if not sc["text"].strip(): a = np.zeros(1, np.float32)
    else: a, sr = k.create(sc["text"], voice=vs, speed=sc.get("speed", S["speed"]) + jit, lang="en-us")
    if sc.get("pitch"):
        f = sc["pitch"]; a = np.interp(np.arange(0, len(a), f), np.arange(len(a)), a).astype(np.float32)
    d = len(a) / sr; pause = sc.get("pause", 0.2)
    words = sc["text"].split(); lens = [len(w) + 1 for w in words]; tot = sum(lens); acc = 0; wt = []
    for w, l in zip(words, lens): wt.append([w, t + d * acc / tot]); acc += l
    segs.append({"shot": sc["shot"], "start": t, "dur": d + pause, "words": wt})
    parts += [a.astype(np.float32), np.zeros(int(pause * sr), np.float32)]; t += d + pause
end = 3.2; total = t + end
segs.append({"shot": "end", "start": t, "dur": end, "words": []})
v = np.concatenate(parts); N = int(total * sr); voice = np.zeros(N); voice[:len(v)] = v
# warmth + gentle compression + small room, so it sounds less synthetic
lo = np.convolve(voice, np.ones(24) / 24, 'same'); voice = voice + 0.35 * lo
voice = np.tanh(voice * 1.6) / 1.6
ir = np.random.default_rng(3).standard_normal(int(0.35 * sr)) * np.exp(-np.arange(int(0.35 * sr)) / sr * 14); ir /= np.abs(ir).sum() / 6
wet = np.convolve(voice, ir)[:N]; voice = voice * 0.9 + wet * 0.12
tt = np.arange(N) / sr; mus = np.zeros(N)
g = lambda n: next(x for x in segs if x["shot"] == n)
def note(t0, f, amp, dec=2.2, dur=3.0):
    i0 = int(t0 * sr); n = min(int(dur * sr), N - i0)
    if n <= 0: return
    x = np.arange(n) / sr; env = np.exp(-x * dec) * np.minimum(1, x * 200)
    mus[i0:i0 + n] += (np.sin(2 * np.pi * f * x) + 0.35 * np.sin(4 * np.pi * f * x) * np.exp(-x * 3) + 0.12 * np.sin(6 * np.pi * f * x) * np.exp(-x * 5)) * env * amp
def noise(t0, dur, amp, smooth=6, shape=None):
    i0 = int(t0 * sr); n = min(int(dur * sr), N - i0)
    if n <= 0: return
    x = np.arange(n) / sr; nz = np.convolve(np.random.default_rng(int(t0 * 100)).standard_normal(n), np.ones(smooth) / smooth, 'same')
    mus[i0:i0 + n] += nz * (shape(x) if shape else 1) * amp
sec = lambda n: g(n)["start"]
ts, tw, tn, tm, tp, tf, tmsg, ta = [sec(n) for n in ("s_snow", "s_wood", "s_night", "s_morning", "s_prints", "s_frost", "s_msg", "s_ask")]
# wind the whole time, louder at night
noise(0, total, 0.09, 90, lambda x: 0.55 + 0.45 * np.sin(2 * np.pi * x / 3.7) * np.sin(2 * np.pi * x / 1.3))
noise(tn, tm - tn, 0.08, 120, lambda x: np.sin(np.pi * x / (tm - tn)))
# hook: low creepy pulse + crunching steps in snow
for t0 in np.arange(0.1, ts, 0.62): note(t0, 55.0, 0.09, 6, 0.4)
for t0 in np.arange(0.3, ts, 0.62): noise(t0, 0.12, 0.25, 4, lambda x: np.exp(-x * 30))
# building: soft music box in A minor
bt = 60 / 96; mel = [440.0, 523.3, 659.3, 523.3, 587.3, 523.3, 493.9, 440.0]; k_ = 0
for t0 in np.arange(ts, tn, bt / 2):
    note(t0, mel[k_ % 8], 0.04, 7, 0.8); k_ += 1
    if k_ % 4 == 1: note(t0, 110.0, 0.05, 2.5, 1.2)
# night: drone, heartbeat slowing
i0 = int(tn * sr); n = int((tm - tn) * sr); xx = np.arange(n) / sr; mus[i0:i0 + n] += np.sin(2 * np.pi * 49 * xx) * np.minimum(1, xx) * 0.07
for t0 in np.arange(tn, tm, 0.9): note(t0, 46.0, 0.12, 12, 0.3)
# prints: crunching steps circling + rising tension
for q, t0 in enumerate(np.arange(tp, tf, 0.28)): noise(t0, 0.1, 0.22, 4, lambda x: np.exp(-x * 30))
i0 = int(tp * sr); n = int((tmsg - tp) * sr); xx = np.arange(n) / sr; mus[i0:i0 + n] += np.sin(2 * np.pi * (55 + 30 * xx / xx[-1]) * xx) * (xx / xx[-1]) * 0.08
# the message flips: stinger
i0 = int((tmsg + 0.35) * sr); n = int(1.6 * sr); xx = np.arange(n) / sr; mus[i0:i0 + n] += np.sin(2 * np.pi * (40 + 70 * np.exp(-xx * 8)) * xx) * np.exp(-xx * 2.5) * 0.6
for f in (220.0, 233.1, 311.1): note(tmsg + 0.35, f, 0.05, 0.8, 3)
# ask: eerie drone
i0 = int(ta * sr); n = int((total - ta) * sr); xx = np.arange(n) / sr; mus[i0:i0 + n] += np.sin(2 * np.pi * 46 * xx) * np.minimum(1, xx) * 0.1
mus[int((total - 1.5) * sr):] *= np.linspace(1, 0, N - int((total - 1.5) * sr))
mix = voice + mus; mix *= np.minimum(1, (total - tt) / 0.8); mix /= max(1, np.abs(mix).max() / 0.95)
sf.write("audio.wav", mix.astype(np.float32), sr)
json.dump({"total": total, "segs": segs}, open("timing.json", "w"), indent=1); print("total", round(total, 1))
