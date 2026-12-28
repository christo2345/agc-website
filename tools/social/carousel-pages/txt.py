import base64
from playwright.sync_api import sync_playwright
D='/tmp/claude-0/s/692206091717/scratchpad/b/package/files/wix-madefor-display-latin-%d-normal.woff2'
F=''.join('@font-face{font-family:W;font-weight:%d;src:url(data:font/woff2;base64,%s)}'%(w,base64.b64encode(open(D%w,'rb').read()).decode()) for w in (600,800))
C='body{margin:0;background:transparent;font-family:W;color:#fff}div{position:absolute;text-align:center;font-weight:800;letter-spacing:-.045em;line-height:1.04}span{color:#a3a3ab}i{display:inline-block;width:.14em;height:.14em;margin-left:.055em;background:#92C64B}u{text-decoration:none;display:block;font-size:.62em;margin-top:.42em;letter-spacing:-.04em}u i{margin:0 .05em 0 .06em}'
gl=lambda h,sz=104:f'<div style="left:190px;width:874px;top:252px;height:550px;display:flex;align-items:center;justify-content:center;font-size:{sz}px"><p style="margin:0">{h}</p></div>'
hd=lambda a,b,s1=108,s2=64:f'<div style="left:0;width:1254px;top:44px;font-size:{s1}px">{a}</div><div style="left:0;width:1254px;top:{44+int(s1*1.13)}px;font-size:{s2}px"><span>{b}<i></i></span></div>'
P={'r2':gl('Send us<br>the store list<br><span>and the artwork<i></i></span>',112),
'r3':gl('We survey, schedule<br>and install<br><span>store by store<i></i></span>',92),
'r4':gl('You watch every<br>location move<br><span>in AGC Flow<i></i></span>',108),
'r5':gl('One partner<i></i><br><span>Every location<i></i></span><u>agcflow<i></i>com</u>',116),
'f2':hd('Promotions','where people stop<br>and look down'),
'f3':hd('Anti-slip laminate','made for<br>real foot traffic',104),
'f4':hd('Clean removal','when the<br>campaign ends'),
'f5':'<div style="left:0;width:1254px;top:70px;font-size:104px">One partner<i></i><br><span>Every location<i></i></span><u>agcflow<i></i>com</u></div>'}
W='<div style="width:800px;left:0;top:158px;font-size:290px;line-height:.86;color:#0d0e0e;letter-spacing:-.047em">On<br>sale</div>'
P['way2']=W
with sync_playwright() as p:
    b=p.chromium.launch()
    for k,h in P.items():
        g=b.new_page(viewport=dict(width=800 if k=='way2' else 1254,height=800 if k=='way2' else 1254));g.set_content('<meta charset=utf-8><style>'+F+C+'</style>'+h);g.evaluate("document.fonts.load('800 60px W')");g.wait_for_timeout(250);g.screenshot(path=f'/tmp/claude-0/s/692206091717/scratchpad/pages/{k}.png',omit_background=True)
