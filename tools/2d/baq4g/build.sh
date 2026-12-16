#!/bin/sh
# one command: voice timing + sound mix, then the film (needs node + playwright + ffmpeg + python with faster-whisper)
set -e; cd "$(dirname "$0")"
python3 audio.py
node render.js qalam_baqarah_part4.mp4
