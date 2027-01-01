from PIL import Image,ImageDraw,ImageFont
import json
V=json.load(open('versions.json'));f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',26)
T=['1  Cadet, nothing done yet','2  Cadet, banking done, agreement still open','3  Pilot, two steps open','4  Navigator, two steps open','5  Captain, insurance open','6  Commander, insurance open']
def sheet(idx,tag,out,ft,h0):
    im=[Image.open(f"s-{V[i]['k']}-{tag}.png").convert('RGB') for i in idx];g=40
    S=Image.new('RGB',(sum(x.width for x in im)+g*(len(im)+1),max(x.height for x in im)+h0+g),'#26282c');d=ImageDraw.Draw(S);x=g
    for i,m in zip(idx,im):d.text((x+6,h0/2-16),T[i],font=ft,fill='#fff');S.paste(m,(x,h0));x+=m.width+g
    S.save(out);print(out,S.size)
sheet([0,1,2],'d','onboarding_email_by_rank_1.png',f,80);sheet([3,4,5],'d','onboarding_email_by_rank_2.png',f,80);sheet([1,4],'p','onboarding_email_by_rank_phone.png',f,80)
