# Client onboarding header: the AGC Flow window hero (email/marketing/agc-flow-hero-2027) with new words. Only the words change, every moving part stays frame for frame.
import os,shutil
from PIL import Image,ImageDraw,ImageFont
import numpy as np
F='estimate/pdf/wmd-%d.ttf'; G=(146,198,75); TOL=13
def width(t,f,tr): return sum(f.getlength(c)+tr for c in t)-tr
def put(d,x,y,t,f,c,tr):
    for ch in t: d.text((x,y),ch,font=f,fill=c,anchor='ls'); x+=f.getlength(ch)+tr
    return x-tr
def make(src,out,box,cx,lines,sub):
    im=Image.open(src); W,H=im.size; S=4; lay=Image.new('RGBA',(W*S,H*S),(0,0,0,0)); d=ImageDraw.Draw(lay)
    for parts,base,sz in lines:
        f=ImageFont.truetype(F%800,sz*S); tr=-sz*.03*S; q=round(sz*.17)*S; dot=parts[-1][0].endswith('.'); txt=''.join(p[0] for p in parts).rstrip('.')
        x=cx*S-(width(txt,f,tr)+(q*1.4 if dot else 0))/2
        for t,c in parts: x=put(d,x,base*S,t.rstrip('.'),f,c,tr)+tr
        if dot: x+=q*.45-tr; d.rectangle((x,base*S-q,x+q,base*S),fill=G)
    t,base,sz=sub; f=ImageFont.truetype(F%600 if os.path.exists(F%600) else F%800,sz*S); d.text((cx*S,base*S),t,font=f,fill=(255,255,255),anchor='ms')
    lay=lay.resize((W,H),Image.LANCZOS); x0,y0,x1,y1=box; D='/tmp/ww'; shutil.rmtree(D,ignore_errors=True); os.makedirs(D)
    for k in range(im.n_frames):
        im.seek(k); a=np.array(im.convert('RGB')); a[y0:y1,x0:x1]=np.median(a[y0:y1,x0-14:x0-2].reshape(-1,3),axis=0)
        r=Image.fromarray(a).convert('RGBA'); r.alpha_composite(lay); r.convert('RGB').save(f'{D}/{k:03d}.png')
    ks=sorted(os.listdir(D)); fr=[np.array(Image.open(f'{D}/{k}')).astype(int) for k in ks]   # small file: a pixel is only drawn again when it really changed
    m=Image.new('RGB',(W,H*8)); [m.paste(Image.fromarray(fr[len(fr)*j//8].astype('uint8')),(0,j*H)) for j in range(8)]
    pal=m.quantize(255,method=Image.MEDIANCUT); pr=np.array(pal.getpalette()[:765]).reshape(-1,3); shown=None; out_f=[]
    for f in fr:
        q=np.array(Image.fromarray(f.astype('uint8')).quantize(palette=pal,dither=Image.NONE))
        if shown is None: shown=pr[q].copy(); c=q
        else: same=abs(f-shown).max(2)<=TOL; c=np.where(same,255,q); shown=np.where(same[...,None],shown,pr[q])
        g=Image.fromarray(c.astype('uint8'),'P'); g.putpalette(list(pr.flatten())+[0,0,0]); out_f.append(g)
    out_f[0].save(out,save_all=True,append_images=out_f[1:],duration=150,loop=0,optimize=False,disposal=1,transparency=255)
    g=Image.open(out); print(out,g.size,g.n_frames,g.info['duration'],os.path.getsize(out)//1024,'KB')
WH,GR=(255,255,255),(142,142,150)
make('email/marketing/agc-flow-hero-2027.gif','email/agc-hero-welcome-window.gif',(284,58,718,128),500,[([('Welcome ',WH),('aboard.',GR)],94,40)],('Every location, live in AGC Flow.',119,14.5))
make('email/marketing/agc-flow-hero-2027-phone.gif','email/agc-hero-welcome-window-phone.gif',(150,72,452,196),300,[([('Welcome',WH)],109,43),([('aboard.',GR)],153,43)],('Every location, live in AGC Flow.',184,16.5))
