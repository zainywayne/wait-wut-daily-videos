#!/bin/bash
cd "$(dirname "$0")" && python3 - <<'P'
s=open('base.html').read(); L=open('../lh3/frame.js').read(); Q=open('../lh4/pieces.js').read(); R=open('../lh5/pieces.js').read(); F6=open('../lh6/frame.js').read(); W1=open('../wall1/frame.js').read(); B=open('../wall1b/frame.js').read(); W2=open('../wall2/frame.js').read(); LK=[l for l in W2.split('\n') if l.startswith('const LOOK') or l.startswith('const from2') or l.startswith('const K =')]
def fn(F,n):
    i=F.index('function '+n+'('); return F[i:F.index('\nfunction ',i+5)]+'\n'
Q=Q[:Q.index('// ---------------- frame')]; R=R[:R.index('// ---------------- frame')]
i=R.index('const CROWD'); j=R.index('// ---------------- the logbook'); R=R[:i]+R[j:]
i=R.index('function lastPage'); j=R.index('function thumbs'); k=R.index('function bookView'); m=R.index('function smallBook'); n=R.index('function watchView'); R=R[:i]+R[j:k]+R[m:n]
B=B[:B.index('// ---------- camera ----------')]
import re
B=re.sub(r"st\('\w+'\)",'(-50)',B)
a="X.save(); X.translate(bx + 40, by - 62); X.rotate(-0.25);"; assert B.count(a)==1; B=B.replace(a,"if (!JUP) { "+a)
b="X.restore(); X.fillStyle = '#3f9a84'; X.beginPath(); X.moveTo(bx + 56, by - 24);"; assert B.count(b)==1; B=B.replace(b,"X.restore(); } if (JUP) X.translate(0, 0); X.fillStyle = '#3f9a84'; X.beginPath(); X.moveTo(bx + 56, by - 24);")
c="for (let q = 0; q < 3; q++) { const k = (t * 0.45 + q / 3) % 1; hand2('z'"; assert B.count(c)==1; B=B.replace(c,"if (!JUP) "+c)
jk=W1[W1.index('const JK'):W1.index('const SM =')]
open('page2d.html','w').write(s.replace("//__CAM__\n","").replace("//__FRAME__\n",fn(L,'watchFace')+open('kit.js').read()+Q+R+fn(F6,'floater')+open('../wall1b/reuse.js').read()+jk+fn(W1,'neck')+fn(W1,'june')+B+'\n'.join(LK)+'\n'+fn(W2+'\nfunction z(','cap5').split('window.frame')[0]+open('frame.js').read()))
P
