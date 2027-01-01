import re,asyncio,subprocess,os,glob,shutil,numpy as np
from PIL import Image
from playwright.async_api import async_playwright
E='/home/claude/agc-website/email/'
ff=re.search(r"@font-face\{.*?\}@font-face\{.*?\}@font-face\{.*?\}@font-face\{.*?\}",open('/home/claude/deck/v2.html').read(),re.S)[0]
CF={'':dict(w=1200,h=400,src='agc-hero-t-minus-one.gif',rects=[(62,86,412,174),(62,200,258,268),(68,288,376,320)],x=68,b1=165,b2=258,fs=97,sx=73,sb=313,ss=25.1),
    '-phone':dict(w=780,h=684,src='agc-hero-t-minus-one-phone.gif',rects=[(50,50,368,130),(50,154,226,216),(52,252,446,288)],x=54,b1=122,b2=209,fs=89,sx=57,sb=280,ss=32.4)}
def page(c,l1,l2,s): return f'''<style>{ff}*{{margin:0}}body{{background:transparent;width:{c["w"]}px;height:{c["h"]}px;position:relative;font-family:"AGC Madefor";-webkit-font-smoothing:antialiased}}svg{{position:absolute;inset:0}}</style><svg width="{c["w"]}" height="{c["h"]}"><text x="{c["x"]}" y="{c["b1"]}" font-size="{c["fs"]}" font-weight="800" letter-spacing="-.055em" fill="#fff">{l1}</text><text id="a" x="{c["x"]}" y="{c["b2"]}" font-size="{c["fs"]}" font-weight="800" letter-spacing="-.055em" fill="#8f8f97">{l2}</text><rect id="q" width="{c["fs"]*.135:.1f}" height="{c["fs"]*.135:.1f}" y="{c["b2"]-c["fs"]*.135:.1f}" fill="#92C64B"/><text x="{c["sx"]}" y="{c["sb"]}" font-size="{c["ss"]}" font-weight="500" fill="#e9eaec">{s}</text></svg>'''
async def shots():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for k,c in CF.items():
      for n,t in (('cal',('T-minus','one','Your mission is tomorrow.')),('new',('Install','reminder','Your mission is coming up.'))):
        g=await b.new_page(viewport={'width':c['w'],'height':c['h']});await g.set_content(page(c,*t));await g.evaluate("document.fonts.ready.then(()=>Promise.all([800,500].map(w=>document.fonts.load(w+' 40px \"AGC Madefor\"'))))");await g.evaluate("(()=>{const r=document.querySelector('#a').getBBox();document.querySelector('#q').setAttribute('x',r.x+r.width+"+str(c['fs']*.02)+")})()")
        await g.wait_for_timeout(200);await g.screenshot(path=f't{k}-{n}.png',omit_background=True);await g.close()
    await b.close()
asyncio.run(shots())
CARD=np.array([11,12,14.])
for k,c in CF.items():
    im=Image.open(E+c['src']);T=np.array(Image.open(f't{k}-new.png')).astype(float);a=T[...,3:]/255
    f0=np.array(im.convert('RGB'));cal=np.array(Image.open(f't{k}-cal.png')).astype(float);ca=cal[...,3:]/255
    Image.fromarray(np.vstack([f0,(f0*0+cal[...,:3]*ca).astype(np.uint8)])[:, :]).save(f'cal{k}.png')
    d=f'fr{k or "-wide"}';shutil.rmtree(d,ignore_errors=True);os.makedirs(d);R=np.random.default_rng(4);st=[]
    for x0,y0,x1,y1 in c['rects']:
        for _ in range(int((x1-x0)*(y1-y0)/2600)): st.append((R.uniform(x0+4,x1-4),R.uniform(y0+4,y1-4),R.uniform(.6,1.3),R.uniform(.35,.9),R.random()*6.28))
    busy=np.array(Image.fromarray((a[...,0]*255).astype(np.uint8)))>0
    st=[s for s in st if not busy[max(0,int(s[1])-5):int(s[1])+6,max(0,int(s[0])-5):int(s[0])+6].any()]
    for i in range(im.n_frames):
        im.seek(i);F=np.array(im.convert('RGB')).astype(float)
        for x0,y0,x1,y1 in c['rects']: F[y0:y1,x0:x1]=CARD
        for x,y,r,al,ph in st:
            X,Y=int(x),int(y);yy,xx=np.mgrid[Y-3:Y+4,X-3:X+4];q=(np.clip(r+.5-np.hypot(xx-x,yy-y),0,1)*al*(.75+.25*np.sin(6.283*i/im.n_frames+ph)))[...,None];F[Y-3:Y+4,X-3:X+4]=F[Y-3:Y+4,X-3:X+4]*(1-q)+255*q
        F=F*(1-a)+T[...,:3]*a;Image.fromarray(np.clip(F+.5,0,255).astype(np.uint8)).save(f'{d}/{i:03d}.png')
    out=f'agc-hero-install-reminder{k}.gif'
    subprocess.run(f'ffmpeg -v error -y -framerate 10 -i {d}/%03d.png -filter_complex "split[a][b];[a]palettegen=max_colors=255:stats_mode=full:reserve_transparent=1[p];[b][p]paletteuse=dither=none:diff_mode=rectangle" -loop 0 {out}',shell=True,check=True);print(out,os.path.getsize(out),os.path.getsize(E+c['src']))
    g=Image.open(out);g.seek(20);g.convert('RGB').save(f'last{k}.png');print(g.n_frames,g.info)
