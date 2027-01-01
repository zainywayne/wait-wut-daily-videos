import json,cv2,numpy as np,subprocess,os
from PIL import Image,ImageDraw,ImageFont
W=json.load(open('words_raw.json')); T=json.load(open('T.json')); HOT=set('dogs bark barking bad waffles crazy whispering locked friday light home closet open something looking broke dad behind inside never'.split())
font=next(p for p in ['/home/claude/cap.ttf',*subprocess.run("fc-list : file | grep -iE 'luckiest|fredoka|baloo|bangers|montserrat.*black|poppins-(black|extrabold)|komika|anton' | sed 's/:.*//'",shell=True,capture_output=True,text=True).stdout.split('\n')] if p and os.path.exists(p)); print(font)
ch=[];c=[]
for i,w in enumerate(W):
    c.append(w); s=' '.join(x[0] for x in c); nx=W[i+1] if i+1<len(W) else None
    if w[0][-1] in '.,?' or len(c)>=3 or (nx and len(s+' '+nx[0])>13): ch.append([c,c[0][1],w[2]]); c=[]
for i,x in enumerate(ch):
    n=ch[i+1][1] if i+1<len(ch) else 99; x[2]=n if n-x[2]<.5 else x[2]+.4
def draw(words):
    fs=104
    while True:
        f=ImageFont.truetype(font,fs); s=' '.join(words); w=f.getlength(s)
        if w<=920: break
        fs-=4
    im=Image.new('RGBA',(1080,220),(0,0,0,0)); d=ImageDraw.Draw(im); x=540-w/2
    d.text((540,110),s,font=f,fill=(13,15,24),stroke_width=12,stroke_fill=(13,15,24),anchor='mm')
    for q in words: d.text((x,110),q,font=f,fill=(255,224,110) if q.lower().strip("'") in HOT else (255,255,255),anchor='lm'); x+=f.getlength(q+' ')
    return np.array(im).astype(np.float32)
IM=[draw([w[0].rstrip('.,?') for w in x[0]]) for x in ch]
SG=json.load(open('segs.json')); N=round(T[-1]*30); K=[round(s[1]*30) for s in SG]+[N]
p=subprocess.Popen('ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s 1080x1920 -r 30 -i - -c:v libx264 -preset medium -b:v 11M -maxrate 16M -bufsize 22M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 v.mp4',shell=True,stdin=subprocess.PIPE)
f=None
for s,(path,_) in enumerate(SG):
    c=cv2.VideoCapture(path)
    for k in range(K[s],K[s+1]):
        ok,x=c.read(); f=x if ok else f; g=f.copy(); t=k/30
        for im,(w,a,b) in zip(IM,ch):
            if a-.02<=t<b-.02:
                u=min(1,(t-a+.03)/.14); z=.88+.12*u*u*(3-2*u); j=im if z>.999 else cv2.warpAffine(im,np.float32([[z,0,540*(1-z)],[0,z,110*(1-z)]]),(1080,220))
                al=j[...,3:]/255; R=g[1290:1510].astype(np.float32); g[1290:1510]=(R*(1-al)+j[...,2::-1]*al).astype(np.uint8); break
        p.stdin.write(g.tobytes())
p.stdin.close(); print(p.wait())
