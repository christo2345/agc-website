# Mission Tracker, fully animated: the colour bar grows left to right; each stop zooms with its own icon when the bar reaches it, then turns into a check;
# the bar stops at the current stage, which keeps pulsing. First picture = finished tracker (old Outlook shows only that).
import sys,os,io,json,subprocess,shutil,base64,glob
from PIL import Image
from playwright.sync_api import sync_playwright
E=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','email')+'/'
b=lambda f:'data:image/png;base64,'+base64.b64encode(open(E+f,'rb').read()).decode()
IC=[b('agc-mission-%s.png'%n) for n in ('1-transmission','2-flightplan','3-cleared','4-crew','5-payload','6-launch','7-tada')];CK=b('agc-mission-check.png')
PARTNER=[b('agc-mission-%s.png'%n) for n in ('1-transmission','2-flightplan','5-payload','6-launch','4-crew','3-cleared','7-tada')]
# Barnaby Dec 28 2026 (Chris, relay recnpEdDYjY9s2hyE): every partner icon takes its ring colour, exactly like the client tracker (the client icons already match).
def tint(f,hexc):
    im=Image.open(E+f).convert('RGBA');px=im.load();from collections import Counter
    m=Counter(px[x,y][:3] for y in range(im.height) for x in range(im.width) if px[x,y][3]>200).most_common(1)[0][0];T=tuple(int(hexc[i:i+2],16) for i in (1,3,5));mm=sum(v*v for v in m)
    for y in range(im.height):
        for x in range(im.width):
            r,g,bb,al=px[x,y];t=max(0.0,min(1.0,(r*m[0]+g*m[1]+bb*m[2])/mm));px[x,y]=tuple(round(c*t) for c in T)+(al,)
    o=io.BytesIO();im.save(o,'PNG');return 'data:image/png;base64,'+base64.b64encode(o.getvalue()).decode()
PC=['#F2B33D','#F27A3D','#E5487F','#9B5DE5','#4C7EF3','#1FB8A6']
PARTNER=[tint('agc-mission-%s.png'%n,PC[i]) for i,n in enumerate(('1-transmission','2-flightplan','5-payload','6-launch','4-crew','3-cleared'))]+[b('agc-mission-7-tada.png')]   # stage 7 Payout cleared = the same landed-rocket badge as the client's Mission complete (Chris, Dec 28)
WHO=sys.argv[1] if len(sys.argv)>1 else 'client'
LB=['Transmission received','Flight plan sent','Cleared for launch','Crew assigned','Payload in transit','Launch day','Mission complete']
H=72;GAP=14;R=H+GAP;FPS=12.5;SEG=10;LEAD=5;PUL=32;FADE=9
def html(W): return '''<meta charset=utf-8><style>*{box-sizing:border-box}body{margin:0;background:#0b0c0e;width:%dpx}.r{position:relative;height:%dpx}.bx{position:absolute;left:0;top:0;width:100%%;height:72px;border-radius:16px;background:#000}.bar{position:absolute;top:33px;height:5px}.n{position:absolute;top:36px;width:0;height:0}.n>*{position:absolute;left:0;top:0;transform-origin:0 0}
.g{width:38px;height:38px;margin:-19px;border:2px solid #2e2f34;border-radius:50%%;background:#0b0c0e;color:#5e5e66;font:800 14px/34px Arial;text-align:center}.gap{width:46px;height:20px;margin:-10px -20px;background:#000;width:40px}.z{width:56px;height:56px;margin:-28px;transform-origin:50%% 50%%!important}
.z>*{position:absolute}.ring{left:9px;top:9px;width:38px;height:38px;border-radius:50%%;background:#000;border:3px solid}.ring img{position:absolute;left:6px;top:6px;width:20px;height:20px}.dk{left:11px;top:11px;width:34px;height:34px;border-radius:50%%}.dk img{position:absolute;left:8px;top:8px;width:18px;height:18px}.td{left:0;top:0;width:56px;height:56px}</style><div id=o></div><script>
const W=%d,H=%d,IC=%s,CK=%s,C=['#F2B33D','#F27A3D','#E5487F','#9B5DE5','#4C7EF3','#1FB8A6','#92C64B'];
const cx=i=>(i+.5)*W/7,ss=v=>{v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)};
o.innerHTML=[1,2,3,4,5,6,7].map(s=>{const x0=cx(0),x1=cx(6);let h=`<div class=r data-s=${s}><div class=bx></div><div class=bar style="left:${x0}px;width:${x1-x0}px;background:#2e2f34"></div><div class="bar f" style="left:${x0}px;width:${x1-x0}px;background:linear-gradient(90deg,${C.join(',')})"></div>`;
for(let i=0;i<7;i++)h+=`<div class=n data-i=${i} style="left:${cx(i)}px"><div class=gap></div><div class=g>${i+1}</div><div class=z>${i==6?`<img class=td src="${IC[6]}">`:`<div class=ring style="border-color:${C[i]}"><img src="${IC[i]}"></div><div class=dk style="background:${C[i]}"><img src="${CK}"></div>`}</div></div>`;return h+'</div>'}).join('');
// f = frame, -1 = finished picture
window.draw=(f,SEG,LEAD,PUL)=>document.querySelectorAll('.r').forEach(r=>{const s=+r.dataset.s,x0=cx(0),d=cx(1)-x0,arr=i=>LEAD+i*SEG,done=f<0||f>=arr(s-1);
 let g=f<0?s-1:Math.min(s-1,Math.max(0,(f-LEAD)/SEG));r.querySelector('.f').style.clipPath=`inset(0 ${6*d-g*d}px 0 0)`;
 r.querySelectorAll('.n').forEach(n=>{const i=+n.dataset.i,z=n.querySelector('.z'),G=n.querySelector('.g'),dk=n.querySelector('.dk'),rg=n.querySelector('.ring');let k=f<0?99:f-arr(i)+1.2;
  if(i>s-1||k<=0){z.style.opacity=0;z.style.transform='scale(.7)';G.style.opacity=1;return}
  if(i==s-1){const a=f<0?0:(f-arr(i))%%PUL,v=a<0?0:a/PUL,u=Math.sin(Math.PI*Math.min(v/.75,1))**2,op=ss(k/3);z.style.opacity=op;G.style.opacity=1-op;z.style.transform=`scale(${(.75+.25*op)*(1+u*(i==6?.144:.32))})`;if(dk)dk.style.opacity=0;return}
  const op=ss(k/3),u=k<13?Math.sin(Math.PI*Math.min(k/13,1))**2:0,c=ss((k-7)/6);z.style.opacity=op;G.style.opacity=1-op;z.style.transform=`scale(${(.75+.25*op)*(1+.32*u)})`;dk.style.opacity=c;rg.style.opacity=1-ss((k-10)/4)})});
</script>'''%(W,R,W,H,json.dumps(IC if WHO=='client' else PARTNER),json.dumps(CK))
def enc(seq,out,scale):
    d='seq_'+os.path.basename(out)[:-4];shutil.rmtree(d,ignore_errors=True);os.makedirs(d)
    for i,p in enumerate(seq): os.symlink(os.path.abspath(p),f'{d}/{i:04d}.png')
    subprocess.run(['ffmpeg','-v','error','-y','-framerate',str(FPS),'-i',d+'/%04d.png','-vf','palettegen=max_colors=200:reserve_transparent=1',d+'.pal.png'],check=True)
    im=Image.open(d+'.pal.png').convert('RGBA');px=im.load()          # CARDFIX: the background is exactly the email card colour #0b0c0e
    L=[(max(abs(px[x,y][0]-11),abs(px[x,y][1]-12),abs(px[x,y][2]-14)),x,y) for y in range(im.height) for x in range(im.width) if px[x,y][3]];m=min(L)[0]
    for v,x,y in L:
        if v<=max(m,2): px[x,y]=(11,12,14,255)
    im.save(d+'.pal.png');subprocess.run(['ffmpeg','-v','error','-y','-framerate',str(FPS),'-i',d+'/%04d.png','-i',d+'.pal.png','-lavfi','paletteuse=dither=none:diff_mode=rectangle','-loop','0',out],check=True)
    B=bytearray(open(out,'rb').read());k=B.find(b'\x21\xf9\x04');B[k+4:k+6]=(2).to_bytes(2,'little');open(out,'wb').write(B);print(out,os.path.getsize(out)//1024,'KB',len(seq))
if __name__=='__main__':
    os.makedirs('out',exist_ok=True)
    with sync_playwright() as p:
        br=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        for tag,W,S in (('desktop',880,2),('phone',350,3)):
            q=br.new_page(viewport=dict(width=W,height=R*7),device_scale_factor=S);q.set_content(html(W));q.wait_for_timeout(600)
            fd='fr_'+tag+('' if WHO=='client' else '_p');shutil.rmtree(fd,ignore_errors=True);os.makedirs(fd);M=LEAD+6*SEG+PUL*2
            for f in range(-1,M):
                q.evaluate('([f,a,b,c])=>draw(f,a,b,c)',[f,SEG,LEAD,PUL]);im=Image.open(io.BytesIO(q.screenshot())).convert('RGB');im.save(f'{fd}/{f+1:03d}.png',compress_level=1)
                for s in range(7): im.crop((0,s*R*S,W*S,(s+1)*R*S)).save(f'{fd}/s{s+1}_{f+1:03d}.png',compress_level=1)
            for s in range(1,8):   # soft start: the finished bar fades to the empty one, then it grows
                A=Image.open(f'{fd}/s{s}_000.png');Z=Image.open(f'{fd}/s{s}_001.png')
                for j in range(1,FADE+1):
                    v=j/(FADE+1);Image.blend(A,Z,v*v*(3-2*v)).save(f'{fd}/s{s}_f{j}.png',compress_level=1)
                a=LEAD+(s-1)*SEG;seq=['000']+[f'f{j}' for j in range(1,FADE+1)]+[f+1 for f in range(a)]+[a+k+1 for k in range(PUL)]+[a+PUL+k+1 for k in range(PUL)]*7   # arrival once, then only the calm pulse repeats
                enc([f'{fd}/s{s}_{x}.png' if isinstance(x,str) else f'{fd}/s{s}_{x:03d}.png' for x in seq],f'out/agc-tracker-{WHO}-{s}-{tag}.gif',S)
        br.close()
