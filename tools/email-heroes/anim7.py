# Mission complete: engine lights, burns bright, slowly shuts down; after that a tiny puff of smoke keeps coming out of the bottom (Chris, Dec 24). 24 s, then it starts again softly.
from gifenc import enc
import numpy as np,os,glob,subprocess
from PIL import Image
from anim import C,SP,K,X,Y,ss
rd=lambda p:np.asarray(Image.open(p).convert('RGB').resize((1200,400),Image.LANCZOS)).astype(np.float32)
ON,OFF=rd('../hero7/still2x.png'),rd('off.png');_,(cx,cy),D,_,_=C[7]
dx,dy=X-cx,Y-cy;r=np.hypot(dx,dy);fade=np.clip(1-r/196,0,1)**1.5
def ray(a,L,wd):
    c,s=np.cos(a),np.sin(a);u=np.abs(dx*c+dy*s);v=np.abs(-dx*s+dy*c);return np.exp(-(v/(wd*np.clip(1-u/L,.02,1)))**2)*np.clip(1-u/L,0,1)**1.3
def layer(k): return ray(0,85+120*k,3)+ray(np.pi/2,85+120*k,3)+.6*ray(np.pi/4,55+70*k,2.2)+.6*ray(-np.pi/4,55+70*k,2.2)+1.1*np.exp(-(r/21)**2)+.55*np.exp(-(r/60)**2)
M=[]
for x,y,q,p,g in D:
    d=np.hypot(X-x*K,Y-y*K);q*=K;M.append((np.clip((q+2.5-d)/4,0,1),np.exp(-(np.maximum(d-q,0)/9)**2)*(d>q-2),p,g))
# a little smoke right after the flame dies: a few soft puffs leave the nozzle, curl up and thin out
import cv2
_r=np.random.default_rng(4);nz=lambda g:cv2.GaussianBlur(_r.normal(size=(900,1300)).astype(np.float32),(0,0),g)
def unit(a): a=a-a.mean();return a/a.std()
TX=unit(unit(nz(11))+.55*unit(nz(5)));WX,WY=unit(nz(16)),unit(nz(16))
TE=24.0
puffs=[(3.9+j*.05+_r.uniform(0,.04),_r.uniform(-1,1),_r.uniform(.8,1.2),_r.uniform(.6,1.),1.) for j in range(30)]
# steady: a tiny puff about every .28 s, right through to the restart
puffs+=[(t0+_r.uniform(-.05,.05),_r.uniform(-1,1),_r.uniform(.7,1.05),_r.uniform(.55,.95),.62) for t0 in np.arange(5.6,TE-.02,.28)]
def look(a,sx,sy): return cv2.remap(a,(X+50+sx).astype(np.float32),(Y+sy).astype(np.float32),cv2.INTER_LINEAR)
def smoke(F,T):
    w_=2*np.pi*T/TE;cs,sn=np.cos(w_),np.sin(w_)
    x_=X+7*look(WX,40*cs,200+60*sn);y_=Y+7*look(WY,40*sn,200+60*cs);A=np.zeros((400,1200),np.float32)
    for t0,sd,sp,w,z in puffs:
        for u in (T-t0,T+TE-t0):
            if 0<u<2.9:
                v=u/2.9;x=cx+sd*(4+20*u**.8)*z;y=cy-2+13*(1-np.exp(-2.5*u))-13*sp*max(0,u-.5)**1.3;rr=(4+8.5*u**.8)*z
                A+=w*(1 if z==1 else .9)*np.exp(-((x_-x)**2+(y_-y)**2)/(rr*rr))*float(ss(u/.35)*(1-ss((v-.25)/.75)))*(9/(rr+5))
    A=A*np.clip(.75+.42*look(TX,55*sn,180+70*cs),.08,1.6)
    if T<1: A=A*float(1-ss(T/.7))          # the flame lights and blows the last puff away
    A=(.72*(1-np.exp(-A*.85)))[...,None];return F*(1-A)+np.array([188,190,193],np.float32)*A
N=240;os.makedirs('f7',exist_ok=True);[os.remove(f) for f in glob.glob('f7/*')];log=[]
for i in range(N):
    T=i/10;e=ss(T/.8)*(1-ss((T-.9)/3.6));q=ss(T/.8)*(1-ss((T-7.3)/1.2));log.append(round(float(e),2))
    t=(i/80*2)%1;G=np.zeros((400,1200),np.float32);H=G.copy()
    for m,h,p,g in M:
        z=np.cos(np.pi*(((t-p+.5)%1)-.5))**4;G+=q*m*(-.28+(.28+g)*z);H+=q*h*z*g*16
    on=ss(min(1,e/.55));F=OFF+(ON-OFF)*on
    F=F*(1+G[...,None])+H[...,None]*np.array([.62,.85,.12],np.float32)
    up=max(0,(e-.3)/.7)
    if up>0:
        L=np.clip(layer(up)*up*fade*1.25,0,1)[...,None];F=255-(255-F)*(1-L*np.array([255,214,120],np.float32)/255)
    F=smoke(F,T)
    for x,y,p in SP[7]:
        z=np.cos(np.pi*(((t-p+.5)%1)-.5))**8;d2=(X-x*K)**2+(Y-y*K)**2
        L=np.clip(q*z*(np.exp(-d2/3.5)+.3*np.exp(-d2/30)),0,1)[...,None];F=255-(255-F)*(1-L*np.array([255,214,120],np.float32)/255)
    Image.fromarray(np.clip(F+.5,0,255).astype('uint8')).save(f'f7/{i:03d}.png',compress_level=1)
out='../hero7/steady.gif'
enc('f7',out,'0')
# first picture = engine OFF (old Outlook shows only that one); shown for 0.02 s everywhere else
b=bytearray(open(out,'rb').read());k=b.find(b'\x21\xf9\x04');b[k+4:k+6]=(2).to_bytes(2,'little');open(out,'wb').write(b)
print(os.path.getsize(out),log[:6])
W=Image.new('RGB',(1200,1080));g=Image.open(out);W.paste(g.convert('RGB'),(0,0))
for j,i in enumerate((12,46,120,200)):
    g.seek(i);W.paste(g.convert('RGB').crop((580,50,1200,400)).resize((595,336)),((j%2)*600,404+(j//2)*338))
W.save('s7.png')
