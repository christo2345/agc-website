import cv2;cv2.setNumThreads(1)
import numpy as np,base64,sys,subprocess,os
AG=np.array([75,198,146],np.float32);LW=np.array([.11,.59,.30],np.float32);N=510
def true_green(I):
    b,g,r=I[...,0],I[...,1],I[...,2];amt=np.clip(g-(r+b)/2,0,None)/88.;w=np.clip((amt-.05)/.08,0,1)[...,None]
    L=I@LW;amt=np.minimum(amt,L/float(AG@LW));n=np.clip(L-amt*float(AG@LW),0,255);return I*(1-w)+(n[...,None]+AG*amt[...,None])*w
E3=lambda a,b,s:float((lambda t:t*t*t*(t*(6*t-15)+10))(np.clip((s-a)/(b-a),0,1)))
def texts():
    from playwright.sync_api import sync_playwright
    D='/tmp/claude-0/s/692206091717/scratchpad/b/package/files/wix-madefor-display-latin-800-normal.woff2'
    c='<style>@font-face{font-family:W;font-weight:800;src:url(data:font/woff2;base64,%s)}body{margin:0;background:transparent;font-family:W;font-weight:800;color:#fff}div{position:absolute;left:0;width:1254px;text-align:center;letter-spacing:-.045em;line-height:.98}i{display:inline-block;width:.14em;height:.14em;margin-left:.055em;background:#92C64B}.h{visibility:hidden}</style>'%base64.b64encode(open(D,'rb').read()).decode()
    A=lambda a,b,d:f'<div style="top:78px;font-size:158px"><span class="{a}">Measure </span><span class="{b}">twice<i></i></span><br><span class="{d}">Print once<i></i></span></div>'
    P=dict(w1=A('','h','h'),w2=A('h','','h'),w3=A('h','h',''),url='<div style="top:1158px;font-size:46px;letter-spacing:-.03em;text-shadow:0 0 14px #000,0 0 5px #000;width:1200px;text-align:right">agcflow<i style="margin:0 .07em 0 .07em"></i>com</div>')
    with sync_playwright() as p:
        b=p.chromium.launch()
        for k,h in P.items():
            q=b.new_page(viewport=dict(width=1254,height=1254));q.set_content(c+h);q.evaluate("document.fonts.load('800 60px W')");q.wait_for_timeout(250);q.screenshot(path=k+'.png',omit_background=True)
if not os.path.exists('url.png'):texts()
O=cv2.imread('src.png').astype(np.float32);import emboss;S=emboss.apply(true_green(O));yy,xx=np.mgrid[0:1254,0:1254].astype(np.float32)
hz=547+np.clip((xx-600)/654,0,1)**1.6*22;sky=np.clip(1-S.max(2)/60,0,1)*(yy<hz);GL=(AG*np.exp(-np.clip(hz-yy,0,None)/38)[...,None])*sky[...,None]
# tape space: u along the blade (0 at the case, 1 at the astronaut), v across it
Hm=cv2.getPerspectiveTransform(np.float32([(518,988),(571,1014.6),(1116,600),(1132,599)]),np.float32([(0,0),(0,1),(1,0),(1,1)]))
q=np.stack([xx,yy,np.ones_like(xx)],-1)@Hm.T.astype(np.float32);ok=q[...,2]/q[1000,540,2]>0.0;u=q[...,0]/q[...,2];v=q[...,1]/q[...,2]
case=cv2.fillPoly(np.zeros((1254,1254),np.uint8),[np.int32([(100,600),(517,600),(517,988),(515,1012),(510,1036),(506,1052),(503,1066),(495,1075),(100,1250)])],255);case=cv2.GaussianBlur(case,(0,0),.8).astype(np.float32)/255
zone=ok&(yy>598)&(yy<1100)&(xx>490)&(xx<1140);u[~zone]=9;v[~zone]=9
# ground without the blade: borrowed from the same rows, just to the right
W=np.clip((672+(940-yy)/.739)-(518+(988-yy)/.6488),10,95)
sh=cv2.remap(S,xx+W*2.35,yy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
s2=cv2.remap(S,xx+30,yy+100,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT);kk=np.clip((735-xx)/40,0,1)[...,None]
m=((v>-.42)&(v<1.5)&(u<1.06)&(u>-.4)).astype(np.float32)*(1-case)
low=lambda I:cv2.GaussianBlur(I,(0,0),14)
wt=1-cv2.dilate(m,np.ones((5,5)));lo2=lambda I:cv2.GaussianBlur(I,(0,0),45);lw=lo2(S*wt[...,None])/(lo2(wt)[...,None]+1e-6)
hp=(sh-low(sh)*.8)*(1-kk)+(s2-low(s2)*.8)*kk;fill=np.clip(hp+lw*.8,0,255);ms=cv2.GaussianBlur(m,(0,0),2.2)[...,None]*(1-case[...,None]);G=S*(1-ms)+fill*ms
# the kneeling figure in the photo goes; the moving astronaut takes his place
s3=cv2.remap(G,xx-150,yy-4.7,cv2.INTER_LINEAR);mm=np.zeros((1254,1254),np.float32);mm[536:616,1034:1204]=1;mm=cv2.GaussianBlur(mm,(0,0),4)[...,None];G=G*(1-mm)+s3*mm;GL=GL*(1-mm)+cv2.remap(GL,xx-150,yy-4.7,cv2.INTER_LINEAR)*mm
import astro
# clean metal of the blade itself
R=cv2.warpPerspective(S,np.diag([799.,63.,1.])@Hm,(800,64));R=cv2.cvtColor(R.clip(0,255).astype(np.uint8),cv2.COLOR_BGR2GRAY)
R=np.array([np.percentile(R[:,max(0,i-24):i+25],62,axis=1) for i in range(800)],np.float32).T;R=cv2.GaussianBlur(R,(0,0),1.2)
base=cv2.remap(R,np.clip(u,0.01,.985)*799,np.clip(v,.02,.98)*63,cv2.INTER_LINEAR)
fu=np.abs(np.gradient(u)[0])+np.abs(np.gradient(u)[1]);fv=np.abs(np.gradient(v)[0])+np.abs(np.gradient(v)[1]);fu=np.clip(fu,1e-5,1);fv=np.clip(fv,1e-4,1)
bandv=np.clip(np.minimum(v/fv+.5,(1-v)/fv+.5),0,1)*zone*(1-case);SP=.0036
shv=np.clip((v-.96)/fv+.5,0,1)*np.exp(-np.clip(v-1,0,None)/.16)*.72*zone*(1-case)
rng=np.random.default_rng(2);br=cv2.GaussianBlur(rng.normal(0,1,(64,4000)).astype(np.float32),(0,0),sigmaX=40,sigmaY=.6);br/=br.std()
def ticks(d):
    o=0
    for step,h in((1,.30),(4,.44),(8,.60)):
        p=SP*step;x=np.abs((d/p+.5)%1-.5)*p;c=np.clip((.00038-x)/fu+.5,0,1)*np.clip((h-v)/fv+.5,0,1);c*=np.clip(1.6-fu/(SP*.55),0,1);o=np.maximum(o,c)
    return o
def ext(s):
    return -.022+1.022*(E3(.5,3.3,s)-E3(4.1,6.3,s)+E3(7.0,9.6,s)-E3(14.2,16.7,s))
rd=lambda k:cv2.imread(k+'.png',-1).astype(np.float32)
T={k:rd(k) for k in('w1','w2','w3','url')}
def star(x,y,p):return (np.exp(-np.hypot(xx-x,yy-y)/13)+.8*np.exp(-np.abs(xx-x)/52-np.abs(yy-y)/1.5)+.8*np.exp(-np.abs(yy-y)/42-np.abs(xx-x)/1.5)+.22*np.exp(-np.hypot(xx-x,yy-y)/55))[...,None]*np.array([70,175,255],np.float32)*p
def frame(i):
    s=i/30.;e=ext(s);sp=abs(ext(s+1/60)-ext(s-1/60))
    F=G+GL*(.34+.10*np.sin(2*np.pi*2*s/17))
    on=np.clip((e-u)/fu+.5,0,1);a=bandv*on
    F=F*(1-(shv*np.clip((e+.004-u)/fu+.5,0,1))[...,None])
    d=e-u;c=base+cv2.remap(br,np.clip(d,0,1)*3999,np.clip(v,0,1)*63,cv2.INTER_LINEAR)*4.0*np.clip(1-sp/.01,0,1)
    c=(c-c.mean())*0+c*.90+8+18*np.clip(1-u*3,0,1)*np.exp(-((v-.5)/.25)**2)
    c=c*(1-ticks(d)*.80*np.clip(1-(sp-.0006)/.0022,.0,1))*(1-.10*np.clip((.45-v)/fv,0,1)*np.clip((sp-.0006)/.0022,0,1))
    lip=np.exp(-((d-.0012)/(.0012+fu))**2)*np.clip(1-e*.6,.3,1);c=c+lip*60
    F=F*(1-a[...,None])+c[...,None]*np.array([.985,1,1.01],np.float32)*a[...,None]
    F=astro.draw(F,s)
    off=1-E3(14.4,15.8,s)
    for k,t0,t1 in(('w1',1.4,2.8),('w2',8.0,9.4),('w3',9.8,11.2),('url',11.0,12.2)):
        p=E3(t0,t1,s);z=p*off
        if z>0:
            I=T[k]
            if k!='url' and p<1:I=cv2.warpAffine(I,np.float32([[1,0,0],[0,1,(1-p)*26]]),(1254,1254))
            al=I[...,3:]/255*z;F=F*(1-al)+I[...,:3]*al
    pu=E3(9.0,9.8,s)*(1-E3(10.0,11.6,s));F=F+star(1125,591,pu)
    F=F+np.random.default_rng(i).normal(0,.7,(1254,1254,1))
    return cv2.resize(np.clip(F,0,255).astype(np.uint8),(1080,1080),interpolation=cv2.INTER_AREA)
if __name__=='__main__':
  if len(sys.argv)>1:
    n=[cv2.resize(frame(int(float(x)*30)),(700,700),interpolation=cv2.INTER_AREA) for x in sys.argv[1].split(',')];cv2.imwrite('sheet.png',np.vstack([np.hstack(n[j:j+2]) for j in range(0,len(n),2)]))
  else:
    from multiprocessing import Pool
    p=subprocess.Popen('ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s 1080x1080 -r 30 -i - -c:v libx264 -crf 19 -preset veryfast -pix_fmt yuv420p -movflags +faststart out.mp4'.split(),stdin=subprocess.PIPE)
    with Pool() as po:
        for f in po.imap(frame,range(N),4): p.stdin.write(f.tobytes())
    p.stdin.close();p.wait()
