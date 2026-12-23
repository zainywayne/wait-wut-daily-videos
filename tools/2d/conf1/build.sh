#!/bin/bash
cd "$(dirname "$0")" && python3 - <<'P'
s=open('../sunk1/sunk.part').read()
top=s[:s.index("// ---------- THEATRE")]; tail=s[s.index("let SC_RENDER"):]
top=top.replace("PART 2 · THE SUNK COST TRAP","PART 3 · CONFIRMATION BIAS").replace("function grid(t, hi, done1)","function grid(t, hi, done2)").replace("if (k === 1) check(x, y, done1);","if (k === 1) check(x, y, 1); if (k === 2) check(x, y, done2);")
# zoom target: sunk badge (750,760) -> confirmation badge (330,1210)
tail=tail.replace("lerp(540, 750,","lerp(540, 330,").replace("(750 - cxz)","(330 - cxz)").replace("lerp(960, 760,","lerp(960, 1210,").replace("(760 - cyz)","(1210 - cyz)")
tail=tail.replace("t > e('conf') - 0.2 ? 2 : -1","t > e('dun') - 0.2 ? 3 : -1").replace("t > e('sunk') - 0.3 ? 1 : -1","t > e('conf') - 0.3 ? 2 : -1").replace("'PART 2'","'PART 3'")
import re
assert 'X.translate(540, 1170 + dy)' in tail
tail=tail.replace('X.translate(540, 1170 + dy)',"X.translate(540, (sh.name === 'nx' ? 1570 : sh.name === 's7' || sh.name === 's8' ? 1490 : 1170) + dy)")
tail=re.sub(r"hot = /\^\(.*?\)\$/","hot = /^(two|four|six|rule|even|eight|ten|twelve|yes|twenty|twenty-two|twenty-four|certain|wrong|up|one|three|people|idea|stop|hates|dry|proof|nice|count|judge|lawyer|sure|no|teaches|hundred|dunning|kruger)$/",tail)
open('page2d.html','w').write(''.join(open(p+'.part').read() for p in ['head','helpers','rig','hair','pill','common'])+top+open('mid.js').read()+tail)
P
