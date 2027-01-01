import cv2,sys,subprocess
src=sys.argv[1]; segs=[tuple(map(float,s.split("-"))) for s in sys.argv[2].split(",")]
subprocess.run(f"ffmpeg -v error -y -i {src} -an -vf fps=30,scale=1080:1920:flags=area -c:v libx264 -preset ultrafast -crf 8 -g 15 -pix_fmt yuv420p cfr.mp4",shell=True,check=True)
c=cv2.VideoCapture("cfr.mp4"); fl=[]
while True:
    ok,f=c.read()
    if not ok: break
    p=f[::60,::60].reshape(-1,3).mean(0); fl.append(p[0]>200 and p[1]<60 and p[2]>200)
runs=[];i=fl.index(True)
while i<len(fl):
    if not fl[i]:
        j=i
        while j<len(fl) and not fl[j]: j+=1
        if j-i>15 and j<len(fl): runs.append((i,j))
        i=j
    else: i+=1
print(len(fl),runs,segs)
for (a,b),s in zip(runs,segs):
    print(s,(b-a)/30,s[1]-s[0]); subprocess.run(f"ffmpeg -v error -y -i cfr.mp4 -vf trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS -c:v libx264 -preset ultrafast -crf 8 -pix_fmt yuv420p seg/{s[0]}.mp4",shell=True,check=True)
