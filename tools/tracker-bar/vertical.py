# Mission Tracker standing up, for the client onboarding email: same colours, growing bar and icon zoom as bar.py, top to bottom. Every stop keeps its own icon
# (this email explains the stages, it does not track a job). One picture beside seven text rows of ROW px. First picture = the finished tracker.
import os,io,json,shutil
from PIL import Image
from playwright.sync_api import sync_playwright
import bar
W=64;ROW=104;CY=28;H=ROW*7;SEG=15;LEAD=6;PUL=34;FADE=12;S=2
HTML='''<meta charset=utf-8><style>*{box-sizing:border-box}body{margin:0;background:#0b0c0e;width:%dpx;height:%dpx;position:relative;overflow:hidden}
.b{position:absolute;left:29px;width:6px;top:%dpx;height:%dpx;background:#2e2f34}.f{background:linear-gradient(180deg,#F2B33D,#F27A3D,#E5487F,#9B5DE5,#4C7EF3,#1FB8A6,#92C64B)}
.n{position:absolute;left:32px}.gap{position:absolute;width:20px;height:58px;margin:-29px -10px;background:#0b0c0e}.g,.z{position:absolute;border-radius:50%%}
.g{width:42px;height:42px;margin:-21px;border:2px solid #2e2f34;background:#0b0c0e;color:#5e5e66;font:800 15px/38px Arial;text-align:center}
.z{width:46px;height:46px;margin:-23px;border:3px solid;background:#000}.z img{position:absolute;left:8px;top:8px;width:24px;height:24px}.td{position:absolute;width:62px;height:62px;margin:-31px}</style><div class=b></div><div class="b f"></div><div id=o></div>
<script>const IC=%s,C=['#F2B33D','#F27A3D','#E5487F','#9B5DE5','#4C7EF3','#1FB8A6','#92C64B'],R=%d,Y=%d,ss=v=>{v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)};
o.innerHTML=C.map((c,i)=>`<div class=n style="top:${Y+i*R}px"><div class=gap></div><div class=g>${i+1}</div>${i==6?`<div class="td a"><img src="${IC[6]}" style="width:62px;height:62px"><i style="position:absolute;left:0;top:27px;width:10.5px;height:9px;background:#0b0c0e"></i></div>`:`<div class="z a" style="border-color:${c}"><img src="${IC[i]}"></div>`}</div>`).join('');
window.draw=(f,SEG,LEAD,PUL)=>{const g=f<0?6:Math.min(6,Math.max(0,(f-LEAD)/SEG));document.querySelector('.f').style.clipPath=`inset(0 0 ${(6-g)*R}px 0)`;
document.querySelectorAll('.n').forEach((n,i)=>{const z=n.querySelector('.a'),G=n.querySelector('.g'),k=f<0?99:f-(LEAD+i*SEG)+1.2;if(k<=0){z.style.opacity=0;G.style.opacity=1;return}
const op=ss(k/4);let u=k<18?Math.sin(Math.PI*k/18)**2:0;if(i==6&&f>=0){const a=(f-(LEAD+6*SEG)+PUL)%%PUL;u=Math.sin(Math.PI*Math.min(a/PUL/.75,1))**2*.8}z.style.opacity=op;G.style.opacity=1-op;z.style.transform=`scale(${(.75+.25*op)*(1+(i==6?.02:.2)*u)})`})}
</script>'''%(W,H,CY,ROW*6,json.dumps(bar.IC),ROW,CY)
fd='fr_vertical';shutil.rmtree(fd,ignore_errors=True);os.makedirs(fd);os.makedirs('out',exist_ok=True)
with sync_playwright() as p:
    br=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);q=br.new_page(viewport=dict(width=W,height=H),device_scale_factor=S);q.set_content(HTML);q.wait_for_timeout(500)
    A=LEAD+6*SEG
    for f in range(-1,A+2*PUL): q.evaluate('([f,a,b,c])=>draw(f,a,b,c)',[f,SEG,LEAD,PUL]);Image.open(io.BytesIO(q.screenshot())).convert('RGB').save(f'{fd}/{f+1:03d}.png')
    br.close()
a,z=Image.open(fd+'/000.png'),Image.open(fd+'/001.png')
for j in range(1,FADE+1): v=j/(FADE+1);Image.blend(a,z,v*v*(3-2*v)).save(f'{fd}/f{j}.png')
seq=['000']+[f'f{j}' for j in range(1,FADE+1)]+['%03d'%(f+1) for f in range(A+PUL)]+['%03d'%(A+PUL+k+1) for k in range(PUL)]*4
bar.enc([f'{fd}/{x}.png' for x in seq],'out/agc-tracker-client-vertical.gif',S)
