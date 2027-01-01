# sandbox previews of the Pre-flight check email with the Mission Rank section, one per entry in versions.json
import re,json,subprocess,os
F="font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif;";G,O='#92C64B','#F2B33D'
AT={'Cadet':0,'Pilot':40,'Navigator':60,'Captain':75,'Commander':90,'Admiral':100};R=list(AT)
ST={ # name, bullet title, how to (the agent's own words; basic info is new), button, what to finish
'basic':('Basic info','Basic info','Open Basic Info and fill in every part.','Complete basic info'),
'agreement':('Agreement','Signed AGC partner agreement','Open Contract, type your name and sign the agreement online.','Sign agreement'),
'tax':('Tax form','US tax form: Form W-9','Open Tax Forms, pick the form that fits your business and complete it there.','Complete tax form'),
'banking':('Banking','Banking: your ACH enrollment','Open Banking and enter your bank details so we can pay you by ACH.','Add banking'),
'insurance':('Insurance','Certificate of insurance naming American Graphic Contractors LLC as ADDITIONAL INSURED','Ask your insurance broker for it, then open Insurance, upload it and enter the expiry date.','Upload insurance')}
NS=dict(basic='Complete your basic info',agreement='Sign your agreement',tax='Complete your tax form',banking='Add your banking',insurance='Upload your insurance certificate');ALL=list(ST);N={1:'one step',2:'two steps',3:'three steps',4:'four steps',5:'five steps'}
base=open('base.html').read()
D=re.search(r'<div style="([^"]*max-height[^"]*100vw - [^"]*)"',base).group(1)
P="max-height:0; max-height:max(0px, calc((760px - 100vw) * 9999)); overflow:hidden; mso-hide:all;"
bul=lambda t:f'<div style="padding-left:22px; text-indent:-22px; margin:0 0 8px 0; {F} font-size:16px; line-height:25px; color:#c0c0c0;"><span style="color:{G}; font-size:12px;">&#9632;</span>&nbsp;&nbsp;&nbsp;{t}</div>'
btn=lambda t:f'<!--[if mso]>&nbsp;<![endif]--><div class="rkb" style="display:inline-block; margin:8px 7px; vertical-align:top;"><table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td class="rkc" align="center" bgcolor="#46484d" style="background-color:#46484d; background-image:linear-gradient(180deg, #5d5f65 0%, #46484d 46%, #35363a 100%); border:1px solid #6b6d73; border-radius:14px;"><a class="rka" href="https://www.agcflow.com" target="_blank" style="display:block; padding:15px 26px; {F} font-size:16px; line-height:22px; font-weight:800; color:#ffffff; text-decoration:none; white-space:nowrap;">{t}</a></td></tr></table></div>'
gap='<div style="height:10px; line-height:10px; font-size:0;">&nbsp;</div>'
item=lambda k:f'<div style="padding-left:22px; text-indent:-22px; {F} font-size:17px; line-height:26px;"><span style="color:{O}; font-size:12px;">&#9632;</span>&nbsp;&nbsp;&nbsp;<span style="color:{O}; font-weight:800;">{ST[k][1]}</span><div style="text-indent:0; margin-top:4px; {F} font-size:15px; line-height:22px; font-weight:400; color:#c0c0c0;">{ST[k][2]}</div></div>'
for v in json.load(open('versions.json')):
    done=[k for k in ALL if k in v['done']];op=[k for k in ALL if k not in v['done']];order=done+op;n=len(op);sc=v['score'];i=R.index(v['rank']);nx=R[i+1]
    assert sc==5*len(done)+v['projects'] and v['projects']<=75 and op and AT[v['rank']]<=sc<AT[nx],v
    if not os.path.exists(f"road-{v['k']}-phone.gif"):print(subprocess.run(['node','road.js',v['k'],','.join(order),str(len(done))],capture_output=True,text=True).stdout)
    left=AT[nx]-sc;these='this step' if n==1 else f'these {N[n]}'
    line='Every partner starts here. Pilot is next.' if v['rank']=='Cadet' else f'Finish {these} and you&#39;re a {nx}.' if left<=5*n else f'{nx} is next.'
    if v['rank']=='Commander':line='One rank to go: Admiral.'
    cells=''.join(f'<td width="20%" align="center" valign="top" style="width:20%; padding:8px 1px 0 1px; {F} font-size:12px; line-height:17px; font-weight:700; color:{"#ffffff" if j<=len(done) else "#8a8a92"};">{ST[k][0]}<br><span style="color:{G if j<len(done) else O if j==len(done) else "#8a8a92"}; font-weight:800;">{"Done" if j<len(done) else "Next" if j==len(done) else "Open"}</span></td>' for j,k in enumerate(order))
    alt=f'{len(done)} of 5 onboarding steps done. Next: {ST[op[0]][0].lower()}.'
    road=f'<div style="{D}"><img src="road-{v["k"]}-desktop.gif" width="880" alt="{alt}" style="display:block; width:100%; height:auto; border:0; color:#ffffff; {F}"></div><!--[if !mso]><!--><div style="{P}"><img src="road-{v["k"]}-phone.gif" width="330" alt="{alt}" style="display:block; width:100%; height:auto; border:0;"></div><!--<![endif]-->'
    lead=i<3
    bl=['The higher your rank, the higher you are on our list for new missions.','Log into AGC Flow to see all the details of your rank.']
    panel=f'''<tr><td height="14" style="height:14px; line-height:14px; font-size:0;">&nbsp;</td></tr><tr id="rk"><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#0b0c0e" style="background:#0b0c0e; border:1px solid #232428; border-radius:24px;"><tr><td class="px" style="padding:36px 6% 36px 6%; mso-padding-alt:36px 48px 36px 48px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td width="84" valign="middle" style="width:84px; padding:0 18px 0 0;"><img src="rank-{v["rank"].lower()}.png" width="84" height="84" alt="{v["rank"]}" style="display:block; width:84px; height:84px; border:0;"></td><td valign="middle"><p style="margin:0; {F} font-size:15px; line-height:21px; color:#8a8a92;">Your Mission Rank</p><h2 style="margin:0; {F} font-size:30px; line-height:36px; font-weight:800; letter-spacing:-0.8px; color:#ffffff;">{v["rank"]}<span style="color:{G};">.</span></h2><p style="margin:4px 0 0 0; {F} font-size:17px; line-height:24px; color:#c0c0c0;">{line}</p></td></tr></table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#000000" style="margin:24px 0 0 0; background:#000000; border:1px solid #2e2f34; border-radius:18px; border-collapse:separate;"><tr><td style="padding:16px 8px 18px 8px;">{road}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="table-layout:fixed;"><tr>{cells}</tr></table></td></tr></table>

<div style="height:24px; line-height:24px; font-size:0;">&nbsp;</div>{''.join(map(bul,bl))}<div style="height:12px; line-height:12px; font-size:0;">&nbsp;</div><div style="text-align:center; font-size:0;">{btn(ST[op[0]][3])}{btn('How Mission Rank works')}</div>
</td></tr></table></td></tr>'''
    s=base
    def r(a,b):
        global s
        assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
    a=s.index('<div style="padding-left:22px; text-indent:-22px;');b=s.index('</td></tr></table><p class="pl"',a);s=s[:a]+gap.join(map(item,op))+s[b:]
    r('Your AGC onboarding is almost done. Log into MY PORTAL and open My Profile to finish these steps:',('Your AGC onboarding is ready for you.' if n==5 else 'Your AGC onboarding is under way.' if n>2 else 'Your AGC onboarding is almost done.')+f' Log into MY PORTAL and open My Profile to finish {"this step" if n==1 else "these steps"}:')
    r('Complete the open steps in MY PORTAL',NS[op[0]]+' in <span style="white-space:nowrap;">MY PORTAL</span>')
    if i>0: # a partner who already did missions: the hero picture says 'before your first mission'. Preview only: covered with the right words
        sub={1:'One step left.',2:'Two steps left.'}[n]
        s=re.sub(r'(<img src="[^"]*agc-hero-pre-flight-check(-phone)?\.gif"[^>]*>)',lambda m:f'<div style="position:relative">{m[1]}<div class="cov{m[2] or ""}">{sub}</div></div>',s)
        s=s.replace('</head>','<style>.cov,.cov-phone{position:absolute;background:#090a0b;box-shadow:0 0 5px 3px #090a0b;color:#e8e8ea;font-family:Arial,sans-serif;font-weight:500;text-align:left;line-height:1.5}.cov{left:5.9%;top:72.5%;width:41%;font-size:2.05vw}.cov-phone{left:7.2%;top:36.4%;width:81%;font-size:4.1vw}</style></head>')
    i2=s.index('>Your AGC Fl');k=s.rfind('<tr><td height="14"',0,i2);s=s[:k]+panel+s[k:]
    s=s.replace('</head>','<style>@media (max-width:600px){.rkb{margin:8px 4px!important}.rka{padding:14px 9px!important;font-size:12.5px!important}}</style></head>')
    open(f"v-{v['k']}.html",'w').write(s)
    t=re.sub(r'\s+',' ',re.sub('<[^>]+>',' ',panel));print(v['k'],sc,'| order',order,'| points said',t.count('point'),'| dash',re.findall('[–—]',t))
