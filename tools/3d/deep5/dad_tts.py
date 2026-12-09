# the woman's scream "Dad!" in Chatterbox's built-in voice (no reference clip)
import numpy as np, soundfile as sf, os
from chatterbox.tts import ChatterboxTTS
m = ChatterboxTTS.from_pretrained(device="cpu")
for i, (txt, ex) in enumerate([("Dad!", 1.0), ("Dad!!", 0.9), ("Daaad!", 1.0)]):
    w = m.generate(txt, exaggeration=ex, cfg_weight=0.3).squeeze(0).numpy()
    thr = 0.02 * np.abs(w).max(); nz = np.where(np.abs(w) > thr)[0]; w = w[max(0, nz[0] - 600): nz[-1] + 2400]
    sf.write(f"dad_{i}.wav", w.astype(np.float32), m.sr); print("dad", i, round(len(w) / m.sr, 2), flush=True)
