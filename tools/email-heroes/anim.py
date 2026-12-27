# RULE (Chris, Dec 24): the star only flashes when the travelling light reaches it. One light, one flash per loop.
from gifenc import enc
import numpy as np,sys,os,glob,subprocess
from PIL import Image
K=1200/2172
B4=[(1211,136,29,.70,.75),(2128,95,29,.45,.6),(2152,266,31,.92,.75)]
C={
1:('transmission-received',(1560*K,175*K),[(1213,128,29,.70,.75),(1331,345,24,.88,.9),(1716,50,28,.10,.40),(2118,92,30,.45,.6),(2140,262,30,.92,.75),(2062,402,25,.22,.8)],
  [[(1165,46),(1240,33),(1310,38),(1380,55),(1450,90),(1510,130),(1560,175)],[(1200,106),(1290,92),(1370,97),(1440,115),(1505,143),(1560,175)]],1.5),
2:('flight-plan-sent',(1072.4,108.3),[(1707,53,29,.12,.40)]+B4,[[(1250,470),(1300,418),(1350,375),(1450,310),(1560,265),(1670,249),(1790,267),(1880,308),(1938,352),(1941,300),(1941,245),(1941,196)]],1),
3:('cleared-for-launch',(1019.9,94.5),B4,[[(1532,325),(1575,372),(1622,420),(1700,333),(1780,244),(1846,171)]],2),
4:('crew-assigned',(1048.1,103.3),B4,[[(1427,460),(1435,415),(1470,360),(1540,297),(1630,247),(1730,212),(1815,193),(1897,187)]],1),
5:('payload-in-transit',(850.8,228.2),B4,[[(1000,195),(1100,248),(1200,308),(1300,360),(1400,393),(1470,408),(1535,413)]],1),
6:('launch-day',(932.6,218.8),B4,[[(1365,648),(1450,610),(1530,560),(1600,500),(1650,446),(1688,396)]],1),
7:('mission-complete',(869.1,298.3),[(1213,127,28,.70,.75),(2134,90,29,.45,.6),(2157,257,31,.92,.75)],[],1),
8:('your-invoice',(1795*K,428*K),[(1214,125,29,.70,.75),(1381,295,22,.88,.9),(2132,86,30,.45,.6),(2014,271,22,.20,.8),(2154,256,30,.92,.75)],[[(1507,392),(1640,387),(1779,381)]],1),
10:('mission-request',(1814*K,212*K),[(1215,124,29,.70,.75),(1384,294,21,.88,.9),(2135,84,30,.45,.6),(2018,270,22,.20,.8),(2157,255,30,.92,.75)],[[(1615,285),(1560,315),(1510,355),(1482,388),(1472,410),(1480,427),(1505,434),(1560,428),(1650,398),(1730,360),(1810,308),(1860,268),(1880,240),(1874,220),(1850,212),(1814,212)]],2.3),
11:('quote-request',(1397*K,133*K),[(1214,121,29,.70,.75),(1974,303,25,.20,.8),(2132,82,30,.45,.6),(2154,250,30,.92,.75)],[[(1836,316),(1762,292),(1655,262),(1580,236),(1515,214),(1480,240),(1452,243),(1420,230),(1400,206),(1391,180),(1391,156),(1397,133)]],1.8),
12:('photos-needed',(1427*K,95*K),[(1214,117,29,.70,.75),(2134,79,30,.45,.6),(2154,247,30,.92,.75)],[[(1537,356),(1537,300),(1537,240),(1537,186),(1500,183),(1455,176),(1430,160),(1420,135),(1421,112),(1427,95)]],1.8),
13:('new-mission-details',(1748*K,206*K),[(1708,52,29,.12,.40),(1209,135,30,.70,.75),(2127,95,31,.45,.6),(2152,266,31,.92,.75)],[[(1240,472),(1262,436),(1300,390),(1345,348),(1400,310),(1455,283),(1515,265),(1580,258),(1635,264),(1685,283),(1722,308),(1748,331),(1748,290),(1748,250),(1748,206)]],1.8),
14:('payment-received',(1826*K,405*K),[(1215,124,29,.70,.75),(1382,294,22,.88,.9),(2132,84,30,.45,.6),(2015,270,22,.20,.8),(2154,255,30,.92,.75)],[[(1664,514),(1683,538),(1702,561),(1740,515),(1780,465),(1826,405)]],2.6),
15:('purchase-order-received',(1691*K,421*K),[(1215,124,29,.70,.75),(1382,294,22,.88,.9),(2132,84,30,.45,.6),(2015,270,22,.20,.8),(2154,255,30,.92,.75)],[[(1880,396),(1912,402),(1912,416),(1890,423),(1800,424),(1691,422)],[(1420,396),(1392,404),(1392,418),(1415,425),(1550,424),(1691,422)]],1.8),
16:('account-statement',(1946*K,71*K),[(1215,123,29,.70,.75),(2132,84,30,.45,.6),(2018,268,22,.20,.8),(2154,252,30,.92,.75)],[[(1322,260),(1332,212),(1358,180),(1400,172),(1444,167),(1452,150),(1480,138),(1540,130),(1588,126),(1604,111),(1640,99),(1720,92),(1830,81),(1946,71)]],2.0),
21:('mission-update',(1916*K,330*K),[(1352,40,30,.10,.40),(1217,146,28,.70,.75),(2060,55,36,.45,.6),(2125,193,28,.92,.75),(1965,95,24,.25,.8)],[[(1240,372),(1212,393),(1198,428),(1212,455),(1245,472),(1300,480),(1400,477),(1500,463),(1600,440),(1700,412),(1760,395),(1840,365),(1916,330)]],1.5),
}
GREEN={8}   # Chris, Dec 24: the travelling light is green ONLY on white lines in a document (and on Welcome aboard); white everywhere else
QUICK={12}   # camera flash: quick on, softer off
SP={7:[(1429,85,.10),(1404,181,.62),(1748,107,.80),(1829,460,.28),(1371,385,.95),(1722,205,.50)]}  # small sparks: x,y,phase
N=48;T0,T1=.03,.40           # light leaves / light arrives
Y,X=np.mgrid[0:400,0:1200].astype(np.float32)
def ss(v): v=np.clip(v,0,1); return v*v*(3-2*v)
def snap(t): return float(ss((t-T1)/.045)*(1-ss((t-T1-.06)/.30)))
def flash(t):                 # 0 until arrival, soft rise, slow fade, 0 again before the loop restarts
    return float(ss((t-T1)/.09)*(1-ss((t-T1-.12)/.36)))
def smoke6(B):   # launch day: the smoke on the ground keeps rolling out to the left and up
    import cv2
    m=np.zeros((400,1200),np.uint8);cv2.fillPoly(m,[np.int32(np.array([(985,652),(985,540),(1525,540),(1447,601),(1360,650)])*K)],255);m=cv2.GaussianBlur(m,(0,0),3).astype(np.float32)/255
    ref=np.median(B[:,860:900],1)[:,None,:];r2=np.median(B[:,480:520],1)[:,None,:];w=np.clip((X-520)/340,0,1)[...,None];bg=r2*(1-w)+ref*w
    S=np.clip(B-bg-1.5,0,None)*m[...,None]*np.clip((357-Y)/7,0,1)[...,None];C0=B-S*.9
    def f(t):
        out=0
        for j in range(2):
            p=(t+j/2)%1;w=np.sin(np.pi*p)**2*1.05;sc=.85+.75*p;ox,oy=668-105*p,353-20*p
            mx=((X-ox)/sc+700+4.5*np.sin(6.2832*(t+Y/46+j/2))).astype(np.float32);my=((Y-oy)/sc+353+2.5*np.sin(6.2832*(t+X/70))).astype(np.float32)
            out=out+w*cv2.remap(S,mx-60,my,cv2.INTER_LINEAR)
        g=cv2.GaussianBlur(out,(0,0),6);return 165*(1-np.exp(-(out*1.05+g*.75)/150))
    return C0,f
def run(n):
    name,(cx,cy),D,paths,w=C[n]
    B=np.asarray(Image.open(f'../hero{n}/still2x.png').convert('RGB').resize((1200,400),Image.LANCZOS)).astype(np.float32)
    dx,dy=X-cx,Y-cy;r=np.hypot(dx,dy);fade=np.clip(1-r/196,0,1)**1.5
    def ray(a,L,wd):
        c,s=np.cos(a),np.sin(a);u=np.abs(dx*c+dy*s);v=np.abs(-dx*s+dy*c)
        return np.exp(-(v/(wd*np.clip(1-u/L,.02,1)))**2)*np.clip(1-u/L,0,1)**1.3
    def layer(k): return ray(0,85+120*k,3)+ray(np.pi/2,85+120*k,3)+.6*ray(np.pi/4,55+70*k,2.2)+.6*ray(-np.pi/4,55+70*k,2.2)+1.1*np.exp(-(r/21)**2)+.55*np.exp(-(r/60)**2)
    LC=np.array([158,240,78] if n in GREEN else [255,250,236],np.float32)
    M=[]
    for x,y,q,p,g in D:
        d=np.hypot(X-x*K,Y-y*K);q*=K;M.append((np.clip((q+2.5-d)/4,0,1),np.exp(-(np.maximum(d-q,0)/9)**2)*(d>q-2),p,g))
    PP=[]
    for P in paths:
        P=np.array(P,np.float32)*K;s=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];PP.append((P,s/s[-1]))
    fd=f'f{n}';os.makedirs(fd,exist_ok=True);[os.remove(f) for f in glob.glob(fd+'/*')]
    if n==6: C0,sm=smoke6(B)
    for i in range(N):
        if n==6: B=C0+sm(i/N)
        t=i/N;G=np.zeros((400,1200),np.float32);H=G.copy()
        for m,h,p,g in M:
            z=np.cos(np.pi*(((t-p+.5)%1)-.5))**4;e=.08 if g<.4 else .28;G+=m*(-e+(e+g)*z);H+=h*z*g*16
        F=B*(1+G[...,None])+H[...,None]*np.array([.62,.85,.12],np.float32)
        up=(snap if n in QUICK else flash)(t)
        if up>0:
            L=np.clip(layer(up)*up*fade*1.25,0,1)[...,None];F=255-(255-F)*(1-L*np.array([255,214,120],np.float32)/255)
        for x,y,p in SP.get(n,[]):
            z=np.cos(np.pi*(((t-p+.5)%1)-.5))**8;d2=(X-x*K)**2+(Y-y*K)**2
            L=np.clip(z*(np.exp(-d2/3.5)+.3*np.exp(-d2/30)),0,1)[...,None];F=255-(255-F)*(1-L*np.array([255,214,120],np.float32)/255)
        v=(t-T0)/(T1-T0)
        if 0<=v<1.12:
            a=ss(v/.12)*(1-ss((v-1)/.12));q=ss(min(v,1))*.35+min(v,1)*.65
            for P,s in PP:
                for j in range(14):
                    z=q-j*.012
                    if z<0:break
                    x,y=np.interp(z,s,P[:,0]),np.interp(z,s,P[:,1]);d2=((X-x)**2+(Y-y)**2)/w**2
                    L=np.clip(a*(1-j/14)*(.95*np.exp(-d2/10)+.17*np.exp(-d2/150)),0,1)[...,None]
                    F=F*(1-L)+L*LC
        Image.fromarray(np.clip(F+.5,0,255).astype('uint8')).save(f'{fd}/{i:03d}.png',compress_level=1)
    out=f'../hero{n}/agc-hero-{n}-{name}.gif'
    enc(fd,out)
    print(out,os.path.getsize(out),'flash starts frame',next(i for i in range(N) if flash(i/N)>0),'last frame flash',flash((N-1)/N))
if __name__=='__main__':
    for n in map(int,sys.argv[1:]): run(n)
