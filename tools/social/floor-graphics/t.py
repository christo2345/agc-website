import base64
from playwright.sync_api import sync_playwright
D='/tmp/claude-0/s/692206091717/scratchpad/b/package/files/wix-madefor-display-latin-%d-normal.woff2'
F=''.join('@font-face{font-family:W;font-weight:%d;src:url(data:font/woff2;base64,%s)}'%(w,base64.b64encode(open(D%w,'rb').read()).decode()) for w in (600,800))
C='body{margin:0;background:transparent;font-family:W;color:#fff}div{position:absolute;left:0;width:1254px;text-align:center;font-weight:800;letter-spacing:-.047em;line-height:1}span{color:#a3a3ab}i{display:inline-block;width:.14em;height:.14em;margin-left:.055em;background:#92C64B}'
P={'head':('<div style="top:40px;font-size:112px">Floor graphics</div><div style="top:160px;font-size:66px;letter-spacing:-.04em"><span>that show people<br>the way<i></i></span></div>',1254),
'url':('<div style="top:150px;font-size:150px">agcflow<i style="margin-right:.07em"></i>com</div>',1254),
'way':('<div style="width:800px;top:158px;font-size:290px;line-height:.86;color:#0d0e0e">This<br>way</div>',800)}
with sync_playwright() as p:
    b=p.chromium.launch()
    for k,(h,w) in P.items():
        g=b.new_page(viewport=dict(width=w,height=w));g.set_content('<meta charset=utf-8><style>'+F+C+'</style>'+h);g.evaluate("document.fonts.load('800 60px W')");g.wait_for_timeout(300);g.screenshot(path=k+'.png',omit_background=True)
