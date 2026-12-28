import cv2;cv2.setNumThreads(1)
import numpy as np,sys,subprocess
from agc_green import agc
AG=np.array([75,198,146],np.float32);LW=np.array([.11,.59,.30],np.float32)
def true_green(I,k=1.0):
    '''every green becomes AGC green #92C64B plus neutral light, same brightness'''
    b,g,r=I[...,0],I[...,1],I[...,2];amt=np.clip(g-(r+b)/2,0,None)/88.*k;w=np.clip((amt-.02)/.06,0,1)[...,None]
    L=I@LW;amt=np.minimum(amt,L/float(AG@LW));n=np.clip(L-amt*float(AG@LW),0,255);return I*(1-w)+(n[...,None]+AG*amt[...,None])*w
S=true_green(cv2.imread('src.png').astype(np.float32),.92);H,W=S.shape[:2];yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
E3=lambda a,b,s:float((lambda t:t*t*t*(t*(6*t-15)+10))(np.clip((s-a)/(b-a),0,1)))
X0,X1,Y0,Y1,XC=124,1130,262,932,627
g8=lambda x:np.clip(x,0,255).astype(np.uint8)
# clean view: no seam, no lamp reflections
m=np.zeros((H,W),np.uint8);m[Y0-12:Y1+14,XC-6:XC+7]=255
cl=cv2.inpaint(g8(S),m,5,cv2.INPAINT_TELEA).astype(np.float32);md=cv2.medianBlur(g8(S),31).astype(np.float32)
for a,b in((222,292),(968,1036)):
    w=np.zeros((H,W),np.float32);w[272:334,a:b]=1;w=cv2.GaussianBlur(w,(0,0),4)[...,None];cl=cl*(1-w)+md*w
gl=((xx>=X0)&(xx<X1)&(yy>=Y0)&(yy<Y1)).astype(np.float32);gl3=gl[...,None];gx=gl3.copy();gx[Y0-12:Y1+14,XC-7:XC+8]=1
V=S*(1-gx)+cl*gx;PD=(S-V)                       # what the glass itself adds: seam and reflections
pad=cv2.copyMakeBorder(g8(V[Y0:Y1,X0:X1]),90,90,90,90,cv2.BORDER_REPLICATE);B=np.zeros_like(S);B[Y0:Y1,X0:X1]=cv2.GaussianBlur(pad,(0,0),24)[90:-90,90:-90]
rng=np.random.default_rng(4);gr=cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype(np.float32),(0,0),1.0);gr=(gr/gr.std()*2.2)[...,None]
gs=lambda cx,cy,a,b:np.exp(-((xx-cx)/a)**2-((yy-cy)/b)**2)[...,None]
ic=lambda y,x:np.array([y[0],y[1],y[2]],np.float32)*x
FR=B*.55+np.array([64,66,63],np.float32)+gr
SUNF=ic((165,190,178),1)*gs(627,640,430,170)*.36
LT=ic((232,244,238),1)*(.78*gs(627,560,1000,520)+.45*gs(627,610,430,230))
sky=np.clip((648+((xx-627)/503)**2*50-yy)/6+.5,0,1)[...,None]
SKG=(AG*gs(627,650,300,95)*.30+ic((205,235,220),1)*gs(627,650,110,45)*.42)*sky
rd=lambda k:cv2.imread(k+'.png',-1).astype(np.float32)
hd=rd('head')[...,3]/255;hg=rd('head_g')[...,3]/255;ur=rd('url');GR=np.array([75,198,146],np.float32)
def star(p):return (np.exp(-np.hypot(xx-1130,yy-249)/14)+.8*np.exp(-np.abs(xx-1130)/60-np.abs(yy-249)/1.6)+.8*np.exp(-np.abs(yy-249)/50-np.abs(xx-1130)/1.6)+.25*np.exp(-np.hypot(xx-1130,yy-249)/60))[...,None]*np.array([70,175,255],np.float32)*p
def shift(A,k):
    """the two panes move apart; everything on them moves with them, clipped by the frame"""
    if k<=0:return A
    o=np.zeros_like(A);k=int(round(k)) if 0 else k
    M=np.float32([[1,0,-k],[0,1,0]]);a=A.copy();a[:,XC:]=0;o=cv2.warpAffine(a,M,(W,H));b=A.copy();b[:,:XC]=0;M[0,2]=k;return o+cv2.warpAffine(b,M,(W,H))
N=540;ONE=gl.copy()
def frame(i,T=None,show=None):
    s=i/30.;film=True
    op=1-E3(.7,4.1,s)*(1-E3(9.6,13.0,s));k=op*505
    sun=E3(3.7,6.5,s)*(1-E3(15.6,17.8,s))
    F=V+SKG*sun*gl3
    pane=shift(ONE,k)*gl if k>0 else ONE
    if film:
        eL=eR=X1+99
        f=np.where(xx<XC,np.clip((eL-xx)/2+.5,0,1),np.clip((eR-xx)/2+.5,0,1))*gl
        e=np.where(xx<XC,xx-eL,xx-eR);act=np.where(xx<XC,eL<XC+15,eR<X1+15)
        fm=f*(1-hd);gn=f*hg;le=f*hd
        ed=(np.exp(-((e+5)/5)**2)*60*act*gl*(f>0));sh=np.exp(-np.clip(e,0,99)/14)*(e>0)*.4*act*gl
        if k>0:fm,gn,le=[shift(q,k)*gl for q in(fm,gn,le)];ed=ed*0;sh=sh*0
        F=F*(1-sh[...,None]);fr=FR+SUNF*sun
        lit=F*(.9-.6*sun*(1-op))+LT*sun*(1-op)**.8
        F=F*(1-le[...,None])+lit*le[...,None];F=F*(1-fm[...,None])+fr*fm[...,None];F=F*(1-gn[...,None])+GR*gn[...,None];F=F+ed[...,None]
        pdk=(1-.75*f)[...,None]*(op<.999)
    else:pdk=1
    F=F+(shift(PD,k) if k>0 else PD)*gx*pdk
    if k>0:
        for x,sg in((XC-k,-1),(XC+k,1)):
            d=(xx-x)*sg;F=F*(1-(np.exp(-(d/2.2)**2)*.55*gl*(op<.999))[...,None])+(np.exp(-((d-3)/1.6)**2)*50*gl*min(1,op*20)*(op<.999))[...,None]
    fl=np.clip((yy-945)/10,0,1)[...,None];F=F*(1+fl*sun*(.28*gs(627,960,260,260)+.08))
    pu=E3(6.4,7.2,s)*(1-E3(7.4,8.8,s));F=F+star(pu+.08*(1+np.sin(2*np.pi*4*s/18)))
    u=E3(12.5,13.7,s)*(1-E3(16.0,17.2,s))
    if u>0:a=ur[...,3:]/255*u;F=F*(1-a)+ur[...,:3]*a
    F=F+np.random.default_rng(i).normal(0,.8,(H,W,1))
    return cv2.resize(g8(F),(1080,1080),interpolation=cv2.INTER_AREA)
if __name__=='__main__':
  if len(sys.argv)>1:
    n=[cv2.resize(frame(int(float(x)*30)),(620,620),interpolation=cv2.INTER_AREA) for x in sys.argv[1].split(',')];cv2.imwrite('sheet.png',np.vstack([np.hstack(n[j:j+3]) for j in range(0,len(n),3)]))
  else:
    from multiprocessing import Pool
    p=subprocess.Popen('ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s 1080x1080 -r 30 -i - -c:v libx264 -crf 19 -preset veryfast -pix_fmt yuv420p -movflags +faststart out.mp4'.split(),stdin=subprocess.PIPE)
    with Pool() as po:
        for f in po.imap(frame,range(N),4): p.stdin.write(f.tobytes())
    p.stdin.close();p.wait()
