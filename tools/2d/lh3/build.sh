#!/bin/bash
cd /home/claude/wait-wut-daily-videos/tools/2d/lh3 && python3 - <<'P'
s=open('base.html').read(); c=open('cam.js').read(); f=open('frame.js').read()
f=f.replace("  if (t < 1.0) { const a = 1 - cl((t - 0.7) / 0.3), y = TOPY - 190; } \n","")
f=f.replace("  const q = LQ; LQ = null;","  if (t < st('p_hook') + 0.2) { const a = 1 - cl((t - st('p_hook') + 0.1) / 0.3), y = TOPY - 190, x0 = CX + 125, x1 = CX + 245; X.globalAlpha = a; X.strokeStyle = '#ffd23f'; X.lineWidth = 5; X.beginPath(); X.moveTo(x0, y - 16); X.lineTo(x0, y + 16); X.moveTo(x0, y); X.lineTo(x1, y); X.moveTo(x1, y - 16); X.lineTo(x1, y + 16); X.stroke(); X.globalAlpha = 1; txt('1 METRE', (x0 + x1) / 2, y - 30, 34, '#ffd23f', 'center', a); }\n  const q = LQ; LQ = null;",1)
open('page2d.html','w').write(s.replace("//__CAM__\n",c).replace("//__FRAME__\n",f))
P
