#!/bin/bash
# usage: sheet.sh t1,t2,... -> /tmp/np/sheet.jpg (5 per row)
cd /home/claude/wait-wut-daily-videos/tools/3d/chi1 && NODE_PATH=/home/claude/.npm-global/lib/node_modules node render.js x $1 2>&1 | grep -E "ERR|LOG" | grep -v toNonIndexed | head
IFS=, read -ra TS <<< "$1"; n=${#TS[@]}; args=""; f=""; lay=""
for i in "${!TS[@]}"; do args="$args -i /tmp/np/s_${TS[$i]}.jpg"; f="$f[$i]scale=270:480[v$i];"; r=$((i/5)); c=$((i%5)); lay="$lay${lay:+|}$((c*270))_$((r*480))"; done
for i in "${!TS[@]}"; do f="$f[v$i]"; done
ffmpeg -nostdin -loglevel error -y $args -filter_complex "${f}xstack=inputs=$n:layout=$lay:fill=black" /tmp/np/sheet.jpg
