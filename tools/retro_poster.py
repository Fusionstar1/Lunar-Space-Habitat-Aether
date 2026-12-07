"""Turn the lunar render into a retro poster illustration: flat inks, halftone, outlines, a deco sunrise."""
import numpy as np, math, sys
from PIL import Image, ImageDraw, ImageFilter
rng=np.random.default_rng(3)
INK=(31,30,28); UMBER=(74,64,52); DOCHRE=(140,112,66); OCHRE=(189,147,84); CREAM=(226,213,186); BG=(42,41,39)
src=Image.open(sys.argv[1]).convert('RGB').resize((2000,1250),Image.LANCZOS)
W,H=src.size
lum=np.asarray(src.convert('L').filter(ImageFilter.GaussianBlur(1.6))).astype(np.float32)/255
sky=np.cumprod(lum<0.06,axis=0).astype(bool)          # dark pixels with nothing bright above them
v=np.clip((lum-0.02)/0.62,0,1)**0.8
levels=[INK,UMBER,DOCHRE,OCHRE,CREAM]
x,y=np.meshgrid(np.arange(W),np.arange(H)); p=7.0
u=(x+y)/math.sqrt(2); w=(x-y)/math.sqrt(2)
screen=0.5+0.5*np.cos(2*np.pi*u/p)*np.cos(2*np.pi*w/p)
s=v*(len(levels)-1); base=np.floor(s).clip(0,len(levels)-2).astype(int); frac=s-base
out=np.array(levels,dtype=np.uint8)[base+(frac>screen*0.9+0.05)]
g=np.asarray(src.convert('L').filter(ImageFilter.GaussianBlur(1.1))).astype(np.float32)
edge=(np.abs(np.gradient(g,axis=1))+np.abs(np.gradient(g,axis=0)))>9
edge=np.asarray(Image.fromarray((edge*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)))>0
out[edge & ~sky]=INK
img=Image.fromarray(out)
deco=Image.new('RGB',(W,H),BG); d=ImageDraw.Draw(deco)
cx,cy=int(W*float(sys.argv[3])),int(H*float(sys.argv[4]))
for i,r in enumerate(range(150,1700,62)):
    d.ellipse([cx-r,cy-r,cx+r,cy+r],outline=OCHRE if i%3 else CREAM,width=2 if i%3 else 3)
for k in range(0,181,9):
    a=math.radians(180+k); d.line([cx+math.cos(a)*150,cy+math.sin(a)*150,cx+math.cos(a)*1900,cy+math.sin(a)*1900],fill=(96,80,56),width=2)
def sparkle(x0,y0,r):
    pts=[]
    for k in range(8):
        rr=r if k%2==0 else r*0.13; ang=k*math.pi/4-math.pi/2
        pts.append((x0+math.cos(ang)*rr*(0.62 if k%4==2 else 1),y0+math.sin(ang)*rr))
    d.polygon(pts,fill=CREAM)
for (fx,fy,sr) in [(0.90,0.10,40),(0.96,0.27,20),(0.80,0.06,16),(0.60,0.09,22),(0.52,0.22,13),(0.12,0.12,20),(0.30,0.30,12)]:
    sparkle(int(W*fx),int(H*fy),sr)
for _ in range(110):
    sx,sy=rng.integers(0,W),rng.integers(0,int(H*0.5)); d.ellipse([sx-1.5,sy-1.5,sx+1.5,sy+1.5],fill=CREAM)
planet=Image.new('RGBA',(520,360),(0,0,0,0)); pd=ImageDraw.Draw(planet)
pd.ellipse([20,130,500,250],outline=CREAM,width=9); pd.ellipse([60,146,460,234],outline=CREAM,width=7)
pd.ellipse([150,60,370,280],fill=CREAM)
pd.arc([20,130,500,250],8,172,fill=BG,width=22); pd.arc([20,130,500,250],6,174,fill=CREAM,width=9); pd.arc([60,146,460,234],6,174,fill=CREAM,width=7)
planet=planet.rotate(16,resample=Image.BICUBIC,expand=True).resize((300,236),Image.LANCZOS)
deco.paste(planet,(int(W*float(sys.argv[5])),int(H*float(sys.argv[6]))),planet)
m=Image.fromarray((sky*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
img=Image.composite(deco,img,m)
a=np.asarray(img).astype(np.float32)*(1+rng.normal(0,0.035,(H,W,1)))
spec=rng.random((H,W))>0.9975
a[spec]=a[spec]*0.4+np.array(CREAM)*0.6
Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(sys.argv[2],quality=88)
