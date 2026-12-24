# the green lights in the distance and the two incoming signals (the new dish picture came without them)
import cv2,numpy as np
a=cv2.imread('bg.png').astype(np.float32);k=2400/2172;Y,X=np.mgrid[0:800,0:2400].astype(np.float32)
for x,y,r,g in [(1213,128,29,.34),(1331,345,24,.22),(1716,50,28,.62),(2118,92,30,.50),(2140,262,30,.42),(2062,402,25,.30)]:
    d=np.hypot(X-x*k,Y-y*k)-r*k;m=np.clip(.5-d/5,0,1)*g;a=a*(1-m[...,None])+np.array([75,198,146],np.float32)*m[...,None]
for P in ([(1165,46),(1240,33),(1310,38),(1380,55),(1450,90),(1510,130),(1560,175)],[(1200,106),(1290,92),(1370,97),(1440,115),(1505,143),(1560,175)]):
    P=np.array(P,float)*k;Q=[]
    for i in range(len(P)-1):
        p0,p1,p2,p3=P[max(i-1,0)],P[i],P[i+1],P[min(i+2,len(P)-1)]
        for u in np.linspace(0,1,40,endpoint=False):Q.append(.5*(2*p1+(p2-p0)*u+(2*p0-5*p1+4*p2-p3)*u*u+(3*p1-p0-3*p2+p3)*u**3))
    Q=np.array(Q);L=np.zeros((800,2400),np.float32);n=len(Q)
    for i in range(n-1):
        t=np.zeros((800,2400),np.uint8) if False else None
        v=float((i/n)**.8);x0,y0=(Q[i]*16).astype(int);x1,y1=(Q[i+1]*16).astype(int);cv2.line(L,(int(x0),int(y0)),(int(x1),int(y1)),v,3,cv2.LINE_AA,4)
    L=cv2.GaussianBlur(L,(0,0),.8);G=cv2.GaussianBlur(L,(0,0),7)
    a=255-(255-a)*(1-np.clip(L*1.05,0,1)[...,None]*np.array([130,212,255],np.float32)/255);a=255-(255-a)*(1-np.clip(G*1.1,0,1)[...,None]*np.array([30,140,235],np.float32)/255)
cv2.imwrite('bg.png',np.clip(a+.5,0,255).astype('uint8'))
