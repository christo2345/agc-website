import base64
from playwright.sync_api import sync_playwright
f=base64.b64encode(open('/tmp/claude-0/s/692206091717/scratchpad/b/package/files/wix-madefor-display-latin-800-normal.woff2','rb').read()).decode()
C='<meta charset=utf-8><style>@font-face{font-family:W;font-weight:800;src:url(data:font/woff2;base64,%s)}body{margin:0;background:transparent;font-family:W;font-weight:800;color:#fff}div{position:absolute;left:0;width:1254px;text-align:center;white-space:nowrap}i{display:inline-block;width:.14em;height:.14em;margin-left:.055em;background:#92C64B}'%f
P={'old':'.a{top:684px;font-size:62px;line-height:1.08;letter-spacing:-.04em;left:-5px}span{color:#a3a3ab}</style><div class=a>American Graphic<br><span>Contractors<i></i></span></div>',
'new':'.a{top:686px;font-size:98px;line-height:1;letter-spacing:-.045em;left:-5px}span{color:#a3a3ab}</style><div class=a>AGC <span>Flow</span><i></i></div>',
'line':'.a{top:1010px;font-size:100px;line-height:1;letter-spacing:-.047em;text-shadow:0 2px 22px rgba(0,0,0,.95),0 0 50px rgba(0,0,0,.8)}span{color:#b0b0b8}</style><div class=a>New name<i></i> <span>Same crew<i></i></span></div>'}
with sync_playwright() as p:
    b=p.chromium.launch();q=b.new_page(viewport=dict(width=1254,height=1254))
    for k,v in P.items(): q.set_content(C+v);q.evaluate("document.fonts.load('800 90px W')");q.wait_for_timeout(300);q.screenshot(path=k+'.png',omit_background=True)
