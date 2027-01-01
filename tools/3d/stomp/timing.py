import json
BPM=150; q=60/BPM; tb=lambda b: b*q
# taps sit on the tune's own accents. beat numbers inside each 16-beat half
H1="0L 2R 4L 5R 6L 8R 9L 10R 12L 13R 14L 15R"
H1e="0L 2R 4L 5R 6L 8R 9L 10R 12L 13R 14L=1.5"
H2="0B 2L 3R 4B 5B 6L 7R 8B 9B 10L 11R 12B 13B 14L 15R"
H2e="0B 2L 3R 4B 5B 6L 7R 8B 9B 10L 11R 12L 13B 14B=1.5"
H3="0B 1L 2R 2.5L 3R 3.5L 4B 5B 6R 6.5L 7R 7.5L 8B 9B 10R 11L 12R 13L 14B"
END="0B 1B 2B 3L 4B"
P=[(H1,0),(H1e,0),(H2,1),(H2e,1),(H3,2),(END,2)]
N=[]; n=0
for s,(bar,sec) in enumerate(P):
    for tok in bar.split():
        h=0
        if '=' in tok: tok,h=tok.split('='); h=float(h)
        bt=4+16*s+float(tok[:-1])
        for L in ('LR' if tok[-1]=='B' else tok[-1]): n+=1; N.append(dict(b=bt,t=round(tb(bt),4),l=L,h=h,te=round(tb(bt+h),4),n=n,both=tok[-1]=='B',s=sec))
end=N[-1]['b']; T=dict(notes=N,count=n,endBeat=end,tEnd=tb(end),total=round(tb(end)+3.8,2),sec=[tb(4),tb(36),tb(68),999,999],grid=[round(tb(x/20),5) for x in range(2400)])
json.dump(T,open('timing.json','w')); print(n,T['tEnd'],T['total'])
