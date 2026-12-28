import cv2;cv2.setNumThreads(1)
import numpy as np,sys,subprocess
from agc_green import agc
A=agc(cv2.imread('src.png').astype(np.float32));B=agc(cv2.imread('suits.png').astype(np.float32));H,W=A.shape[:2]
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
E3=lambda a,b,s:float((lambda t:t*t*t*(t*(6*t-15)+10))(np.clip((s-a)/(b-a),0,1)))
x0,x1,y0,y1=235,1019,489,887;w,h=x1-x0,y1-y0;SX=[0,156,314,471,628,784];R=(slice(y0,y1),slice(x0,x1))
def sky(S):
    m=np.zeros((H,W),np.float32);cv2.circle(m,(882,114),58,1,-1);m=cv2.GaussianBlur(m,(0,0),5)[...,None];S=S*(1-m)+np.array([7,7,6],np.float32)*m
    d=np.zeros((H,W),np.float32);cv2.ellipse(d,(627,150),(330,95),0,0,360,1,-1);d=cv2.GaussianBlur(d,(0,0),45)[...,None];return S*(1-.88*d)
OUT=sky(B)
def cool(S):
    '''the revealed store in cool white; the green stays green'''
    b,g,r=S[...,0],S[...,1],S[...,2];gr=np.clip((g-np.maximum(r,b)-6)/16,0,1)*(yy<510)
    pp=np.clip((g-.5*(r+b)-13)/14,0,1)*np.clip((g-r+14)/14,0,1)*(yy>600)*(yy<850)*((xx<335)|(xx>925))
    l=.35*r+.5*g+.15*b
    bx=lambda a,b_,c,d:np.clip((xx-a)/3+.5,0,1)*np.clip((b_-xx)/3+.5,0,1)*np.clip((yy-c)/3+.5,0,1)*np.clip((d-yy)/3+.5,0,1)
    ii=np.maximum(np.maximum(bx(259,427,530,858),bx(449,806,527,882)),bx(828,996,530,858))[...,None]
    # white balance: the amber light becomes neutral, slightly cool; the real shades of the materials stay
    w=np.dstack([b*1.98,g*1.17,r*.86]);wl=w@np.array([.15,.5,.35],np.float32);w=wl[...,None]*np.array([1.045,1.0,.95],np.float32)*(1-.38*ii)+w*.38*ii
    m0=np.clip(wl/255,0,1.3);t=1.42*m0**1.02;t=np.where(t>.55,.55+.33*(1-np.exp(-(t-.55)/.33)),t);C=w*(t/np.maximum(m0,1e-3))[...,None];C=np.clip(C*(.74+.22*ii),0,238);gr=gr[...,None];pp=pp[...,None]
    C=C*(1-pp)+np.clip(l*1.5,0,235)[...,None]*np.array([75,198,146],np.float32)/198*pp
    return C*(1-gr)+S*gr
e=lambda v,k:np.clip(v/k+.5,0,1)
ms=e(xx-x0,2)*e(x1-xx,2)*e(yy-y0+2,2)*e(886-yy,3)
wd=(yy-884)*.10;mf=np.clip((xx-x0+45+wd)/90,0,1)*np.clip((x1-xx+45+wd)/90,0,1)*e(yy-884,3);mf=mf*mf*(3-2*mf)
mm=np.clip(np.maximum(ms,mf*.9),0,1)[...,None];OUT=OUT*(1-mm)+cool(OUT)*mm
# the closed wall: blank panels without the star, floor as in the first picture
bl=A[R].copy();st=(slice(0,60),slice(700,784));c=bl[62:122,700:784].copy();bl[st]=c[::-1];bl[0:2]=bl[3]
fw=np.clip((yy-884)/6,0,1)[...,None]
# printed panels
sp=np.load('../floor/space.npy').astype(np.float32)[...,:3];m=cv2.resize(sp,(int(w*1.12),int(w*1.12)),interpolation=cv2.INTER_AREA);ox=(m.shape[1]-w)//2;g=m[222:222+h,ox:ox+w].copy()
t=cv2.resize(cv2.imread('wall.png',-1),(w,h),interpolation=cv2.INTER_AREA).astype(np.float32);a=t[...,3:]/255;g=g*(1-a)+t[...,:3]*a
lum=cv2.GaussianBlur(bl,(0,0),25).mean(2);se=np.clip(bl.mean(2)/np.maximum(lum,1),.15,1.05)[...,None];g=np.clip(g*1.12+6,0,255)*np.clip(lum/lum.mean(),.85,1.1)[...,None]*se
n=H-y1;ed=np.clip(np.minimum(np.arange(w),np.arange(w)[::-1])/45.,0,1)[None,:,None];ed=ed*ed*(3-2*ed)
hy,hx=np.mgrid[0:h,0:w].astype(np.float32)
dist=np.hypot((xx-627)/1.25,yy-690)
ST=(lambda p,ax,ay:(np.exp(-p/14)+.8*np.exp(-ax/60-ay/1.6)+.8*np.exp(-ay/50-ax/1.6)+.25*np.exp(-p/60))[...,None]*np.array([70,175,255],np.float32))(np.hypot(xx-997,yy-489),np.abs(xx-997),np.abs(yy-489))
hd,ur,no=[cv2.imread(k+'.png',-1).astype(np.float32) for k in('head','url','open')]
def put(F,L,k):a=L[...,3:]/255*k;return F*(1-a)+L[...,:3]*a
N=600;WR=[(.5+.62*i,2.9+.62*i) for i in range(5)]
def frame(i):
    s=i/30.
    pr=s<14                                   # printed until the store is open, blank again when it closes
    op=E3(8.2,11.7,s)*(1-E3(16.6,19.4,s))
    # wall
    P=bl.copy()
    if pr:
        for (a,b),(u,v) in zip(WR,zip(SX[:-1],SX[1:])):
            k=E3(a,b,s)
            if k<=0:continue
            e=-14+(h+28)*k;c=slice(u,v);m=np.clip((e-hy[:,c])/3+.5,0,1)[...,None]
            q=P[:,c]*(1-m)+g[:,c]*m
            if k<.999:
                d=hy[:,c]-e
                q=q*(1-.42*np.exp(-np.clip(d,0,99)/16)*(d>0))[...,None] if 1 else q
                q=q+(np.exp(-((d+5)/5.)**2)*46)[...,None]
            P[:,c]=q
    F=OUT.copy()
    ko=E3(12.2,13.7,s)
    dec=no[...,3:]/255*(np.clip((255+185*ko-xx)/8+.5,0,1)[...,None])*.86 if ko>0 else 0
    base=OUT*(1-dec)+no[...,:3]*dec
    if ko>0:F=base.copy()
    # store light grows from the middle outwards
    if op>0:
        T=np.clip((s-8.7-dist/330.)/2.4,0,1);T=T*T*(3-2*T);li=.07+.93*T
        if s>16:li=1-(.93*E3(16.8,19.2,s))*np.ones_like(li)
        cl=np.clip(np.minimum(np.minimum(xx-x0+8,x1+8-xx),yy-y0+10)/10,0,1)*(yy>480)
        inn=(cl*(yy<888))[...,None];F=F*(1-inn)+base*li[...,None]*inn
    else:li=np.full((H,W),.07,np.float32)
    # floor: closed wall floor <-> lit store floor
    fl=E3(8.8,12.0,s) if s<16 else 1-E3(16.8,19.4,s)
    F=F*(1-fw*(1-fl))+A*fw*(1-fl)
    # panels slide into the sides
    k=op*(w/2);L=hx<w/2;mx=np.where(L,hx+k,hx-k).astype(np.float32);ok=np.where(L,mx<w/2,mx>=w/2).astype(np.float32)
    D=cv2.remap(P,mx,hy,cv2.INTER_LINEAR)
    if op>0:
        e=np.where(L,w/2-mx,mx-w/2);D=D+(np.exp(-(np.clip(e,0,99)/2.)**2)*60*min(1,op*30))[...,None]
        sh=np.exp(-np.clip(np.where(L,w/2-k-hx,k-(hx-w/2)),-99,0)/-26);bh=F[R]*(1-.45*np.exp(np.minimum(0,-np.abs(np.where(L,hx-(w/2-k),(w/2+k)-hx))/24))*(1-ok))[...,None]
        F[R]=bh*(1-ok[...,None])+D*ok[...,None]
    else:F[R]=D
    # soft reflection of the printed wall
    pg=(D*ok[...,None])[::-1]
    r=cv2.GaussianBlur(pg,(0,0),sigmaX=5,sigmaY=22);q=min(h,n);f=np.linspace(.34,0,q)[:,None,None];b0=cv2.GaussianBlur(bl[::-1],(0,0),sigmaX=5,sigmaY=22)
    F[y1:y1+q,x0:x1]+=np.clip(r[:q]-b0[:q]*(1 if op<=0 else 1-op),-6,255)*f*ed*(1 if pr else .0)
    # star
    pu=E3(5.9,6.7,s)*(1-E3(6.9,8.3,s));F=F+ST*((.32+.05*np.sin(2*np.pi*3*s/20))*(1-min(1,op*6))+pu)
    z=1+.11*E3(10.8,15.8,s)*(1-E3(16.0,19.7,s))
    if z>1.0001:
        M=cv2.getRotationMatrix2D((627,700),0,z);F=cv2.warpAffine(F,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    k1=E3(3.6,4.8,s)*(1-E3(12.2,13.3,s));k2=E3(13.6,14.7,s)*(1-E3(17.4,18.5,s))
    if k1>0:F=put(F,hd,k1)
    if k2>0:F=put(F,ur,k2)
    F=F+np.random.default_rng(i).normal(0,.8,(H,W,1))
    return cv2.resize(np.clip(F,0,255).astype(np.uint8),(1080,1080),interpolation=cv2.INTER_AREA)
if __name__=='__main__':
  if len(sys.argv)>1:
    n=[cv2.resize(frame(int(float(x)*30)),(620,620),interpolation=cv2.INTER_AREA) for x in sys.argv[1].split(',')];cv2.imwrite('sheet.png',np.vstack([np.hstack(n[j:j+3]) for j in range(0,len(n),3)]))
  else:
    from multiprocessing import Pool
    p=subprocess.Popen('ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s 1080x1080 -r 30 -i - -c:v libx264 -crf 19 -preset veryfast -pix_fmt yuv420p -movflags +faststart out.mp4'.split(),stdin=subprocess.PIPE)
    with Pool() as po:
        for f in po.imap(frame,range(N),4): p.stdin.write(f.tobytes())
    p.stdin.close();p.wait()
