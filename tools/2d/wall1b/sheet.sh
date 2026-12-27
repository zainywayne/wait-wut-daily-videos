#!/bin/bash
cd /home/claude/wait-wut-daily-videos/tools/2d/wall1b && NODE_PATH=/home/claude/.npm-global/lib/node_modules node render2d.js x $1 2>&1 | grep -E "ERR" | head
IFS=, read -ra TS <<< "$1"; n=${#TS[@]}; args=""; f=""; lay=""
for i in "${!TS[@]}"; do args="$args -i /tmp/w2/s_${TS[$i]}.jpg"; f="$f[$i]scale=216:384[v$i];"; r=$((i/6)); c=$((i%6)); lay="$lay${lay:+|}$((c*216))_$((r*384))"; done
for i in "${!TS[@]}"; do f="$f[v$i]"; done
ffmpeg -nostdin -loglevel error -y $args -filter_complex "${f}xstack=inputs=$n:layout=$lay:fill=black" /tmp/w2/sheet.jpg
