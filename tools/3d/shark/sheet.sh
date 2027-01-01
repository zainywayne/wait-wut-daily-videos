#!/bin/bash
cd "$(dirname "$0")"; export NODE_PATH=/home/claude/.npm-global/lib/node_modules; node render.js x $1 2>&1 | tail -4
IFS=, read -ra TS <<< "$1"; n=${#TS[@]}; args=""; f=""; lay=""; C=${2:-6}; w=${3:-240}; h=$((w*16/9))
for i in "${!TS[@]}"; do args="$args -i /tmp/sh/s_${TS[$i]}.jpg"; f="$f[$i]scale=$w:$h[v$i];"; lay="$lay${lay:+|}$(((i%C)*w))_$((i/C*h))"; done
for i in "${!TS[@]}"; do f="$f[v$i]"; done
ffmpeg -nostdin -loglevel error -y $args -filter_complex "${f}xstack=inputs=$n:layout=$lay:fill=black" /tmp/sh/sheet.jpg
