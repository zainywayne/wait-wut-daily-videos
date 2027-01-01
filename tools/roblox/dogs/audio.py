import json,subprocess,numpy as np,soundfile as sf,tinysoundfont as ts
from scipy.signal import butter,sosfilt,fftconvolve
from probe2 import one
sr=48000; r=np.random.default_rng(4); TT=json.load(open('T.json')); E2=TT[-1]; N=int(E2*sr)
vo=sf.read('voice.wav')[0]; vo=np.pad(vo,(0,max(0,N-len(vo))))[:N]; fx=np.zeros(N)
P=lambda i:TT[i-1]; F=lambda i,u:P(i)-.14+u*(TT[i]-TT[i-1])
def put(x,a,g):
    j=int(a*sr); x=x[:max(0,N-j)]; fx[j:j+len(x)]+=x*g
def bp(x,lo,hi): return sosfilt(butter(2,[lo,hi],'band',fs=sr,output='sos'),x)
def fade(x,a=.01,b=.1):
    x=x.copy(); i,j=int(a*sr),int(b*sr); x[:i]*=np.linspace(0,1,i); x[-j:]*=np.linspace(1,0,j); return x
nm=lambda x:x/np.abs(x).max()
def boom(d,f0):
    t=np.arange(int(d*sr))/sr; return np.sin(2*np.pi*(f0*t+8*(1-np.exp(-t*9))))*np.exp(-t*2.6)*np.minimum(1,t/.006)
WAF=[nm(one(1,123,n,1.0,120,.8)) for n in (57,58,60)]; BIG=[nm(one(1,123,n,1.0,120,.8)) for n in (50,51,53)]
ST=[bp(nm(one(5,126,n,.6,110,.4)),60,3500) for n in (46,48,50)]; DOOR=nm(one(3,124,52,1.2,120,1)); DLOW=nm(one(3,124,42,1.6,120,1.4)); CRK=bp(nm(one(2,124,44,2.0,110,1.9)),200,4200); HB=bp(nm(one(4,126,50,1.2,110,1.1)),30,500)
CRASH=fade(bp(nm(one(4,125,50,1.5,110,1.3)),60,3000),.002,.7); PUN=nm(one(3,126,42,.8,120,.6)); CARP=fade(bp(nm(one(3,125,44,2.5,110,2.3)),50,1100),.3,.8)
def barks(a,b,g,S=WAF,ph=0):
    k=int(np.ceil((a+ph)*2.4))
    while k/2.4-ph<b: put(S[r.integers(3)],k/2.4-ph,g*r.uniform(.85,1.08)); k+=1
def steps(a,n,dt,g): [put(ST[k%3],a+k*dt,g) for k in range(n)]
# frames: bark, run
steps(.1,3,.38,.25); barks(F(1,.42),F(1,1)-.1,.34,BIG); barks(F(1,.42),F(1,1)-.1,.28,WAF,.17); steps(F(1,.52),6,.17,.4)
steps(P(3)+.1,4,.4,.3); barks(F(3,.5),P(4)-.3,.5); barks(P(4)-.1,P(5)-.25,.42); put(boom(1.8,50),P(5)-.1,.4)
steps(P(6),5,.52,.3)
put(DOOR,P(8)+.5,.4); put(boom(.9,70),P(8)+.5,.3)
put(DOOR,F(9,.48),.3); put(CARP,F(9,.5),.45)
put(ST[2],F(11,.5),.9)
barks(F(12,.12),P(13)-.1,.55); barks(P(13)-.1,P(15)-.35,.3)
put(boom(2.0,46),P(15)-.1,.5); put(boom(2.2,44),P(17)-.05,.7); a=P(17)+.3
while a<F(19,.05): put(HB,a,.55); a+=1.0
put(CRK,F(18,.22),.34); put(boom(2.4,42),F(19,.12),1.0); put(nm(one(1,126,30,.3,1,.1))*0 if False else boom(1.2,62),F(19,.13),.35); barks(F(19,.55),P(20)-.3,.48)
b0=P(20)-.14; put(PUN,b0+.02,.7); put(boom(.5,60),b0+.02,.5); put(CRASH,b0+.5,.7); put(DLOW,b0+.5,.6); put(boom(1.6,52),b0+.5,1.0)
put(boom(1.4,54),P(21)-.1,.4); steps(F(23,.2),8,.165,.5)
put(CRK[::1],F(24,.2),.42)
for k in range(3): put(HB,P(24)+k*1.0,.45)
put(DLOW,P(25)-.14+.6,.9); put(boom(2.6,40),P(25)-.14+.6,.9)
# music: real piano + low strings, one steady slow tempo
S=ts.Synth(gain=-6,samplerate=sr); I=S.sfload('/tmp/n/node_modules/generaluser/GeneralUser.sf2')
S.program_select(0,I,0,0,False); S.program_select(1,I,0,48,False); S.program_select(2,I,0,42,False)
ev=[]; bt=60/72; bar=4*bt
def note(c,n,a,d,v): ev.append((a,1,c,n,v)); ev.append((min(a+d,E2-.05),0,c,n,0))
AM,Fm,CM,GM,DM,EM=[45,52,57,60],[41,48,53,57],[48,55,60,64],[43,50,55,59],[38,45,50,53],[40,47,52,56]
#            0  1  2  3  4  5  6  7  8  9  10 11 12 13 14 15 16
ch=[AM,Fm,AM,EM,Fm,CM,GM,AM,EM,AM,DM,AM,EM,Fm,CM,DM,AM]
mode="mmttmmstttttxmmtt"
mel={0:[(0,76),(1.5,74),(2,72)],1:[(0,72),(2,69)],4:[(0,69),(1.5,72),(2,76)],5:[(0,76),(2,72)],6:[(0,74),(2,71)],13:[(0,72),(1.5,76),(2,81)],14:[(0,79),(2,76)]}
spar={2:[(0,69),(2,68)],3:[(0,71),(2,68)],7:[(1,81)],8:[(0,80),(2,81)],9:[(1,76)],10:[(0,77),(2,76)],11:[(0,81),(2,80)],15:[(0,77),(2,76)]}
for b,(c,m) in enumerate(zip(ch,mode)):
    t0=b*bar+.05
    if t0>E2-3.4: break
    if m in 'ms':
        for k in range(8): note(0,c[[0,1,2,3,2,3,2,1][k]],t0+k*bt/2,bt*1.6,(50 if k else 60)-(8 if m=='s' else 0))
        for o,n in mel.get(b,[]): note(0,n,t0+o*bt,bt*2,76)
    elif m=='t':
        note(0,c[0]-12 if c[0]>40 else c[0],t0,bar,58)
        for o,n in spar.get(b,[]): note(0,n,t0+o*bt,bt*2,58)
        note(2,c[0],t0,bar*1.02,52)
    for n in c[:3]: note(1,n+(12 if m in 'ms' else 0),t0,bar*1.0,44 if m in 'ms' else 40)
for i,n in enumerate((33,45,52,57,60)): note(0,n,P(25)+.46+i*.02,3.2,70)
ev.sort(key=lambda e:(e[0],e[1])); out=[];pos=0
for a,on,c,n,v in ev:
    k=int(a*sr)
    if k>pos: out.append(np.frombuffer(S.generate(k-pos),np.float32).copy()); pos=k
    S.noteon(c,n,v) if on else S.noteoff(c,n)
out.append(np.frombuffer(S.generate(max(1,N-pos)),np.float32).copy()); mu=np.concatenate(out).reshape(-1,2).mean(1)[:N]
# soft room echo, no hiss
k=int(1.6*sr); ir=bp(r.normal(size=k)*np.exp(-np.arange(k)/sr*3.4),200,2400); ir/=np.sqrt((ir**2).sum())
mu=mu+.18*fftconvolve(mu,ir)[:N]; fx=fx+.10*fftconvolve(fx,ir)[:N]; q=int(.9*sr); mu[-q:]*=np.linspace(1,0,q); fx[-q:]*=np.linspace(1,0,q)
env=np.sqrt(np.convolve(vo**2,np.ones(4800)/4800,"same")); e=np.clip(fftconvolve(env/.08,np.hanning(9600)/4800,"same"),0,1); vr=np.sqrt((vo[np.abs(vo)>.01]**2).mean())
mu=mu/np.sqrt((mu**2).mean())*vr*.34*(1-.35*e); fx=fx*(1-.45*e)
for n,x in(("mix_music.wav",vo+fx*.55+mu),("mix_nomusic.wav",vo+fx*.55)):
    sf.write("tmp.wav",np.tanh(x*.98),sr); subprocess.run(f"ffmpeg -v error -y -i tmp.wav -af acompressor=threshold=-14dB:ratio=3:attack=3:release=80,loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 {n}",shell=True,check=True)
