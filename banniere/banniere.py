"""Bannière YouTube 2560x1440 ; zone sûre centrale 1546x423. Usage : banniere.py source.png sortie.jpg"""
import sys, cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
W,H,SW,SH=2560,1440,1546,423
src=cv2.imread(sys.argv[1]); h,w=src.shape[:2]; u=w/2000
# efface l'habillage caméra d'origine (redessiné plus bas dans la zone sûre)
m=np.zeros((h,w),np.uint8)
def box(a,b,c,d): m[int(b*u):int(d*u),int(a*u):int(c*u)]=255
box(37,28,111,39);box(37,28,51,98);box(60,50,148,80)
box(1889,28,1963,39);box(1950,28,1963,98);box(1867,48,1932,82)
box(37,570,51,639);box(37,626,111,639);box(1950,570,1963,639);box(1889,626,1963,639)
src=cv2.inpaint(src,m,5,cv2.INPAINT_TELEA)
s=.875/u; im=cv2.resize(src,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); ih,iw=im.shape[:2]
x0=int((W-SW)/2-150*.875); y0=int((H-SH)/2-36*.875)
pad=cv2.copyMakeBorder(im,y0,H-y0-ih,x0,W-x0-iw,cv2.BORDER_REFLECT_101).astype(np.float32)
Y,X=np.mgrid[0:H,0:W].astype(np.float32)
blur=cv2.GaussianBlur(pad,(0,0),110)
def ss(t): t=np.clip(t,0,1); return t*t*(3-2*t)
inx=np.minimum(X-x0,x0+iw-1-X); iny=np.minimum((Y-y0)/45,(y0+ih-1-Y)/120)
a=(ss(inx/110)*ss(iny))[...,None]
base=blur*(1-.6*ss((np.abs(Y-H/2)-200)/160))[...,None]
out=pad*a+base*(1-a)
dx=np.maximum(np.maximum(x0-X,X-x0-iw),0)/600; dy=np.maximum(np.maximum(y0-Y,Y-y0-ih),0)/200
k=(1-.85*ss(np.hypot(dx,dy)))[...,None]
out=out*k+np.array([22,8,28],np.float32)*(1-k)
out+=np.random.default_rng(1).normal(0,1.6,(H,W,1))
p=Image.fromarray(cv2.cvtColor(np.clip(out,0,255).astype(np.uint8),cv2.COLOR_BGR2RGB))
d=ImageDraw.Draw(p); c=(250,246,242); L,T=(W-SW)//2+18,(H-SH)//2+16; R,B=W-L,H-T
for x,y,i,j in((L,T,1,1),(R,T,-1,1),(L,B,1,-1),(R,B,-1,-1)):
    d.line([(x+i*50,y),(x,y),(x,y+j*46)],fill=c,width=3)
d.ellipse((L+18,T+18,L+34,T+34),fill=(238,40,45))
f=ImageFont.truetype('eng/a/jost.ttf',22); d.text((L+42,T+26),'REC',font=f,fill=c,anchor='lm')
d.rounded_rectangle((R-62,T+17,R-20,T+36),4,outline=c,width=2); d.rectangle((R-66,T+23,R-63,T+30),fill=c)
d.rectangle((R-50,T+21,R-24,T+32),fill=c)
p.save(sys.argv[2],quality=94,subsampling=0)
