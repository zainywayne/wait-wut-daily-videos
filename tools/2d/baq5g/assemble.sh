#!/bin/bash
# film.js = the gilded kit from Part 4 (helpers only) + this part's scenes + the loader
cd "$(dirname "$0")" && python3 - <<'P'
s=open('../baq4g/film.js').read()
kit=s[:s.index("// ---------------------------------------------------------------- the twelve lamps")].replace("Al-Baqarah Part 4 · \"Out of Egypt\"","Al-Baqarah Part 5 · \"The Cycle\"")
i=kit.index("// ================================================================ Part 4"); j=kit.index("// ---------------------------------------------------------------- small painted objects")
tail=s[s.index("window.frame = t =>"):].replace("وَأَوْفُوا بِعَهْدِي","سَمِعْنَا وَعَصَيْنَا")
open('film.js','w').write(kit[:i]+kit[j:]+open('scene5.js').read()+tail)
P
