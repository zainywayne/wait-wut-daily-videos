import json,subprocess,numpy as np,soundfile as sf
sr=48000; S=1.07; X=[sf.read(f"f{i}.wav")[0] for i in(1,2,3)]; J=[json.load(open(f"f{i}.wav.json")) for i in(1,2,3)]
txt=json.load(open('lines.json')); clip=[0]*6+[1]*8+[2]*11
gap=[.45,.55,.6,.4,.6,.6,.45,.8,.45,.4,.6,.5,.75,.9,.6,.6,.8,.7,1.4,.45,.5,.6,.4,.7,2.8]
pos=[0,0,0]; cut=[]
for l,c in zip(txt,clip): n=len(l.split()); a=pos[c]; pos[c]+=n; cut.append([c,a,a+n-1])
def dip(x,lo,hi):
    w=int(.02*sr); k=np.arange(int(max(0,lo)*sr),int(hi*sr),96); return k[np.argmin([np.sqrt((x[max(0,i-w//2):i+w//2]**2).mean()) for i in k])]/sr
T=[];t=.12;seg=[]
for (c,a,b),g,l in zip(cut,gap,txt):
    x=X[c];w=J[c]; s=0 if a==0 else dip(x,w[a-1][2]-.12,w[a][1]+.05); e=len(x)/sr-.05 if b==len(w)-1 else dip(x,w[b][2]-.12,w[b+1][1]+.05)
    y=x[int(s*sr):int(e*sr)].copy(); f=int(.008*sr); y[:f]*=np.linspace(0,1,f); y[-f:]*=np.linspace(1,0,f); sf.write("p.wav",y,sr)
    subprocess.run(f"ffmpeg -v error -y -i p.wav -af rubberband=tempo={1/S}:formant=preserved -ar {sr} q.wav",shell=True,check=True); y=sf.read("q.wav")[0]
    en=np.convolve(np.abs(y),np.ones(960)/960,"same"); z=np.where(en>.012)[0]; y=y[max(0,z[0]-900):z[-1]+1500]; T.append(round(t,2)); seg.append(y); t+=len(y)/sr+g
T.append(round(t,2)); out=np.zeros(int((t+.5)*sr))
for a,y in zip(T,seg): j=int((a+.02)*sr); out[j:j+len(y)]+=y
sf.write("raw.wav",out,sr); subprocess.run(f"ffmpeg -v error -y -i raw.wav -af loudnorm=I=-15:TP=-1.5 -t {t} -ar 48000 -ac 1 voice.wav",shell=True,check=True); json.dump(T,open("T.json","w"))
E_=[round(a+len(y)/sr,2) for a,y in zip(T,seg)]; json.dump(E_,open("E.json","w"))
for i,(a,l,e) in enumerate(zip(T,txt,E_)): print(i+1,a,e,l)
print("end",json.dumps(T))
