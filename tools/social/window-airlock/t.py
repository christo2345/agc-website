import base64
from playwright.sync_api import sync_playwright
D='/tmp/claude-0/s/692206091717/scratchpad/b/package/files/wix-madefor-display-latin-%d-normal.woff2'
F=''.join('@font-face{font-family:W;font-weight:%d;src:url(data:font/woff2;base64,%s)}'%(w,base64.b64encode(open(D%w,'rb').read()).decode()) for w in (600,800))
C='body{margin:0;background:transparent;font-family:W;color:#fff}div{position:absolute;left:0;width:1254px;text-align:center;font-weight:800;letter-spacing:-.045em;line-height:.93}i{display:inline-block;width:.14em;height:.14em;margin-left:.055em}'
P={}
def cut(k,top,a,b,s1=196,s2=66,gap=26):
    h=f'<div style="top:{top}px;font-size:{s1}px">{a}</div><div style="top:{top+int(s1*.93*(a.count("<br>")+1))+gap}px;font-size:{s2}px;line-height:1.05;letter-spacing:-.035em">{b}<i></i></div>'
    P[k]=h;P[k+'_g']=h.replace('font-weight','font-weight')
cut('head',322,'Window<br>graphics','that turn glass into a billboard',196,60)
P['url']='<div style="top:392px;font-size:128px">agcflow<i style="margin-right:.07em"></i>com</div>'
if __name__=='__main__':
  with sync_playwright() as p:
    b=p.chromium.launch()
    for k,h in P.items():
        x='i{background:#92C64B}' if k=='url' else ('body{color:transparent}i{background:#92C64B}' if k.endswith('_g') else '')
        g=b.new_page(viewport=dict(width=1254,height=1254));g.set_content('<meta charset=utf-8><style>'+F+C+x+'</style>'+h);g.evaluate("document.fonts.load('800 60px W')");g.wait_for_timeout(250);g.screenshot(path=k+'.png',omit_background=True)
