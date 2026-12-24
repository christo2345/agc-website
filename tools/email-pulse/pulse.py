# Zoom pulse pictures for emails (CSS animation does not run in most mail apps, a GIF does).
import base64,io,os,subprocess,shutil,math,cv2,numpy as np
from playwright.sync_api import sync_playwright
K='/tmp/fr/kit/wix-madefor-display-latin-%d-normal.woff2'
ff=''.join("@font-face{font-family:W;font-weight:%d;src:url(data:font/woff2;base64,%s)}"%(w,base64.b64encode(open(K%w,'rb').read()).decode()) for w in (400,700,800))
CSS=ff+"*{box-sizing:border-box;margin:0}body{background:#0b0c0e;font-family:W}"
BTN=lambda t,w,h,W,H:(W,H,f'<div style="position:absolute;left:{(W-w)/2}px;top:{(H-h)/2}px;width:{w}px;height:{h}px;line-height:{h}px;border-radius:12px;text-align:center;white-space:nowrap;font-size:14px;font-weight:800;letter-spacing:1.3px;color:#fff;background:linear-gradient(180deg,#5d5f65 0%,#46484d 46%,#35363a 100%);text-shadow:0 1px 1px rgba(0,0,0,.5)">{t}</div>')
def PO(W,m,pad,h1,fs,lh):
    return (W,None,f'<div id=b style="padding:0"><div style="border:2px solid #F2B33D;border-radius:24px;padding:{pad}px;background:#0b0c0e"><p style="font-size:13px;line-height:18px;font-weight:800;letter-spacing:{2.5 if W>500 else 1.6}px;color:#F2B33D;margin-bottom:10px">&#9679;&nbsp; PURCHASE ORDER NEEDED</p><p style="font-size:{h1}px;line-height:{int(h1*1.18)}px;font-weight:800;letter-spacing:-.8px;color:#fff;margin-bottom:16px">Send us your PO<span style="color:#F2B33D">.</span></p><p style="font-size:{fs}px;line-height:{lh}px;color:#c0c0c0">We have not received a purchase order for this project yet. Just reply to this email with your PO document or number and we will close out this mission.</p><p style="font-size:{fs}px;line-height:{lh}px;color:#c0c0c0;margin-top:14px">Project status: <b style="font-weight:800;color:#fff">Complete, awaiting PO</b></p></div></div>')
JOBS=[('agc-btn-project-photos',BTN('VIEW MY PROJECT PHOTOS',272,50,300,58),2,1.0,1.075),
      ('agc-btn-survey-photos',BTN('VIEW MY SURVEY PHOTOS',272,50,300,58),2,1.0,1.075),
      ('agc-po-needed-desktop',PO(1100,0,46,32,18,28),1.6,.980,1.0),
      ('agc-po-needed-phone',PO(350,0,24,26,16,25),2.2,.965,1.0)]
FPS=20;UP=34;REST=1.5
os.makedirs('out',exist_ok=True)
with sync_playwright() as p:
    br=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for name,(W,H,h),S,lo,hi in JOBS:
        q=br.new_page(viewport=dict(width=W,height=H or 900),device_scale_factor=S*2);q.set_content(f'<style>{CSS}</style>{h}');q.wait_for_timeout(500)
        if H is None: H=math.ceil(q.evaluate('b.getBoundingClientRect().height'))
        a=cv2.imdecode(np.frombuffer(q.screenshot(clip=dict(x=0,y=0,width=W,height=H)),np.uint8),1);hh,ww=a.shape[:2]
        d='f_'+name;shutil.rmtree(d,ignore_errors=True);os.makedirs(d);ow,oh=round(W*S/2)*2,round(H*S/2)*2
        for i in range(UP):
            k=lo+(hi-lo)*math.sin(math.pi*i/UP)**2
            M=np.float32([[k,0,(1-k)*(ww-1)/2],[0,k,(1-k)*(hh-1)/2]])
            f=cv2.warpAffine(a,M,(ww,hh),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=(14,12,11))
            cv2.imwrite(f'{d}/{i:03d}.png',cv2.resize(f,(ow,oh),interpolation=cv2.INTER_AREA))
        o=f'out/{name}.gif'
        subprocess.run(['ffmpeg','-v','error','-y','-framerate',str(FPS),'-i',d+'/%03d.png','-vf','palettegen=max_colors=64:reserve_transparent=1:stats_mode=full',d+'/pal.png'],check=True)
        P=cv2.imread(d+'/pal.png',-1);e=np.abs(P[...,:3].astype(int)-[14,12,11]).max(2);e[P[...,3]==0]=999;P[e<=max(e.min(),2)]=[14,12,11,255];cv2.imwrite(d+'/pal.png',P)
        subprocess.run(['ffmpeg','-v','error','-y','-framerate',str(FPS),'-i',d+'/%03d.png','-i',d+'/pal.png','-lavfi','paletteuse=dither=none:diff_mode=rectangle','-loop','0',o],check=True)
        B=bytearray(open(o,'rb').read());k=B.find(b'\x21\xf9\x04');B[k+4:k+6]=int(REST*100).to_bytes(2,'little');open(o,'wb').write(B)
        print(name,(W,H),(ow,oh),os.path.getsize(o)//1024,'KB')
    br.close()
