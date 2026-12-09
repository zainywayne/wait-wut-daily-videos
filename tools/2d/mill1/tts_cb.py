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
    for sc in todo:
        w = m.generate(sc["text"], audio_prompt_path=ref, exaggeration=sc.get("exaggeration", S["exaggeration"]), cfg_weight=sc.get("cfg", S["cfg"])).squeeze(0).numpy()
        thr = 0.02 * np.abs(w).max(); nz = np.where(np.abs(w) > thr)[0]; w = w[max(0, nz[0] - 600): nz[-1] + 2400]
        sf.write(sc["_wav"], w.astype(np.float32), m.sr); print("gen", sc["shot"], round(len(w) / m.sr, 2), flush=True)
json.dump({sc["shot"]: sc["_wav"] for sc in S["scenes"]}, open("cb_map.json", "w"))
