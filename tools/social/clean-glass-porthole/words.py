import base64
from playwright.sync_api import sync_playwright
F='/tmp/claude-0/s/692206091717/scratchpad/b/package/files/wix-madefor-display-latin-800-normal.woff2'
f=base64.b64encode(open(F,'rb').read()).decode()
H='<meta charset=utf-8><style>@font-face{font-family:W;font-weight:800;src:url(data:font/woff2;base64,%s)}body{margin:0;background:transparent;font-family:W;color:#fff}h1{position:absolute;left:0;width:1254px;text-align:center;top:474px;margin:0;font-size:124px;line-height:1.02;letter-spacing:-.047em;font-weight:800;text-shadow:0 2px 26px rgba(0,0,0,.75)}span{color:#a3a3ab}i{display:inline-block;width:.14em;height:.14em;margin-left:.055em;background:#92C64B}</style><h1>Clean glass<i></i><br><span>Clean install<i></i></span></h1>'%f
with sync_playwright() as p:
    b=p.chromium.launch();q=b.new_page(viewport=dict(width=1254,height=1254));q.set_content(H);q.evaluate("document.fonts.load('800 96px W')");q.wait_for_timeout(400);q.screenshot(path='text2.png',omit_background=True)
