from playwright.sync_api import sync_playwright
import math,os,io,subprocess,shutil
from PIL import Image
N=32;S=3
os.makedirs('gif',exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    q=b.new_page(viewport=dict(width=1000,height=1700),device_scale_factor=S);q.goto('file:///home/claude/wk/pulse/b2.html');q.wait_for_timeout(500)
    ids=[f'client-{k}' for k in range(1,8)]+[f'partner-{k}' for k in range(1,7)]
    box={i:q.evaluate("i=>{const r=document.querySelector('#'+i+' .pb-cn, #'+i+' .pb-tada').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}",i) for i in ids}
    for i in ids: os.makedirs('f/'+i,exist_ok=True)
    for n in range(N):
        t=n/N;u=math.sin(math.pi*min(t/.75,1))**2
        q.evaluate("u=>document.querySelectorAll('.pb-cn,.pb-tada').forEach(e=>e.style.transform='scale('+(1+u*(e.className=='pb-tada'?.144:.32))+')')",u)
        im=Image.open(io.BytesIO(q.screenshot(full_page=True))).convert('RGB')
        for i in ids:
            x,y=[round(v*S) for v in box[i]];im.crop((x-84,y-84,x+84,y+84)).save(f'f/{i}/{n:03d}.png')
for i in ids:
    out=f'gif/agc-mission-pulse-{i}.gif'
    subprocess.run(['ffmpeg','-v','error','-y','-framerate','12.5','-i',f'f/{i}/%03d.png','-lavfi','split[a][b];[a]palettegen=max_colors=127:reserve_transparent=1[p];[b][p]paletteuse=dither=none:diff_mode=rectangle','-loop','0',out],check=True);print(out,os.path.getsize(out))
