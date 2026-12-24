# Passport. 18 "Time to renew": the stamp spot is empty (dashed ring), a light keeps circling it, the star flashes each time it passes.
# 19 "Documents approved": first picture = stamped; the stamp fades, then lands again and the star flashes.
import numpy as np,cv2,os,glob,subprocess
K=1200/2172
rd=lambda n:cv2.resize(cv2.imread(f'../hero{n}/still2x.png'),(1200,400),interpolation=cv2.INTER_AREA).astype(np.float32)
A,S=rd(18),rd(19)
Y,X=np.mgrid[0:400,0:1200].astype(np.float32)
def ss(v): v=np.clip(v,0,1); return v*v*(3-2*v)
c0=np.array([1838,366.])*K;u=np.array([.796,-.606]);vv=np.array([.606,.796]);ra,rb=109*K,78*K
def P(th): return c0+ra*np.cos(th)*u+rb*np.sin(th)*vv
TH=np.linspace(0,2*np.pi,1441);Q=np.array([P(a) for a in TH]);L_=np.r_[0,np.cumsum(np.hypot(*np.diff(Q,axis=0).T))];L_/=L_[-1]
star=np.array([1891,279.])*K;q0=L_[np.argmin(np.hypot(*(Q-star).T))]
def pos(q): q=(q+q0)%1;return np.interp(q,L_,Q[:,0]),np.interp(q,L_,Q[:,1])
G4=np.zeros((1600,4800),np.uint8);nd=18
for i in range(nd):
    pts=np.array([pos((i+f)/nd) for f in np.linspace(-.29,.29,14)])*4
    cv2.polylines(G4,[np.int32(np.round(pts*16))],False,255,11,cv2.LINE_AA,4)
dash=cv2.resize(G4,(1200,400),interpolation=cv2.INTER_AREA).astype(np.float32)/255
glow=cv2.GaussianBlur(dash,(0,0),5)
gold=np.array([70,176,236],np.float32)
def dashed(F,k): return F*(1-.85*k*dash[...,None])+gold*.85*k*dash[...,None]+gold*(.28*k*glow[...,None])
dx,dy=X-star[0],Y-star[1];r=np.hypot(dx,dy);fade=np.clip(1-r/196,0,1)**1.5
def ray(a,L,wd):
    c,s=np.cos(a),np.sin(a);uu=np.abs(dx*c+dy*s);w=np.abs(-dx*s+dy*c)
    return np.exp(-(w/(wd*np.clip(1-uu/L,.02,1)))**2)*np.clip(1-uu/L,0,1)**1.3
def layer(k): return ray(0,85+120*k,3)+ray(np.pi/2,85+120*k,3)+.6*ray(np.pi/4,55+70*k,2.2)+.6*ray(-np.pi/4,55+70*k,2.2)+1.1*np.exp(-(r/21)**2)+.55*np.exp(-(r/60)**2)
def scr(F,L,col): return 255-(255-np.clip(F,0,255))*(1-np.clip(L,0,1)[...,None]*np.array(col,np.float32)/255)
D=[(1214,123,28,.70,.75),(2131,83,29,.45,.6),(2154,252,30,.92,.75)]
def dots(F,t):
    for x,y,q,p,g in D:
        d=np.hypot(X-x*K,Y-y*K);q*=K;m=np.clip((q+2.5-d)/4,0,1);z=np.cos(np.pi*(((t-p+.5)%1)-.5))**4;F=F*(1+m*(-.28+(.28+g)*z))[...,None]
    return F
def save(fd,out,n):
    subprocess.run(['ffmpeg','-v','error','-y','-framerate','10','-i',fd+'/%03d.png','-lavfi','split[a][b];[a]palettegen=max_colors=255:stats_mode=full:reserve_transparent=1[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle','-loop','0',out],check=True);print(out,os.path.getsize(out))
def prep(fd): os.makedirs(fd,exist_ok=True);[os.remove(f) for f in glob.glob(fd+'/*')]
prep('f18');N=56
for i in range(N):
    t=i/N;q=(2*t+.5)%1;F=dots(dashed(A.copy(),1.),t)
    up=float(ss(q/.10)*(1-ss((q-.14)/.50)))
    if up>0:F=scr(F,layer(up*.8)*up*fade*1.15,[120,214,255])
    for j in range(16):
        x,y=pos(q-j*.012);d2=((X-x)**2+(Y-y)**2)/3.4
        F=scr(F,(1-j/16)**1.3*(.9*np.exp(-d2/10)+.13*np.exp(-d2/150)),[150,226,255])
    cv2.imwrite(f'f18/{i:03d}.png',np.clip(F+.5,0,255).astype('uint8'))
save('f18','../hero18/agc-hero-18-time-to-renew.gif',N)
prep('f19');N=64
near=np.clip(1-(np.hypot(X-c0[0],Y-c0[1])-88)/30,0,1)
St=np.clip(S-A,0,None)*near[...,None]      # the stamp with its glow and star, on its own
B=S*(1-near[...,None])+A*near[...,None]
F0,F1,L0,L1=.22,.36,.44,.545               # stamp fades out / comes down
for i in range(N):
    t=i/N;F=B.copy()
    gone=ss((t-F0)/(F1-F0))*(1-ss((t-L1)/.03));F=dashed(F,gone)
    if t<F1: F=F+St*(1-ss((t-F0)/(F1-F0)))
    elif t>=L0:
        v=min((t-L0)/(L1-L0),1);sc=1+.75*(1-ss(v)**1.0)**1.4;op=ss(v/.7)
        M=np.array([[sc,0,c0[0]*(1-sc)],[0,sc,c0[1]*(1-sc)-34*(1-ss(v))]],np.float32)
        T=cv2.warpAffine(St,M,(1200,400));bl=6*(1-ss(v))
        if bl>.4:T=cv2.GaussianBlur(T,(0,0),bl)
        F=F*(1-.35*op*np.clip(T.max(2)/160,0,1))[...,None]+T*op
    F=dots(F,t);up=float(ss((t-L1)/.05)*(1-ss((t-L1-.08)/.28)))
    if up>0:F=scr(F,layer(up)*up*fade*1.25+up*.22*np.exp(-(np.hypot(X-c0[0],Y-c0[1])/70)**2),[120,214,255])
    cv2.imwrite(f'f19/{i:03d}.png',np.clip(F+.5,0,255).astype('uint8'))
save('f19','../hero19/agc-hero-19-documents-approved.gif',N)
