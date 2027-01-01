import json, numpy as np, soundfile as sf, tinysoundfont
T=json.load(open('timing.json')); sr=44100; q=.4; N=int(T['total']*sr)+sr
SF='/tmp/n/node_modules/generaluser/GeneralUser.sf2'
rng=np.random.default_rng(2)
class Stem:
    def __init__(s,prog,gain=-6,drum=False,pan=0): s.p=prog; s.g=gain; s.d=drum; s.ev=[]; s.pan=pan
    def n(s,b,k,d,v=100): # beat, key, length in beats, velocity
        h=rng.uniform(-.004,.004) if b>.1 else 0; s.ev+=[(b*q+h,1,k,int(max(1,min(127,v+rng.integers(-5,6))))),((b+d)*q+h-.004,0,k,0)]
    def render(s):
        y=tinysoundfont.Synth(gain=s.g,samplerate=sr); i=y.sfload(SF); y.program_select(0,i,128 if s.d else 0,s.p,s.d) ; out=[]; pos=0
        for t,on,k,v in sorted(s.ev,key=lambda e:(e[0],e[1])):
            m=int(t*sr)-pos
            if m>0: out.append(np.frombuffer(bytes(y.generate(m)),dtype=np.float32).reshape(-1,2).copy()); pos+=m
            (y.noteon(0,k,v) if on else y.noteoff(0,k))
        out.append(np.frombuffer(bytes(y.generate(N-pos)),dtype=np.float32).reshape(-1,2).copy()); o=np.concatenate(out)[:N]
        l,r=min(1,1-s.pan),min(1,1+s.pan); return o*[l,r]
# Offenbach, the Can-Can (1858). scale steps in semitones above the key, (beat, note, length)
A=[(0,0,1.9),(2,2,.5),(2.5,5,.5),(3,4,.5),(3.5,2,.5),(4,7,1),(5,7,1),(6,7,.5),(6.5,9,.5),(7,4,.5),(7.5,5,.5),(8,2,1),(9,2,1),(10,2,.5),(10.5,5,.5),(11,4,.5),(11.5,2,.5)]
E1=[(12,0,.5),(12.5,12,.5),(13,11,.5),(13.5,9,.5),(14,7,.5),(14.5,5,.5),(15,4,.5),(15.5,2,.5)]
E2=[(12,0,.5),(12.5,7,.5),(13,2,.5),(13.5,4,.5),(14,0,1.6)]
# chords every two beats
CH1='C G C C G G C G'.split(); CH2='C G C C G G G C'.split(); CD=dict(C=(0,(0,4,7)),G=(-5,(-1,2,5)))
piano,pizz,xyl,brass,tpt,strg,bass,drum,tuba,picc=Stem(3,-7),Stem(45,-3,pan=-.3),Stem(13,-8,pan=.35),Stem(61,-10,pan=-.15),Stem(56,-10,pan=.2),Stem(48,-13),Stem(33,-5),Stem(0,-3,True),Stem(58,-6),Stem(72,-11,pan=.3)
KICK,SN,CL,HH,OH,CR,RD,T1,T2,T3,TB,SC=36,38,39,42,46,49,51,50,47,43,54,37
SECT=[(4,A+E1,CH1,60,0),(20,A+E2,CH2,60,0),(36,A+E1,CH1,62,1),(52,A+E2,CH2,62,1),(68,A+E2,CH2,64,2)]
for s,(b0,mel,ch,key,lv) in enumerate(SECT):
    for b,n,d in mel:
        v=112 if b%2==0 else 98; k=key+n; L=d*.82 if d<=1 else d*.95; bb=b0+b
        if lv==0: piano.n(bb,k+12,L,v); pizz.n(bb,k+12,.4,118)
        if s==1: xyl.n(bb,k+24,.4,92)
        if lv>=1: tpt.n(bb,k+12,L,v); brass.n(bb,k+12,L,v); brass.n(bb,k,L,v-8); piano.n(bb,k+12,L,v); xyl.n(bb,k+24,.4,98)
        if lv==2: picc.n(bb,k+24,L,105); strg.n(bb,k+12,L,118); strg.n(bb,k+24,L,105)
    for i,c in enumerate(ch):
        r,tri=CD[c]; b=b0+i*2; lo=key-24+r
        for h in (0,1):
            bass.n(b+h,lo+(0 if h==0 else (7 if c=='C' else -5+12-7+0)),.7,112); tuba.n(b+h,lo+(0 if h==0 else (-5 if c=='C' else 7)),.5,96 if lv==0 else 108)
            for t in tri: piano.n(b+h+.5,key+t,.28,74 if lv==0 else 86); 
            if lv>=1: [brass.n(b+h+.5,key+t,.22,70) for t in tri]
        if lv>=1: [strg.n(b,key+t,1.9,78) for t in tri]
    for k in range(16):
        b=b0+k; last=k>=14
        if lv==0:
            if k%2==0: drum.n(b,KICK,.3,104)
            drum.n(b,HH,.1,80); drum.n(b+.5,HH,.1,62)
            if k%2==1: drum.n(b,SN if s else SC,.2,100 if s else 92)
            if s==1: drum.n(b+.5,TB,.1,80)
        else:
            drum.n(b,KICK,.3,118); drum.n(b+.5,OH,.2,88)
            if k%2==1: drum.n(b,SN,.3,120); drum.n(b,CL,.3,110)
            for h in (0,.25,.5,.75) if lv==2 else (0,.5): drum.n(b+h,HH if h!=.5 else TB,.1,84)
            if k in (4,5,8,9): drum.n(b,SN,.3,112)
        if last and s in (1,3):
            for h,d in zip((0,.25,.5,.75),(SN,SN,T1,T2) if k==14 else (T2,T2,T3,T3)): drum.n(b+h,d,.3,96+k)
    if s>0: drum.n(b0,CR,2,118)
# count-in: sticks and a pickup fill
for b in range(4): drum.n(b,SC,.2,120); drum.n(b,KICK,.2,90); piano.n(b,60-12 if b<3 else 55,.4,90); pizz.n(b,72 if b<3 else 79,.4,120); tuba.n(b,36 if b<3 else 31,.5,105)
for h,d in zip((3,3.25,3.5,3.75),(SN,SN,T1,T3)): drum.n(h,d,.2,100)
# final hits
def hit(b,c,d,v=120):
    r,tri=CD[c]; key=64
    for st in (brass,piano,strg): [st.n(b,key+t+o,d,v) for t in tri for o in (0,12)]
    tpt.n(b,key+12+tri[-1]+(0 if c=='C' else 2),d,v); picc.n(b,key+24+tri[0],d,v-10); bass.n(b,key-24+r,d,120); tuba.n(b,key-24+r,d,120); drum.n(b,KICK,.3,125); drum.n(b,SN,.3,122); drum.n(b,CR,2,122)
hit(84,'C',.45); hit(85,'G',.45); hit(86,'C',.8); [drum.n(87+h,SN,.2,80+40*h) for h in (0,.125,.25,.375,.5,.625,.75,.875)]; hit(88,'C',1.9,125)
# party: last line again, lighter
for b,n,d in [(0,0,.5),(.5,7,.5),(1,2,.5),(1.5,4,.5),(2,0,1)]:
    for st,o in ((piano,12),(xyl,24),(pizz,12),(tpt,12)): st.n(91+b,64+n+o,d*.85,112)
for b in (91,92,93): drum.n(b,KICK,.3,115); tuba.n(b,40 if b!=92 else 35,.5,110)
drum.n(92,SN,.3,110); drum.n(93,CR,2,115); drum.n(94,KICK,.3,118); hit(94,'C',1.2,112)
mix=sum(st.render() for st in (piano,pizz,xyl,brass,tpt,strg,bass,drum,tuba,picc)); print('music peak',np.abs(mix).max())
mix/=np.abs(mix).max()
# small, dry egg crack on each tap, tucked under the band
TAU=2*np.pi; fx=np.zeros((N,2)); X=lambda d: np.arange(int(d*sr))/sr
for n in T['notes']:
    for t in ({n['t'],n['te']} if n['h'] else {n['t']}):
        p=.3 if n['l']=='L' else .7; i=int(t*sr); x=X(.11); w=np.sin(TAU*np.cumsum(70+150*np.exp(-x*60))/sr)*np.exp(-x*32)*.3
        for o,f in ((0,1750),(.011,1250),(.024,2100)): y=x-o; w+=np.where(y>=0,np.sin(TAU*f*y)*np.exp(-np.maximum(y,0)*150),0)*.09
        w=w[:max(0,N-i)]; fx[i:i+len(w)]+=w[:,None]*[1-p,p]*(1.3 if not n['both'] else 1)
mix=(mix+fx*.8)[:int(T['total']*sr)]; k=int(.25*sr); mix[-k:]*=np.linspace(1,0,k)[:,None]; mix/=np.abs(mix).max()/.9; sf.write('audio_raw.wav',mix,sr)
