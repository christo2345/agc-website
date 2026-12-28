import cv2,numpy as np,base64,subprocess,os,shutil
from playwright.sync_api import sync_playwright
CARD=np.float32([14,12,11]);N=48
s8=cv2.imread('src.png');S=s8.astype(np.float32)
ss=lambda v:np.clip(v,0,1)**2*(3-2*np.clip(v,0,1))
YY,XX=np.mgrid[0:400,0:1200].astype(np.float32)
# object area (crates + pad), stars live outside it
obj=np.zeros((400,1200),np.uint8)
cv2.fillPoly(obj,[np.array([(640,300),(662,205),(712,205),(712,150),(782,150),(782,76),(938,76),(938,108),(1010,108),(1012,164),(1074,164),(1078,298),(1102,304),(1102,368),(640,368)])],1)
lum=S.max(2);sky=(obj==0)&(YY<338);dots=np.zeros((400,1200),bool)
D=[(667,72,24),(1177,50,24),(1190,146,24)]
for x,y,r in D: dots|=np.hypot(XX-x,YY-y)<r
swoosh=(XX<560)&(YY>270)&(YY>297+(XX-0)*.27-8)
st=(sky&~dots&~swoosh&(lum>22)).astype(np.uint8)
n,lab,stat,cen=cv2.connectedComponentsWithStats(cv2.dilate(st,np.ones((3,3))))
keep=[i for i in range(1,n) if stat[i,4]<150];m=np.isin(lab,keep)&sky&~dots&~swoosh
print(len(keep),'stars')
C=cv2.inpaint(s8,cv2.dilate(m.astype(np.uint8),np.ones((3,3))),3,cv2.INPAINT_TELEA).astype(np.float32)
STAR=np.clip(S-C,0,None)*cv2.dilate(m.astype(np.uint8),np.ones((3,3)))[...,None]
R=np.random.default_rng(5);ph=R.random(n)*6.28;cy=R.integers(1,3,n);labd=cv2.dilate(lab.astype(np.float32),np.ones((3,3))).astype(int)
lift=lambda a:a+(CARD-6)*np.clip(1-a/60,0,1)
# green light lines: bright, thin
g=C[...,1];r=C[...,2];b=C[...,0]
base=cv2.morphologyEx(g,cv2.MORPH_OPEN,np.ones((9,1)))
LINE=np.clip((g-base-45)/90,0,1)*(g>105)*(g-b>25)*obj
gx,gy=917,183
LINE*=(np.hypot(XX-gx,YY-gy)>22)
LINE=cv2.GaussianBlur(cv2.morphologyEx(LINE.astype(np.float32),cv2.MORPH_CLOSE,np.ones((3,15))),(0,0),.7)
padc=(645,1095);yl=lambda x:326+13*np.sqrt(np.clip(1-((x-870)/225)**2,0,1))
PAD=LINE*(np.abs(YY-yl(XX))<6)*(YY>318);CR=LINE*(YY<316)
print('line px',int((CR>.3).sum()),int((PAD>.3).sum()))
GL=np.float32([90,255,190])
def bl(a,s):return cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
def frame(i,stars=True):
    t=i/N;a=lift(C.copy())
    # light in the crate lines rolls slowly from left to right over the stack
    w=.5+.5*np.cos(6.2832*(t-(XX-655)/440*.55));w=w**2
    e=CR*w;a+=(bl(e,.6)*.55+bl(e,3.2)*1.1)[...,None]*GL
    a-=(CR*(1-w)*.28)[...,None]*a
    # white light circles the pad: front half visible, back half behind the crates
    th=6.2832*t-3.1416*.5;px=870+225*np.sin(th);front=np.cos(th)
    if front>-.12:
        f=ss((front+.12)/.3)
        for k in range(26):
            u=th-k*.022
            if np.cos(u)<0: continue
            x,y=870+224*np.sin(u),yl(870+224*np.sin(u));q=np.exp(-((XX-x)**2/(2*4.5**2)+(YY-y)**2/(2*1.5**2)))
            a+=(q*f*(1-k/26)**2*60)[...,None]*np.float32([1,1,1])
        x,y=870+224*np.sin(th),yl(870+224*np.sin(th))
        a+=(np.exp(-((XX-x)**2+(YY-y)**2)/(2*3.2**2))*230*f+np.exp(-((XX-x)**2/(2*26**2)+(YY-y)**2/(2*9**2)))*42*f)[...,None]*np.float32([.95,1,.97])
    # gold sparkle: clear pulse, twice per loop
    p=(.5+.5*np.sin(6.2832*2*t))**1.5;dx,dy=XX-gx,YY-gy;d=np.hypot(dx,dy)
    ray=np.exp(-np.abs(dy)/1.1)*np.exp(-np.abs(dx)/(9+16*p))+np.exp(-np.abs(dx)/1.1)*np.exp(-np.abs(dy)/(9+16*p))
    u,v=(dx+dy)/1.414,(dx-dy)/1.414;ray+=.5*(np.exp(-np.abs(u)/1)*np.exp(-np.abs(v)/(5+8*p))+np.exp(-np.abs(v)/1)*np.exp(-np.abs(u)/(5+8*p)))
    a+=(p*(ray*190+np.exp(-d**2/(2*17**2))*95))[...,None]*np.float32([.3,.72,1])+(p*np.exp(-d**2/(2*3**2))*200)[...,None]
    for j,(x,y,rr) in enumerate(D):
        q=ss((26-np.hypot(XX-x,YY-y))/8)*(.5+.5*np.sin(6.2832*t+j*2.1));a+=(q*.75)[...,None]*np.clip(C-8,0,None)
    fl=np.exp(-((YY-350)/16)**2)*(obj==0)*(.5+.5*np.sin(6.2832*t));a+=(fl*.22)[...,None]*C*(XX>330)[...,None]
    if stars:
        tw=.62+.5*np.sin(6.2832*cy[labd]*t+ph[labd]);a+=STAR*tw[...,None]
    return a
f64=lambda w:base64.b64encode(open(f'package/files/wix-madefor-display-latin-{w}-normal.woff2','rb').read()).decode()
CSS='<meta charset=utf-8><style>@font-face{font-family:W;font-weight:800;src:url(data:font/woff2;base64,%s)}@font-face{font-family:W;font-weight:600;src:url(data:font/woff2;base64,%s)}body{margin:0;background:transparent;font-family:W;color:#fff}h1{position:absolute;margin:0;line-height:.98;letter-spacing:-.047em;font-weight:800;white-space:nowrap}h1 span{color:#8f8f97}h1 i{display:inline-block;width:.14em;height:.14em;margin-left:.055em;background:#92C64B}p{position:absolute;margin:0;font-weight:600;color:#e2e4e2;white-space:nowrap}'%(f64(800),f64(600))
W_='</style><h1>Delivery<br><span>coordinates<i></i></span></h1><p>Where each store\u2019s graphics ship.</p>'
T={}
with sync_playwright() as p:
    br=p.chromium.launch()
    q=br.new_page(viewport=dict(width=1200,height=400));q.set_content(CSS+'h1{left:66px;top:82px;font-size:96px}p{left:72px;top:288px;font-size:25px;letter-spacing:-.005em}'+W_);q.evaluate("()=>document.fonts.ready");q.wait_for_timeout(400)
    T['wide']=cv2.imdecode(np.frombuffer(q.screenshot(omit_background=True),np.uint8),-1).astype(np.float32)
    q=br.new_page(viewport=dict(width=390,height=342),device_scale_factor=2);q.set_content(CSS+'h1{left:26px;top:23px}p{left:28px}'+W_);q.wait_for_timeout(300)
    q.evaluate('''()=>{const h=document.querySelector('h1'),p=document.querySelector('p');let s=44;do{h.style.fontSize=s+'px';s-=.5}while(h.offsetWidth>338);let t=16;do{p.style.fontSize=t+'px';t-=.25}while(p.offsetWidth>334);p.style.top=(23+h.offsetHeight+15)+'px'}''');q.wait_for_timeout(200)
    T['phone']=cv2.imdecode(np.frombuffer(q.screenshot(omit_background=True),np.uint8),-1).astype(np.float32);br.close()
near=cv2.dilate((T['wide'][...,3]>0).astype(np.uint8),np.ones((9,9)))[...,None];STAR=STAR*(1-near)
# phone layout
W,H=780,684;z=1.04;tx=W-32-1095*z;ty=640-352*z;M=np.float32([[z,0,tx],[0,z,ty]])
Xs=(np.arange(W)-tx)/z;Ys=(np.arange(H)-ty)/z
mk=(ss((Xs-520)/110)[None,:]*ss((Ys-22)/26)[:,None])[...,None].astype(np.float32)
sw=lift(C)[285:400,0:560];sw=cv2.resize(sw,None,fx=.8,fy=.8,interpolation=cv2.INTER_AREA);bh,bw=sw.shape[:2];sw=CARD+(sw-CARD)*ss((bw-np.arange(bw))/150)[None,:,None]
PB=np.tile(CARD,(H,W,1)).astype(np.float32);PB[H-bh:,:bw]=np.maximum(PB[H-bh:,:bw],sw)
RR=np.random.default_rng(21);tal=cv2.dilate((T['phone'][...,3]>0).astype(np.uint8),np.ones((15,15)))
PS=[(RR.uniform(6,774),RR.uniform(6,560),RR.uniform(.9,1.8),RR.uniform(.35,.9),RR.random()*6.28,int(RR.integers(1,3))) for _ in range(95)]
PS=[q for q in PS if not tal[int(q[1]),int(q[0])] and not(q[0]>tx+640*z and q[1]>ty+66*z) ]
PS=[q for q in PS if np.hypot(q[0]-(667*z+tx),q[1]-(72*z+ty))>26]
PY,PX=np.mgrid[0:H,0:W]
def put(im,t): 
    al=t[...,3:]/255;im=im*(1-al)+t[...,:3]*al;im=np.clip(im+.5,0,255).astype('uint8');im[np.abs(im.astype(int)-CARD).max(2)<=4]=CARD;return im
for k in('wide','phone'): shutil.rmtree(k,ignore_errors=True);os.makedirs(k)
for i in range(N):
    cv2.imwrite(f'wide/{i:03d}.png',put(frame(i),T['wide']))
    a=cv2.warpAffine(frame(i,False),M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);im=PB+(a-CARD)*mk
    for x,y,rr,aa,pp,c in PS:
        u,v=max(int(x)-4,0),max(int(y)-4,0);s=im[v:v+9,u:u+9];g_=(np.clip(rr+.5-np.hypot(PX[v:v+9,u:u+9]-x,PY[v:v+9,u:u+9]-y),0,1)*aa*(.7+.3*np.sin(6.2832*c*i/N+pp)))[...,None];s[:]=s*(1-g_)+255*g_
    cv2.imwrite(f'phone/{i:03d}.png',put(im,T['phone']))
for k,o in(('wide','agc-hero-delivery-coordinates.gif'),('phone','agc-hero-delivery-coordinates-phone.gif')):
    subprocess.run(f'ffmpeg -v error -y -framerate 10 -i {k}/%03d.png -vf palettegen=max_colors=250:stats_mode=full:reserve_transparent=1 {k}/pal.png',shell=True,check=True)
    P=cv2.imread(k+'/pal.png',-1);d=np.abs(P[...,:3].astype(int)-CARD).max(2);d[P[...,3]==0]=999;P[...,:3][d<=max(5,d.min())]=CARD;cv2.imwrite(k+'/pal.png',P)
    subprocess.run(f'ffmpeg -v error -y -framerate 10 -i {k}/%03d.png -i {k}/pal.png -lavfi paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle -loop 0 {o}',shell=True,check=True);print(o,os.path.getsize(o)//1024,'KB')
