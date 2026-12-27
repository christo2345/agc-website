# Phone versions of all email headers. usage: build.py [n ...]   -> out/<name>-sq.gif (780x780) and out/<name>-54.gif (780x624)
import sys,cv2,numpy as np,glob,os,subprocess,shutil,re,base64
from PIL import Image
from playwright.sync_api import sync_playwright
from concurrent.futures import ProcessPoolExecutor
G='/home/claude/agc-website/email/agc-hero-'
M={1:('1-transmission-received',655,1105,12,368),2:('2-flight-plan-sent',590,1167,52,360),3:('3-cleared-for-launch',766,1075,18,371),4:('4-crew-assigned',736,1123,8,355),5:('5-payload-in-transit',660,1107,5,365),6:('6-launch-day',610,1085,8,362),7:('7-mission-complete',777,1167,9,365),8:('invoice',787,1080,8,365),9:('mission-cancelled',770,1190,5,372),10:('mission-request',773,1100,18,366),11:('quote-request',735,1062,10,372),12:('photos-needed',667,1152,18,371),13:('new-mission-details',592,1168,52,360),14:('payment-received',787,1078,8,365),15:('purchase-order-received',677,1118,30,366),16:('account-statement',696,1110,0,365),17:('welcome-aboard',743,1128,0,372),18:('time-to-renew',631,1128,28,362),19:('documents-approved',631,1128,28,362),20:('t-minus-one',673,1172,2,363),21:('mission-update',655,1176,8,362)}
CARD=np.float32([14,12,11]);W=780
f64=lambda w:base64.b64encode(open('/tmp/fr/kit/wix-madefor-display-latin-%d-normal.woff2'%w,'rb').read()).decode()
CSS='''<meta charset=utf-8><style>@font-face{font-family:W;font-weight:800;src:url(data:font/woff2;base64,%s)}@font-face{font-family:W;font-weight:600;src:url(data:font/woff2;base64,%s)}
body{margin:0;background:transparent;font-family:W;color:#fff}h1{position:absolute;left:26px;margin:0;line-height:.98;letter-spacing:-.047em;font-weight:800;white-space:nowrap}h1 span{color:#8f8f97}h1 i{display:inline-block;width:.14em;height:.14em;margin-left:.055em;background:#92C64B}
p{position:absolute;left:28px;margin:0;font-weight:600;color:#e2e4e2;white-space:nowrap}</style>'''%(f64(800),f64(600))
SH={'air':(684,44,23)}
def text(n,H,mx,top):
    b=re.search(r'<h1>.*?</p>',open(f'../hero{n}/t2.html').read(),re.S).group(0)
    with sync_playwright() as p:
        br=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);q=br.new_page(viewport=dict(width=W//2,height=H//2),device_scale_factor=2);q.set_content(CSS+b)
        y=q.evaluate('''async([mx,top])=>{await document.fonts.load('800 50px W');await document.fonts.load('600 17px W');const h=document.querySelector('h1'),p=document.querySelector('p');let s=mx;h.style.top=top+'px';do{h.style.fontSize=s+'px';s-=.5}while(h.offsetWidth>338);let t=16;do{p.style.fontSize=t+'px';t-=.25}while(p.offsetWidth>334);p.style.top=(top+h.offsetHeight+15)+'px';return p.getBoundingClientRect().bottom}''',[mx,top]);q.wait_for_timeout(200)
        T=cv2.imdecode(np.frombuffer(q.screenshot(omit_background=True),np.uint8),-1).astype(np.float32);br.close()
    return T,y*2
def one(a):
    n,sh=a;H,mx,top=SH[sh];name,x0,x1,y0,y1=M[n];cv2.setNumThreads(1)
    T,ty=text(n,H,mx,top);al=T[...,3:]/255
    src=(cv2.imread('../heroes/off.png') if n==7 else cv2.imread(f'../hero{n}/bg2.png')).astype(np.float32);ref=cv2.resize(cv2.imread('../heroes/off.png' if n==7 else f'../hero{n}/still2x.png'),(1200,400),interpolation=cv2.INTER_AREA) if n==7 else np.asarray(Image.open(f'../hero{n}/still2x.png').convert('RGB').resize((1200,400),Image.LANCZOS))[...,::-1]
    ref=ref.astype(np.float32)
    fl=H-round(38*H/780)-6;oy=ty+72                      # floor line, first row free for the picture
    z=min((W-70)/(x1-x0),(fl-oy)/(y1-y0),1.5)
    cx=W-40-(x1-x0)*z/2;tx=cx-(x0+x1)/2*z;tyy=fl-y1*z
    m=lambda s:np.float32([[z/s,0,tx],[0,z/s,tyy]])
    def w(im,s):   # sharp when it gets smaller
        k=z/s
        if k<.75: im=cv2.GaussianBlur(im,(0,0),.42/k*.75)
        return cv2.warpAffine(im,m(s),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    X=(np.arange(W)-tx)/z;Y=(np.arange(H)-tyy)/z;ss=lambda v:np.clip(v,0,1)**2*(3-2*np.clip(v,0,1))
    L=ss((X-(x0-130))/110)[None,:];Rr=np.where(Y[:,None]>343,ss((1330-X)/130)[None,:],(ss((x1+95-X)/80)*ss((1200-X)/8))[None,:]);mk=L*Rr*ss((Y+1)/6 if y0<6 else (Y-(y0-14))/12)[:,None];mk=mk*(1-(((X>1168)[None,:])&((Y>112)&(Y<172))[:,None])*(1 if n==7 else 0));mk=mk[...,None];mkd=mk*ss(Y/26)[:,None,None]
    right=(X>1199)  # the picture ends here: let the floor light run out softly
    # the source has a very faint haze round the object: take it out, or its edge shows as a box
    lum=(src-CARD).max(2);lum=cv2.GaussianBlur(cv2.dilate(lum,np.ones((9,9))),(0,0),5);hz=ss((lum-9)/13);hz[660:]=1;src=CARD+(src-CARD)*hz[...,None]
    base=CARD+(w(src,2)-CARD)*mk
    b=cv2.imread('../hero21/bg2.png' if n==21 else '../hero7/bg2.png')[580:800,0:1040];kk=.95 if sh=='sq' else .8;sw=cv2.resize(b,(round(520*kk),round(110*kk)),interpolation=cv2.INTER_AREA).astype(np.float32);bh,bw=sw.shape[:2];fz=ss((bw-np.arange(bw))/170)[None,:,None];sw=CARD+(sw-CARD)*fz;base[H-bh:,:bw]=np.maximum(base[H-bh:,:bw],sw)
    R=np.random.default_rng(n);S=[(R.uniform(6,W-6),R.uniform(6,min(oy+60,H-90)),R.uniform(.9,1.9),R.uniform(.35,.9),R.random()*6.28,int(R.integers(1,3))) for _ in range(80)]
    S=[s for s in S if al[max(0,int(s[1])-9):int(s[1])+9,max(0,int(s[0])-9):int(s[0])+9].max()==0 and base[int(s[1]),int(s[0])].max()<24 and not((x0-10)*z+tx<s[0]<(x1+10)*z+tx and s[1]>oy)]
    YY,XX=np.mgrid[0:H,0:W];F=sorted(glob.glob(f'../heroes/f{n}/[0-9]*.png'));d_=f'f_{n}_{sh}';shutil.rmtree(d_,ignore_errors=True);os.makedirs(d_)
    for i,fn in enumerate(F):
        d=cv2.imread(fn).astype(np.float32)-ref;d[np.abs(d).max(2)<4]=0
        im=base+w(d,1)*mkd
        for x,y,r,a_,ph,c in S:
            u,v=max(int(x)-4,0),max(int(y)-4,0);s=im[v:v+9,u:u+9];g=(np.clip(r+.5-np.hypot(XX[v:v+9,u:u+9]-x,YY[v:v+9,u:u+9]-y),0,1)*a_*(.72+.28*np.sin(6.2832*c*i/len(F)+ph)))[...,None];s[:]=s*(1-g)+255*g
        im=im*(1-al)+T[...,:3]*al;im=np.clip(im+.5,0,255).astype('uint8');im[np.abs(im.astype(int)-CARD).max(2)<=4]=CARD;cv2.imwrite(f'{d_}/{i:03d}.png',im,[cv2.IMWRITE_PNG_COMPRESSION,1])
    pal=d_+'/pal.png';end=',trim=end_frame=40' if n==7 else ''
    subprocess.run(f'ffmpeg -v error -y -framerate 10 -i {d_}/%03d.png -vf "crop=780:{H-int(oy)}:0:{int(oy)}{end},palettegen=max_colors=236:stats_mode=full:reserve_transparent=1" {pal}',shell=True,check=True)
    P=cv2.imread(pal,-1);q=P.reshape(-1,4).copy();sp=[i for i in range(len(q)-1) if (q[i]==q[len(q)-2]).all()]
    e=np.abs(q[:,:3].astype(int)-CARD).max(1);e[q[:,3]==0]=999;q[e<=max(e.min(),7)]=[14,12,11,255]
    need=[(255,255,255),(0x97,0x8f,0x8f),(0x4b,0xc6,0x92),(0xe2,0xe4,0xe2),(14,12,11)]+[tuple(int(14+(c-14)*k) for c in (0x97,0x8f,0x8f)) for k in (.3,.55,.8)]+[(int(255*k),)*3 for k in (.45,.65,.85)]
    for i,c in zip(sp,need): q[i]=[*c,255]
    cv2.imwrite(pal,q.reshape(P.shape))
    o=f'out/agc-hero-{name}-{sh}.gif';wide=open(G+name+'.gif','rb').read();lp=wide.find(b'NETSCAPE2.0')
    subprocess.run(f'ffmpeg -v error -y -framerate 10 -i {d_}/%03d.png -i {pal} -lavfi paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle -loop {-1 if lp<0 else 0} {o}',shell=True,check=True)
    # same timing as the wide picture
    def gce(b): return [k.start() for k in re.finditer(rb'\x21\xf9\x04[\x00-\x1f]..[\x00-\xff]\x00[\x2c\x21]',b,re.S)]
    B=bytearray(open(o,'rb').read());k1,k2=gce(bytes(B)),gce(wide)
    if len(k1)==len(k2):
        for a1,a2 in zip(k1,k2): B[a1+4:a1+6]=wide[a2+4:a2+6]
        open(o,'wb').write(B)
    fr=len(F);j={17:46,19:40,9:5,7:12}.get(n,min(16,fr-1));shutil.copy(f'{d_}/{j:03d}.png',f'chk/{n:02d}-{sh}.png');shutil.rmtree(d_)
    return f'{n} {sh} {name} z={z:.2f} {os.path.getsize(o)//1024} KB timing {"ok" if len(k1)==len(k2) else (len(k1),len(k2))} loop {lp>0}'
if __name__=='__main__':
    os.makedirs('out',exist_ok=True);os.makedirs('chk',exist_ok=True);L=[int(x) for x in sys.argv[1:]] or list(M)
    with ProcessPoolExecutor(2) as ex:
        for r in ex.map(one,[(n,s) for n in L for s in SH]): print(r,flush=True)
