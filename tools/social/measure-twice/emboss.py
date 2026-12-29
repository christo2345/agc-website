import cv2,numpy as np
AG=np.array([75,198,146],np.float32)
def mask(pts):  # hull of circles = rounded shape
    m=np.zeros((1240,1240),np.uint8);P=[]
    for x,y,r in pts:
        a=np.linspace(0,2*np.pi,90);P+=list(zip((x+20)*2+2*r*np.cos(a),(y+5)*2+2*r*np.sin(a)))
    return cv2.fillConvexPoly(m,cv2.convexHull(np.float32(P)).astype(np.int32),255,cv2.LINE_AA).astype(np.float32)/255
gr=mask([(207,395,14),(399,395,14),(303,546,34)]);out=mask([(303,67,42),(63,450,36),(543,450,36)]);hole=mask([(303,204,7),(196,384,7),(410,384,7)])
gap=cv2.dilate(gr,cv2.getStructuringElement(2,(21,21)));wh=out*(1-hole)*(1-gap)
def relief(m):
    d=cv2.distanceTransform((m>.5).astype(np.uint8),2,5);h=np.clip(d/30,0,1);h=h*h*(3-2*h);h=cv2.GaussianBlur(h,(0,0),3)
    gx=cv2.Sobel(h,5,1,0,ksize=3);gy=cv2.Sobel(h,5,0,1,ksize=3);return (gx*.45+gy*.95)*2.6      # light from the upper left: top edges bright, bottom edges dark
allm=np.maximum(wh,gr);e=relief(wh)+relief(gr)
sh=cv2.GaussianBlur(np.roll(np.roll(allm,16,0),9,1),(0,0),9)*(1-allm)
def apply(F,c=(437,905),hgt=228,wid=101):
    s=lambda x:(1247-x)/(1247-c[0]);x0,x1=c[0]-wid/2,c[0]+wid/2;q=[]
    for x,sg in((x0,-1),(x1,-1),(x1,1),(x0,1)):q.append((x,515+(c[1]+sg*hgt/2-515)*s(x)))
    k=4;M=cv2.getPerspectiveTransform(np.float32([(0,0),(1240,0),(1240,1240),(0,1240)]),(np.float32(q)-np.float32([330,660]))*k)
    w=lambda I:cv2.resize(cv2.warpPerspective(I,M,(210*k,490*k),flags=cv2.INTER_AREA),(210,490),interpolation=cv2.INTER_AREA)[...,None]
    E,A,G,S=w(e),w(allm),w(gr),w(sh);R=F[660:1150,330:540]
    R=R*(1-.75*S);R=R*(1+.42*A)+A*7
    lum=(R.mean(2,keepdims=True)/62.);R=R*(1-G)+(AG*.74*np.clip(lum,.75,1.2))*G
    R=R+np.clip(E,0,None)*150*(1-.35*G)+np.clip(E,None,0)*95
    F=F.copy();F[660:1150,330:540]=np.clip(R,0,255);return F
if __name__=='__main__':
    s=cv2.imread('src.png').astype(np.float32);f=apply(s);cv2.imwrite('z.png',cv2.resize(f[640:1150,130:640],None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC))
