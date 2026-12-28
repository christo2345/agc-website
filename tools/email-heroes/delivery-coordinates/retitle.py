"""Swap the hero title 'Welcome / aboard.' for 'Pre-flight / check.' on every frame of a looping hero GIF.
Same picture, same animation, same subline. Usage: python3 retitle.py in.gif out.gif wide|phone"""
import sys
import numpy as np, cv2
from PIL import Image, ImageFont, ImageDraw

src, dst, kind = sys.argv[1:4]
FONT = '/home/claude/fonts/wmd-800.ttf'      # Wix Madefor Display, the email's own font (Chris, Dec 27: hero text must match the email)
SFONT = '/home/claude/fonts/wmd-600.ttf'
WHITE, GREY, GREEN = (255, 255, 255), (143, 143, 151), (146, 198, 81)
SUB = 'A few steps left before your first mission.'   # Chris, Dec 27 (rec3OLneJTjI7DK4t)
if kind == 'wide':
    X, CAP1, CAP2, SIZE, DOT, BOX = 70, 96, 190, 96, 12, (55, 84, 485, 270)   # BOX = x0, y0, x1, y1 of the old title
    SX, SCAP, SSIZE, SCOL, SBOX = 73, 295, 23.5, (209, 212, 210), (62, 284, 445, 326)
else:
    X, CAP1, CAP2, SIZE, DOT, BOX = 56, 59, 145, 86, 12, (42, 44, 440, 222)
    SX, SCAP, SSIZE, SCOL, SBOX = 57, 257, 30, (226, 228, 226), (45, 246, 525, 299)
TRACK = -1

font = ImageFont.truetype(FONT, SIZE)

def text_layer(w, h):
    lay = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    def line(txt, top, col):
        # top = y of the cap/ascender top in the image; draw char by char with tight tracking like the original
        x = X
        off = font.getbbox('H')[1]
        for ch in txt:
            if ch == '-' and 'DMSans' in FONT:   # a short hyphen bar (the font's hyphen reads like a long dash at this size)
                tmp = Image.new('L', (200, 200), 0); ImageDraw.Draw(tmp).text((0, 0), '-', font=font, fill=255)
                bb = tmp.getbbox(); hy0, hy1 = bb[1], bb[3]
                bw = round(SIZE * 0.24); pad = round(SIZE * 0.05)
                d.rectangle([x + pad, top - off + hy0, x + pad + bw - 1, top - off + hy1 - 1], fill=col)
                x += bw + 2 * pad + TRACK
                continue
            d.text((x, top - off), ch, font=font, fill=col)
            x += font.getlength(ch) + TRACK
        return x - TRACK
    line('Pre-flight', CAP1, WHITE)
    end = line('check', CAP2, GREY)
    base = CAP2 + (font.getbbox('h')[3] - font.getbbox('h')[1])          # baseline of line 2
    gx = int(round(end + 8))
    d.rectangle([gx, base - DOT, gx + DOT - 1, base - 1], fill=GREEN)
    sf = ImageFont.truetype(SFONT, SSIZE)
    d.text((SX, SCAP - sf.getbbox('A')[1]), SUB, font=sf, fill=SCOL)
    return lay

im = Image.open(src)
frames, durs = [], []
i = 0
while True:
    try:
        im.seek(i)
    except EOFError:
        break
    frames.append(np.asarray(im.convert('RGB')).copy()); durs.append(im.info.get('duration', 100)); i += 1
H, W = frames[0].shape[:2]
x0, y0, x1, y1 = BOX
lay = Image.open('/home/claude/hero/dc/text_wide.png' if kind == 'wide' else '/home/claude/hero/dc/text_phone.png').convert('RGBA')   # words rendered by Chrome exactly like the other 22 headers (textlayer.py)
assert lay.size == (W, H)
la = np.asarray(lay).astype(np.float32)
alpha = la[..., 3:4] / 255.0

out = []
for f in frames:
    reg = f[y0:y1, x0:x1].copy()
    lum = reg.mean(axis=2)
    g = (reg[..., 1].astype(int) - reg[..., 0] > 30) & (reg[..., 1] > 120)
    mask = ((lum > 55) | g).astype(np.uint8) * 255
    mask = cv2.dilate(mask, np.ones((5, 5), np.uint8), iterations=1)
    clean = cv2.inpaint(np.ascontiguousarray(reg[..., ::-1]), mask, 4, cv2.INPAINT_TELEA)[..., ::-1]
    g2 = f.copy()
    g2[y0:y1, x0:x1] = clean
    a0, b0, a1, b1 = SBOX                       # old subline: only its near-white, unsaturated letters (the green swoosh stays)
    r2 = g2[b0:b1, a0:a1].copy(); ri = r2.astype(int)
    m2 = ((ri.mean(axis=2) > 90) & (ri.max(axis=2) - ri.min(axis=2) < 40)).astype(np.uint8) * 255
    m2 = cv2.dilate(m2, np.ones((5, 5), np.uint8), iterations=1)
    g2[b0:b1, a0:a1] = cv2.inpaint(np.ascontiguousarray(r2[..., ::-1]), m2, 4, cv2.INPAINT_TELEA)[..., ::-1]
    comp = g2.astype(np.float32) * (1 - alpha) + la[..., :3] * alpha
    out.append(Image.fromarray(np.clip(comp + 0.5, 0, 255).astype(np.uint8)))

# one shared palette from the original look, so frames stay steady and the encoder can keep the deltas small
ref = out[-1].quantize(colors=255, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
pf = [o.quantize(palette=ref, dither=Image.Dither.NONE) for o in out]
pf[0].save(dst, save_all=True, append_images=pf[1:], duration=durs, loop=0, disposal=1, interlace=False)
out[-1].save(dst.replace('.gif', '_last.png'))
print(dst, len(pf), 'frames')
