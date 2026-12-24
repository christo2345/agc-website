import os,shutil,subprocess
from PIL import Image
from playwright.sync_api import sync_playwright
from bar import LB,LEAD,SEG,PUL,H,GAP,FPS,FADE
R=136;W=880
h='<meta charset=utf-8><style>@font-face{font-family:W;font-weight:700;src:url(file:///home/claude/wk/kit/wix-madefor-display-latin-800-normal.woff2)}body{margin:0;background:#0b0c0e;width:880px;font:700 12.5px/16px W,Arial}.r{position:relative;height:136px}.l{position:absolute;top:86px;width:117px;margin-left:-58px;text-align:center}</style>'
for s in range(1,8): h+='<div class=r>'+''.join(f'<div class=l style="left:{(i+.5)*W/7}px;color:{"#fff" if i==s-1 else "#c0c0c0" if i<s-1 else "#5e5e66"}">{LB[i]}</div>' for i in range(7))+'</div>'
open('l.html','w').write(h)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files']);q=b.new_page(viewport=dict(width=W,height=R*7));q.goto('file://'+os.path.abspath('l.html'));q.wait_for_timeout(500);q.screenshot(path='l.png');b.close()
L=Image.open('l.png').convert('RGB');shutil.rmtree('d',ignore_errors=True);os.makedirs('d')
T=LEAD+6*SEG+PUL*4
for f in range(-FADE-1,T):
    o=L.copy()
    for s in range(1,8):
        a=LEAD+(s-1)*SEG;k=f if f<a+PUL else a+PUL+(f-a)%PUL
        o.paste(Image.open(f'fr_desktop/s{s}_000.png' if f==-FADE-1 else f'fr_desktop/s{s}_f{f+FADE+1}.png' if f<0 else f'fr_desktop/s{s}_{k+1:03d}.png').resize((W,H+GAP),Image.LANCZOS),(0,(s-1)*R))
    o.save(f'd/{f+FADE+1:03d}.png',compress_level=1)
subprocess.run(['ffmpeg','-v','error','-y','-framerate',str(FPS),'-i','d/%03d.png','-lavfi','split[a][b];[a]palettegen=max_colors=255[p];[b][p]paletteuse=dither=none:diff_mode=rectangle','-loop','0','mission-tracker-all-statuses.gif'],check=True)
print(os.path.getsize('mission-tracker-all-statuses.gif')//1024)
