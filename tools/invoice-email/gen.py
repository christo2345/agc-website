import re
from PIL import Image
from playwright.sync_api import sync_playwright
G='https://christo2345.github.io/agc-website/email/'
F="font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif;"
def card(icon,title,text,href,btn):
    return f'''<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%; border-collapse:separate;"><tr><td bgcolor="#1c1c1c" align="center" style="background-color:#1c1c1c; border:1px solid #2e2f34; border-radius:18px; padding:26px 22px 24px 22px;">
<img src="{G}{icon}" width="56" height="56" alt="" style="display:block; width:56px; height:56px; margin:0 auto; border:0;">
<p style="margin:14px 0 0 0; {F} font-size:20px; line-height:26px; font-weight:800; color:#ffffff; text-align:center;">{title}</p>
<div style="padding:8px 0 20px 0; min-height:0; min-height:max(0px, min(69px, calc((100vw - 760px) * 9999)));"><p style="margin:0; {F} font-size:15px; line-height:23px; font-weight:400; color:#c9c9cc; text-align:center;">{text}</p></div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%; border-collapse:separate;"><tr><td align="center" bgcolor="#46484d" style="background-color:#46484d; background-image:linear-gradient(180deg, #7a7b80 0%, #46484d 100%); border-radius:12px;"><a href="{href}" target="_blank" style="display:block; padding:16px 8px; {F} font-size:14px; line-height:20px; font-weight:800; letter-spacing:.04em; color:#ffffff; text-decoration:none; text-align:center;">{btn}</a></td></tr></table>
</td></tr></table>'''
T=card('agc-icon-bank.png','Pay by transfer','Pay straight from your bank account with no processing fee. Request our details and we will email them to you.','__MAILTO__','REQUEST BANKING DETAILS')
C=card('agc-icon-payment.png','Pay by card','Pay online in a few clicks with your credit card. A <b style="color:#ffffff;">3% processing fee</b> is added to card payments.','https://www.americangraphiccontractors.com/?pay','PAY BY CARD')
col=lambda x:f'<div style="display:inline-block; vertical-align:top; width:100%; min-width:49%; max-width:100%; width:calc((600px - 100%) * 600); margin:0 0 12px 0; font-size:15px; line-height:23px; text-align:left;">{x}</div>'
S=f'''<!-- AGC PAY CARDS v2: side by side when the space is 600 px or wider, one under the other below that. No media query, no style block. -->
<div style="font-size:0; line-height:0; text-align:left;">
<!--[if mso]><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td width="49%" valign="top"><![endif]-->
{col(T)}<!--[if mso]></td><td width="2%">&nbsp;</td><td width="49%" valign="top"><![endif]--><!--[if !mso]><!--><span style="display:inline-block; height:1px; width:0; min-width:0; max-width:2%; width:calc((100% - 600px) * 600); font-size:0; line-height:0;"></span><!--<![endif]-->{col(C)}
<!--[if mso]></td></tr></table><![endif]-->
</div>'''
open('pay-cards.html','w').write(S)
page='<!doctype html><meta name=viewport content="width=device-width"><body style="margin:0;background:#0b0c0e"><table width="100%" cellpadding=0 cellspacing=0 style="table-layout:fixed"><tr><td style="padding:24px 6%">'+S.replace(G,'file:///home/claude/agc-website/email/')+'</td></tr></table>'
open('t.html','w').write(page)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files']);I=[]
    for w in (1000,830,700,390,360,320):
        q=b.new_page(viewport=dict(width=w,height=900));q.goto('file:///home/claude/wk/paycards/t.html');q.wait_for_timeout(300)
        r=q.evaluate("()=>({sw:document.documentElement.scrollWidth,a:[...document.querySelectorAll('a')].map(e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height].map(Math.round)}),h:document.body.scrollHeight})");print(w,r);q.set_viewport_size(dict(width=w,height=r['h']));f=f's{w}.png';q.screenshot(path=f);I.append(Image.open(f).convert('RGB'))
    b.close()
o=Image.new('RGB',(2000,1080),(90,0,0));o.paste(I[0],(0,0));o.paste(I[1],(0,400));x=1010
for k in I[3:]: o.paste(k,(x,0));x+=k.width+10 if x<1500 else 0
o.save('/tmp/z.png')
