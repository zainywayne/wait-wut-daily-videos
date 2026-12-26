#!/bin/bash
cd "$(dirname "$0")" && python3 - <<'P'
import re
s=open('../sunk1/sunk.part').read()
top=s[:s.index("// ---------- THEATRE")]; tail=s[s.index("let SC_RENDER"):]
def rp(z,a,b):
    assert a in z,a; return z.replace(a,b)
top=rp(top,"PART 2 · THE SUNK COST TRAP","PART 4 · THE DUNNING-KRUGER EFFECT")
i=top.index("const BADGES"); j=top.index("\n",i)
top=top[:i]+"const BADGES = [['SPOTLIGHT', 330, 740, '#2a2f55'], ['SUNK COST', 750, 740, '#1f4a5a'], ['CONFIRMATION', 330, 1090, '#4a2a4a'], ['DUNNING-KRUGER', 750, 1090, '#3a4a2a'], ['SURVIVORSHIP', 540, 1440, '#5a3a22']]; let SHOW5 = 0;"+top[j:]
top=rp(top,"  X.restore(); X.strokeStyle = '#f4f1ea'; X.lineWidth = 9;","""  if (k === 4) { X.save(); X.translate(x, y + 4); X.rotate(Math.sin(t * 1.4) * 0.05); X.fillStyle = '#c8d0d8'; X.strokeStyle = INK2; X.lineWidth = 5; X.beginPath(); X.moveTo(0, -84); X.quadraticCurveTo(18, -70, 16, -30); X.lineTo(104, -4); X.lineTo(104, 20); X.lineTo(15, 14); X.lineTo(10, 60); X.lineTo(40, 76); X.lineTo(40, 88); X.lineTo(-40, 88); X.lineTo(-40, 76); X.lineTo(-10, 60); X.lineTo(-15, 14); X.lineTo(-104, 20); X.lineTo(-104, -4); X.lineTo(-16, -30); X.quadraticCurveTo(-18, -70, 0, -84); X.fill(); X.stroke(); for (const [a, b] of [[-80, 6], [-60, 2], [-88, 12], [70, 4], [88, 8], [54, 0], [0, 20], [-24, 80], [24, 80]]) el(a, b, 5, 5, '#e04040'); X.restore(); }
  X.restore(); X.strokeStyle = '#f4f1ea'; X.lineWidth = 9;""")
top=rp(top,"tx('EVERY MIND TRAP', 540, 400, 84","tx('EVERY MIND TRAP', 540, 340, 84"); top=rp(top,"tx('EXPLAINED', 540, 500, 84","tx('EXPLAINED', 540, 436, 84")
top=rp(top,"BADGES.forEach(([n, x, y], k) => {","BADGES.forEach(([n, x, y], k) => { if (k === 4 && SHOW5 <= 0) { X.strokeStyle = 'rgba(40,40,60,.35)'; X.lineWidth = 7; X.setLineDash([20, 16]); X.beginPath(); X.arc(x, y, 130, 0, 7); X.stroke(); X.setLineDash([]); tx('?', x, y, 130, 'rgba(255,255,255,.8)'); return; }")
top=rp(top,"badgeArt(k, x, y, 160, t); X.restore(); tx(n, x, y + 205, n.length > 10 ? 38 : 44","if (k === 4) { X.translate(x, y); X.scale(SHOW5, SHOW5); X.translate(-x, -y); } badgeArt(k, x, y, 130, t); X.restore(); tx(n, x, y + 172, n.length > 10 ? 38 : 44")
top=rp(top,"function grid(t, hi, done1)","function grid(t, hi, done)"); top=rp(top,"if (k === 0) check(x, y, 1); if (k === 1) check(x, y, done1);","if (k < 3) check(x + 0, y + 10, 1); if (k === 3) check(x, y + 10, done);")
for a,b in (("lerp(960, 760,","lerp(960, 1090,"),("(760 - cyz)","(1090 - cyz)"),("t > e('conf') - 0.2 ? 2 : -1","t > e('surv') - 0.2 ? 4 : -1"),("t > e('sunk') - 0.3 ? 1 : -1","t > e('dun') - 0.3 ? 3 : -1"),("154 * zz","126 * zz"),("stamp('PART 2', 540, 1530, -0.08, pa, '#e02424', 86)","stamp('PART 4', 540, 548, -0.06, pa, '#e02424', 78)")): tail=rp(tail,a,b)
tail=rp(tail,"X.save(); camT(z, cxz, cyz); grid(","SHOW5 = rOut > 0 ? pop(t, e('surv') - 0.1, 0.4) : 0; X.save(); camT(z, cxz, cyz); grid(")
tail=rp(tail,"X.translate(540, 1170 + dy)","X.translate(540, (['s4', 's9'].includes(sh.name) ? 1625 : ['s1', 's2', 's3'].includes(sh.name) ? 1420 : ['s5', 's6', 's7', 's8', 's10'].includes(sh.name) ? 1500 : 1690) + dy)")
tail=rp(tail,"if (sh.name === 'end' ||","if (sh.name === 'end' || sh.name === 'nx' ||")
tail=re.sub(r"hot = /\^\(.*?\)\$/","hot = /^(robbed|banks|mask|lemon|juice|face|invisible|cameras|news|police|wore|worst|twelve|sixty-two|skill|good|same|bad|bicycle|easy|drawing|frame|pedals|chain|sure|graph|peak|confidence|never|taught|finally|learning|stupid|better)$/",tail)
open('page2d.html','w').write(''.join(open('../conf1/'+p+'.part').read() for p in ['head','helpers','rig','hair','pill','common'])+top+open('mid.js').read()+tail)
P
