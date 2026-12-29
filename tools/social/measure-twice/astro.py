import numpy as np,cv2
E3=lambda a,b,s:float((lambda t:t*t*t*(t*(6*t-15)+10))(np.clip((s-a)/(b-a),0,1)))
V=lambda *a:np.array(a,np.float64)
PX=56.;SS=3;GX,GY=1159.,605.;CW,CH=200,200;OX,OY=122,176          # pixels per metre, spot on the ground, tile
AG=V(75,198,146)
STAND=dict(p=V(0,1.0),lean=4.,fl=V(.07,.1,.15),fr=V(-.07,.1,-.15),hl=V(.16,.86,.36),hr=V(.16,.86,-.36),yaw=32.,head=0.)
KNEEL=dict(p=V(-.02,.50),lean=52.,fl=V(.34,.1,.17),fr=V(-.60,.19,-.12),hl=V(.60,.21,.10),hr=V(.60,.21,-.10),yaw=28.,head=-8.)
CALL=dict(STAND,hl=V(.42,1.70,.34),lean=0.)
AGAIN=dict(STAND,hl=V(.20,2.02,.34),lean=-4.,head=-10.)
CROUCH=dict(p=V(-.05,.72),lean=22.,fl=V(.07,.1,.17),fr=V(-.07,.1,-.17),hl=V(-.10,.72,.42),hr=V(-.10,.72,-.42),yaw=55.,head=0.)
YAY=dict(p=V(0,.98),lean=-3.,fl=V(.05,.1,.20),fr=V(-.12,.18,-.18),hl=V(.12,1.96,.55),hr=V(.12,1.96,-.55),yaw=66.,head=-10.)
WAVE=dict(STAND,hl=V(.12,1.92,.55),yaw=70.,lean=0.)
KEY=[(0,STAND),(.5,STAND),(1.2,CALL),(2.1,CALL),(3.1,KNEEL),(4.2,KNEEL),(5.2,STAND),(6.0,AGAIN),(6.9,AGAIN),(7.6,STAND),(8.3,STAND),(9.4,KNEEL),(10.3,KNEEL),(11.1,CROUCH),(11.35,CROUCH),(11.75,YAY),(12.5,YAY),(12.95,CROUCH),(13.7,WAVE),(15.5,WAVE),(16.6,STAND),(17.1,STAND)]
def pose(s):
    for (a,A),(b,B) in zip(KEY,KEY[1:]):
        if a<=s<=b:
            t=E3(a,b,s);P={k:A[k]*(1-t)+B[k]*t for k in A};break
    w=E3(.9,1.3,s)*(1-E3(2.0,2.5,s));P['hl']=P['hl']+V(-.20,-.02,0)*w*np.sin(2*np.pi*1.5*(s-1.2))
    w=E3(5.8,6.2,s)*(1-E3(6.7,7.1,s));P['hl']=P['hl']+V(.16,-.02,0)*w*np.sin(2*np.pi*1.4*(s-6))
    w=E3(13.4,13.9,s)*(1-E3(15.3,15.9,s));P['hl']=P['hl']+V(0,-.03,.17)*w*np.sin(2*np.pi*1.2*(s-13.7))
    w=E3(3.1,3.4,s)*(1-E3(3.9,4.2,s))+E3(9.4,9.7,s)*(1-E3(10,10.3,s));P['head']=P['head']+w*9*np.sin(2*np.pi*.9*(s-3.2))
    P['p']=P['p']+V(0,.006*np.sin(2*np.pi*6*s/17));P['lean']=P['lean']+1.2*np.sin(2*np.pi*4*s/17)
    hop=lambda a,b,h:h*4*(lambda t:t*(1-t))(np.clip((s-a)/(b-a),0,1))
    up=hop(5.0,5.9,.16)+hop(7.3,8.2,.16)+hop(11.55,12.85,.55);dx=-.42*(E3(5.0,5.9,s)-E3(7.3,8.2,s))
    return P,up,dx
def ik(a,t,l1,l2,pole):
    d=t-a;n=np.linalg.norm(d);m=min(n,(l1+l2)*.995);u=d/n;t=a+u*m;c=(l1*l1+m*m-l2*l2)/(2*m);h=np.sqrt(max(l1*l1-c*c,0));w=pole-u*(pole@u);w/=np.linalg.norm(w)+1e-9;return a+u*c+w*h,t
def prims(P):
    r=np.radians(P['lean']);ax=V(np.sin(r),np.cos(r),0);fw=V(np.cos(r),-np.sin(r),0);z=V(0,0,1);pel=V(P['p'][0],P['p'][1],0);L=[]
    cap=lambda a,b,r1,r2,m:L.append(('c',a,b,r1,r2,m))
    ch=pel+ax*.40
    cap(pel+ax*.02,ch,.185,.235,0)
    for sd,f,h in((1,P['fl'],P['hl']),(-1,P['fr'],P['hr'])):
        hip=pel+z*.115*sd;k,f2=ik(hip,f+V(0,.06,0),.45,.42,V(1,.15,.05*sd))
        cap(hip,k,.135,.112,0);cap(k,f2,.112,.10,0);td=f2-k;td/=np.linalg.norm(td);toe=V(1,0,0) if td[1]<-.55 else V(.35,-.94,0) if td[0]<-.5 else V(1,0,0)
        cap(f2-V(0,.055,0)-toe*.05,f2-V(0,.065,0)+toe*.17,.085,.075,2)
        mid=hip*.55+k*.45;du=(k-hip)/np.linalg.norm(k-hip)*.010;cap(mid-du,mid+du,.134,.134,3)
        s0=pel+ax*.47+z*.25*sd;e,h2=ik(s0,h,.32,.31,V(-.35,-1,.55*sd))
        cap(s0,e,.112,.092,0);cap(e,h2,.092,.078,0);cap(h2,h2+(h2-e)/np.linalg.norm(h2-e)*.07,.078,.07,2)
        mid=s0*.5+e*.5;du=(e-s0)/np.linalg.norm(e-s0)*.008;cap(mid-du,mid+du,.112,.112,3)
    bk=pel+ax*.33-fw*.27;L.append(('b',bk,(fw,ax,z),V(.09,.27,.19),.05,0))
    hr=np.radians(P['lean']*.55+P['head']);hu=V(np.sin(hr),np.cos(hr),0);hf=V(np.cos(hr),-np.sin(hr),0);hc=pel+ax*.60+hu*.15;L.append(('s',hc,hf,hu,.205,1));return L
def sdf(p,L):
    D=[]
    for q in L:
        if q[0]=='c':
            _,a,b,r1,r2,m=q;ba=b-a;t=np.clip((p-a)@ba/(ba@ba+1e-9),0,1);D.append(np.linalg.norm(p-a-t[:,None]*ba,axis=1)-(r1+(r2-r1)*t))
        elif q[0]=='b':
            _,c,B,hs,r,m=q;d=p-c;qv=np.abs(np.stack([d@B[0],d@B[1],d@B[2]],1))-(hs-r);D.append(np.linalg.norm(np.maximum(qv,0),axis=1)+np.minimum(qv.max(1),0)-r)
        else:D.append(np.linalg.norm(p-q[1],axis=1)-q[4])
    D=np.array(D);k=.022;S=-k*np.log(np.exp(-np.clip(D,-1,2)/k).sum(0)+1e-30);return S,D
def tile(s):
    P,up,dx=pose(s);L=prims(P);y=np.radians(P['yaw']);c,sn=np.cos(y),np.sin(y);pt=np.radians(5)
    # body axes seen on screen: x right, y up, z towards the camera
    M=np.array([[-c,0,sn],[0,1,0],[sn,0,c]])@np.eye(3);Rx=np.array([[1,0,0],[0,np.cos(pt),-np.sin(pt)],[0,np.sin(pt),np.cos(pt)]]);R=Rx@M     # screen = R @ body
    n=SS;yy,xx=np.mgrid[0:CH*n,0:CW*n];sx=(xx/n-OX)/PX+dx*c;sy=-(yy/n-OY)/PX-up
    q0=np.stack([sx,sy,np.full(sx.shape,2.)],-1).reshape(-1,3);o=q0@R;d=R.T@V(0,0,-1);T=np.zeros(len(o));act=np.arange(len(o));hit=np.zeros(len(o),bool)
    for _ in range(46):
        S,_d=sdf(o[act]+T[act,None]*d,L);T[act]+=S*.95;h=S<.0025;hit[act[h]]=1;act=act[(~h)&(T[act]<4)]
        if not len(act):break
    I=np.zeros((len(o),3),np.float32);id=np.where(hit)[0];p=o[id]+T[id,None]*d;S,D=sdf(p,L);e=.004
    N=np.stack([sdf(p+V(e,0,0),L)[0]-S,sdf(p+V(0,e,0),L)[0]-S,sdf(p+V(0,0,e),L)[0]-S],1)
    N=N+.00012*np.stack([np.sin(p[:,1]*95+p[:,2]*40),np.sin(p[:,1]*120+p[:,0]*60),0*p[:,0]],1);N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
    mats=np.array([l[-1] for l in L]);mt=mats[D.argmin(0)]
    Lw=V(.66,.62,.42);Lw/=np.linalg.norm(Lw);lb=R.T@Lw;df=np.clip(N@lb,0,1)
    sh=np.ones(len(p));t=np.full(len(p),.05)
    for _ in range(9):
        g=sdf(p+N*.02+t[:,None]*lb,L)[0];sh=np.minimum(sh,np.clip(.5+g*9/t*.5,0,1));t+=np.clip(g,.04,.2)
    ao=np.clip(sdf(p+N*.09,L)[0]/.09,0,1);Ns=N@R.T
    lit=df*sh*.98+(.13+.13*np.clip(Ns[:,1]*.5+.5,0,1)+.10*np.clip(Ns[:,2],0,1))*(.45+.55*ao)
    alb=np.where((mt==2)[:,None],V(120,122,124),V(212,216,216));alb=np.where((mt==3)[:,None],AG,alb);C=alb*lit[:,None]
    hs=[l for l in L if l[0]=='s'][0];r=(p-hs[1])/hs[4];vz=(mt==1)&(r@hs[2]>.42)&(np.abs(r@hs[3]-.02)<.60)&(np.abs(r[:,2])<.80)
    vd=R.T@V(0,0,1);rf=2*(N@vd)[:,None]*N-vd;rs=rf@R.T;g=np.clip(rs[:,1]*.6+.35,0,1)[:,None];gold=V(22,70,128)*.55*(1-g)+V(70,150,215)*g*.75+np.clip(rf@lb,0,1)[:,None]**30*V(200,235,255)
    rim=(mt==1)&~vz&(r@hs[2]>.33)&(np.abs(r@hs[3]-.02)<.68)&(np.abs(r[:,2])<.88);C[rim]*=.45;C[vz]=gold[vz]
    I[id]=np.clip(C,0,255);A=hit.astype(np.float32).reshape(CH*n,CW*n);I=I.reshape(CH*n,CW*n,3)
    A2=cv2.resize(A,(CW,CH),interpolation=cv2.INTER_AREA);I2=cv2.resize(I,(CW,CH),interpolation=cv2.INTER_AREA);return I2,A2    # colour already weighted by coverage
def draw(F,s):
    I,A=tile(s);x0,y0=int(GX-OX),int(GY-OY);P,up,dx=pose(s)
    # long flat shadow to the left, like every other shadow in the picture
    H,W=F.shape[:2];h=np.arange(CH)
    M=np.float32([[1,-1.05*-1,0],[0,.055,0]]);M=np.float32([[1,1.05,x0-1.05*OY],[0,.075,GY-.075*OY]])
    sh=cv2.warpAffine(A,M,(W,H),flags=cv2.INTER_AREA);sh=cv2.GaussianBlur(sh,(0,0),1.1)
    F=F*(1-np.clip(sh*1.15,0,1)*.78)[...,None] if sh.ndim==2 else F
    a=A[...,None];R=F[y0:y0+CH,x0:x0+CW];w=min(CW,W-x0);F=F.copy();F[y0:y0+CH,x0:x0+w]=R*(1-a[:,:w])+I[:,:w]
    yy,xx=np.mgrid[y0:y0+CH,x0:x0+w].astype(np.float32)
    for t0,k,ox in((5.9,.7,.42*PX*.85),(8.2,.7,0),(11.55,.7,0),(12.85,1.,0)):
        u=(s-t0)/1.1
        if 0<u<1:
            for sg in(-1,1):F[y0:y0+CH,x0:x0+w]+=(np.exp(-((xx-GX-ox-sg*(6+20*u**.6))/(5+9*u))**2-((yy-GY+1+5*u**.6)/(2+4*u))**2)*52*k*(1-u)**1.5*min(1,u*8))[...,None]
    return F
if __name__=='__main__':
    n=[]
    for s in(0,1.4,3.5,5.4,6.2,9.9,11.2,12.2,14):
        F=np.full((1254,1254,3),90,np.float32);n.append(cv2.resize(np.clip(draw(F,s)[450:630,1040:1240],0,255).astype(np.uint8),(600,540),interpolation=cv2.INTER_CUBIC))
    cv2.imwrite('a.png',np.vstack([np.hstack(n[j:j+3]) for j in(0,3,6)]))
