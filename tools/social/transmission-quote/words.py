"""Renders the words of quote.json; the quote gets the biggest size that fits, so any length works."""
import base64,json
from playwright.sync_api import sync_playwright
q=json.load(open('quote.json'));D='/tmp/claude-0/s/692206091717/scratchpad/b/package/files/wix-madefor-display-latin-%d-normal.woff2'
F=''.join('@font-face{font-family:W;font-weight:%d;src:url(data:font/woff2;base64,%s)}'%(w,base64.b64encode(open(D%w,'rb').read()).decode()) for w in (600,800))
C='<meta charset=utf-8><style>'+F+'''body{margin:0;width:1254px;height:1254px;background:transparent;font-family:W;color:#fff;font-weight:800;position:relative}i{display:inline-block;width:.14em;height:.14em;margin-left:.055em;background:#92C64B}
#q{position:absolute;left:132px;width:990px;top:278px;letter-spacing:-.04em;line-height:1.14}#q .g{color:#a3a3ab}#l{position:absolute;left:134px;top:212px;font-size:26px;letter-spacing:.09em;text-transform:uppercase;color:#92C64B}#l b{display:inline-block;width:15px;height:15px;background:#92C64B;margin-right:16px;vertical-align:1px}
#n{position:absolute;left:132px;top:772px;font-size:48px;letter-spacing:-.035em;line-height:1.1}#n div{font-size:29px;font-weight:600;letter-spacing:-.01em;color:#b4b4bb;margin-top:5px}#c{position:absolute;left:66px;width:1122px;top:396px;text-align:center;font-size:104px;line-height:1.0;letter-spacing:-.047em}#c span{color:#a3a3ab}</style>'''
sp=lambda t,c:' '.join('<span style="white-space:nowrap">'+''.join('<span class="k %s">%s</span>'%(c,ch) for ch in w)+'</span>' for w in t.split(' '))
H={'quote':'<div id=q>'+sp('“'+q['white'],'')+' '+sp(q['gray'],'g')+'<i class=k></i><span class="k g">”</span></div>','label':'<div id=l><b></b>%s</div>'%q['label'],'name':'<div id=n>%s<div>%s</div></div>'%(q['name'],q['role']),'call':'<div id=c>Incoming<br><span>transmission<i></i></span></div>'}
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport=dict(width=1254,height=1254))
    for k,h in H.items():
        g.set_content(C+h);g.evaluate("Promise.all([document.fonts.load('800 60px W'),document.fonts.load('600 30px W')])");g.wait_for_timeout(300)
        if k=='quote':
            r=g.evaluate("()=>{const q=document.getElementById('q');let s=92;do{q.style.fontSize=(--s)+'px'}while(q.offsetHeight>462);return{s,h:q.offsetHeight,k:[...q.querySelectorAll('.k')].map(e=>{const r=e.getBoundingClientRect();return[r.x,r.y,r.width,r.height]})}}")
            json.dump(r,open('chars.json','w'));print(r['s'],r['h'],len(r['k']))
        g.screenshot(path=k+'.png',omit_background=True)
