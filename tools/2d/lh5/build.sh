#!/bin/bash
cd "$(dirname "$0")" && python3 - <<'P'
s=open('base.html').read(); L=open('../lh3/frame.js').read(); Q=open('../lh4/pieces.js').read()
def fn(src,n):
    i=src.index('function '+n+'('); j=src.find('\nfunction ',i+5); k=src.find('\n// ',i+5); e=min(x for x in (j,k,len(src)) if x>0); return src[i:e]+'\n'
Q=Q[:Q.index('// ---------------- frame')]
Q=Q.replace("function waves(t, x0, x1, from = 0) { for (let L = from; L < 4; L++)","function waves(t, x0, x1, from = 0, to = 4) { for (let L = from; L < to; L++)")
assert 'to = 4' in Q
open('page2d.html','w').write(s.replace("//__CAM__\n",open('cam.js').read()).replace("//__FRAME__\n",fn(L,'watchFace')+Q+open('pieces.js').read()))
P
