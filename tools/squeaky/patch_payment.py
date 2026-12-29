import hashlib
s=open('old.js',encoding='utf-8',newline='').read()
md=lambda t:hashlib.md5(t.encode()).hexdigest()
assert md(s)=='270eab2eba218421375e2fce00cfa522','live code changed, stop'
def rep(o,n):
    global s
    assert s.count(o)==1,(s.count(o),o[:60]); s=s.replace(o,n)
def cut(a,b,n):
    global s
    assert s.count(a)==1,a[:60]; i=s.index(a); j=s.index(b,i)+len(b); s=s[:i]+n+s[j:]
q='\\"'
B='https://christo2345.github.io/agc-website/email/agc-hero-payment-sent'
T='border:0; border-radius:23px 23px 0 0; font-family:Arial, Helvetica, sans-serif; font-size:22px; line-height:30px; font-weight:800; color:#ffffff;'
ALT='Payment sent. It has left Ground Control.'
wide='<div style="overflow:hidden; max-height:none; max-height:max(0px, calc((100vw - 760px) * 9999));"><img src="'+B+'.gif" width="1098" alt="'+ALT+'" style="display:block; width:100%; max-width:1098px; height:auto; '+T+'"></div>'
phone='<!--[if !mso]><!--><div style="max-height:0; max-height:max(0px, calc((760px - 100vw) * 9999)); overflow:hidden; mso-hide:all;"><img src="'+B+'-phone.gif" width="780" alt="'+ALT+'" style="display:block; width:100%; height:auto; '+T+'"></div><!--<![endif]-->'
row='</td></tr><tr><td class="px" style="padding:40px 6% 0 6%; mso-padding-alt:40px 48px 0 48px;">{{INTRO}}'
rep('width=\\"800\\"','width=\\"1100\\"')
cut('<img src=\\"https://static.wixstatic.com/media/5dd3dc_c86d6b5a','{{INTRO}}',(wide+phone+row).replace('"',q))
rep('>Questions about this payment','>Need to change your banking information')
rep("check AGC Flow, reply if it hasn't arrived",'@@')
rep(', @@',""".
// Dec 29 2026 (desk 5.2 Barnaby, Chris's review, relay recT9TY8dRP512krp): header picture 'Payment sent' (wide + phone, no headline under it); never says payments
// are in AGC Flow (they are not); never asks the partner to write again about the same payment; the banking line sits under 'Need to change your banking information?'""")
D='Banks can take a few business days to show a deposit in your account, so it may still be on its way to you'
rep(" +\n    p('"+D+".')",'')
rep('Log into AGC Flow, your partner portal, for the most up to date information on your AGC missions and payments',D)
rep("If the deposit still hasn\\'t arrived, reply to this email and AGC Accounting will look into it. ",'')
rep('only ever made in your partner portal, never','only ever made in AGC Flow, never')
rep(".split('{{SUBHEAD}}').join('Ground Control checked on it.')",'')
assert md(s)=='acff60876d432d826f8658e63ba39af8','result differs from the tested script, stop'
open('new.js','w',encoding='utf-8',newline='').write(s); print('OK, new.js is the tested script')
