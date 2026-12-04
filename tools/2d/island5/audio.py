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
tc, tcamp, tturn, tdad, tonce, twr, tmom, traft, thome = [sec(n) for n in ("x_chase", "x_camp", "x_turn", "x_dad", "x_once", "x_wreck", "x_mom", "x_raft", "x_home")]
noise(0, total, 0.025, 60, lambda x: 0.6 + 0.4 * np.sin(2 * np.pi * x / 4.5))
# chase: fast heartbeat + pulse
for t0 in np.arange(0.05, tcamp, 0.42):
    for d, a_ in ((0, 0.2), (0.16, 0.12)):
        i0 = int((t0 + d) * sr); n = int(0.15 * sr); xx = np.arange(n) / sr; mus[i0:i0 + n] += np.sin(2 * np.pi * (48 + 30 * np.exp(-xx * 30)) * xx) * np.exp(-xx * 22) * a_
for t0 in np.arange(0.05, tcamp, 0.21): note(t0, 73.4 if int(t0 / 0.21) % 4 else 110, 0.05, 9, 0.3)
# camp: hollow drone
i0 = int(tcamp * sr); n = int((tdad - tcamp) * sr); xx = np.arange(n) / sr; mus[i0:i0 + n] += np.sin(2 * np.pi * 49 * xx) * np.minimum(1, xx) * 0.07
for f in (110, 116.5, 155.6): note(tturn + 0.9, f, 0.06, 1.0, 3)
# reveal: hit, then the music-box tune (mom's song) over soft pads
i0 = int(tdad * sr); n = int(1.5 * sr); xx = np.arange(n) / sr; mus[i0:i0 + n] += np.sin(2 * np.pi * (40 + 60 * np.exp(-xx * 8)) * xx) * np.exp(-xx * 3) * 0.45
tune = [659.3, 587.3, 523.3, 587.3, 659.3, 659.3, 659.3, 0, 587.3, 587.3, 587.3, 0, 659.3, 784.0, 784.0, 0]
for k_, t0 in enumerate(np.arange(tdad + 0.6, total - 1.0, 0.42)):
    f = tune[k_ % len(tune)]
    if f: note(t0, f, 0.035, 5, 1.0)
prog = [[220.0, 261.6, 329.6], [174.6, 220.0, 261.6], [196.0, 261.6, 329.6], [196.0, 246.9, 293.7]]
for k_, t0 in enumerate(np.arange(tdad, total - 1.0, 2.4)): [note(t0, f, 0.03 if t0 < traft else 0.045, 0.6, 3) for f in prog[k_ % 4]]
for f in (110, 116.5, 155.6): note(tmom + 0.2, f, 0.06, 1.0, 3)
# home: warm swell
for t0 in np.arange(thome, total - 1.0, 0.84): note(t0, 110.0 if int((t0 - thome) / 0.84) % 2 else 130.8, 0.05, 2, 1.2)
mus[int((total - 1.5) * sr):] *= np.linspace(1, 0, N - int((total - 1.5) * sr))
mix = voice + mus; mix *= np.minimum(1, (total - tt) / 0.8); mix /= max(1, np.abs(mix).max() / 0.95)
sf.write("audio.wav", mix.astype(np.float32), sr)
json.dump({"total": total, "segs": segs}, open("timing.json", "w"), indent=1); print("total", round(total, 1))
