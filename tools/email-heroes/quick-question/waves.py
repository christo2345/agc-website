"""Quick question header, outgoing version: no incoming streaks or travelling light, orange waves leave the dish."""
import numpy as np, cv2
from PIL import Image
O=np.array([243,176,73],np.float32)
def run(src,dst,mp,s,dotbox):
    im=Image.open(src);F=[];D=[]
    for i in range(im.n_frames): im.seek(i);F.append(np.asarray(im.convert('RGB')).copy());D.append(im.info.get('duration',100))
    h,w=F[0].shape[:2];yy,xx=np.mgrid[0:h,0:w].astype(np.float32);tx,ty=mp(862,97)
    def gold(a,box):
        x0,y0,x1,y1=[int(v) for v in box];m=np.zeros((h,w),np.uint8);r=a[y0:y1,x0:x1].astype(int)
        m[y0:y1,x0:x1]=((r[...,0]-r[...,2]>9)&(r[...,0]>=r[...,1]-1)).astype(np.uint8)*255
        return cv2.dilate(m,np.ones((5,5),np.uint8))
    def clean(a):
        m=gold(a,(*mp(630,0 if s==1 else 2),*mp(856,112)))
        m[np.hypot(xx-tx,yy-ty)<20*s]=0
        return cv2.inpaint(a[...,::-1].copy(),m,5,cv2.INPAINT_TELEA)[...,::-1]
    A=F[0].astype(np.float32);rt=np.hypot(xx-tx,yy-ty)
    def line(pts,wd,bl):
        m=np.zeros((h,w),np.uint8);cv2.polylines(m,[np.round(np.array([mp(*p) for p in pts])*8).astype(np.int32)],False,255,max(1,int(round(wd*s))),cv2.LINE_AA,3)
        return cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),bl*s)
    # plain night sky fitted around the dish, laid over the old streaks and star
    x0,y0=mp(600,0);x1,y1=mp(840,110);y0=max(0,y0);R=(slice(int(y0),int(y1)),slice(int(x0),int(x1)))
    px,py,pc=xx[R].ravel(),yy[R].ravel(),A[R].reshape(-1,3);ok=(pc.max(1)<26)&(pc[:,0]-pc[:,2]<2)
    M=np.stack([np.ones(ok.sum()),px[ok],py[ok]],1);co=np.linalg.lstsq(M,pc[ok],rcond=None)[0]
    B=(co[0]+xx[...,None]*co[1]+yy[...,None]*co[2]).astype(np.float32)+np.random.default_rng(1).normal(0,.8,(h,w,1)).astype(np.float32)
    c1=line([(630,26),(665,19),(705,18),(745,26),(785,42),(825,68),(862,97)],62,5);c2=line([(645,62),(690,53),(730,50),(770,55),(810,69),(862,97)],62,5)
    star=np.exp(-(rt/(84*s))**6)
    # keep the dish: everything on the dish side of its rim stays
    dish=np.zeros((h,w),np.uint8);cv2.fillPoly(dish,[np.round(np.array([mp(*p) for p in [(791,232),(800,208),(821,173),(845,149),(876,124),(912,97),(947,73),(998,46),(1050,31),(1200,25),(1200,400),(780,400)]])).astype(np.int32)],255);dish=cv2.GaussianBlur(dish.astype(np.float32)/255,(0,0),.8)
    cov=np.clip(np.maximum(np.maximum(c1,c2)*1.4,star),0,1)*(1-dish)
    A=A*(1-cov[...,None])+B*cov[...,None]
    # star rays over the dish face: calm them down with the dish's own colours
    warm=((A[...,0]-A[...,2]>12)&(rt<120*s)&(dish>.5)).astype(np.uint8)*255
    rim=line([(797,235),(806,210),(828,177),(850,155),(882,129),(918,102),(952,79),(1000,52)],15,.6);warm[rim>.25]=0
    A=cv2.inpaint(np.clip(A,0,255).astype(np.uint8)[...,::-1].copy(),cv2.dilate(warm,np.ones((3,3),np.uint8)),4,cv2.INPAINT_TELEA)[...,::-1].astype(np.float32)
    # the feed arm runs up to a small round sender
    arm=line([(900,140),(866,101)],11,.7);hi=line([(899,137),(867,100)],3,1.0)
    lim=(rt<56*s);A=np.where((lim&(arm>0))[...,None],A*(1-arm[...,None])+np.array([38,39,42],np.float32)*arm[...,None],A);A=A+(hi*lim*46)[...,None]
    ball=np.clip((8.5*s-rt)+.5,0,1)[...,None];A=A*(1-ball)+np.array([243,176,73],np.float32)*ball
    z=np.maximum(np.clip(cov*4,0,1),((rt<120*s)&(dish>.5)).astype(np.float32));z=np.maximum(z,(rt<60*s).astype(np.float32))
    d2=mp(948,28);z[np.hypot(xx-d2[0],yy-d2[1])<25*s]=0
    d1=mp(670,70);dd=np.clip((16.5*s-np.hypot(xx-d1[0],yy-d1[1]))/2.2+.5,0,1)
    far1=1-np.clip((np.hypot(xx-d1[0],yy-d1[1])-22*s)/(5*s),0,1);z=np.maximum(z,far1);A=A*(1-far1[...,None])+B*far1[...,None]
    ang=np.arctan2(yy-ty,xx-tx);ax=np.arctan2(97-208,862-968)-np.radians(12);da=np.angle(np.exp(1j*(ang-ax)))
    N=len(F);out=[]
    for i,f in enumerate(F):
        a=f.astype(np.float32);a=a*(1-z[...,None])+A*z[...,None]
        am=(.42+.22*np.sin(2*np.pi*i/N+.8))*dd[...,None];a=a*(1-am)+np.array([140,205,70],np.float32)*am
        pul=0
        for j in range(3):
            t=((i/N*3+j)%3)/2.6
            if t<1:
                R=(22+(205 if s==1 else 150)*t)*s;wd=(2.6+1.6*t)*s;half=.60
                al=np.exp(-((rt-R)/wd)**2)*np.clip((half-np.abs(da))/.10,0,1)*min(1,t/.10)*(1-t)**.8
                gl=np.exp(-((rt-R)/(wd*4))**2)*np.clip((half-np.abs(da))/.16,0,1)*min(1,t/.10)*(1-t)**.8*.22
                al=np.clip(al+gl,0,1)[...,None];a=a*(1-al)+O*al
            t0=(i/N*3+j)%3;pul+=np.exp(-((t0 if t0<1.5 else t0-3)/.22)**2)
        a=a+(np.exp(-(rt/(17*s))**2)*(.12+.42*min(pul,1)))[...,None]*np.array([255,190,90],np.float32)
        out.append(np.clip(a+.5,0,255).astype(np.uint8))
    st=np.vstack([out[i] for i in (0,5,11,N//2)])
    q=Image.fromarray(st).quantize(colors=250,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE);pal=q.getpalette()[:750]+[243,176,73,180,130,56,110,82,40]+[0,0,0]*3
    ref=Image.new('P',(1,1));ref.putpalette(pal[:768])
    p=[Image.fromarray(o).quantize(palette=ref,dither=Image.Dither.NONE) for o in out]
    p[0].save(dst,save_all=True,append_images=p[1:],duration=D,loop=0,disposal=1)
run('qw2.gif','qw3.gif',lambda x,y:(x,y),1,None)
run('qp2.gif','qp3.gif',lambda x,y:((x-797)*.807+493,(y-35)*.807+379),.807,None)
