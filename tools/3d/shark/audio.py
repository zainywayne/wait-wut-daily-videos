import json, numpy as np, soundfile as sf
T=json.load(open('timing.json')); sr=48000; N=int(T['total']*sr); mus=np.zeros((N+sr*3,2)); fx=np.zeros((N+sr*3,2)); TAU=2*np.pi
def put(b,t,x,a=1,pan=0):
    i=int(t*sr)
    if i<0: x=x[-i:]; i=0
    x=x[:len(b)-i]; l,r=np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4); b[i:i+len(x),0]+=x*a*l*1.41; b[i:i+len(x),1]+=x*a*r*1.41
def X(d): return np.arange(int(d*sr))/sr
def ph(f): return TAU*np.cumsum(f)/sr
def att(x,a=.004): n=int(a*sr); x[:n]*=np.linspace(0,1,n); n=int(.01*sr); x[-n:]*=np.linspace(1,0,n); return x
def kick(t,a=1): x=X(.28); put(mus,t,att(np.sin(ph(48+130*np.exp(-x*38)))*np.exp(-x*12),.001),a*.8)
def clap(t,a=1): x=X(.13); put(mus,t,att(sum(np.sin(TAU*f*x+q) for q,f in enumerate((330,497,742,1180)))*np.exp(-x*38)*.25,.001),a*.55)
def hat(t,a=1,p=0): x=X(.035); put(mus,t,att((np.sin(TAU*5200*x)+np.sin(TAU*6850*x))*np.exp(-x*150)*.5,.001),a*.13,p)
def bass(t,f,d,a=1): x=X(d); w=sum(np.sin(TAU*f*k*x)/k*np.exp(-x*k*2.2) for k in range(1,8)); put(mus,t,att(w*np.minimum(1,(d-x)/.03)),a*.27)
def pluck(b,t,f,a=1,pan=0,d=.3): x=X(d); w=sum(np.sin(TAU*f*k*x)/k**1.4*np.exp(-x*(9+k*4)) for k in (1,2,3,4)); put(b,t,att(w,.002),a*.2,pan)
def sweep(b,t,d,f0,f1,a,pan=0,sh=1): x=X(d); u=x/d; f=f0*(f1/f0)**u; w=np.sin(ph(f))+.5*np.sin(ph(f*1.507))+.3*np.sin(ph(f*2.01)); e=np.sin(np.pi*u**sh)**2 if sh==1 else u**sh*np.minimum(1,(1-u)/.04); put(b,t,att(w*e),a,pan)
def chomp(t,a=1,pan=0,lo=1):
    x=X(.2*lo); put(fx,t,att(np.sin(ph((70+190*np.exp(-x*45))/lo**.6))*np.exp(-x*20/lo),.001),a*.7,pan*.5)
    for q,f in ((0,1250),(.012,880),(.03,1560)): y=X(.05); put(fx,t+q,att((np.sin(TAU*f*y)+.6*np.sin(TAU*f*1.63*y))*np.exp(-y*110),.0008),a*.22,pan)
def boom(t,a=1): x=X(1.6); put(fx,t,att(np.sin(ph(30+60*np.exp(-x*7)))*np.exp(-x*2.6),.002),a)
m=lambda n:440*2**((n-69)/12)
KEY=[38,38,40,43]; BL=[[0,0,12,0,0,10,7,3],[0,0,12,0,3,3,10,7],[0,0,1,0,0,0,6,5],[0,12,0,10,0,7,0,3]]; AR=[[0,7,12,15],[0,7,15,19],[0,6,12,13],[12,15,19,24]]
L=T['levels']; H=T['hits']; b=T['boss']
for i,l in enumerate(L):
    dt=l['dt']; a=l['first']-np.floor((l['first']-max(0,l['t0']-.05))/dt+1e-6)*dt; e=l['first']+l['n']*dt-dt*.5; q=0; t=a
    if i: sweep(mus,l['t0']-.1,l['first']-l['t0']+.1,90,420,.16,0,2.2); boom(l['t0'],.55)
    if i==0: boom(0,.6)
    while t<e:
        pre=t<l['first']-.01; kick(t,.7 if pre else 1); k=KEY[i]
        if not pre or i==0:
            for h in (0,.5): n=int((q*2+h*2)%8); bass(t+h*dt,m(k-0+BL[i][n]),dt*.46)
        if q%2==1: clap(t)
        for h in (.5,) if i==0 else (.25,.5,.75): hat(t+h*dt,1,.3*(-1)**q)
        for h in range(4): pluck(mus,t+h*dt/4,m(k+24+AR[i][(h+q)%4]),.5 if i<3 else .65,(-.5,.5,-.2,.2)[h],.22)
        t+=dt; q+=1
for h in H:
    if h['m']=='B': continue
    p={'L':.75,'R':-.75}.get(h['m'],0); t=h['t']; sweep(fx,t-.2,.42,240,85,.3,p); chomp(t-.085,.95,p)
    if h['m']=='F': chomp(t-.06,.8,.8)
    if h['lv']<4:
        c=t-(.45 if h['lv']<3 else .58); 
        for q,(n,pp) in enumerate({'L':[(74,-.8),(69,-.8)],'R':[(74,.8),(81,.8)],'D':[(74,0),(62,0)],'F':[(77,0),(77,0)]}[h['m']]): pluck(fx,c+q*.075,m(n),1.0,pp,.25)
# the big one: everything stops
t=H[-2]['t']+.55; g=.62
while t<b-.5:
    for o,a in ((0,1),(.15,.6)): x=X(.25); put(fx,t+o,att(np.sin(ph(42+50*np.exp(-x*30)))*np.exp(-x*13),.002),a*.75)
    t+=g; g=max(.3,g*.86)
d=3.0; x=X(d); u=x/d; f=38+34*u**2; w=sum(np.sin(ph(f*k)+k)/k for k in range(1,9))*(.6+.4*np.sin(ph(17+14*u))); put(fx,b-3.1,att(w*u**1.4*np.minimum(1,(1-u)/.05),.05),.3)
sweep(fx,b-1.3,1.1,110,760,.17,0,2.4); chomp(b-.2,1.5,0,2.2); boom(b-.18,1.1); sweep(fx,b-.15,.8,200,45,.5)
# open water
for q,n in enumerate((62,66,69,74)): x=X(3.4); put(mus,b+.45,att(np.sin(TAU*m(n)*x)*np.exp(-x*.5)*np.minimum(1,x/.25)*np.clip((2.95-x)/.5,0,1),.02),.085,(-.5,.2,-.2,.5)[q])
for q,n in enumerate((74,78,81,86)): pluck(mus,b+.7+q*.14,m(n),.8,-.4+q*.27,.5)
E=T['total']; sweep(fx,E-1.1,.95,60,330,.34,0,1.8); chomp(E-.13,1.4,0,1.6)
mix=(mus*.95+fx)[:N]; mix=mix/np.abs(mix).max()*.9; sf.write('audio_raw.wav',mix,sr)
