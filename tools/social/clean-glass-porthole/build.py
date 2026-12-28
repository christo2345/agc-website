import cv2;cv2.setNumThreads(1)
import numpy as np,subprocess,sys
S=cv2.imread('src.png').astype(np.float32)
H=W=1254;yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
CX,CY=625,603;r=np.hypot(xx-CX,yy-CY)
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
glass=1-sm(458,469,r)
# clean plate: the glass colour of the clean side by distance from the centre, plus its own stars turned half round
glass=1-sm(462,471,r)
an=np.arctan2(yy-CY,xx-CX);sel=np.abs(an)<1.05
ri=r.astype(int);prof=np.zeros((480,3),np.float32)
for q in range(480):
    m=sel&(ri==q)&(xx>720)
    if m.sum()>5: prof[q]=np.median(S[m],0)
prof[:110]=prof[110:140].mean(0);prof=cv2.GaussianBlur(prof,(1,5),0)
P=prof[np.clip(ri,0,479)]
st0=np.clip(S-cv2.medianBlur(S.astype(np.uint8),9).astype(np.float32),0,255)
st0[(xx<700)|(r>430)|(np.hypot(xx-898,yy-402)<130)]=0
R=cv2.warpAffine(st0,cv2.getRotationMatrix2D((CX,CY),180,1),(W,H))
mid=np.roll(st0,-190,1);mid[(xx<545)|(xx>705)|(r>430)]=0
gx,gy=898,402
left=(1-sm(690,740,xx))*glass
C=S*(1-left[...,None])+(P+R+mid)*left[...,None]
T=cv2.imread('text2.png',-1).astype(np.float32);ta=T[...,3:]/255;tc=T[...,:3]
# stars that twinkle
g=C.max(2)*glass;g[np.hypot(xx-gx,yy-gy)<75]=0
n,lab,st,ce=cv2.connectedComponentsWithStats((g>95).astype(np.uint8))
stars=[tuple(ce[i]) for i in range(1,n) if st[i,4]<60];rng=np.random.default_rng(4)
rng.shuffle(stars);stars=stars[:26]
sg=[(np.exp(-((xx-x)**2+(yy-y)**2)/(2*3.2**2)),rng.integers(1,3),rng.random()) for x,y in stars]
# golden star glow
dg=np.hypot(xx-gx,yy-gy);dx,dy=np.abs(xx-gx),np.abs(yy-gy)
glow=np.exp(-dg/38)+.9*np.exp(-dx/60-dy/1.6)+.9*np.exp(-dy/60-dx/1.6)
glow=glow[...,None]*np.array([60,165,255],np.float32)
ang=np.arctan2(yy-CY,xx-CX)
ringm=np.exp(-((r-478)/9)**2)[...,None]

rg=np.random.default_rng(11)
def noise(sc,g=rg):
    return cv2.resize(g.random((max(2,H//sc),max(2,W//sc))).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)
cloud=sm(.25,.78,np.clip(.45*noise(170)+.33*noise(70)+.22*noise(26),0,1))
grit=cv2.GaussianBlur((cv2.GaussianBlur(rg.random((H,W)).astype(np.float32),(0,0),.8)>.66).astype(np.float32),(0,0),.7)
# fingerprints and old smears of the original picture, on both sides
du=np.clip(S-C,0,255).max(2);det=np.clip(du-cv2.GaussianBlur(du,(0,0),34),-20,60)*(1-sm(560,610,xx))*(1-sm(430,455,r))
det=det+cv2.warpAffine(det,cv2.getRotationMatrix2D((CX,CY),180,1),(W,H))
rim=sm(250,462,r)
A=np.clip(.40+.20*cloud+.14*rim+.10*grit*(.4+cloud)+det*.0075,0,.9)*glass
col=np.array([112,124,128],np.float32)
Cb=cv2.GaussianBlur(C,(0,0),5)
N=540;tau=2*np.pi
ease=lambda t:t*t*t*(t*(6*t-15)+10)
E3=lambda a,b,s:float(ease(np.clip((s-a)/(b-a),0,1)))
def seg(p,k):
    n=len(p);m=k*(n-1);i=int(m);q=[tuple(p[j]) for j in range(i+1)]
    if i<n-1: f=m-i;q.append((p[i][0]*(1-f)+p[i+1][0]*f,p[i][1]*(1-f)+p[i+1][1]*f))
    return np.array(q)
u=np.linspace(0,1,80)
eyeL=np.stack([468+5*np.sin(u*4),395+110*u],1);eyeR=np.stack([782+5*np.sin(1+u*4),392+112*u],1)
th=np.radians(218+104*u);mouth=np.stack([625+232*np.cos(th),940+232*np.sin(th)*1.02+3*np.sin(u*11)],1)
STR=[(eyeL,.8,1.7),(eyeR,2.1,3.0),(mouth,3.5,5.3)]
# cloth path: loose side to side rubbing, top to bottom, from outside the picture and out again
w=np.linspace(0,1,900);ph=w*7.0
yb=120+930*sm(.0,1,w)*1.0
px=625-480*np.cos(np.pi*ph)*np.sqrt(np.clip(1-((yb-603)/640)**2,.25,1))
py=yb+38*np.sin(tau*ph+.6)
pre=np.stack([np.linspace(-260,px[0],90),np.linspace(-120,py[0],90)],1);post=np.stack([np.linspace(px[-1],1540,120),np.linspace(py[-1],1330,120)],1)
PA=np.concatenate([pre[:-1],np.stack([px,py],1),post[1:]]);PA=cv2.GaussianBlur(PA.astype(np.float32),(1,61),0,borderType=cv2.BORDER_REPLICATE)
dl=np.r_[0,np.cumsum(np.hypot(*np.diff(PA,axis=0).T))];q=np.linspace(0,dl[-1],700);PA=np.stack([np.interp(q,dl,PA[:,0]),np.interp(q,dl,PA[:,1])],1)
W0,W1=5.8,11.6
edge=(noise(14)-.5)*.5+(noise(40)-.5)*.5
streak=cv2.GaussianBlur(cv2.resize(rg.random((H//3,W//60)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC),(0,0),1.2)
def mk(p,wd,bl):
    m=np.zeros((H,W),np.uint8)
    if len(p)>1: cv2.polylines(m,[np.round(p*8).astype(np.int32)],False,255,wd,cv2.LINE_AA,3)
    return cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),bl)
# the cloth: a folded green microfibre cloth
Q=420;yy2,xx2=np.mgrid[0:Q,0:Q].astype(np.float32);X=(xx2-Q/2)/165;Y=(yy2-Q/2)/140;aa=np.arctan2(Y,X)
def lay(ox,oy,rot,wv,se):
    c0,s0=np.cos(rot),np.sin(rot);x=(X-ox)*c0+(Y-oy)*s0;y=-(X-ox)*s0+(Y-oy)*c0
    return (np.abs(x)**7+np.abs(y)**7)**(1/7)+wv*(np.sin(2.3*x+3*y+se)+.6*np.sin(5.1*x-2*y+se*2)),x,y
g2=np.random.default_rng(5);n2=lambda a,b:cv2.resize(g2.random((a,b)).astype(np.float32),(Q,Q),interpolation=cv2.INTER_CUBIC)
tex=1+.10*(cv2.GaussianBlur(g2.random((Q,Q)).astype(np.float32),(0,0),1.1)-.5)*3+.035*np.sin(xx2*1.5)*np.sin(yy2*1.5)
def layer(ox,oy,rot,se,lum):
    r0,x,y=lay(ox,oy,rot,.022,se);al=1-sm(.90,.925,r0)
    h=26*np.exp(-((x*.55+y*.83-.10*np.sin(2*x)+.25)/.13)**2)+20*np.exp(-((x*.8-y*.6+.12*np.sin(3*y)-.35)/.16)**2)+16*np.exp(-((x*.2+y-.55+.1*np.sin(4*x))/.10)**2)+16*n2(4,4)+7*n2(9,9)-30*np.clip(r0/.92,0,1)**9
    h=cv2.GaussianBlur(h,(0,0),4);gy,gx=np.gradient(h);q=np.clip(.70-gx*.17-gy*.25,.25,1.12)*lum
    base=np.array([176,180,178],np.float32)*(q*tex)[...,None]
    hem=(np.exp(-((r0-.83)/.017)**2)*.9)[...,None];gr=np.array([70,190,140],np.float32)*(q*tex)[...,None]
    return base*(1-hem)+gr*hem,al
c1,a1=layer(.07,.09,.10,1.0,.72);c2,a2=layer(-.05,-.05,-.03,2.6,1.0)
sd2=cv2.GaussianBlur(np.roll(np.roll(a2,7,0),5,1),(0,0),6)*.55
cc=c1*(1-sd2[...,None]);cc=cc*(1-a2[...,None])+c2*a2[...,None];ca=np.maximum(a1,a2)
def cloth(F,s):
    k=np.clip((s-W0)/(W1-W0),0,1)
    if k<=0 or k>=1: return F
    e=k*699;i=int(e);p=PA[i];v=PA[min(i+6,699)]-PA[max(i-6,0)]
    an=10*np.sin(np.arctan2(v[1],v[0]))*np.sign(v[0]+1e-6)+7*np.cos(e/45)
    M=cv2.getRotationMatrix2D((Q/2,Q/2),an,1.0);M[:,2]+=p-Q/2
    a=cv2.warpAffine(ca,M,(W,H),flags=cv2.INTER_LINEAR);c=cv2.warpAffine(cc,M,(W,H))
    sd=cv2.GaussianBlur(np.roll(np.roll(a,20,0),12,1),(0,0),16)*.6
    F=F*(1-sd[...,None]);return F*(1-a[...,None])+c*a[...,None]
big=(.55*np.exp(-dg/95)+.95*np.exp(-dx/150-dy/2.4)+.95*np.exp(-dy/150-dx/2.4)+.4*np.exp(-np.abs(dx-dy)/2.2-(dx+dy)/95))[...,None]*np.array([95,190,255],np.float32)*(1-sm(452,468,r))[...,None]
def frame(i):
    t=i/N;s=t*18
    a=A.copy()
    dr=np.zeros((H,W),np.float32);rd=dr.copy()
    if s<W1+.1 :
        for p,t0,t1 in STR:
            k=E3(t0,t1,s)
            if k>0:
                q=seg(p,k);dr=np.maximum(dr,mk(q,50,3.2));rd=np.maximum(rd,mk(q,64,3.5))
        a=a*(1-.93*dr)+.13*np.clip(rd-dr,0,1)*glass
    k=np.clip((s-W0)/(W1-W0),0,1)
    if k>0:
        m=mk(PA[:max(2,int(k*699)-3)],255,26);cl=sm(.30,.72,m+edge*.35*(m<.97))
        fin=E3(W1-1.5,W1-.1,s);cl=cl*(1-fin)+fin
        res=.10*streak*(1-E3(W1-1.2,W1+.8,s))
        a=a*(1-cl)+cl*a*0+cl*res*glass
    back=E3(16.5,17.9,s)
    if s>14: a=A*back
    v=a[...,None]
    base=C*(1-np.clip(v*1.6,0,1))+Cb*np.clip(v*1.6,0,1)
    for m,f,p0 in sg: base=base+(m*70*max(0,np.sin(tau*(f*t+p0)))**2)[...,None]
    pu=E3(12.9,13.7,s)*(1-E3(13.8,15.4,s));base=base+glow*(.12+.10*np.sin(tau*3*t))+(glow*1.9+big)*pu
    F=base*(1-v)+col*v
    d=np.angle(np.exp(1j*(ang-(tau*2*t-np.pi/2))));tail=np.where(d<=0,np.exp(d/.55),np.exp(-d/.06))
    F=F+ringm*tail[...,None]*np.array([150,235,215],np.float32)*.6
    tk=E3(11.3,12.6,s)*(1-E3(16.4,17.2,s))
    if tk>0: F=F*(1-ta*tk)+tc*ta*tk

    return cv2.resize(np.clip(F,0,255).astype(np.uint8),(1080,1080),interpolation=cv2.INTER_AREA)
if len(sys.argv)>1:
    sec=[float(x) for x in sys.argv[1].split(',')]
    n=[cv2.resize(frame(int(x*30)),(540,540)) for x in sec]
    cv2.imwrite('sheet4.png',np.vstack([np.hstack(n[j:j+3]) for j in range(0,len(n),3)]))
elif 0: pass
else:
    from multiprocessing import Pool
    p=subprocess.Popen('ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s 1080x1080 -r 30 -i - -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -movflags +faststart out4.mp4'.split(),stdin=subprocess.PIPE)
    with Pool() as po:
        for f in po.imap(frame,range(N),4):p.stdin.write(f.tobytes())
    p.stdin.close();p.wait()
