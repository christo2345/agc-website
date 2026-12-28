"""TRANSMISSION SCREEN, reusable quote video. Change quote.json, run words.py, then this."""
import cv2;cv2.setNumThreads(1)
import numpy as np,json,subprocess,sys
Q=json.load(open('quote.json'));K=np.array(json.load(open('chars.json'))['k'],float)
S=cv2.imread('src.png').astype(np.float32);H=W=1254;yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
E3=lambda a,b,s:float((lambda t:t*t*t*(t*(6*t-15)+10))(np.clip((s-a)/(b-a),0,1)))
def png(f):
    t=cv2.imread(f+'.png',-1).astype(np.float32);return t[...,:3],t[...,3:]/255
qc,qa=png('quote');lc,la=png('label');nc,na=png('name');cc,ca=png('call')
scr=(sm(72,84,xx)*(1-sm(1170,1182,xx))*sm(161,173,yy)*(1-sm(889,901,yy)))[...,None]
G=np.array([75,198,146],np.float32);SEC=17;N=SEC*30;tau=2*np.pi
gx,gy=1163,112;dg=np.hypot(xx-gx,yy-gy);dx,dy=np.abs(xx-gx),np.abs(yy-gy)
glow=(np.exp(-dg/30)+.7*np.exp(-dx/50-dy/1.7)+.7*np.exp(-dy/50-dx/1.7))[...,None]*np.array([55,160,255],np.float32)
big=(.45*np.exp(-dg/85)+.9*np.exp(-dx/140-dy/2.3)+.9*np.exp(-dy/140-dx/2.3)+.4*np.exp(-np.abs(dx-dy)/2.2-(dx+dy)/85))[...,None]*np.array([95,190,255],np.float32)
lamps=[(132,1044),(185,1044),(236,1044),(287,1044),(338,1044),(390,1044)]
lm=[(1-sm(11,16,np.hypot(xx-x,yy-y)),np.exp(-(np.hypot(xx-x,yy-y)/24)**2)) for x,y in lamps]
ring=np.clip((S[...,1]-np.maximum(S[...,0],S[...,2]*.0+S[...,0]))/90,0,1)*((yy>140)&(yy<920))
T0,T1=2.5,9.6;M=len(K)
bl=lambda a,s:cv2.GaussianBlur(a,(0,0),s)[...,None]
halo_c=bl(ca[...,0],16);halo_q=bl(qa[...,0],12)
def wave(xs,s,t):   # smooth voice wave, whole turns per loop
    e=.68+.32*np.sin(tau*(xs*1.0-3*t));e2=.74+.26*np.sin(tau*(xs*2.3+5*t+.2))
    return (np.sin(tau*(xs*7-17*t))*.55+np.sin(tau*(xs*11.5-26*t)+1)*.3+np.sin(tau*(xs*19-34*t)+2)*.15)*e*e2
def draw(F,x0,x1,yc,amp,s,t,al,th,edge):
    xs=np.linspace(0,1,260);p=np.stack([x0+(x1-x0)*xs,yc+amp*wave(xs,s,t)*np.sin(np.pi*xs)**edge],1)
    m=np.zeros((H,W),np.uint8);cv2.polylines(m,[np.round(p*8).astype(np.int32)],False,255,th,cv2.LINE_AA,3);m=m.astype(np.float32)/255
    g=np.clip(m+cv2.GaussianBlur(m,(0,0),7)*1.3,0,1)[...,None]*al
    return F*(1-g)+G*1.12*g
def frame(i):
    s=i/30.;t=i/N;F=S.copy()
    call=(1-E3(1.7,2.5,s))+E3(15.7,16.9,s);talk=E3(2.3,2.8,s)*(1-E3(9.5,10.4,s));txt=1-E3(14.6,15.6,s)
    F=F+(scr*(3+1.2*np.sin(yy*np.pi/2))[...,None])*np.array([.6,1,.75],np.float32)
    if call>0:
        F=F+halo_c*G*.10*call;a=ca*call;F=F*(1-a)+cc*a
        F=draw(F,150,1104,720,54,s,t,call*.9,3,.8)
    if s>2.2 and txt>0:
        a=la*E3(2.2,2.9,s)*txt;F=F*(1-a)+lc*a
        n=np.clip((s-T0)/(T1-T0),0,1)*M;m=np.zeros((H,W,1),np.float32)
        for j in range(min(M,int(n)+1)):
            x,y,w,h=K[j];v=min(1,(n-j)/1.2)
            if v>0: r=m[int(y):int(y+h)+1,int(x)-1:int(x+w)+2];np.maximum(r,v,out=r)
        a=qa*m*txt;F=F+halo_q*m*np.array([26,30,26],np.float32)*txt;F=F*(1-a)+qc*a
        if n<M and s>T0-.1:
            x,y,w,h=K[min(int(n),M-1)];fs=h*.80;F[int(y+h*.16):int(y+h*.16+fs*.95),int(x+w+5):int(x+w+5+fs*.42)]=G
        k=E3(10.0,11.1,s)*txt
        if k>0: a=na*k;F=F*(1-a)+nc*a
    # small display and lamps follow the voice
    lev=.22+.78*max(talk,call*.75);F=draw(F,900,1136,1043,36*lev,s,t,.95,2,.7)
    v=lev*(.62+.38*np.sin(tau*(23*t)))*(.75+.25*np.sin(tau*(37*t)+1))
    for j,(c,h) in enumerate(lm):
        on=sm(j/6-.10,j/6+.12,np.float32(v+.12));b=.26+.74*float(on);F=F*(1-c[...,None]*(1-b));F=F+(h*max(0,b-.6)*46)[...,None]*np.array([.35,1,.6],np.float32)
    F=F+(ring*(8+8*np.sin(tau*3*t)))[...,None]*np.array([.4,1,.65],np.float32)
    pu=E3(11.3,12.1,s)*(1-E3(12.2,13.8,s));F=F+glow*(.10+.10*np.sin(tau*3*t))+(glow*1.5+big)*pu
    return cv2.resize(np.clip(F,0,255).astype(np.uint8),(1080,1080),interpolation=cv2.INTER_AREA)
if __name__=='__main__' and len(sys.argv)>1:
    n=[cv2.resize(frame(int(float(x)*30)),(540,540),interpolation=cv2.INTER_AREA) for x in sys.argv[1].split(',')]
    cv2.imwrite('sheet.png',np.vstack([np.hstack(n[j:j+3]) for j in range(0,len(n),3)]))
elif __name__=='__main__':
    from multiprocessing import Pool
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1080','-r','30','-i','-','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p','-movflags','+faststart',Q['out']],stdin=subprocess.PIPE)
    with Pool() as po:
        for f in po.imap(frame,range(N),4): p.stdin.write(f.tobytes())
    p.stdin.close();p.wait()
