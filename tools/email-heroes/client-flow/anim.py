import numpy as np,cv2,subprocess,os,shutil,sys
from PIL import Image,ImageDraw,ImageFilter
src=open('c.py').read(); exec(src[:src.index("S=Image.new('RGB',(2020")])   # im, m, SH, t, text ...
def lay(sz,*a,**k):
    L=Image.new('RGBA',sz,(255,255,255,0)); text(L,*a,**k); return L
TD=lay((2400,800),112,190,142,'Every location. One login.').resize((1200,400),Image.LANCZOS)
PH=720
TP=lay((780,PH),54,30,88,'',beside=True)
_d=ImageDraw.Draw(TP); _d.text((390,688),'Every location. One login.',font=ImageFont.truetype('w500.ttf',33),fill='#e8e8ea',anchor='ms')
SHf=SH.astype(np.float32); cm=(np.asarray(m)/255.).astype(np.float32)[...,None]
gray=SHf.mean(2,keepdims=True); OFF=34*(1-np.exp(-(gray*.8+SHf*.2)/34))
E_=[95,245,348,463,578,672,840,1087,1335,1432,1595,1715,1835,1945,2092]
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
Z=[]
for l,r in zip(E_,E_[1:]):
    z=((xx>=l)&(xx<r)&(yy>92)&(yy<258)).astype(np.float32)
    # lamps on the pillars and the ceiling stay as they are
    for a,b in ((683,712),(1460,1482)): z[(xx>a)&(xx<b)]=0
    Z.append(cv2.GaussianBlur(z,(0,0),3)[...,None]*(1-cm))
# green piping on the chair
g_=((SHf[...,1]-SHf[...,2])>22)&((SHf[...,1]-SHf[...,0])>6)&(np.asarray(m)>128)&(yy>140)&(yy<440)
pip=cv2.GaussianBlur(cv2.dilate(g_.astype(np.uint8),np.ones((5,5))).astype(np.float32),(0,0),1.2)
halo=cv2.GaussianBlur(g_.astype(np.float32),(0,0),9); halo/=halo.max()
pipoff=np.minimum(SHf,40)*np.array([.62,.66,.6],np.float32)
GR=np.array([146,198,75],np.float32)
ease=lambda v:(lambda u:u*u*(3-2*u))(min(1,max(0,v)))
w=np.stack([t]*1)[0].astype(np.float32); mm1=cm
f=w*3; lo=np.clip(f.astype(int),0,2); fr=(f-lo)[...,None]; dmm=(1-.80*w)[...,None]
def frame(lv,line,glow):
    s=SHf.copy()
    for z,a in zip(Z,lv):
        if a<1: s+= (OFF-SHf)*z*(1-a)
    # line rises on both sides and closes over the top
    y0=445-line*330; on=np.clip((yy-y0)/26,0,1)
    k=(pip*(1-on))[...,None]; s=s*(1-k)+pipoff*k
    if glow>0:
        s+=(halo*on*glow*.42)[...,None]*GR
    return s
def desk(s):
    B=[s]+[cv2.GaussianBlur(s,(0,0),r) for r in (1.5,3,6)]
    o=np.zeros_like(s)
    for i in range(3):
        q=(lo==i)[...,None]; o+=q*(B[i]*(1-fr)+B[i+1]*fr)
    o=o*dmm+np.array([6,7,8],np.float32)*(1-dmm); o=o*(1-cm)+s*1.06*cm
    o=cv2.resize(o,(1200,400),interpolation=cv2.INTER_AREA)
    I=Image.fromarray(o.clip(0,255).astype('uint8')).convert('RGBA'); I.alpha_composite(TD); return I.convert('RGB')
def phone(s):
    k=.6; P=cv2.resize(s*1.04,(int(W*k),int(H*k)),interpolation=cv2.INTER_AREA); cx=int(1087*k); c=P[:,cx-390:cx+390]; top=208; n=len(c)
    o=np.full((PH,780,3),(8,9,10),np.float32); r=np.arange(n)
    e=lambda v:np.clip(v,0,1)**2*(3-2*np.clip(v,0,1))
    fa=(e(r/40.)*e((n-r)/70.))[:,None]; cc=cm[...,0]; cc=cv2.resize(cc,(int(W*k),int(H*k)))[:,cx-390:cx+390]
    fa=np.maximum(fa,cc)[...,None]
    o[top:top+n]=c*fa+o[top:top+n]*(1-fa); I=Image.fromarray(o.clip(0,255).astype('uint8')).convert('RGBA'); I.alpha_composite(TP); return I.convert('RGB')
def run(name,fn,vis):
    d='f_'+name; shutil.rmtree(d,ignore_errors=True); os.mkdir(d)
    HO,DI,PA=1.5,1.4,.4; n=len(vis); st=4.0/n; CO=HO+DI+PA; LI=CO+4.0+.9; EN=LI+2.0; T=EN+3.0; N=int(T*10)
    last=None
    for i in range(N):
        q=i/10; dn=1-ease((q-HO)/DI); lv=[1.]*len(Z)
        for j,z in enumerate(vis): lv[z]=max(dn,ease((q-CO-j*st)/.9))
        line=dn if q<CO else ease((q-LI)/2.0)
        if q<HO+DI: line=1.0; 
        gl=0
        key=None
        if q<HO+DI:            # everything goes down together
            s=frame(lv,1,0); a=1-dn
            k=(pip*a)[...,None]; s=s*(1-k)+pipoff*k
        else:
            gl=max(0,np.sin(np.pi*min(1,max(0,(q-LI)/3.2)))) if q>LI else 0
            s=frame(lv,line,gl)
        fn(s).save(f'{d}/{i:03d}.png')
    p=d+'/pal.png'
    subprocess.run(['ffmpeg','-v','error','-y','-framerate','10','-i',d+'/%03d.png','-vf','palettegen=max_colors=250:stats_mode=full',p],check=True)
    out=f'client-flow-header-{name}.gif'
    subprocess.run(['ffmpeg','-v','error','-y','-framerate','10','-i',d+'/%03d.png','-i',p,'-lavfi','paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle','-loop','0',out],check=True)
    print(out,N,os.path.getsize(out)//1024,'KB')
run('desktop',desk,list(range(len(Z))))
run('phone',phone,[z for z,(l,r) in enumerate(zip(E_,E_[1:])) if r>450 and l<1730])
for n,(a,b) in {'desktop':(600,200),'phone':(390,360)}.items():
    idx=[0,28,40,55,70,84,92,100]; S=Image.new('RGB',(a*2+10 if n=='desktop' else a*4+30,(b+10)*(4 if n=='desktop' else 2)))
    c=2 if n=='desktop' else 4
    for k,i in enumerate(idx): S.paste(Image.open(f'f_{n}/{i:03d}.png').resize((a,b)),((k%c)*(a+10),(k//c)*(b+10)))
    S.save(f'chk_{n}.png')
