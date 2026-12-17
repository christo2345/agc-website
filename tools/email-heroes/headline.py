# Replace the January AGC Flow headline: "American Graphic Contractors has a new name: AGC Flow."
import cv2, numpy as np, sys
from PIL import Image, ImageDraw, ImageFont
FONT='/usr/share/fonts/truetype/google-fonts/ofl/montserrat/Montserrat[wght].ttf'
WHITE=(255,255,255); GREEN=(146,198,75)
def font(px):
    f=ImageFont.truetype(FONT,px); f.set_variation_by_axes([800]); return f
def erase(im, y0, y1, x0, x1):
    reg=im[y0:y1,x0:x1]; m=((reg.max(2)>80)*255).astype(np.uint8)
    m=cv2.dilate(m,np.ones((9,9),np.uint8)); im[y0:y1,x0:x1]=cv2.inpaint(reg,m,7,cv2.INPAINT_TELEA)
def draw(im, lines, x, top, px, lead):
    # lines: list of lists of (text,color)
    p=Image.fromarray(cv2.cvtColor(im,cv2.COLOR_BGR2RGB)); d=ImageDraw.Draw(p); f=font(px)
    asc=f.getbbox('H')[1]
    for i,segs in enumerate(lines):
        xx=x; y=top+i*lead-asc
        for t,c in segs:
            d.text((xx,y),t,font=f,fill=c); xx+=f.getlength(t)
    return cv2.cvtColor(np.array(p),cv2.COLOR_RGB2BGR)
def widths(lines,px):
    f=font(px); return [sum(f.getlength(t) for t,_ in l) for l in lines]
