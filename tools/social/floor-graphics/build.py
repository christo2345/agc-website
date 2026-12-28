import cv2;cv2.setNumThreads(1)
import numpy as np,sys,subprocess
from agc_green import agc
S=cv2.imread('src.png').astype(np.float32);H,W=S.shape[:2];yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
E3=lambda a,b,s:float((lambda t:t*t*t*(t*(6*t-15)+10))(np.clip((s-a)/(b-a),0,1)))
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
G=np.array([75,198,146],np.float32)
# decal shapes: arrows from the picture, the round one drawn new
g=((S[...,1]-S[...,0]>70)&(yy>668)&(xx>380)&(xx<870)&~((yy>970))).astype(np.uint8)
def soft(m):return cv2.GaussianBlur(m.astype(np.float32),(0,0),.9)
cx,cy,rx,ry=625,1098,235,118
R=[(970,1220,np.clip((1-np.hypot((xx-cx)/rx,(yy-cy)/ry))*ry+.5,0,1))]+[(a,b,soft(g*((yy>=a)&(yy<b)))) for a,b in((818,970),(720,818),(668,720))]
# clean floor under them: the light around each decal flows in smoothly, plus brushed grain
rng=np.random.default_rng(3);dec=np.zeros((H,W),np.float32)
for y0,y1,m in R: dec=np.maximum(dec,(m>.02).astype(np.float32))
hole=cv2.dilate(dec,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(19,19)));h4=(cv2.resize(hole,(W//2,H//2),interpolation=cv2.INTER_AREA)>.01)
ok=1-hole;lo=cv2.GaussianBlur(S*ok[...,None],(0,0),7)/np.maximum(cv2.GaussianBlur(ok,(0,0),7),1e-3)[...,None]
z=cv2.resize(lo,(W//2,H//2),interpolation=cv2.INTER_AREA);z[h4]=np.array([34,38,40],np.float32);yi,xi=np.where(h4);y0,y1,x0,x1=yi.min()-2,yi.max()+3,xi.min()-2,xi.max()+3
Z=z[y0:y1,x0:x1].copy();mk=h4[y0:y1,x0:x1]
for _ in range(9000):
    n=(np.roll(Z,1,0)+np.roll(Z,-1,0)+np.roll(Z,1,1)+np.roll(Z,-1,1))/4;Z[mk]=n[mk]
z[y0:y1,x0:x1]=Z;fill=cv2.resize(z,(W,H),interpolation=cv2.INTER_CUBIC)
ref=(S-cv2.GaussianBlur(S,(0,0),7))[900:1200,300:380].mean(2)
nz=cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype(np.float32),(0,0),sigmaX=6,sigmaY=.7);nz2=cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype(np.float32),(0,0),sigmaX=14,sigmaY=3)
nz=(nz/nz.std()*.8+nz2/nz2.std()*.6)*ref.std()*.27
fe=np.clip(cv2.GaussianBlur(cv2.dilate(dec,np.ones((9,9),np.uint8)),(0,0),2.2)*1.25,0,1)[...,None]
base=S*(1-fe)+(fill+nz[...,None])*fe
base=agc(base) if True else base
# vinyl: flat green that takes a little of the floor light
lum=cv2.GaussianBlur(base,(0,0),16).mean(2);sheen=np.clip(.90+lum/420,.90,1.0)[...,None]
vin=np.clip(G*sheen+rng.normal(0,1.3,(H,W,1)),0,255).astype(np.float32)
w=cv2.imread('way.png',-1);q=np.float32([[0,0],[800,0],[800,800],[0,800]]);far,near=rx*.86,rx*1.10
M=cv2.getPerspectiveTransform(q,np.float32([[cx-far,cy-ry],[cx+far,cy-ry],[cx+near,cy+ry],[cx-near,cy+ry]]))
wa=cv2.warpPerspective(w[...,3].astype(np.float32)/255,M,(W,H),flags=cv2.INTER_AREA)[...,None];vin=vin*(1-wa)+np.array([14,15,14],np.float32)*wa
hd,ur=[cv2.imread(k+'.png',-1).astype(np.float32) for k in('head','url')]
gx,gy=755,457;dg=np.hypot(xx-gx,yy-gy);dx,dy=np.abs(xx-gx),np.abs(yy-gy)
glow=(np.exp(-dg/26)+.7*np.exp(-dx/45-dy/1.6)+.7*np.exp(-dy/45-dx/1.6))[...,None]*np.array([55,160,255],np.float32)
big=(.45*np.exp(-dg/75)+.9*np.exp(-dx/125-dy/2.1)+.9*np.exp(-dy/125-dx/2.1)+.4*np.exp(-np.abs(dx-dy)/2-(dx+dy)/75))[...,None]*np.array([95,190,255],np.float32)
SEC=20;N=SEC*30;T=[(.5,2.0),(1.7,3.0),(2.7,3.8),(3.5,4.5)]
SP=np.load('space.npy').astype(np.float32)
# the door: two halves slide apart inside the green ring
DX,DY,DR=627.,539.,134.
hole=np.clip(DR-np.hypot(xx-DX,yy-DY)+.5,0,1)*np.clip(656.5-yy,0,1)
hub=np.clip(54-np.hypot(xx-627,yy-534)+.5,0,1)
VX,VY=627.,539.
HN=np.load('hands.npy').astype(np.float32);HL,HR=HN.copy(),HN.copy();HL[:,627:]=0;HR[:,:627]=0
def pre(x):return np.dstack([x[...,:3]*x[...,3:]/255,x[...,3]/255])
HL,HR=pre(HL),pre(HR)
def star(x0,y0):
    p=np.hypot(xx-x0,yy-y0);ax,ay=np.abs(xx-x0),np.abs(yy-y0)
    return (np.exp(-p/24)+.45*np.exp(-p/85)+.9*np.exp(-ax/130-ay/2.2)+.9*np.exp(-ay/130-ax/2.2)+.4*np.exp(-np.abs(ax-ay)/2-(ax+ay)/75))[...,None]*np.array([80,180,255],np.float32)
ST=star(640.,604.)
def space(s):
    '''the view outside: calm until the jump, then it floats'''
    j=E3(11.6,14.6,s);X=SP
    pu=E3(15.4,16.3,s)*(1-E3(16.4,18.0,s))
    if s>14: X=X+ST*(.16*E3(14.0,15.4,s)+pu)
    if j<=0:return X
    q=s-11.6;M=cv2.getRotationMatrix2D((627,627),j*1.6*np.sin(q*.75),1+.10*j);M[1,2]+=j*(26*np.sin(q*.62)-22)-115*np.exp(-((s-13.7)/1.05)**2)*E3(11.6,12.8,s);M[0,2]+=j*10*np.sin(q*.5)
    return cv2.warpAffine(X,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
def hands(F,s):
    '''he dives: both arms sweep in from the sides, reach forward together, then float'''
    for im,sg,dl in((HL,-1,0.),(HR,1,.10)):
        u=E3(12.0+dl,14.2+dl,s)
        if u<=0:continue
        q=s-12.0+dl*3;v=1-u;re=np.exp(-((s-14.15-dl)/.75)**2);fl=E3(14.0,16.0,s)
        sc=1.12+.40*v-.04*re;M=cv2.getRotationMatrix2D((627+sg*627,1254),-sg*(58*v)+sg*(-3.5*re+1.5*fl*np.sin(q*1.05+.6*sg)),sc)
        M[0,2]+=sg*(700*v+42)-sg*16*re+5*fl*np.sin(q*.9+sg);M[1,2]+=70*v+84-40*re+11*fl*np.sin(q*1.2+.8*sg)
        L=cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_LINEAR);F=F*(1-L[...,3:])+L[...,:3]
    return F
def door(F,op,ro):
    """returns the corridor with the door moved, and how much of the opening is free"""
    x0,x1,y0,y1=480,775,395,662;sl=(slice(y0,y1),slice(x0,x1));src=F.copy()
    if ro>0:
        M=cv2.getRotationMatrix2D((627,534),-90*ro,1);q=cv2.warpAffine(src,M,(W,H),flags=cv2.INTER_LINEAR);h=hub[...,None];src=src*(1-h)+q*h
    if op<=0:
        F[sl]=(src*hole[...,None]+F*(1-hole[...,None]))[sl];return F,np.zeros((H,W),np.float32)
    k=op*138;xs=np.where(xx<DX,xx+k,xx-k);solid=np.where(xx<DX,xx+k<DX,xx-k>DX).astype(np.float32)
    D=cv2.remap(src,xs.astype(np.float32),yy,cv2.INTER_LINEAR);e=np.abs(xx-DX)-k
    D=D+(np.exp(-(e/1.6)**2)*70*(e>-1))[...,None];D=D*(1-(.45*np.exp(-np.clip(DR-np.hypot(xx-DX,yy-DY),0,99)/10)*op)[...,None])
    m=(hole*solid)[...,None];free=hole*(1-solid)
    F=F*(1-hole[...,None])+D*m;return F,free
spill=np.exp(-((xx-DX)/(70+.55*np.clip(yy-655,0,900)))**2)*np.exp(-np.clip(yy-656,0,900)/210)*(yy>655)
def walk(F,free,d,s,amt):
    """step forward through a real box-shaped corridor, not a zoom"""
    bx=amt*5*np.sin(s*2*np.pi*.8);by=amt*4*np.abs(np.sin(s*2*np.pi*.8));u=xx-VX-bx;v=yy-VY-by
    z=np.minimum(1-d,np.minimum(250/np.maximum(np.abs(u),1e-3),np.where(v>0,120/np.maximum(v,1e-3),168/np.maximum(-v,1e-3))))
    k=z/(z+d);mx=(VX+u*k).astype(np.float32);my=(VY+v*k).astype(np.float32)
    return cv2.remap(F,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE),cv2.remap(free,mx,my,cv2.INTER_LINEAR)
def put(F,L,k):
    a=L[...,3:]/255*k;return F*(1-a)+L[...,:3]*a
def frame(i):
    s=i/30.;t=i/N;F=base.copy();end=E3(18.4,19.8,s)
    op=E3(5.0,7.4,s) if s<16 else 0;ro=E3(4.2,5.3,s) if s<16 else 0
    F=F+(spill*op)[...,None]*np.array([30,44,36],np.float32)*(.35+F.mean(2,keepdims=True)/90)
    for (y0,y1,m),(a,b) in zip(R,T):
        k=E3(a,b,s)
        if k<=0 or s>16: continue
        e=y1+12-(y1-y0+24)*k;v=sm(e-7,e+7,yy)*m
        ed=np.exp(-((yy-e)/3.2)**2)*m*(k<.999);sh=np.exp(-np.clip(e-yy,0,99)/9)*(yy<e)*cv2.GaussianBlur(m,(0,0),3)*.35*(k<.999)
        F=F*(1-sh[...,None]);F=F*(1-v[...,None])+vin*v[...,None];F=F+(ed*70)[...,None]
    F,free=door(F,op,ro)
    pu=E3(6.2,7.0,s)*(1-E3(7.1,8.5,s));F=F+(glow*(.10+.10*np.sin(2*np.pi*3*t))+(glow*1.4+big)*pu)
    d=.915*E3(7.9,13.2,s) if s<16 else 0
    if d>0:F,free=walk(F,free,d,s-7.9,E3(7.9,9.2,s)*(1-E3(11.6,13.0,s)))
    a=np.clip(free,0,1)[...,None];F=F*(1-a)+(space(s) if s>4.9 else SP)*a
    if s>=13.3:F=space(s)
    if 11.9<s<19.3:F=hands(F,s)
    u=E3(14.3,15.4,s)*(1-E3(18.3,19.0,s))
    if u>0:F=put(F,ur,u)
    if end>0:
        dn=E3(18.5,19.2,s);F=F*(1-dn);F=F+base*E3(19.0,19.95,s)
    h=E3(3.6,4.7,s)*(1-E3(7.8,8.9,s))
    if h>0:F=put(F,hd,h)
    F=F+np.random.default_rng(i).normal(0,.8,(H,W,1))
    return cv2.resize(np.clip(F,0,255).astype(np.uint8),(1080,1080),interpolation=cv2.INTER_AREA)
if len(sys.argv)>1:
    n=[cv2.resize(frame(int(float(x)*30)),(560,560),interpolation=cv2.INTER_AREA) for x in sys.argv[1].split(',')];cv2.imwrite('sheet.png',np.vstack([np.hstack(n[j:j+3]) for j in range(0,len(n),3)]))
else:
    from multiprocessing import Pool
    p=subprocess.Popen('ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s 1080x1080 -r 30 -i - -c:v libx264 -crf 20 -preset veryfast -pix_fmt yuv420p -movflags +faststart out.mp4'.split(),stdin=subprocess.PIPE)
    with Pool() as po:
        for f in po.imap(frame,range(N),4): p.stdin.write(f.tobytes())
    p.stdin.close();p.wait()
