# Mission cancelled: rotating red beacon (the beam sweeps round horizontally), thick smoke drifting up. No star.
import numpy as np,cv2,os,glob,subprocess
K=1200/2172;N=48;REV=2
B=cv2.resize(cv2.imread('../hero9/still2x.png'),(1200,400),interpolation=cv2.INTER_AREA).astype(np.float32)
Y,X=np.mgrid[0:400,0:1200].astype(np.float32)
rk=np.array([(1662,38),(1635,58),(1605,105),(1585,150),(1570,200),(1561,260),(1560,335),(1556,336),(1556,372),(1575,374),(1530,430),(1500,520),(1500,600),(1900,600),(1900,38)],np.float32)*K
R=np.zeros((400,1200),np.uint8);cv2.fillPoly(R,[np.int32(np.round(rk*16))],255,cv2.LINE_AA,4);R=R.astype(np.float32)/255
def box(x0,y0,x1,y1,f): return np.clip(np.minimum(np.minimum(X-x0*K,x1*K-X),np.minimum(Y-y0*K,y1*K-Y))/f,0,1)
# smoke beside the rocket (black background)
Z=box(1395,0,1700,425,10)*(1-R)
S=np.clip(B.mean(2)-2,0,None)*Z
hid=((R>.02)).astype(np.uint8)*255; hid=cv2.dilate(hid,np.ones((3,3)))
Se=cv2.inpaint(np.clip(S,0,255).astype('uint8'),(hid*(box(1500,0,1760,440,1)>0)).astype('uint8'),6,cv2.INPAINT_TELEA).astype(np.float32)
Se=cv2.GaussianBlur(Se,(0,0),.7)
clean=B-S[...,None]
# smoke in front of the lower body
F0=box(1618,392,1725,512,9)
base2=cv2.GaussianBlur(B,(0,0),1)
mx=np.concatenate([[0]]) 
def warp(img,d,t,amp):
    sway=amp*np.sin(2*np.pi*(t+Y/95.))*np.clip((330-Y)/200,.15,1)
    return cv2.remap(img,X+sway,Y+d,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=0)
D=[(1211,125,28,.70,.6),(2135,88,28,.45,.5),(2155,257,28,.92,.6)]
bx,by=2037*K,72*K;rb=np.hypot(X-bx,Y-by)
dome=np.clip((.5-np.maximum(np.abs(X-bx)/(45*K),0))*0+1,0,1)*(np.abs(X-bx)<44*K)*(Y<101*K)*(((X-bx)/(44*K))**2+(np.minimum(Y-70*K,0)/(41*K))**2<1.02)
glass=cv2.GaussianBlur(dome.astype(np.float32),(0,0),.8)
rlit=np.clip(B.mean(2)/70,0,1)
halo=np.exp(-(rb/34)**2)*.55+np.exp(-(rb/85)**2)*.28
os.makedirs('f9',exist_ok=True);[os.remove(f) for f in glob.glob('f9/*')]
for i in range(N):
    t=i/N;F=clean.copy()
    sm=0;P=2
    for j in range(P):
        p=(t+j/P)%1;w=np.sin(np.pi*p)**2
        sm=sm+w*warp(Se,46*(p-.5),t,2.6)
    sb=cv2.GaussianBlur(sm,(0,0),7);sb2=cv2.GaussianBlur(sm,(0,0),16)
    sm=(sm*1.55+sb*1.5+sb2*1.3)*(1-R)
    F+=(150*(1-np.exp(-sm/110)))[...,None]
    fr=0
    for j in range(P):
        p=(t+j/P)%1;w=np.sin(np.pi*p)**2
        fr=fr+w*cv2.remap(B,X+1.6*np.sin(2*np.pi*(t+Y/30.)),Y+12*(p-.5),cv2.INTER_LINEAR)
    F=F*(1-F0[...,None])+fr*F0[...,None]
    for x,y,q,ph,g in D:
        d=np.hypot(X-x*K,Y-y*K);q*=K;m=np.clip((q+2.5-d)/4,0,1);z=np.cos(np.pi*(((t-ph+.5)%1)-.5))**4
        F*=(1+m*(-.28+(.28+g)*z))[...,None]
    th=2*np.pi*REV*t+np.pi*.5; c,z=np.cos(th),np.sin(th)       # c: left/right, z: towards the viewer (+) or away (-)
    front=np.clip(z,0,1); near=.62+.38*z
    F*=1-glass[...,None]*np.array([.78,.78,.45],np.float32)                                   # lamp at rest, then lit where the reflector points
    hx=bx+c*19; hot=np.exp(-((X-hx)/8.5)**2-((Y-by)/15)**2)*glass*near
    L=np.clip(hot*1.0,0,1)[...,None];F=255-(255-np.clip(F,0,255))*(1-L*np.array([70,80,255],np.float32)/255)
    dx=(X-bx)*np.sign(c) if abs(c)>1e-6 else X*0-1; dy=Y-by
    Lb=250*abs(c)+1; wd=7+.17*np.clip(dx,0,None)*(1+.8*front)
    beam=np.exp(-(dy/wd)**2)*np.exp(-np.clip(dx,0,None)/(Lb*.55))*np.clip(dx/14,0,1)*np.clip(1-dx/(Lb*1.5),0,1)*abs(c)**.6*near
    core=np.exp(-(dy/(2.2+.045*np.clip(dx,0,None)))**2)*np.exp(-np.clip(dx,0,None)/(Lb*.3))*np.clip(dx/14,0,1)*abs(c)**.6*near
    face=front**3*(np.exp(-(rb/26)**2)*.75+np.exp(-(rb/75)**2)*.42)   # beam looks straight at us
    amb=np.exp(-(rb/42)**2)*.22*(1-glass)
    lit=np.clip(-c,0,1)*np.exp(-((Y-60)/75)**2)*np.clip((X-(905-0*Y))/60,0,1)*R*rlit*.42  # red light on the rocket's side when the beam passes it
    L=np.clip(beam*.95+core*.75+face+amb+lit,0,1)[...,None]
    F=255-(255-F)*(1-L*np.array([38,34,255],np.float32)/255)
    F=255-(255-F)*(1-np.clip(front**6*np.exp(-(rb/11)**2),0,1)[...,None]*np.array([150,165,255],np.float32)/255)
    cv2.imwrite(f'f9/{i:03d}.png',np.clip(F+.5,0,255).astype('uint8'))
out='../hero9/agc-hero-cancelled.gif'
subprocess.run(['ffmpeg','-v','error','-y','-framerate','10','-i','f9/%03d.png','-lavfi','split[a][b];[a]palettegen=max_colors=255:stats_mode=full:reserve_transparent=1[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle','-loop','0',out],check=True);print(out,os.path.getsize(out))
