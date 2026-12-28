import cv2;cv2.setNumThreads(1)
import numpy as np,subprocess,sys
S=cv2.imread('src.png').astype(np.float32);H=W=1254;yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
CX,CY,RR=621.5,614.5,354.0
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
E3=lambda a,b,s:(lambda t:float(t*t*t*(t*(6*t-15)+10)))(np.clip((s-a)/(b-a),0,1))
r=np.hypot(xx-CX,yy-CY);disc=1-sm(RR-1,RR+1.5,r)
rg=np.random.default_rng(3);nz=lambda s:cv2.GaussianBlur(rg.random((H,W)).astype(np.float32),(0,0),s)
norm=lambda a:(a-a.mean())/a.std()
# what is under the patch: a worn loop field with a dark stitched edge
fz=norm(nz(1.3))*5+norm(nz(3.5))*3
U=S.copy();inn=np.clip((RR-3-r)/2,0,1)
base=np.stack([30+fz,29+fz,29+fz],-1)*(1-.25*sm(200,352,r))[...,None]
g=S.max(2);edge=sm(318,330,r)*disc
stitch=np.clip(S.mean(2)/110,0,1.3)[...,None]*np.array([34,34,35],np.float32)
U=U*(1-disc[...,None])+(base*(1-edge[...,None])+stitch*edge[...,None])*disc[...,None]
def thread(img,al,ang=.9,per=5.2):
    """satin stitch look: diagonal threads and a raised edge"""
    ph=(xx*np.cos(ang)+yy*np.sin(ang))*2*np.pi/per+norm(nz(2.5))*.35
    th=.80+.26*np.sin(ph);ht=cv2.GaussianBlur(al,(0,0),3.2);gy,gx=np.gradient(ht);lit=np.clip(1+(-gx-gy)*3.4,.45,1.5)
    return np.clip(img*(th*lit)[...,None],0,255)
def lay(dst,col,al,ang):
    sh=np.roll(np.roll(cv2.GaussianBlur(al,(0,0),3),4,0),3,1)*.6;dst=dst*(1-(sh*disc)[...,None])
    return dst*(1-al[...,None])+thread(col,al,ang)*al[...,None]
def png(f):
    t=cv2.imread(f,-1).astype(np.float32);return t[...,:3],t[...,3]/255
OLD=S.copy();c,a=png('old.png');OLD=lay(OLD,c,a,.9)
NEW=S.copy();c,a=png('new.png');NEW=lay(NEW,c,a,.9)
lg=cv2.resize(cv2.imread('../wt/brand/agc-mark-inverse.png')[...,:3],(312,312),interpolation=cv2.INTER_CUBIC).astype(np.float32)
la=np.zeros((H,W),np.float32);lc=np.zeros((H,W,3),np.float32);ox,oy=int(CX-156),364
la[oy:oy+312,ox:ox+312]=sm(70,120,lg.max(2));sat=lg.max(2)-lg.min(2)
q=np.where((sat>70)[...,None],np.array([75,198,146],np.float32),np.array([238,238,238],np.float32));lc[oy:oy+312,ox:ox+312]=cv2.GaussianBlur(q,(0,0),1)
NEW=lay(NEW,lc,la,-.8);OLD=lay(OLD,lc,la,-.8)
U=NEW.copy()   # the new patch is already underneath
Lc,La=png('line.png');La=La[...,None]
# back of the old patch: light hook fabric with a grey rim
hk=norm(nz(1.0))*7;gridp=6*np.sin(xx*1.05)*np.sin(yy*1.05)
BK=np.stack([126+hk+gridp,129+hk+gridp,130+hk+gridp],-1);er=sm(318,326,r);BK=BK*(1-er[...,None])+(np.array([92,96,96],np.float32)*(.75+.35*np.clip(S.max(2)/170,0,1))[...,None])*er[...,None]
D0=np.array([-.80,-.60],np.float32);D0/=np.linalg.norm(D0);u=(xx-CX)*D0[0]+(yy-CY)*D0[1];v=-(xx-CX)*D0[1]+(yy-CY)*D0[0];rho=62.
def samp(img,us):
    mx=CX+us*D0[0]-v*D0[1];my=CY+us*D0[1]+v*D0[0]
    return cv2.remap(img,mx.astype(np.float32),my.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
def peel(F,c):
    dsc=lambda us:1-sm(RR-1,RR+1.5,np.hypot(us,v))
    # flat part that still sticks
    fl=disc*(u>c);
    # shadow thrown by the roll
    s2=np.pi*rho+(u-c);top=dsc(c-s2)*(u>=c)
    x=np.clip((c-u)/rho,-1,1);inr=(u<=c)&(u>c-rho);s1=rho*(np.pi-np.arcsin(x));roll=dsc(c-s1)*inr
    low=rho*np.arcsin(np.clip(x,0,1));lowm=dsc(c-low)*inr
    F=F*(1-fl[...,None])+OLD*fl[...,None]
    cov=np.clip(top+roll,0,1);sh=cv2.GaussianBlur(np.roll(np.roll(cov,26,0),14,1),(0,0),24)*.75
    F=F*(1-sh[...,None])
    F=F*(1-lowm[...,None])+samp(OLD,c-low)*(.55+.3*np.cos(np.arcsin(np.clip(x,0,1))))[...,None]*lowm[...,None]
    F=F*(1-top[...,None])+samp(BK,c-s2)*(1.02-.10*np.clip((u-c)/300,0,1))[...,None]*top[...,None]
    li=.42+.75*np.clip(np.cos(np.arcsin(x)-.45),0,1)
    return F*(1-roll[...,None])+samp(BK,c-s1)*li[...,None]*roll[...,None]
gx,gy=1026,214;dg=np.hypot(xx-gx,yy-gy);dx,dy=np.abs(xx-gx),np.abs(yy-gy)
glow=(np.exp(-dg/34)+.8*np.exp(-dx/55-dy/1.7)+.8*np.exp(-dy/55-dx/1.7))[...,None]*np.array([55,160,255],np.float32)
big=(.5*np.exp(-dg/95)+.95*np.exp(-dx/150-dy/2.4)+.95*np.exp(-dy/150-dx/2.4)+.4*np.exp(-np.abs(dx-dy)/2.2-(dx+dy)/95))[...,None]*np.array([95,190,255],np.float32)
lime=((S[...,1]-np.maximum(S[...,0],S[...,2]))/70).clip(0,1)*(1-disc)
SEC=14;N=SEC*30;tau=2*np.pi
def scaled(k,ty):
    M=np.array([[k,0,CX*(1-k)],[0,k,CY*(1-k)+ty]],np.float32);return cv2.warpAffine(NEW,M,(W,H),flags=cv2.INTER_LINEAR),cv2.warpAffine(disc,M,(W,H))
gl2=np.clip((S[...,1]-np.maximum(S[...,0],S[...,2]))/45,0,1);gl2=cv2.GaussianBlur(gl2,(0,0),.8)
halo=cv2.GaussianBlur(gl2,(0,0),16)
def lights(F,s0):
    """the ship's lights: up at the start, down at the end; the green lines and the star never go out, so the loop closes in the dark"""
    A=E3(0,1.35,s0)*(1-E3(11.9,13.3,s0));B=E3(.15,1.55,s0)*(1-E3(12.5,13.8,s0))
    k=(.05+.95*A)*(1-disc)+B*disc;k=np.maximum(k,gl2*(.80+.20*A))
    F=F*k[...,None];q=1-min(A,1);return F+(halo*q*46)[...,None]*np.array([.35,1,.65],np.float32)
def frame(i):
    s0=i/30.;s=max(s0-.7,0);t=i/N
    if s<2.0 : F=S*(1-disc[...,None])+OLD*disc[...,None]
    elif s<6.0:
        k=np.clip((s-2.0)/3.9,0,1);k=.55*k*k*(3-2*k)+.45*k**2.2;c=-RR-4+k*(2*RR+900);F=peel(U.copy(),c)
    else: F=U.copy()
    st=s-5.35
    if st>0:
        R=RR+150*(1-np.exp(-st*2.0));w=np.exp(-((r-R)/(12+26*st))**2)*np.exp(-st*2.0)*(r>RR-4)*min(1,st/.15);F=F+w[...,None]*np.array([75,198,146],np.float32)*.7
        F=F+(lime*np.exp(-st*1.3)*min(1,st/.4)*75)[...,None]*np.array([.4,1,.7],np.float32)
    tk=E3(6.5,7.8,s)*(1-E3(11.2,12.5,s))
    if tk>0: F=F*(1-.35*tk*np.exp(-((yy-1062)/105)**4)[...,None]);F=F*(1-La*tk)+Lc*La*tk
    pu=E3(8.3,9.1,s)*(1-E3(9.2,10.8,s));F=F+glow*(.10+.10*np.sin(tau*3*t))+(glow*1.6+big)*pu
    F=F+(lime*(8+8*np.sin(tau*2*t)))[...,None]*np.array([.4,1,.7],np.float32)
    F=lights(F,s0)+glow*.25*(1-E3(0,1.35,s0)*(1-E3(11.9,13.3,s0)))
    return cv2.resize(np.clip(F,0,255).astype(np.uint8),(1080,1080),interpolation=cv2.INTER_AREA)
if len(sys.argv)>1:
    n=[cv2.resize(frame(int(float(x)*30)),(540,540),interpolation=cv2.INTER_AREA) for x in sys.argv[1].split(',')]
    cv2.imwrite('sheet.png',np.vstack([np.hstack(n[j:j+3]) for j in range(0,len(n),3)]))
else:
    from multiprocessing import Pool
    p=subprocess.Popen('ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s 1080x1080 -r 30 -i - -c:v libx264 -crf 16 -preset medium -pix_fmt yuv420p -movflags +faststart out.mp4'.split(),stdin=subprocess.PIPE)
    with Pool() as po:
        for f in po.imap(frame,range(N),4): p.stdin.write(f.tobytes())
    p.stdin.close();p.wait()
