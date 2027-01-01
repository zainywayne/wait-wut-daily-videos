import json
H=[]; t=1.3; n=0; L=[]
def lev(moves,dt,name,lv,gap):
    global t,n
    L.append(dict(lv=lv,name=name,t0=t-(1.25 if lv>1 else 1.3),first=t,dt=dt,n=len(moves)))
    for m in moves:
        k=2 if m=='F' else 1; n+=k; H.append(dict(t=round(t,3),m=m,n=n,lv=lv,dt=dt)); t+=dt
    t+=gap-dt
lev("RLRDLRLDRLR",.62,"",1,1.5)
lev("LRLDRFLRDLRL",.47,"FASTER!",2,1.7)
lev("RLDRLRDL",.74,"THEY SWITCH!",3,1.7)
lev("LRLRDLRFLDRLRLDR",.40,"NO ARROWS!",4,3.4)
n+=1; H.append(dict(t=round(t,3),m='B',n=n,lv=5,dt=1)); 
T=dict(hits=H,levels=L,boss=round(t,3),count=n,total=round(t+4.6,2)); print(n,T['boss'],T['total']); json.dump(T,open('timing.json','w'))
