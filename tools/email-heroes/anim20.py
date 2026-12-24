# T minus one: fuelled and waiting. Cold vapour runs down both sides of the rocket and rolls out over the pad; an orange beacon turns on the tower;
# the star on the nose flashes when the beam reaches it. Seamless loop.
from gifenc import enc
import numpy as np,cv2,os,glob
K=1200/2172;N=48;REV=2
B=cv2.resize(cv2.imread('../hero20/still2x.png'),(1200,400),interpolation=cv2.INTER_AREA).astype(np.float32)
glass=cv2.resize(cv2.imread('../hero20/lampmask.png',0),(1200,400),interpolation=cv2.INTER_AREA).astype(np.float32)/255
Y,X=np.mgrid[0:400,0:1200].astype(np.float32)
def ss(v): v=np.clip(v,0,1);return v*v*(3-2*v)
def pl(*P):
    m=np.zeros((400,1200),np.uint8)
    for p in P: cv2.fillPoly(m,[np.int32(np.array(p)*K*16)],255,cv2.LINE_AA,4)
    return m.astype(np.float32)/255
arm=pl([(1418,310),(1480,298),(1488,310),(1960,310),(1960,384),(1418,384)],[(1655,297),(1925,294),(1925,312),(1655,312)])
tower=pl([(1910,110),(2075,110),(2075,606),(2102,630),(2102,652),(1885,652),(1885,630),(1910,606)])
body=pl([(1569,72),(1600,100),(1625,140),(1640,190),(1655,250),(1655,310),(1648,400),(1690,440),(1720,520),(1728,625),(1700,600),(1632,525),(1614,594),(1608,644),(1536,644),(1528,594),(1512,525),(1445,600),(1420,625),(1420,550),(1445,460),(1490,400),(1484,310),(1486,240),(1500,185),(1520,130)])
front=np.clip(arm+tower,0,1)
# soft puffs with a bit of structure, drawn once
R=np.random.default_rng(11);S=96;yy,xx=np.mgrid[0:S,0:S].astype(np.float32);rr=np.hypot(xx-S/2+.5,yy-S/2+.5)/(S/2);SPR=[]
for _ in range(14):
    n=sum(a*(lambda q:q/q.std())(cv2.GaussianBlur(R.normal(size=(S,S)).astype(np.float32),(0,0),g)) for g,a in ((10,.5),(5,.42),(2.4,.26)))
    SPR.append(np.clip(np.exp(-(rr/.52)**2)*(1+1.15*n),0,None)*np.clip((1-rr)/.25,0,1))
def stamp(A,j,x,y,r,rot,w):
    s=r/(S*.23);c,q=np.cos(rot)*s,np.sin(rot)*s;M=np.float32([[c,-q,0],[q,c,0]]);M[:,2]=np.array([x,y])-M[:,:2]@np.array([S/2-.5]*2)
    h=int(S*s*.72)+2;x0,y0=max(int(x)-h,0),max(int(y)-h,0);x1,y1=min(int(x)+h,1200),min(int(y)+h,400)
    if x1<=x0 or y1<=y0 or w<=0: return
    M[:,2]-=[x0,y0];A[y0:y1,x0:x1]+=w*cv2.warpAffine(SPR[j%14],M,(x1-x0,y1-y0),flags=cv2.INTER_LINEAR)
YE=np.array([170,250,310,400,500,560,640.]);XL=np.array([1507,1488,1484,1484,1486,1478,1455.]);XR=2*1570-XL
side=[(R.random(),R.uniform(.55,.8),d,R.uniform(-5,9),R.uniform(.7,1.35),R.integers(14),R.uniform(0,6.3)) for d in (-1,1) for _ in range(60)]
pad=[(R.random(),R.uniform(.75,1.),d,R.uniform(.35,1.),R.uniform(0,1),R.uniform(.8,1.3),R.integers(14),R.uniform(0,6.3)) for d in (-1,1) for _ in range(62)]
def steam(t):
    a=np.zeros((400,1200),np.float32);g=a.copy()
    for ph,life,d,off,z,j,rot in side:           # runs down the hull, quicker as it falls, then spills outwards
        u=((t-ph)%1)/life
        if u<1:
            y=175+(u**1.25)*430;x=np.interp(y,YE,XL if d<0 else XR)+d*(off+(6+abs(off)*2.2)*u+38*max(0,u-.6)**1.4*3)+3*np.sin(6.283*(u+ph))
            stamp(a,j,x*K,y*K,(4.5+11*u)*z,rot+d*1.6*u,.34*ss(u/.12)*(1-ss((u-.6)/.4)))
    for ph,life,d,reach,lift,z,j,rot in pad:     # rolls out over the pad and lifts at the edges
        u=((t-ph)%1)/life
        if u<1:
            q=1-(1-u)**1.7;x=1570+d*(25+(330 if d<0 else 300)*reach*q);y=636-6*z-(14+120*lift**1.5)*q**1.6*(.45+.55*reach)
            stamp(g,j,x*K,y*K,(7+20*q)*z,rot+d*1.8*u,.30*ss(u/.1)*(1-ss((u-.45)/.55)))
    return a*(1-front),g*(1-tower)*ss((655-Y/K)/16)
D=[(1214,124,29,.70,.75),(1384,250,22,.88,.9),(1790,196,25,.20,.8),(2146,262,28,.45,.6)]
bx,by=1998*K,57*K;rb=np.hypot(X-bx,Y-by);sx,sy=1569*K,67*K;dx,dy=X-sx,Y-sy;r=np.hypot(dx,dy);fade=np.clip(1-r/196,0,1)**1.5
def ray(a,L,wd):
    c,s=np.cos(a),np.sin(a);u=np.abs(dx*c+dy*s);v=np.abs(-dx*s+dy*c);return np.exp(-(v/(wd*np.clip(1-u/L,.02,1)))**2)*np.clip(1-u/L,0,1)**1.3
def layer(k): return ray(0,85+120*k,3)+ray(np.pi/2,85+120*k,3)+.6*ray(np.pi/4,55+70*k,2.2)+.6*ray(-np.pi/4,55+70*k,2.2)+1.1*np.exp(-(r/21)**2)+.55*np.exp(-(r/60)**2)
def scr(F,L,col): return 255-(255-np.clip(F,0,255))*(1-np.clip(L,0,1)[...,None]*np.array(col,np.float32)/255)
OR=[20,132,255];rlit=np.clip((B.mean(2)-12)/60,0,1);obj=np.clip(body+arm,0,1)
def dots(F,t):
    for x,y,q,ph,g in D:
        d=np.hypot(X-x*K,Y-y*K);q*=K;m=np.clip((q+1.5-d)/3,0,1)*(1-np.clip(front+body,0,1));z=np.cos(np.pi*(((t-ph+.5)%1)-.5))**4
        F=F*(1-m[...,None])+np.array([48,112,84],np.float32)*(.42+.75*g*z+.12)*m[...,None]
    return F
if __name__=='__main__':
    os.makedirs('f20',exist_ok=True);[os.remove(f) for f in glob.glob('f20/*')]
    for i in range(N):
        t=i/N;F=dots(B.copy(),t);th=2*np.pi*REV*t+np.pi*.5;c,z=np.cos(th),np.sin(th);fr=np.clip(z,0,1);near=.62+.38*z;left=np.clip(-c,0,1)
        F*=1-glass[...,None]*np.array([.72,.5,.3],np.float32)
        hx=bx+c*15;hot=np.exp(-((X-hx)/7.5)**2-((Y-by)/13)**2)*glass*near;F=scr(F,hot*1.05,[90,190,255])
        a,g=steam(t);tau=a+g;wx=X+3.2*np.sin(6.283*(t+Y/37+.3*np.sin(X/29)));wy=Y+2.4*np.sin(6.283*(t+X/43));tau=cv2.remap(tau,wx.astype(np.float32),wy.astype(np.float32),cv2.INTER_LINEAR)*(1-tower)*(1-arm)*ss((655-Y/K)/14)
        al=1-np.exp(-1.0*tau);sf=cv2.GaussianBlur(tau,(0,0),1.6);lo=np.roll(sf,3,0)      # lit from above
        sh=np.clip(.66+.62*np.clip(sf-lo,-.45,.45)+.10*sf,.34,1.06)
        col=np.array([208,207,205],np.float32)*sh[...,None]+np.array([6,46,92],np.float32)*(left**2*np.exp(-((Y-60)/170)**2)*.9)[...,None]
        F=F*(1-.8*al[...,None])+col*(.8*al)[...,None]
        q=(X-bx)*np.sign(c) if abs(c)>1e-6 else X*0-1;v=Y-by;Lb=250*abs(c)+1;wd=7+.17*np.clip(q,0,None)*(1+.8*fr)
        beam=np.exp(-(v/wd)**2)*np.exp(-np.clip(q,0,None)/(Lb*.6))*np.clip(q/14,0,1)*np.clip(1-q/(Lb*1.6),0,1)*abs(c)**.6*near
        core=np.exp(-(v/(2.2+.045*np.clip(q,0,None)))**2)*np.exp(-np.clip(q,0,None)/(Lb*.3))*np.clip(q/14,0,1)*abs(c)**.6*near
        face=fr**3*(np.exp(-(rb/24)**2)*.7+np.exp(-(rb/70)**2)*.4);amb=np.exp(-(rb/38)**2)*.2*(1-glass)
        lit=left*np.exp(-((Y-50)/95)**2)*np.clip((X-845)/70,0,1)*obj*rlit*.5
        F=scr(F,beam*.85*(1-.55*body)+core*.7*(1-body)+face+amb+lit,OR);F=scr(F,fr**6*np.exp(-(rb/10)**2),[170,215,255])
        up=float(np.clip((left-.55)/.45,0,1))**1.6*.8*near
        if up>.01: F=scr(F,layer(up)*up*fade*1.15,[120,214,255])
        cv2.imwrite(f'f20/{i:03d}.png',np.clip(F+.5,0,255).astype('uint8'))
    out='../hero20/agc-hero-20-t-minus-one.gif';enc('f20',out,colors=170,scale=4);print(out,os.path.getsize(out))
