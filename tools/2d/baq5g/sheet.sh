#!/bin/bash
cd "$(dirname "$0")"; export NODE_PATH=/home/claude/.npm-global/lib/node_modules; node render.js x $1 2>&1 | grep -E "ERR|CONSOLE|Error" | sort | uniq -c | head
IFS=, read -ra TS <<< "$1"; n=${#TS[@]}; a=""; f=""; l=""; for i in "${!TS[@]}"; do a="$a -i /tmp/np/g_${TS[$i]}.jpg"; f="$f[$i]scale=270:480[v$i];"; l="$l${l:+|}$(((i%6)*270))_$(((i/6)*480))"; done; for i in "${!TS[@]}"; do f="$f[v$i]"; done
ffmpeg -nostdin -loglevel error -y $a -filter_complex "${f}xstack=inputs=$n:layout=$l:fill=black" /tmp/np/sheet.jpg
