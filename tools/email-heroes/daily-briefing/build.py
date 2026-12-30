# Daily briefing header (Chris, Dec 30 2026). Art: src.png (2172x724). wide 1200x400 + phone 780x684.
# Slow loop: astronaut breathes, white light travels the visor arc, the star only flashes once it arrives, stars twinkle, side ring and antenna pulse.
import cv2,numpy as np,base64,subprocess,os,shutil,sys
from playwright.sync_api import sync_playwright
CARD=np.float32([14,12,11]);N=72;TAU=2*np.pi
S=cv2.imread('src.png').astype(np.float32);h,w=S.shape[:2]
NAME=sys.argv[1]
def badge(S):
    # name badge on the chest plate, drawn flat at 8x, laid on in the plate's perspective, with a soft shadow; part of the art, so it breathes with the suit
    F_=lambda v:base64.b64encode(open(f'package/files/wix-madefor-display-latin-{v}-normal.woff2','rb').read()).decode()
    H_='<meta charset=utf-8><style>@font-face{font-family:W;font-weight:800;src:url(data:font/woff2;base64,%s)}body{margin:0;background:transparent}div{box-sizing:border-box;width:1440px;height:360px;border-radius:64px;border:14px solid #b9bcc0;background:linear-gradient(170deg,#1d1f22,#08090a 60%%);display:flex;align-items:center;justify-content:center;font:800 %dpx W;letter-spacing:.01em;color:#fff;white-space:nowrap}</style><div>MR. %s</div>'%(F_(800),206 if len(NAME)>5 else 226,NAME.upper())
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);q=b.new_page(viewport=dict(width=1440,height=360));q.set_content(H_);q.evaluate("()=>document.fonts.ready");q.wait_for_timeout(300)
        B=cv2.imdecode(np.frombuffer(q.screenshot(omit_background=True),np.uint8),-1).astype(np.float32);b.close()
    B[...,:3]*=B[...,3:]/255
    k=4;D=np.float32([(1555,482),(1737,474),(1733,517),(1557,526)]);o=np.float32([1500,420]);M=cv2.getPerspectiveTransform(np.float32([(0,0),(1440,0),(1440,360),(0,360)]),(D-o)*k)
    L=cv2.warpPerspective(cv2.GaussianBlur(B,(0,0),.8),M,(300*k,180*k),flags=cv2.INTER_AREA);L=cv2.resize(L,(300,180),interpolation=cv2.INTER_AREA)
    a=L[...,3:]/255;sh=cv2.GaussianBlur(np.roll(a[...,0],(3,1),(0,1)),(0,0),3.2)[...,None]*.75
    R=S[420:600,1500:1800];R[:]=(R*(1-sh))*(1-a)+L[...,:3];return S
ss=lambda v:np.clip(v,0,1)**2*(3-2*np.clip(v,0,1))
YY,XX=np.mgrid[0:h,0:w].astype(np.float32)
S=badge(S)
h,w=S.shape[:2]
OR=[(1209,132,34),(2127,91,34),(2155,290,36)]
P=np.float32([(1571,300),(1577,275),(1598,246),(1640,212),(1700,178),(1760,151),(1812,135),(1862,125)])
_s=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];_s/=_s[-1]
arc=np.zeros((h,w),np.float32);cv2.polylines(arc,[np.round(P).astype(np.int32)],False,1,16);arc=cv2.GaussianBlur(arc,(0,0),6);arc/=arc.max()
sx,sy=1862.,125.
B0=S.copy();lum=S.max(2)
gold=((S[...,2]-S[...,0])>40)*1.0                                   # warm pixels only
starz=np.clip(1-np.hypot(XX-sx,YY-sy)/95,0,1)
calm=1-.38*np.maximum(arc,ss(starz*1.6))*cv2.GaussianBlur(gold.astype(np.float32),(0,0),2)
# breathing field: 0 at the waist, full from the shoulders up; only around the figure
vert=ss((724-YY)/330);side=ss((XX-1330)/60)*(1-ss((XX-2060)/36))
def frame(i):
    t=i/N;a=S*calm[...,None]
    for j,(x,y,r) in enumerate(OR):
        a+=(ss((r+5-np.hypot(XX-x,YY-y))/10)*(.5+.5*np.sin(TAU*t+j*2.1)))[...,None]*S*.75
    # side module ring + antenna tip
    p=(.5+.5*np.sin(TAU*2*t-1))**2
    g=np.float32([.35,1,.62])
    a+=((np.exp(-((np.hypot((XX-1933)/.42,YY-284)-34)/9)**2)*60*p)[...,None])*g
    d=np.hypot(XX-1951,YY-165);a+=((np.exp(-(d/6)**2)*120+np.exp(-(d/22)**2)*55)*p)[...,None]*g
    # light along the visor, then the star
    v=(t-.10)/.30
    if 0<v<1:
        z=ss(v);k=np.sin(np.pi*v)**.5
        for j in range(16):
            q=z-j*.013
            if q<0:break
            x,y=np.interp(q,_s,P[:,0]),np.interp(q,_s,P[:,1]);d2=(XX-x)**2+(YY-y)**2
            L=np.clip(k*(1-j/16)*(.95*np.exp(-d2/45)+.30*np.exp(-d2/520)),0,1)[...,None]
            a=255-(255-np.clip(a,0,255))*(1-L*np.float32([235,248,255])/255)
    f=ss((t-.385)/.06)*(1-ss((t-.50)/.24))
    if f>0:
        dx,dy=XX-sx,YY-sy;r=np.hypot(dx,dy)
        ray=lambda c,s_,Ln,wd:np.exp(-((-dx*s_+dy*c)/(wd*np.clip(1-np.abs(dx*c+dy*s_)/Ln,.03,1)))**2)*np.clip(1-np.abs(dx*c+dy*s_)/Ln,0,1)**1.4
        q=.7071;Ln=110+120*f
        L=ray(1,0,Ln,4.5)+ray(0,1,Ln,4.5)+.55*ray(q,q,Ln*.6,3.2)+.55*ray(q,-q,Ln*.6,3.2)+1.1*np.exp(-(r/26)**2)+.45*np.exp(-(r/85)**2)
        a=255-(255-np.clip(a,0,255))*(1-np.clip(L*f,0,1)[...,None]*np.float32([130,214,255])/255)
    # breathe
    b=np.sin(TAU*t);dyf=(5.2*b)*vert*side;dxf=(2.6*np.sin(TAU*t+1.1))*vert*side
    a=cv2.remap(np.clip(a,0,255),(XX-dxf).astype(np.float32),(YY-dyf).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    a=np.clip(a,0,255);return a+(CARD)*np.clip(1-a.max(2,keepdims=True)/60,0,1)
f64=lambda v:base64.b64encode(open(f'package/files/wix-madefor-display-latin-{v}-normal.woff2','rb').read()).decode()
CSS='<meta charset=utf-8><style>@font-face{font-family:W;font-weight:800;src:url(data:font/woff2;base64,%s)}@font-face{font-family:W;font-weight:600;src:url(data:font/woff2;base64,%s)}body{margin:0;background:transparent;font-family:W;color:#fff}h1{position:absolute;margin:0;line-height:.98;letter-spacing:-.047em;font-weight:800;white-space:nowrap}h1 span{color:#8f8f97}h1 i{display:inline-block;width:.14em;height:.14em;margin-left:.055em;background:#92C64B}p{position:absolute;margin:0;font-weight:600;color:#e2e4e2;white-space:nowrap}'%(f64(800),f64(600))
W_='</style><h1>Daily<br><span>briefing<i></i></span></h1><p>Your missions, most urgent first.</p>'
T={}
with sync_playwright() as p:
    br=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for k,vw,vh,sc,c in(('wide',1200,400,1,'h1{left:66px;top:62px;font-size:96px}p{left:72px;top:270px;font-size:25px}'),('phone',390,342,2,'h1{left:26px;top:20px;font-size:54px}p{left:28px;top:134px;font-size:14.5px}')):
        q=br.new_page(viewport=dict(width=vw,height=vh),device_scale_factor=sc);q.set_content(CSS+c+W_);q.evaluate("()=>document.fonts.ready");q.wait_for_timeout(400)
        T[k]=cv2.imdecode(np.frombuffer(q.screenshot(omit_background=True),np.uint8),-1).astype(np.float32)
    br.close()
def stars(W,H,n,bad,seed):
    R=np.random.default_rng(seed);L=[]
    while len(L)<n:
        x,y=R.uniform(5,W-5),R.uniform(5,H-5)
        if not bad[int(y),int(x)]:L.append((x,y,R.uniform(.55,1.35),R.uniform(.35,.95),R.random()*TAU,int(R.integers(1,3))))
    return L
def sky(im,L,i):
    H,W=im.shape[:2]
    for x,y,r,a,p,c in L:
        u,v=max(int(x)-3,0),max(int(y)-3,0);q=im[v:v+7,u:u+7];Y,X=np.mgrid[v:v+q.shape[0],u:u+q.shape[1]]
        g=(np.clip(r+.5-np.hypot(X-x,Y-y),0,1)*a*(.65+.35*np.sin(TAU*c*i/N+p)))[...,None];q[:]=q*(1-g)+255*g
def put(im,t):
    a=t[...,3:]/255;im=im*(1-a)+t[...,:3]*a;im=np.clip(im+.5,0,255).astype('uint8');im[np.abs(im.astype(int)-CARD).max(2)<=4]=CARD;return im
figm=np.zeros((h,w),np.uint8);cv2.fillPoly(figm,[np.array([(1345,724),(1395,480),(1520,390),(1495,230),(1560,60),(1700,0),(1850,20),(1975,130),(1965,370),(2060,450),(2115,724)],np.int32)],1)
def bad_of(im,t,fig,H,W):
    b=(im.max(2)>30).astype(np.uint8)|(t[...,3]>0).astype(np.uint8);b=cv2.dilate(b,np.ones((13,13)));return (b|fig)>0
f0=cv2.resize(frame(0),(1200,400),interpolation=cv2.INTER_AREA)
bw=bad_of(cv2.medianBlur(f0.clip(0,255).astype('uint8'),7),T['wide'],cv2.resize(figm,(1200,400)),400,1200);SW=stars(1200,400,130,bw,3)
def wide(i):
    a=cv2.resize(frame(i),(1200,400),interpolation=cv2.INTER_AREA);sky(a,SW,i);return a
W,H=780,684;z=.545;tx=766-2100*z
def ph0(i):
    a=cv2.resize(frame(i),None,fx=z,fy=z,interpolation=cv2.INTER_AREA);hh=a.shape[0];im=np.tile(CARD,(H,W,1)).astype(np.float32)
    x0=int(round(-tx));b=a[:,x0:x0+W];fy=ss(np.arange(hh)/16)[:,None,None];fx=ss((np.arange(b.shape[1])-310)/45)[None,:,None]
    im[H-hh:,:b.shape[1]]=CARD+(b-CARD)*fy*fx
    s=cv2.resize(S[520:],None,fx=.42,fy=.42,interpolation=cv2.INTER_AREA);s=s+CARD*np.clip(1-s.max(2,keepdims=True)/60,0,1);k=ss((420-np.arange(s.shape[1]))/60)[None,:,None];s=CARD+(s-CARD)*k;s=s[:,:440]
    im[H-s.shape[0]:,:440]=np.maximum(im[H-s.shape[0]:,:440],s);return im
fg=np.zeros((H,W),np.uint8);q=cv2.resize(figm,None,fx=z,fy=z,interpolation=cv2.INTER_NEAREST);x0=int(round(-tx));q=q[:,x0:x0+W];fg[H-q.shape[0]:,:q.shape[1]]=q
SP=stars(W,H,95,bad_of(ph0(0).clip(0,255).astype('uint8'),T['phone'],fg,H,W),5)
def phone(i):
    a=ph0(i);sky(a,SP,i);return a
F={'wide':wide,'phone':phone};fr=[0,16,30,44] if len(sys.argv)>2 else range(N)
for k in F:
    shutil.rmtree(k,ignore_errors=True);os.makedirs(k)
    for i in fr:cv2.imwrite(f'{k}/{i:03d}.png',put(F[k](i),T[k]))
if len(sys.argv)>2:
    cv2.imwrite('chk.png',np.vstack([np.hstack([cv2.imread(f'wide/{i:03d}.png') for i in fr[:2]]),np.hstack([cv2.imread(f'wide/{i:03d}.png') for i in fr[2:]]),cv2.copyMakeBorder(np.hstack([cv2.imread(f'phone/{i:03d}.png') for i in fr[1:]]),0,0,0,60,cv2.BORDER_CONSTANT)]));sys.exit()
for k,o in(('wide','agc-hero-daily-briefing-'+NAME.lower()+'.gif'),('phone','agc-hero-daily-briefing-'+NAME.lower()+'-phone.gif')):
    subprocess.run(f'ffmpeg -v error -y -framerate 10 -i {k}/%03d.png -vf palettegen=max_colors=250:stats_mode=full:reserve_transparent=1 {k}/pal.png',shell=True,check=True)
    L=cv2.imread(k+'/pal.png',-1);d=np.abs(L[...,:3].astype(int)-CARD).max(2);d[L[...,3]==0]=999;L[...,:3][d<=max(5,d.min())]=CARD;cv2.imwrite(k+'/pal.png',L)
    subprocess.run(f'ffmpeg -v error -y -framerate 10 -i {k}/%03d.png -i {k}/pal.png -lavfi paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle -loop 0 {o}',shell=True,check=True);print(o,os.path.getsize(o)//1024,'KB')
