import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
R='/home/claude/agc-website/email/marketing/'
W,H=1080,1350
F='/usr/share/fonts/truetype/google-fonts/ofl/montserrat/Montserrat[wght].ttf'
def font(sz,w):
    f=ImageFont.truetype(F,sz); f.set_variation_by_axes([w]); return f
GREEN=(146,198,75); WHITE=(255,255,255); GREY=(200,204,198)
rng=np.random.default_rng(7)
bg=np.zeros((H,W,3),np.float32)
# soft green glow top right
yy,xx=np.mgrid[0:H,0:W]
g=np.exp(-(((xx-900)/520)**2+((yy-120)/420)**2))
bg+=g[...,None]*np.array([20,45,10],np.float32)
# stars
for _ in range(420):
    x,y=rng.integers(0,W),rng.integers(0,H); b=rng.uniform(60,230); r=rng.choice([1,1,1,2])
    cv2.circle(bg,(int(x),int(y)),int(r),(b,b,b),-1,cv2.LINE_AA)
# globe hero at bottom
he=cv2.imread(R+'2027-01_clients_agcflow_email-hero_1200x400.jpg').astype(np.float32)
he=cv2.resize(he,(1260,420),interpolation=cv2.INTER_AREA)[:, 90:90+W]
y0=H-420
fade=np.ones((420,1,1),np.float32); fade[:200]=(np.linspace(0,1,200)**1.5)[:,None,None]
bg[y0:]=np.maximum(bg[y0:],he)
img=Image.fromarray(cv2.cvtColor(np.clip(bg,0,255).astype(np.uint8),cv2.COLOR_BGR2RGB))
# logo + wordmark from approved January portrait
jan=Image.open(R+'2027-01_agcflow_portrait_1080x1350.jpg').convert('RGB')
img.paste(jan.crop((106,92,224,210)),(106,92))
d=ImageDraw.Draw(img)
wf=font(44,800)
d.text((246,152),'AGC ',font=wf,fill=WHITE,anchor='lm')
d.text((246+d.textlength('AGC ',font=wf),152),'FLOW',font=wf,fill=GREEN,anchor='lm')
# pill with green square
pf=font(30,800); txt='WELCOME TO OUR NEW PAGE'
tw=d.textlength(txt,font=pf)
x0,y0p=110,250
d.rounded_rectangle((x0,y0p,x0+90+tw,y0p+66),radius=33,fill=(34,36,34),outline=(70,74,70),width=2)
d.rectangle((x0+36,y0p+26,x0+50,y0p+40),fill=GREEN)
d.text((x0+70,y0p+33),txt,font=pf,fill=WHITE,anchor='lm')
# headline
hf=font(80,800); y=360
for line,col in [('American Graphic',WHITE),('Contractors is now',WHITE)]:
    d.text((110,y),line,font=hf,fill=col); y+=100
d.text((110,y),'AGC Flow.',font=hf,fill=GREEN); y+=140
bf=font(42,400)
for line in ['Same crew, same standards, new name.','Follow along for rollouts, launch days','and every location done right.']:
    d.text((110,y),line,font=bf,fill=GREY); y+=60
y+=40
ff=font(30,800)
d.text((110,y),'One Partner.',font=ff,fill=WHITE); x=110+d.textlength('One Partner. ',font=ff)
d.rectangle((x+2,y+11,x+16,y+25),fill=GREEN); d.text((x+30,y),'Every Location.',font=ff,fill=WHITE)
d.text((110,y+48),'agcflow.com',font=font(28,500),fill=GREY)
img.save('2026-12_newpage_portrait_1080x1350.jpg',quality=92)
print('ok')
