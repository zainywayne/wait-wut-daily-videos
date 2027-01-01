import tinysoundfont as t,numpy as np,soundfile as sf
def one(b,p,n,d=2.5,v=110,hold=2):
    S=t.Synth(gain=0,samplerate=48000); i=S.sfload('/tmp/n/node_modules/generaluser/GeneralUser.sf2'); S.program_select(0,i,b,p,False); S.noteon(0,n,v)
    x=np.frombuffer(S.generate(int(hold*48000)),np.float32).copy(); S.noteoff(0,n); y=np.frombuffer(S.generate(int((d-hold)*48000)),np.float32).copy(); return np.concatenate([x,y]).reshape(-1,2).mean(1)
if __name__=='__main__':
  for nm,b,p in (('dog',1,123),('creak',2,124),('door',3,124),('steps',5,126),('heart',4,126),('carE',1,125),('pass',3,125),('crash',4,125),('punch',3,126)):
    for n in (48,60,72):
      x=one(b,p,n); e=[round(float(np.sqrt((x[k:k+4800]**2).mean())),3) for k in range(0,len(x)-4800,4800)]; X=np.abs(np.fft.rfft(x)); fr=np.fft.rfftfreq(len(x),1/48000); print(nm,n,round(float(abs(x).max()),3),'cent',int((X*fr).sum()/max(X.sum(),1e-9)),e)
