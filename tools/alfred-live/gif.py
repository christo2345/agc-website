import glob,os,subprocess
import numpy as np
from PIL import Image,ImageOps
F=sorted(glob.glob('fr/*.png')); BG=(11,12,14); TH=9; G='/tmp/gs/package/vendor/source/gifsicle-1.93/src/gifsicle'
def make(name,box,w,fade,colors,lossy):
    ims=[]
    for f in F:
        i=ImageOps.mirror(Image.open(f).convert('RGBA')); b=Image.new('RGBA',i.size,BG+(255,)); b.alpha_composite(i); b=b.convert('RGB').crop(box); h=round(w*b.height/b.width); b=b.resize((w,h),Image.LANCZOS)
        if fade:
            a=np.asarray(b).astype(float); y=np.linspace(0,1,h)[:,None,None]; m=np.clip((1-y)/fade,0,1); m=m*m*(3-2*m); a=a*m+np.array(BG)*(1-m); b=Image.fromarray(a.round().astype('uint8'))
        ims.append(b)
    prev=np.asarray(ims[0]).astype(int); st=[ims[0]]
    for i in ims[1:]:
        a=np.asarray(i).astype(int); keep=np.abs(a-prev).max(2)<=TH; a=np.where(keep[...,None],prev,a); prev=a; st.append(Image.fromarray(a.astype('uint8')))
    ims=st; hh=int(h*.55 if not fade else h*.7)
    s=Image.new('RGB',(w*4,h*2)); 
    for k in range(8): s.paste(ims[k*len(ims)//8] if k<2 else ims[k*len(ims)//8].crop((0,0,w,hh)),(k%4*w,k//4*h))
    s.putpixel((0,0),BG); pal=s.quantize(colors-1,method=Image.Quantize.MEDIANCUT,dither=0)
    p=pal.getpalette()[:3*(colors-1)]; p=[c for k in range(0,len(p),3) for c in (list(BG) if max(abs(p[k+j]-BG[j]) for j in range(3))<=5 else p[k:k+3])]+list(BG); P=Image.new('P',(1,1)); P.putpalette(p+[0]*(768-len(p)))
    q=[i.quantize(palette=P,dither=Image.Dither.NONE) for i in ims]
    q[0].save('raw.gif',save_all=True,append_images=q[1:],duration=80,loop=0,disposal=1,optimize=False)
    subprocess.run([G,'-O3',f'--lossy={lossy}','raw.gif','-o',name],check=True); g=Image.open(name); mx=0
    for f in (0,60,120,174):
        g.seek(f); z=np.asarray(g.convert('RGB')).astype(int); mx=max(mx,np.abs(z[:h//2,:6]-np.array(BG)).max(),np.abs(z[:h//2,-6:]-np.array(BG)).max(),np.abs(z[:3]-np.array(BG)).max())
    print('edge off by',mx,name,(w,h),os.path.getsize(name)//1024,'KB'); return ims
d=np.abs(np.asarray(Image.open(F[0]).convert('RGB')).astype(int)-np.asarray(Image.open(F[-1]).convert('RGB')).astype(int)); d2=np.abs(np.asarray(Image.open(F[80]).convert('RGB')).astype(int)-np.asarray(Image.open(F[81]).convert('RGB')).astype(int)); print('loop seam',d.mean().round(3),'normal step',d2.mean().round(3))
make('agc-alfred-live.gif',(50,60,990,1035),540,0,200,60)
make('agc-alfred-live-phone.gif',(50,60,990,900),430,.2,180,60)
