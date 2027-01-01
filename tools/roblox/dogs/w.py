import sys,json,soundfile as sf,numpy as np
from math import gcd
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
M=WhisperModel('small.en',compute_type='int8')
for f in sys.argv[1:]:
    x,sr=sf.read(f,dtype='float32'); x=x.mean(1) if x.ndim>1 else x; g=gcd(sr,16000); x=resample_poly(x,16000//g,sr//g).astype('float32')
    W=[[w.word.strip(),round(w.start,3),round(w.end,3)] for s in M.transcribe(x,word_timestamps=True,beam_size=5)[0] for w in s.words]; json.dump(W,open(f+'.json','w')); print(f,' '.join(w[0] for w in W))
