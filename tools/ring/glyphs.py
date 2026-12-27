from PIL import Image,ImageDraw,ImageFont
import base64,json
def pack(font,size,chars):
    f=ImageFont.truetype(font,size); asc,desc=f.getmetrics(); H=asc+desc; out={}
    for ch in chars:
        adv=round(f.getlength(ch)); w=max(adv,1)+4
        im=Image.new('L',(w,H),0); ImageDraw.Draw(im).text((2,0),ch,font=f,fill=255)
        out[ch]=[w,adv,base64.b64encode(im.tobytes()).decode()]
    return {'h':H,'asc':asc,'g':out}
big=pack('/usr/share/fonts/opentype/inter/Inter-Bold.otf',62,'0123456789')
small=pack('/usr/share/fonts/opentype/inter/Inter-Medium.otf',24,'0123456789of ')
open('glyphs.json','w').write(json.dumps({'big':big,'small':small},separators=(',',':')))
