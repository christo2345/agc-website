"""Spinning AGC mark for web pages: same look as the approved email logo (agc-logo-spin-3d.gif), sharp and smooth.
Half a turn is rendered (the mark is mirror symmetric), so the loop is seamless and the file stays small."""
import sys,math,numpy as np
from PIL import Image,ImageFilter
out=sys.argv[1]; SZ=int(sys.argv[2]); FR=int(sys.argv[3]); TURN=7200; DEPTH=0.16
face=Image.open('face.png').convert('RGBA'); face=face.crop(face.getbbox())
SS=4; C=SZ*SS; H=int(C*0.955); W=int(face.width*H/face.height)
# symmetric face so the half-turn loop has no jump
f=np.asarray(face.resize((W,H),Image.LANCZOS)).astype(np.float32); f=(f+f[:,::-1])/2
F=Image.fromarray(f.astype('uint8'),'RGBA')
bl=np.asarray(F.filter(ImageFilter.GaussianBlur(W*.03))).astype(np.float32); green=bl[...,1]>bl[...,0]+25
D=DEPTH*W; alpha=f[...,3]>128
def side(l):
    s=np.zeros_like(f); s[...,:3]=np.where(green[...,None],np.array([104,148,44]),np.array([214,215,218]))*l; s[...,3]=alpha*255
    return Image.fromarray(np.clip(s,0,255).astype('uint8'),'RGBA')
frames=[]
for i in range(FR):
    th=math.pi*i/FR; c,s=math.cos(th),math.sin(th); cw=max(1,round(abs(c)*W)); N=max(2,int(abs(s)*D)+3)
    cv=Image.new('RGBA',(C,C),(0,0,0,0)); zs=sorted([-D/2+D*k/(N-1) for k in range(N)],key=lambda z:z*c)
    if abs(c)<1e-6: zs=zs
    sl=side(.70+.30*abs(s)).resize((cw,H),Image.BOX); q=np.asarray(sl).copy(); lim=min(127,127*(cw/W)/.25); q[...,3]=np.where(q[...,3]>lim,255,0); L=.70+.30*abs(s); w=q[...,0]>(140-25*(1-min(1,cw/W/.25)))*L; q[...,:3]=np.where(w[...,None],np.array([214,215,218])*L,np.array([104,148,44])*L).astype('uint8'); sl=Image.fromarray(q,'RGBA')
    for z in zs[:-1]: cv.alpha_composite(sl,(round(C/2-cw/2+z*s),(C-H)//2))
    fr=F.resize((cw,H),Image.LANCZOS); a=np.asarray(fr).astype(np.float32); a[...,:3]*=.80+.20*abs(c)
    if abs(c)>.02: cv.alpha_composite(Image.fromarray(a.astype('uint8'),'RGBA'),(round(C/2-cw/2+zs[-1]*s),(C-H)//2))
    frames.append(cv.resize((SZ,SZ),Image.LANCZOS))
frames[0].save(out,save_all=True,append_images=frames[1:],duration=round(TURN/2/FR),loop=0,quality=82,method=6,alpha_quality=90)
frames[0].save(out.replace('.webp','-still.webp'),quality=92,method=6)
im=Image.new('RGB',(8*SZ,SZ),(20,20,24))
for j in range(8): x=frames[j*FR//8]; im.paste(x,(j*SZ,0),x)
im.save('/tmp/web.png')
