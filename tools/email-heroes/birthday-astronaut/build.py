# Birthday header: art src.png (2172x724). Layers: moon scene, floating astronaut + balloons, confetti, stars.
import cv2,numpy as np,base64,subprocess,os,shutil,sys
from playwright.sync_api import sync_playwright
CARD=np.float32([14,12,11]);N=72;TAU=2*np.pi
s8=cv2.imread('src.png');S=s8.astype(np.float32);h,w=S.shape[:2]
ss=lambda v:np.clip(v,0,1)**2*(3-2*np.clip(v,0,1))
YY,XX=np.mgrid[0:h,0:w].astype(np.float32)
P=lambda pts,ox=1700:np.array([(ox+x/2,y/2) for x,y in pts],np.int32)
A=np.zeros((h,w),np.uint8)
body=[(80,55),(545,40),(545,190),(535,340),(440,415),(400,500),(520,470),(560,400),(700,395),(750,445),(752,480),(735,590),(775,680),(795,850),(790,985),(700,975),(695,920),(715,850),(690,770),(650,800),(650,860),(600,1020),(545,1150),(462,1225),(443,1258),(434,1292),(410,1307),(377,1292),(371,1272),(390,1238),(420,1130),(470,1010),(420,1050),(384,1125),(380,1150),(348,1187),(328,1214),(274,1202),(271,1178),(290,1152),(316,1120),(315,1010),(350,880),(440,775),(465,705),(370,715),(325,600),(328,520),(290,440),(200,370),(80,340)]
cv2.fillPoly(A,[P(body)],1)
CF=[(1733,253,42,34),(1795,337,36,38),(1808,482,34,32),(2106,340,38,38),(2016,540,42,36)]
K=np.zeros((h,w),np.uint8)
for x,y,a,b in CF:K[y:y+b,x:x+a]=1
lum=S.max(2)
moonc=(1186.9,1256.3);R0=941.7
sky=(np.hypot(XX-moonc[0],YY-moonc[1])>R0+4)
OR=[(1209,128,36),(2130,90,36),(2155,260,38)]
orb=np.zeros((h,w),bool)
for x,y,r in OR:orb|=np.hypot(XX-x,YY-y)<r
sw=np.zeros((h,w),np.uint8);cv2.fillPoly(sw,[np.array([(0,536),(60,570),(130,603),(210,633),(300,655),(380,654),(470,657),(620,668),(780,688),(960,723),(0,723)])],1)
loc=lum-cv2.GaussianBlur(cv2.medianBlur(s8,21),(0,0),2).max(2)
st=(sky&~orb&(sw==0)&(A==0)&(K==0)&(loc>25)).astype(np.uint8)
n,lab,stat,cen=cv2.connectedComponentsWithStats(cv2.dilate(st,np.ones((5,5))))
keep=[i for i in range(1,n) if stat[i,4]<260 and max(stat[i,2],stat[i,3])<20 and np.hypot(cen[i][0]-moonc[0],cen[i][1]-moonc[1])>R0+30]
print(len(keep),'stars');m=np.isin(lab,keep).astype(np.uint8)
hole=cv2.dilate(A,np.ones((7,7)))|K|m
BG=cv2.inpaint(cv2.resize(s8,None,fx=1,fy=1),hole,4,cv2.INPAINT_TELEA).astype(np.float32)
far=(A>0)&(np.hypot(XX-moonc[0],YY-moonc[1])>R0+75);BG[far]=np.minimum(BG[far],4)
# moon edge behind the boots: real texture turned in from further left along the rim
MR=cv2.getRotationMatrix2D(moonc,-9.5,1);MR[0,2]-=4.5;MR[1,2]+=3.5;TX=cv2.warpAffine(BG,MR,(w,h),flags=cv2.INTER_CUBIC)
near_=cv2.GaussianBlur(cv2.dilate(A,np.ones((9,9))).astype(np.float32),(0,0),1.5)*(np.hypot(XX-moonc[0],YY-moonc[1])<R0+75)*(YY>470)
BG=BG*(1-near_[...,None])+TX*near_[...,None]*np.float32(.8)
STAR=np.clip(S-BG,0,None)*m[...,None]
R=np.random.default_rng(5);ph=R.random(n)*TAU;cy=R.integers(1,3,n)
al=cv2.GaussianBlur(A.astype(np.float32),(0,0),1.0)
# sparkle taken off the astronaut layer, redrawn live
gx,gy=1925,65
lift=lambda a:a+(CARD-4)*np.clip(1-a/60,0,1)
d0=np.hypot(XX-moonc[0],YY-moonc[1]);ang=np.degrees(np.arctan2(XX-moonc[0],moonc[1]-YY))
rim=np.exp(-((d0-R0)/5)**2)*1.0+np.exp(-np.clip(d0-R0,0,None)/26)*.45*(d0>R0-3);rim*=(sw==0)
def frame(i,stars=True):
    t=i/N;a=BG.copy()
    q=np.exp(-((ang-(-52+104*t))/9)**2)*ss(t/.12)*ss((1-t)/.12)
    a+=(rim*q*150)[...,None]*np.float32([.55,1,.75])
    for j,(x,y,r) in enumerate(OR):
        if not stars and j==0:a=np.where((np.hypot(XX-x,YY-y)<r+6)[...,None],np.minimum(a,4),a);continue
        a+=(ss((r+4-np.hypot(XX-x,YY-y))/10)*(.5+.5*np.sin(TAU*t+j*2.1)))[...,None]*BG*.8
    if stars:a+=STAR*(.62+.5*np.sin(TAU*cy[lab]*t+ph[lab]))[...,None]
    # confetti drifts and turns
    for j,(x,y,cw,ch) in enumerate(CF):
        c=np.clip(S[y:y+ch,x:x+cw]-6,0,None);dy=9*np.sin(TAU*t+j*1.3);dx=5*np.cos(TAU*t+j*2.2);rot=16*np.sin(TAU*t+j*1.9)
        M=cv2.getRotationMatrix2D((cw/2,ch/2),rot,1);M[0,2]+=x+dx;M[1,2]+=y+dy
        a=np.maximum(a,cv2.warpAffine(c,M,(w,h),flags=cv2.INTER_CUBIC))
    # astronaut floats: up and down, gentle sway around the hand
    ddx=15*np.sin(TAU*t);dy=-4+15*np.cos(TAU*t)+4*np.sin(2*TAU*t);rot=2.8*np.sin(TAU*t+.8)
    M=cv2.getRotationMatrix2D((1960,330),rot,1);M[0,2]+=ddx;M[1,2]+=dy
    L=cv2.warpAffine(S,M,(w,h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);Q=cv2.warpAffine(al,M,(w,h),flags=cv2.INTER_LINEAR)[...,None]
    a=a*(1-Q)+np.clip(L,0,255)*Q
    X,Y=M@np.array([gx,gy,1]);p=(.5+.5*np.sin(TAU*2*t))**1.5;dx,dy=XX-X,YY-Y;d=np.hypot(dx,dy)
    ray=np.exp(-np.abs(dy)/1.8)*np.exp(-np.abs(dx)/(14+24*p))+np.exp(-np.abs(dx)/1.8)*np.exp(-np.abs(dy)/(14+24*p))
    a+=(p*(ray*190+np.exp(-d**2/(2*26**2))*70))[...,None]*np.float32([.3,.72,1])+(p*np.exp(-d**2/(2*4.5**2))*190)[...,None]
    return lift(np.clip(a,0,255))
f64=lambda v:base64.b64encode(open(f'package/files/wix-madefor-display-latin-{v}-normal.woff2','rb').read()).decode()
CSS='<meta charset=utf-8><style>@font-face{font-family:W;font-weight:800;src:url(data:font/woff2;base64,%s)}@font-face{font-family:W;font-weight:600;src:url(data:font/woff2;base64,%s)}body{margin:0;background:transparent;font-family:W;color:#fff}h1{position:absolute;margin:0;line-height:.98;letter-spacing:-.047em;font-weight:800;white-space:nowrap}h1 span{color:#8f8f97}h1 i{display:inline-block;width:.14em;height:.14em;margin-left:.055em;background:#92C64B}p{position:absolute;margin:0;font-weight:600;color:#e2e4e2;white-space:nowrap}'%(f64(800),f64(600))
W_='</style><h1>Happy<br><span>birthday<i></i></span></h1><p>From all of us at Ground Control.</p>'
T={}
with sync_playwright() as p:
    br=p.chromium.launch()
    for k,vw,vh,sc,c in(('wide',1200,400,1,'h1{left:56px;top:34px;font-size:88px}p{left:61px;top:226px;font-size:20px}'),('phone',390,342,2,'h1{left:26px;top:22px;font-size:60px}p{left:28px;top:151px;font-size:15px}')):
        q=br.new_page(viewport=dict(width=vw,height=vh),device_scale_factor=sc);q.set_content(CSS+c+W_);q.evaluate("()=>document.fonts.ready");q.wait_for_timeout(400)
        T[k]=cv2.imdecode(np.frombuffer(q.screenshot(omit_background=True),np.uint8),-1).astype(np.float32)
    br.close()
near=cv2.resize(cv2.dilate((T['wide'][...,3]>0).astype(np.uint8),np.ones((13,13))),(w,h),interpolation=cv2.INTER_NEAREST);STAR*=(1-near)[...,None]
W,H=780,684;z=.62;tx=766-2092*z;ty=H-724*z
SX,SY=tx,ty
RR=np.random.default_rng(21);tal=cv2.dilate((T['phone'][...,3]>0).astype(np.uint8),np.ones((17,17)))
PS=[(RR.uniform(6,774),RR.uniform(6,440),RR.uniform(.9,1.7),RR.uniform(.35,.85),RR.random()*TAU,int(RR.integers(1,3))) for _ in range(70)]
PS=[q for q in PS if not tal[int(q[1]),int(q[0])] and np.hypot(q[0]-(moonc[0]*z+tx),q[1]-(moonc[1]*z+ty))>R0*z+25 and not(q[0]>1720*z+tx and q[1]>ty)]
PY,PX=np.mgrid[0:H,0:W]
swa=cv2.GaussianBlur(sw.astype(np.float32),(0,0),.8)
SWL=cv2.resize(lift(S)*swa[...,None],None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA);SWA=cv2.resize(swa,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)
def put(im,t):
    a=t[...,3:]/255;im=im*(1-a)+t[...,:3]*a;im=np.clip(im+.5,0,255).astype('uint8');im[np.abs(im.astype(int)-CARD).max(2)<=4]=CARD;return im
def phone(i):
    a=cv2.resize(frame(i,False),None,fx=z,fy=z,interpolation=cv2.INTER_AREA);hh,ww=a.shape[:2]
    im=np.tile(CARD,(H,W,1)).astype(np.float32);x0=int(round(-tx));y0=H-hh
    b=a[:,x0:x0+W];f=ss(np.arange(hh)/22)[:,None,None];im[y0:,:b.shape[1]]=CARD+(b-CARD)*f
    s=SWL.shape[0];im[H-s:]=im[H-s:]*(1-SWA[:,:W,None])+SWL[:,:W]
    for x,y,rr,aa,pp,c in PS:
        u,v=max(int(x)-4,0),max(int(y)-4,0);q=im[v:v+9,u:u+9];g=(np.clip(rr+.5-np.hypot(PX[v:v+9,u:u+9]-x,PY[v:v+9,u:u+9]-y),0,1)*aa*(.7+.3*np.sin(TAU*c*i/N+pp)))[...,None];q[:]=q*(1-g)+255*g
    return im
F={'wide':lambda i:cv2.resize(frame(i),(1200,400),interpolation=cv2.INTER_AREA),'phone':phone}
fr=[0,18,36,54] if len(sys.argv)>1 else range(N)
for k in F:
    shutil.rmtree(k,ignore_errors=True);os.makedirs(k)
    for i in fr:cv2.imwrite(f'{k}/{i:03d}.png',put(F[k](i),T[k]))
if len(sys.argv)>1:
    cv2.imwrite('chk.png',np.vstack([cv2.copyMakeBorder(cv2.imread(f'wide/{i:03d}.png'),0,0,0,360,cv2.BORDER_CONSTANT) for i in(0,18,36,54)]+[np.hstack([cv2.imread(f'phone/{i:03d}.png') for i in(18,54)])[:, :1560]]));sys.exit()
for k,o in(('wide','agc-hero-birthday.gif'),('phone','agc-hero-birthday-phone.gif')):
    subprocess.run(f'ffmpeg -v error -y -framerate 10 -i {k}/%03d.png -vf palettegen=max_colors=250:stats_mode=full:reserve_transparent=1 {k}/pal.png',shell=True,check=True)
    L=cv2.imread(k+'/pal.png',-1);d=np.abs(L[...,:3].astype(int)-CARD).max(2);d[L[...,3]==0]=999;L[...,:3][d<=max(5,d.min())]=CARD;cv2.imwrite(k+'/pal.png',L)
    subprocess.run(f'ffmpeg -v error -y -framerate 10 -i {k}/%03d.png -i {k}/pal.png -lavfi paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle -loop 0 {o}',shell=True,check=True);print(o,os.path.getsize(o)//1024,'KB')
