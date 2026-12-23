#!/bin/bash
cd "$(dirname "$0")" && python3 - <<'P'
s=open('base.html').read(); L=open('../lh3/frame.js').read()
def fn(n):
    i=L.index('function '+n+'('); return L[i:L.index('\nfunction ',i+5)]+'\n'
f=fn('margaret3')+fn('keeperBoat')+open('pieces.js').read()
open('page2d.html','w').write(s.replace("//__CAM__\n",open('cam.js').read()).replace("//__FRAME__\n",f))
P
