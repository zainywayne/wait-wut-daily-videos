#!/bin/bash
cd "$(dirname "$0")" && python3 - <<'P'
s=open('base.html').read(); L=open('../lh3/frame.js').read(); Q=open('../lh4/pieces.js').read(); R=open('../lh5/pieces.js').read()
i=L.index('function watchFace('); wf=L[i:L.index('\nfunction ',i+5)]+'\n'
Q=Q[:Q.index('// ---------------- frame')]
Q=Q.replace("function waves(t, x0, x1, from = 0) { for (let L = from; L < 4; L++)","function waves(t, x0, x1, from = 0, to = 4) { for (let L = from; L < to; L++)")
R=R[:R.index('// ---------------- frame')]
i=R.index('const CROWD'); j=R.index('// ---------------- the logbook'); R=R[:i]+R[j:]
i=R.index('function lastPage'); j=R.index('function thumbs'); k=R.index('function bookView'); m=R.index('function smallBook'); n=R.index('function watchView'); R=R[:i]+R[j:k]+R[m:n]
open('page2d.html','w').write(s.replace("//__CAM__\n","").replace("//__FRAME__\n",wf+open('kit.js').read()+Q+R+open('frame.js').read()))
P
