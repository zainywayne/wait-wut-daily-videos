# louder, rawer scream takes in Chatterbox's built-in voice; keep the most intense take whisper hears as "dad"
import numpy as np, soundfile as sf, librosa
from chatterbox.tts import ChatterboxTTS
from faster_whisper import WhisperModel
m = ChatterboxTTS.from_pretrained(device="cpu"); wm = WhisperModel("base.en", device="cpu", compute_type="int8"); takes = []
for i, (txt, ex, cf, tmp) in enumerate([("DAD!", 1.4, 0.2, 0.9), ("Dad! DAD!", 1.5, 0.2, 0.9), ("Daaad!", 1.3, 0.25, 0.85), ("DAD!!", 1.6, 0.15, 0.95)]):
    w = m.generate(txt, exaggeration=ex, cfg_weight=cf, temperature=tmp).squeeze(0).numpy(); thr = 0.02 * np.abs(w).max(); nz = np.where(np.abs(w) > thr)[0]; w = w[max(0, nz[0] - 300): nz[-1] + 2400]
    heard = " ".join(s.text for s in wm.transcribe(librosa.resample(w, orig_sr=m.sr, target_sr=16000), language="en")[0]).lower()
    f0 = librosa.yin(w, fmin=120, fmax=900, sr=m.sr); pitch = float(np.nanmedian(f0)); rms = float(np.sqrt((w ** 2).mean()))
    sf.write(f"dadB_{i}.wav", w.astype(np.float32), m.sr); takes.append((("dad" in heard) * 10 + pitch / 100 + rms * 20, i, heard, round(pitch), round(len(w) / m.sr, 2))); print(takes[-1], flush=True)
best = max(takes)[1]; import shutil; shutil.copy(f"dadB_{best}.wav", "dad_0.wav"); print("best", best)
