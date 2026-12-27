#!/bin/bash
cd "$(dirname "$0")"; export NODE_PATH=/home/claude/.npm-global/lib/node_modules; N=$(python3 -c "import json;print(int(json.load(open('timing.json'))['total']*60))"); H=$((N/2))
SEG=0,$H node render2d.js p1.mp4 >r1.log 2>&1 & SEG=$H,$N node render2d.js p2.mp4 >r2.log 2>&1 & wait
printf "file p1.mp4\nfile p2.mp4\n" > l.txt; ffmpeg -nostdin -y -loglevel error -f concat -i l.txt -i audio.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart done.mp4; echo FIN
