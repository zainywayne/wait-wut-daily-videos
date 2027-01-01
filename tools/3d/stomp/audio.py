import json, numpy as np, soundfile as sf
T=json.load(open('timing.json')); sr=48000; N=int(T['total']*sr); mus=np.zeros((N+sr*4,2)); fx=np.zeros((N+sr*4,2)); TAU=2*np.pi; G=np.array(T['grid'])
tb=lambda b: float(np.interp(b,np.arange(len(G))/20,G)); m=lambda n:440*2**((n-69)/12)
def put(b,t,x,a=1,pan=0):
    i=int(t*sr); x=x[:max(0,len(b)-i)]; l,r=np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4); b[i:i+len(x),0]+=x*a*l*1.41; b[i:i+len(x),1]+=x*a*r*1.41
X=lambda d: np.arange(int(d*sr))/sr
def env(x,a=.004,rel=.03): n=int(a*sr); x[:n]*=np.linspace(0,1,n); n=min(len(x),int(rel*sr)); x[-n:]*=np.linspace(1,0,n); return x
ph=lambda f: TAU*np.cumsum(f)/sr
def pizz(t,n,a,pan=0,d=.42): x=X(d); f=m(n); put(mus,t,env(sum(np.sin(TAU*f*k*x)/k**1.15*np.exp(-x*(7+3.2*k)) for k in range(1,8)),.002),a*.34,pan)
def mar(t,n,a,pan=0): x=X(.35); f=m(n); put(mus,t,env(np.sin(TAU*f*x)*np.exp(-x*11)+.35*np.sin(TAU*f*3.93*x)*np.exp(-x*32),.0015),a*.3,pan)
def brass(t,n,d,a,pan=0): x=X(d+.05); f=m(n)*(1+.003*np.sin(TAU*5.5*x)*np.minimum(1,x/.2)); p=ph(f); br=3.2-1.9*np.minimum(1,x/.05); put(mus,t,env(sum(np.sin(p*k)*np.exp(-(k-1)*br*.28)/k**.55 for k in range(1,11)),.012,.05),a*.13,pan)
def timp(t,n,a,d=.9): x=X(d); f=m(n)*(1+.12*np.exp(-x*40)); put(mus,t,env(np.sin(ph(f))*np.exp(-x*5)+.4*np.sin(ph(f*1.5))*np.exp(-x*9),.002),a*.75)
def kick(t,a): x=X(.25); put(mus,t,env(np.sin(ph(50+140*np.exp(-x*40)))*np.exp(-x*13),.001),a*.75)
def clap(t,a): x=X(.12); put(mus,t,env(sum(np.sin(TAU*f*x+f) for f in (340,512,760,1210))*np.exp(-x*40)*.25,.001),a*.5)
def tick(t,a,p): x=X(.03); put(mus,t,env(np.sin(TAU*5600*x)*np.exp(-x*160),.001),a*.1,p)
def crack(t,pan,a=1): # a stomp, then shell
    x=X(.22); put(fx,t,env(np.sin(ph(62+120*np.exp(-x*42)))*np.exp(-x*17),.001),a*.7,pan*.4)
    for q,f in ((0,1900),(.014,1320),(.03,2350),(.05,1560)): y=X(.04); put(fx,t+q,env((np.sin(TAU*f*y)+.5*np.sin(TAU*f*1.71*y))*np.exp(-y*130),.0006),a*.2,pan)
def chirp(t,pan,i,lo=0): d=.16 if not lo else .34; x=X(d); f0=(620+90*(i%4))*(.62 if lo else 1); f=f0*(1+.55*np.sin(np.pi*np.minimum(1,x/d*1.15))); put(fx,t,env(np.sin(ph(f))+.25*np.sin(ph(f*2)),.012,.05),.1,pan)
def boom(t,a): x=X(2); put(fx,t,env(np.sin(ph(29+60*np.exp(-x*7)))*np.exp(-x*2.1),.002),a)
# Grieg, In the Hall of the Mountain King (1875)
Aa=[(0,0),(1,2),(2,3),(3,5),(4,7),(5,3),(6,7),(8,6),(9,2),(10,6),(12,5),(13,1),(14,5),(16,0),(17,2),(18,3),(19,5),(20,7),(21,3),(22,7),(23,12),(24,10),(25,7),(26,3),(27,7),(28,10)]
Bb=[(0,0),(1,2),(2,4),(3,5),(4,7),(5,4),(6,7),(8,8),(9,4),(10,8),(12,7),(13,4),(14,7),(16,0),(17,2),(18,4),(19,5),(20,7),(21,4),(22,7),(24,8),(25,4),(26,8),(28,7)]
def dur(L,i): return ((L[i+1][0] if i+1<len(L) else 32)-L[i][0])/2
for s,(L,root) in enumerate(((Aa,47),(Bb,54),(Aa,59),(Aa,71))):
    b0=4+16*s
    for i,(e,n) in enumerate(L):
        b=b0+e/2; t=tb(b); d=(tb(b+dur(L,i))-t); ac=(1.15 if e%2==0 else .9)*(1.45 if s==0 else 1.15 if s==1 else 1)
        pizz(t,root+n,ac*(1.0 if s<2 else .8),-.15); 
        if s>=1: mar(t,root+n+12,ac*.8,.3)
        if s>=2: brass(t,root+n-(0 if s==2 else 12),d*.85,ac*(.75 if s==2 else 1),.1)
        if s==3: brass(t,root+n,d*.8,ac*.6,-.25); mar(t,root+n+12 if root+n+12<96 else root+n,ac*.5,-.3)
    for q in range(16):
        b=b0+q; t=tb(b); r=[47,54][s==1]; maj=(s==1); bar=q//4
        bn=(r-12 if q%2==0 else r-5)+(0 if r<50 else 0); 
        if not maj and bar==1 and q%4==2: bn=r-12-1 if 0 else r-5
        pizz(t,bn,1.25,0,.5)
        if s>=1: kick(t,.75+.1*s)
        elif q%2==0: kick(t,.55)
        if s>=1 or q>=8:
            for h in (.5,): c=[r+0,r+(4 if maj else 3),r+7]; [pizz(tb(b+h),n,.34,.35*(j-1),.2) for j,n in enumerate(c)]
        if s>=1 and q%2==1: clap(t,.8)
        if s>=2:
            for h in (0,.25,.5,.75) if s==3 else (.5,): tick(tb(b+h),1,.4*(-1)**q)
        if s>=2 and q%4==0: timp(t,r-12,.9)
for q in range(4): timp(tb(q),47-12 if q<3 else 54-12,.9); tick(tb(q),1,0); mar(tb(q),[71,71,71,78][q],.9)
def chord(b,d,a=1):
    t=tb(b); timp(t,35,1.3,1.6); kick(t,1.2)
    for j,n in enumerate((47,54,59,62,66,71)): brass(t,n,d,a*.85,(j-2.5)*.18); pizz(t,n,.8,(j-2.5)*.18,.7)
chord(68,.22); chord(70,.22); chord(72,.5,1.15)
te=T['tEnd']; boom(te,1.2); boom(te+.45,.5)
# after the eruption: a little dance in B major
dt=.225
for q,n in enumerate((71,75,78,83,80,78,75,78,83,87,83,90)): mar(te+.62+q*dt,n,1.0,(-.3,.3)[q%2]); pizz(te+.62+q*dt,[47,54][q%2],.9) 
for q in range(0,12,2): kick(te+.62+q*dt,.7); clap(te+.62+(q+1)*dt,.5)
for n in (59,66,71,75,78,83): pizz(te+.62+12*dt,n,.9,0,.8)
timp(te+.62+12*dt,35,1)
for q in range(10): chirp(te+.5+q*.07,(-.6,.6)[q%2],q)
for n in T['notes']:
    p=-.6 if n['l']=='L' else .6; crack(n['t'],p,.8 if n['both'] else 1); chirp((n['te'] if n['h'] else n['t'])+.07,p,n['n'],n['h']>0)
    if n['h']:
        d=n['te']-n['t']; x=X(d); put(fx,n['t'],env(np.sin(ph(210+260*(x/d)**1.5))*(.6+.4*np.sin(TAU*18*x)),.02),.1,p); crack(n['te'],p,.8)
mix=(mus+fx)[:N]; k=int(.25*sr); mix[-k:]*=np.linspace(1,0,k)[:,None]; mix/=np.abs(mix).max()/.9; sf.write('audio_raw.wav',mix,sr)
