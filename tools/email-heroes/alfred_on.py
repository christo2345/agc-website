# Put the ALFRED emblem (from the website's #assist section) on images that talk about Alfred.
import cv2, numpy as np, sys
from PIL import Image, ImageDraw, ImageFont
def add(src, out, cx, cy, size, label=True):
    im = Image.open(src).convert('RGBA')
    em = Image.open('/home/claude/work/alfred_emblem.png').convert('RGBA').resize((size,size), Image.LANCZOS)
    # soft green glow behind, like the site's drop-shadow
    a = np.array(em)[...,3].astype(np.float32)
    g = cv2.GaussianBlur(a,(0,0),size*0.06)*0.35
    glow = np.zeros((size,size,4),np.uint8); glow[...,0]=146; glow[...,1]=198; glow[...,2]=75; glow[...,3]=np.clip(g,0,255).astype(np.uint8)
    x0,y0 = cx-size//2, cy-size//2
    im.alpha_composite(Image.fromarray(glow),(x0,y0)); im.alpha_composite(em,(x0,y0))
    if label:
        d = ImageDraw.Draw(im)
        f = ImageFont.truetype('/usr/share/fonts/truetype/google-fonts/ofl/montserrat/Montserrat[wght].ttf', int(size*0.088))
        try: f.set_variation_by_axes([800])
        except Exception: pass
        t = 'ALFRED'; sp = size*0.03
        w = sum(f.getlength(c) for c in t) + sp*(len(t)-1)
        x = cx - w/2; y = cy + size*0.5 + size*0.02
        for c in t:
            d.text((x,y), c, font=f, fill=(146,198,75,255)); x += f.getlength(c)+sp
    im.convert('RGB').save(out, quality=92)
if __name__ == '__main__':
    add(sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), label=len(sys.argv) > 6 and sys.argv[6] == "label")
