import json, numpy as np
# beat -> time, with the tempo climbing the whole way
KB=[(-4,112),(4,112),(16,122),(20,140),(32,150),(36,170),(48,182),(52,198),(68,208),(76,208)]
def bpm(b): return float(np.interp(b,[k[0] for k in KB],[k[1] for k in KB]))
B=np.arange(0,80,.01); t=np.concatenate([[0],np.cumsum([60/bpm(x)*.01 for x in B])]); tb=lambda b: float(np.interp(b,np.append(B,80),t))
# beat 0..4 count-in, music bars from beat 4
P=[("1L 3R","1L 2R 3L 4R","1L 2R 3L 4R","1L 2R 3L=1.6"),
   ("1L 2R 3L 4R","1B 3B","1L 2R 3L 4R","1B 2L 3R=1.6"),
   ("1L 2L 3R 4R","1B 2L 3R 4B","1L 2R 3L 3.5R 4L","1R 2L 3B=1.6"),
   ("1L 2R 3L 4R","1R 2R 3L 4L","1B 2B 3B 4B","1L 2R 3L 3.5R 4B"),
   ("1B 3B","1B","","")]
N=[]; n=0
for s,ph in enumerate(P):
    for b,bar in enumerate(ph):
        for tok in bar.split():
            h=0
            if '=' in tok: tok,h=tok.split('='); h=float(h)
            bt=4+(s*4+b)*4+float(tok[:-1])-1
            for L in ('LR' if tok[-1]=='B' else tok[-1]): n+=1; N.append(dict(b=bt,t=round(tb(bt),4),l=L,h=h,te=round(tb(bt+h),4),n=n,both=tok[-1]=='B',s=s))
end=N[-1]['b']; T=dict(notes=N,count=n,endBeat=end,tEnd=tb(end),total=round(tb(end)+3.6,2),sec=[tb(4+16*i) for i in range(5)],beats=[round(tb(x),4) for x in range(80)],grid=[round(tb(x/20),5) for x in range(1600)])
json.dump(T,open('timing.json','w')); print(n,round(T['tEnd'],2),T['total'],[round(x,2) for x in T['sec']])
