import json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
T=json.load(open('timing.json')); sr=48000; N=int(T['total']*sr); TAU=2*np.pi; G=np.array(T['grid'])
drm,lead,bas,fx=[np.zeros((N+sr*4,2)) for _ in range(4)]
tb=lambda b: float(np.interp(b,np.arange(len(G))/20,G)); m=lambda n:440*2**((n-69)/12); rng=np.random.default_rng(4)
def put(b,t,x,a=1,pan=0):
    i=int(t*sr); x=x[:max(0,len(b)-i)]; l,r=np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4); b[i:i+len(x),0]+=x*a*l*1.41; b[i:i+len(x),1]+=x*a*r*1.41
X=lambda d: np.arange(int(d*sr))/sr
def env(x,a=.003,rel=.02): n=max(1,int(a*sr)); x[:n]*=np.linspace(0,1,n); n=min(len(x),int(rel*sr)); x[-n:]*=np.linspace(1,0,n); return x
ph=lambda f: TAU*np.cumsum(f)/sr
bp=lambda x,lo,hi: sosfilt(butter(2,[lo,hi],'band',fs=sr,output='sos'),x)
def saw(f,x,det=0,K=14): return sum(np.sin(TAU*f*(1+det)*k*x+k*det*900)/k for k in range(1,K) if f*k<9000)
def kick(t,a=1): x=X(.3); put(drm,t,env(np.tanh(1.8*np.sin(ph(47+190*np.exp(-x*42)+60*np.exp(-x*12))))*np.exp(-x*9),.0008),a*.95)
def clap(t,a=1):
    x=X(.16); e=sum(np.where(x>=o,np.exp(-(x-o)*(90 if o<.02 else 26)),0) for o in (0,.009,.021)); put(drm,t,env(bp(rng.standard_normal(len(x)),900,3800)*e,.0005),a*.5)
def hat(t,a=1,p=0): x=X(.045); put(drm,t,env(bp(rng.standard_normal(len(x)),6500,11000)*np.exp(-x*95),.0005),a*.3,p)
def tom(t,f,a=1): x=X(.3); put(drm,t,env(np.sin(ph(f*(1+.9*np.exp(-x*30))))*np.exp(-x*10)),a*.7)
def bass(t,n,d,a=1): x=X(d); f=m(n); w=np.tanh(1.6*(np.sin(TAU*f*x)+.55*saw(f,x,0,9)*np.exp(-x*7))); put(bas,t,env(w*np.exp(-x*2.5),.004,.03),a*.36)
def ld(t,n,d,a=1,st=0):
    x=X(max(.07,d)); f=m(n); w=np.zeros((len(x),2))
    for q,det in enumerate((-.0055,0,.0055)): v=sum(np.sin(TAU*f*(1+det)*k*x+q*k)/k*np.exp(-x*(1.5+k*1.1)) for k in range(1,14) if f*k<10000); p=(q-1)*.7; w[:,0]+=v*(1-p)/2; w[:,1]+=v*(1+p)/2
    sq=sum(np.sin(TAU*f*k*x)/k for k in (1,3,5,7) if f*k<9000)*np.exp(-x*4); w+=sq[:,None]*.45
    if st: w+=(sum(np.sin(TAU*f*2*k*x)/k*np.exp(-x*(4+k)) for k in range(1,6)))[:,None]*.35
    for c in (0,1): env(w[:,c],.004,.025)
    i=int(t*sr); w=w[:len(lead)-i]; lead[i:i+len(w)]+=w*a*.26
def stab(t,ns,d,a=1):
    x=X(d)
    for j,n in enumerate(ns): put(lead,t,env(saw(m(n),x,.003*(j-1),10)*np.exp(-x*9),.003),a*.1,(j-1)*.6)
# Korobeiniki, Russian folk song (1860s). beats, midi
A1=[(0,76,1),(1,71,.5),(1.5,72,.5),(2,74,1),(3,72,.5),(3.5,71,.5),(4,69,1),(5,69,.5),(5.5,72,.5),(6,76,1),(7,74,.5),(7.5,72,.5),(8,71,1.5),(9.5,72,.5),(10,74,1),(11,76,1),(12,72,1),(13,69,1),(14,69,1.6)]
A2=[(0,74,1.5),(1.5,77,.5),(2,81,1),(3,79,.5),(3.5,77,.5),(4,76,1.5),(5.5,72,.5),(6,76,1),(7,74,.5),(7.5,72,.5),(8,71,1),(9,71,.5),(9.5,72,.5),(10,74,1),(11,76,1),(12,72,1),(13,69,1),(14,69,1.6)]
BB=[(0,76,2),(2,72,2),(4,74,2),(6,71,2),(8,72,1),(9,76,1),(10,81,2),(12,80,3.4)]
c=dict(E=(40,(64,68,71)),Am=(45,(64,69,72)),Dm=(38,(62,65,69)),C=(36,(64,67,72)))
SEC=[(A1,'E Am E Am'),(A2,'Dm C E Am'),(BB,'Am E Am E'),(A1,'E Am E Am'),(A2,'Dm C E Am')]
for s,(L,ch) in enumerate(SEC):
    b0=4+16*s; ch=ch.split()
    for b,n,d in L:
        t=tb(b0+b); dd=(tb(b0+b+d)-t)*(.86 if d<=1 else .93); ld(t,n,dd,1.0 if s!=2 else .95,s>=3)
        if s>=3: ld(t,n-12,dd,.45)
        if s==2:  # fast arpeggio under the long notes
            for q in range(int(d*4)): k=c[ch[int(b//4)]][1]; stab(tb(b0+b+q/4),(k[q%3]+12,),.12,1.5)
    for q in range(16):
        b=b0+q; r,tri=c[ch[q//4]]; fill=(q>=14 and s<4)
        if not(s==1 and q==15): kick(tb(b))
        if q%2==1: clap(tb(b),1)
        hat(tb(b+.5),1.0,.15)
        if s>=1: hat(tb(b+.25),.45,-.35); hat(tb(b+.75),.5,.35)
        d=(tb(b+.5)-tb(b))
        bass(tb(b+.5),r,d*.9,1.05)
        if s>=1: bass(tb(b+.75),r+12 if q%2 else r,d*.45,.7)
        if s>=3: bass(tb(b+.25),r,d*.45,.7)
        stab(tb(b+.5),tri,.14,1.1)
        if fill:
            for h in range(4): (clap if s%2 else lambda t,a: tom(t,150-h*18,a))(tb(b+h/4),.35+.12*h)
for q in range(4): kick(tb(q),.9); hat(tb(q+.5),.9); clap(tb(q),.35); ld(tb(q),[76,76,76,83][q]-12,.12,.8)
for q in range(4): clap(tb(3+q/4),.3+.12*q)
def hit(b,ns,a=1,d=.3): t=tb(b); kick(t,1.1); clap(t,1); bass(t,33,d,1.3); [ld(t,n,d,.6*a) for n in ns]
hit(84,(69,72,76)); hit(86,(68,71,76)); hit(88,(69,76,81),1.2,.7)
te=T['tEnd']; x=X(2); put(fx,te,env(np.sin(ph(30+70*np.exp(-x*7)))*np.exp(-x*2.2)),1.1)
# dance-out: last line once more, for the party
dt=60/150
for b,n,d in [(0,71,.5),(.5,72,.5),(1,74,.5),(1.5,76,.5),(2,72,.5),(2.5,69,.5),(3,69,.5),(4,76,.5),(4.5,81,1.2)]: ld(te+.75+b*dt,n,d*dt*.9,.9,1)
for q in range(6): t=te+.75+q*dt; kick(t); bass(t+dt/2,[40,40,45,45,40,45][q],dt*.4) if t+dt<T['total']-.3 else 0; clap(t,1) if q%2 else 0; hat(t+dt/2)
# the stomps
for n in T['notes']:
    p=-.55 if n['l']=='L' else .55
    def stomp(t,a):
        x=X(.14); put(fx,t,env(np.sin(ph(85+150*np.exp(-x*60)))*np.exp(-x*26),.0008),a*.5,p*.5)
        for q,f in ((0,1900),(.012,1320),(.027,2350)): y=X(.035); put(fx,t+q,env((np.sin(TAU*f*y)+.5*np.sin(TAU*f*1.71*y))*np.exp(-y*140),.0006),a*.14,p)
    stomp(n['t'],.75 if n['both'] else 1); 
    if n['h']: stomp(n['te'],.9)
    i=n['n']; t=(n['te'] if n['h'] else n['t'])+.07; d=.13; x=X(d); f=(700+80*(i%4))*(.65 if n['h'] else 1)*(1+.5*np.sin(np.pi*np.minimum(1,x/d*1.15))); put(fx,t,env(np.sin(ph(f)),.012,.05),.05,p)
# sidechain: everything ducks under the kick
duck=np.ones(N+sr*4); ks=[tb(b) for b in range(4,84)]
for t in ks: i=int(t*sr); n=int(.2*sr); duck[i:i+n]=np.minimum(duck[i:i+n],.45+.55*(np.arange(n)/n)**.8)
mix=(drm+(lead*.95+bas)*(.25+.75*duck)[:,None]+fx)[:N]; k=int(.2*sr); mix[-k:]*=np.linspace(1,0,k)[:,None]; mix/=np.abs(mix).max()/.9; sf.write('audio_raw.wav',mix,sr)
