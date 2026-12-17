import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
R='/home/claude/agc-website/email/marketing/'
W,H=1080,1350
F='/usr/share/fonts/truetype/google-fonts/ofl/montserrat/Montserrat[wght].ttf'
def font(sz,w):
    f=ImageFont.truetype(F,sz); f.set_variation_by_axes([w]); return f
GREEN=(146,198,75); WHITE=(255,255,255); GREY=(200,204,198)
rng=np.random.default_rng(11)
bg=np.zeros((H,W,3),np.float32)
yy,xx=np.mgrid[0:H,0:W]
g=np.exp(-(((xx-900)/520)**2+((yy-520)/460)**2))
bg+=g[...,None]*np.array([20,45,10],np.float32)
for _ in range(420):
    x,y=rng.integers(0,W),rng.integers(0,H); b=rng.uniform(60,230); r=rng.choice([1,1,1,2])
    cv2.circle(bg,(int(x),int(y)),int(r),(b,b,b),-1,cv2.LINE_AA)
he=cv2.imread(R+'2027-01_clients_agcflow_email-hero_1200x400.jpg').astype(np.float32)
he=cv2.resize(he,(1080,360),interpolation=cv2.INTER_AREA)
bg[H-360:]=np.maximum(bg[H-360:],he)
img=Image.fromarray(cv2.cvtColor(np.clip(bg,0,255).astype(np.uint8),cv2.COLOR_BGR2RGB))
jan=Image.open(R+'2027-01_agcflow_portrait_1080x1350.jpg').convert('RGB')
img.paste(jan.crop((106,92,224,210)),(106,92))
d=ImageDraw.Draw(img)
wf=font(44,800)
d.text((246,152),'AGC ',font=wf,fill=WHITE,anchor='lm')
d.text((246+d.textlength('AGC ',font=wf),152),'FLOW',font=wf,fill=GREEN,anchor='lm')
pf=font(30,800); txt='FROM OUR PARTNERS'; tw=d.textlength(txt,font=pf); x0,y0=110,250
d.rounded_rectangle((x0,y0,x0+90+tw,y0+66),radius=33,fill=(34,36,34),outline=(70,74,70),width=2)
d.rectangle((x0+36,y0+26,x0+50,y0+40),fill=GREEN)
d.text((x0+70,y0+33),txt,font=pf,fill=WHITE,anchor='lm')
# big quote mark
d.text((100,318),'\u201C',font=font(180,800),fill=GREEN)
qf=font(47,700); y=445
lines=['I thought that portal was','amazing. I loved how','everything worked. It even','walked me through the project','while I was sitting there','waiting. Everything at your',None]
lines=['I thought that portal was','amazing. I loved how','everything worked. It even','walked me through the project','while I was sitting there','waiting. ']
for i,l in enumerate(lines):
    d.text((110,y),l,font=qf,fill=WHITE)
    if i==len(lines)-1:
        x=110+d.textlength(l,font=qf); d.text((x,y),'Everything at',font=qf,fill=GREEN)
    y+=62
d.text((110,y),'your fingertips.\u201D',font=qf,fill=GREEN); y+=92
d.rectangle((110,y+12,124,y+26),fill=GREEN)
d.text((142,y),'Geoff Krocker',font=font(34,800),fill=WHITE)
d.text((142,y+46),'AGC installation partner, on Field Flow',font=font(28,400),fill=GREY)
af=font(28,500); d.text((970-d.textlength('agcflow.com',font=af),152),'agcflow.com',font=af,fill=GREY,anchor='lm')
img.save('2026-12_testimonial_geoff_portrait_1080x1350.jpg',quality=92)
print(y)
