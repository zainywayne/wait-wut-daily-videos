# the woman's scream: several hot takes in Chatterbox's built-in voice, keep the one with the highest, widest pitch
import numpy as np, soundfile as sf, librosa
from chatterbox.tts import ChatterboxTTS
m = ChatterboxTTS.from_pretrained(device="cpu"); best = []
for i, (txt, ex, cf) in enumerate([("DAD!!", 1.8, 0.2), ("Daaad!!", 2.0, 0.15), ("DAD! DAD!!", 1.6, 0.2), ("Dad?! DAD!", 1.9, 0.2)]):
    w = m.generate(txt, exaggeration=ex, cfg_weight=cf).squeeze(0).numpy()
    thr = 0.02 * np.abs(w).max(); nz = np.where(np.abs(w) > thr)[0]; w = w[max(0, nz[0] - 600): nz[-1] + 2400]
    f0, vf, _ = librosa.pyin(w, fmin=120, fmax=900, sr=m.sr); f0 = f0[~np.isnan(f0)]
    sc = (np.median(f0) if len(f0) else 0) + (f0.std() if len(f0) else 0); dur = len(w) / m.sr
    if dur > 2.2: sc -= 400
    sf.write(f"scream_{i}.wav", w.astype(np.float32), m.sr); best.append((sc, i)); print("take", i, txt, round(dur, 2), round(sc), flush=True)
b = max(best)[1]; import shutil; shutil.copy(f"scream_{b}.wav", "dad_0.wav"); shutil.copy(f"scream_{b}.wav", "dad_2.wav"); print("best", b)
