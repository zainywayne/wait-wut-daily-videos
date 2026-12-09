# Chatterbox voice lines, cached per line. Writes cb_cache/<hash>.wav at 24 kHz, edges trimmed.
import json, hashlib, os, numpy as np, soundfile as sf
S = json.load(open("script.json")); os.makedirs("cb_cache", exist_ok=True)
todo = []
for sc in S["scenes"]:
    key = hashlib.md5(json.dumps([sc["text"], S["voice"], sc.get("exaggeration", S["exaggeration"]), sc.get("cfg", S["cfg"])]).encode()).hexdigest()[:12]
    sc["_wav"] = f"cb_cache/{key}.wav"
    if not os.path.exists(sc["_wav"]): todo.append(sc)
if todo:
    from chatterbox.tts import ChatterboxTTS
    m = ChatterboxTTS.from_pretrained(device="cpu"); ref = S["voice"].split(":", 1)[1]
    from faster_whisper import WhisperModel; import re, difflib, librosa
    wm = WhisperModel("base.en", device="cpu", compute_type="int8"); norm = lambda s: re.sub(r"[^a-z ]", "", s.lower().replace("-", " ")).split()
    for sc in todo:
        best = None
        for tries in range(3):  # high exaggeration can garble: re-roll until whisper hears the right words
            w = m.generate(sc["text"], audio_prompt_path=ref, exaggeration=sc.get("exaggeration", S["exaggeration"]), cfg_weight=sc.get("cfg", S["cfg"])).squeeze(0).numpy()
            heard = " ".join(s_.text for s_ in wm.transcribe(librosa.resample(w, orig_sr=m.sr, target_sr=16000), language="en")[0])
            score = difflib.SequenceMatcher(None, norm(sc["text"]), norm(heard)).ratio(); print("  try", sc["shot"], tries, round(score, 2), heard, flush=True)
            if best is None or score > best[0]: best = (score, w)
            if score >= 0.85: break
        w = best[1]
        thr = 0.02 * np.abs(w).max(); nz = np.where(np.abs(w) > thr)[0]; w = w[max(0, nz[0] - 600): nz[-1] + 2400]
        sf.write(sc["_wav"], w.astype(np.float32), m.sr); print("gen", sc["shot"], round(len(w) / m.sr, 2), flush=True)
json.dump({sc["shot"]: sc["_wav"] for sc in S["scenes"]}, open("cb_map.json", "w"))
