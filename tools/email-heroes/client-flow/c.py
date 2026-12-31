import numpy as np
from PIL import Image,ImageDraw,ImageFilter,ImageFont
from fontTools.ttLib import TTFont
D='node_modules/@fontsource/wix-madefor-display/files/wix-madefor-display-latin-%d-normal.woff2'
for w in (800,500):
    f=TTFont(D%w); f.flavor=None; f.save(f'w{w}.ttf')
im=Image.open('bridge.png').convert('RGB')
a=np.asarray(im).astype(float)
# green to #92C64B, same brightness
mx,mn=a.max(2),a.min(2); sat=(mx-mn)/np.maximum(mx,1); isg=(a[...,1]>=a[...,0]*.98)&(a[...,2]<a[...,1]*.8)
k=np.clip((sat-.18)/.25,0,1)*isg; g=np.array([146,198,75.])/198
a=a*(1-k[...,None])+(mx[...,None]*g)*k[...,None]
im=Image.fromarray(a.clip(0,255).astype('uint8'))
# chair cut-out
m=Image.new('L',im.size,0); d=ImageDraw.Draw(m)
d.polygon([(985,88),(1000,72),(1170,72),(1188,88),(1200,140),(1222,190),(1242,320),(1300,322),(1344,360),(1344,406),(1322,412),(1306,548),(1240,552),(1175,558),(1178,578),(1308,628),(1308,664),(1245,667),(1122,640),(1122,698),(1052,698),(1052,640),(925,667),(864,664),(864,628),(1000,578),(998,555),(930,552),(864,546),(850,410),(830,402),(832,358),(872,322),(930,322),(950,190),(972,140)],fill=255)
m=m.filter(ImageFilter.GaussianBlur(2.2))
bg=im.filter(ImageFilter.GaussianBlur(3))
b=np.asarray(bg).astype(float)
H,W=b.shape[:2]; x=np.linspace(0,1,W)[None,:]; y=np.linspace(0,1,H)[:,None]
def comp(dim):
    c=np.asarray(im).astype(float)*1.08; mm=np.asarray(m)[...,None]/255.
    o=b*dim[...,None]+np.array([6,7,8.])*(1-dim[...,None])
    return Image.fromarray((o*(1-mm)+c*mm).clip(0,255).astype('uint8'))
def text(img,x0,y0,s,sub,beside=False):
    d=ImageDraw.Draw(img); A=ImageFont.truetype('w800.ttf',s); 
    def ln(t,yy,col):
        xx=x0
        for ch,nx in zip(t,t[1:]+' '):
            d.text((xx,yy),ch,font=A,fill=col); xx+=A.getlength(ch+nx)-A.getlength(nx)-s*.045
        return xx
    ln('Client Flow',y0,'#fff'); e=ln('is live',y0+int(s*1.02),'#8f8f98')
    base=y0+int(s*1.02)+A.getmetrics()[0]; q=int(s*.15); d.rectangle([e+s*.05,base-q,e+s*.05+q,base],fill='#92C64B')
    if beside:
        d.text((e+s*.05+q+26,base),sub,font=ImageFont.truetype('w500.ttf',31),fill='#e8e8ea',anchor='ls'); return
    d.text((x0+2,y0+int(s*2.5)),sub,font=ImageFont.truetype('w500.ttf',int(s*.31)),fill='#e8e8ea')
SH=np.asarray(im).astype(float); B=[SH]+[np.asarray(im.filter(ImageFilter.GaussianBlur(r))).astype(float) for r in (1.5,3,6)]
t=np.clip((.66-x)/.50,0,1); t=t*t*(3-2*t); t=np.broadcast_to(t,(H,W))   # 0 = right, sharp and bright; 1 = far left
f=t*3; lo=np.clip(f.astype(int),0,2); fr=(f-lo)[...,None]
st=np.stack(B); yy,xx=np.indices((H,W)); o=st[lo,yy,xx]*(1-fr)+st[lo+1,yy,xx]*fr
dm=(1-.80*t)[...,None]; o=o*dm+np.array([6,7,8.])*(1-dm)
mm=np.asarray(m)[...,None]/255.; o=o*(1-mm)+SH*1.06*mm
I=Image.fromarray(o.clip(0,255).astype('uint8')).resize((2400,800),Image.LANCZOS); text(I,112,190,142,'Every location. One login.')
I=I.resize((1200,400),Image.LANCZOS); I.save('desk.png')
s=.60; P=Image.fromarray((SH*1.04).clip(0,255).astype('uint8')).resize((int(W*s),int(H*s)),Image.LANCZOS); cx=int(1087*s); c=P.crop((cx-390,0,cx+390,P.height)); top=684-c.height
o=np.zeros((684,780,3)); o[:]=(8,9,10); fade=np.clip(np.arange(c.height)/40.,0,1); fade=(fade*fade*(3-2*fade))[:,None,None]
o[top:]=np.asarray(c)*fade+o[top:]*(1-fade); Q=Image.fromarray(o.clip(0,255).astype('uint8')); text(Q,54,30,88,'Every location. One login.',True); Q.save('phone.png')
S=Image.new('RGB',(2020,684+0),(40,41,44)); S.paste(I,(0,142)); S.paste(Q,(1240,0)); S.save('sheet.png')
