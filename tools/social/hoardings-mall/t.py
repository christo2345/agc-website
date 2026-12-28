import base64
from playwright.sync_api import sync_playwright
D='/tmp/claude-0/s/692206091717/scratchpad/b/package/files/wix-madefor-display-latin-%d-normal.woff2'
F=''.join('@font-face{font-family:W;font-weight:%d;src:url(data:font/woff2;base64,%s)}'%(w,base64.b64encode(open(D%w,'rb').read()).decode()) for w in (600,800))
C='body{margin:0;background:transparent;font-family:W;color:#fff}div{position:absolute;text-align:center;font-weight:800;letter-spacing:-.047em;line-height:1.02}span{color:#a3a3ab}i{display:inline-block;width:.14em;height:.14em;margin-left:.055em;background:#92C64B}'
P={'head':('<div style="left:0;width:1254px;top:28px;font-size:104px">Hoardings</div><div style="left:0;width:1254px;top:142px;font-size:58px;letter-spacing:-.04em"><span>that sell the store<br>before it opens<i></i></span></div>',1254,1254),
'url':('<div style="left:0;width:1254px;top:88px;font-size:112px">agcflow<i style="margin-right:.07em"></i>com</div>',1254,1254),
'open':('<div style="left:263px;width:164px;top:537px;font-size:53px;line-height:.88;text-align:center">Now<br>open<i></i></div>',1254,1254),
'wall':('<div style="left:0;width:1944px;top:165px;font-size:262px">Opening soon<i></i></div>',1944,987)}
with sync_playwright() as p:
    b=p.chromium.launch()
    for k,(h,w,hh) in P.items():
        g=b.new_page(viewport=dict(width=w,height=hh));g.set_content('<meta charset=utf-8><style>'+F+C+'</style>'+h);g.evaluate("document.fonts.load('800 60px W')");g.wait_for_timeout(300);g.screenshot(path=k+'.png',omit_background=True)
