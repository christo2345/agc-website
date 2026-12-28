"""Retitle a hero GIF: inpaint the old title (several boxes) and subline, lay the Chrome-rendered words on top. Usage: rt2.py in.gif out.gif layer.png boxes subbox"""
import sys, json, numpy as np, cv2
from PIL import Image
src, dst, layer = sys.argv[1:4]; BOXES = json.loads(sys.argv[4]); SBOX = json.loads(sys.argv[5])
im = Image.open(src); frames, durs = [], []
for i in range(im.n_frames):
    im.seek(i); frames.append(np.asarray(im.convert('RGB')).copy()); durs.append(im.info.get('duration', 100))
lay = Image.open(layer).convert('RGBA'); la = np.asarray(lay).astype(np.float32); alpha = la[..., 3:4] / 255.0
assert lay.size == (frames[0].shape[1], frames[0].shape[0])
out = []
for f in frames:
    g2 = f.copy()
    for x0, y0, x1, y1 in BOXES:
        reg = g2[y0:y1, x0:x1].copy(); lum = reg.mean(axis=2)
        gr = (reg[..., 1].astype(int) - reg[..., 0] > 30) & (reg[..., 1] > 120)
        mask = cv2.dilate(((lum > 55) | gr).astype(np.uint8) * 255, np.ones((11, 11), np.uint8), iterations=1)
        ip = cv2.inpaint(np.ascontiguousarray(reg[..., ::-1]), mask, 4, cv2.INPAINT_TELEA)[..., ::-1]
        bl = cv2.GaussianBlur(ip, (0, 0), 22); m3 = cv2.GaussianBlur(mask, (0, 0), 3)[..., None] / 255.0
        g2[y0:y1, x0:x1] = (ip * (1 - m3) + bl * m3 + .5).astype(np.uint8)
    a0, b0, a1, b1 = SBOX
    r2 = g2[b0:b1, a0:a1].copy(); ri = r2.astype(int)
    m2 = cv2.dilate(((ri.mean(axis=2) > 90) & (ri.max(axis=2) - ri.min(axis=2) < 40)).astype(np.uint8) * 255, np.ones((5, 5), np.uint8), iterations=1)
    g2[b0:b1, a0:a1] = cv2.inpaint(np.ascontiguousarray(r2[..., ::-1]), m2, 4, cv2.INPAINT_TELEA)[..., ::-1]
    out.append(Image.fromarray(np.clip(g2.astype(np.float32) * (1 - alpha) + la[..., :3] * alpha + 0.5, 0, 255).astype(np.uint8)))
POLY = np.array(json.loads(sys.argv[6]), np.int32); pm = np.zeros((out[0].size[1], out[0].size[0]), np.uint8); cv2.fillPoly(pm, [POLY], 255); pm = cv2.GaussianBlur(pm, (0, 0), 1.2).astype(np.float32) / 255
def orange(im):
    a = np.asarray(im).astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    w = np.clip((g - np.maximum(r, b)) / 14.0, 0, 1) * pm
    t = np.array([242, 160, 40], np.float32) / 242.0
    lum = g * 1.18; ex = np.clip(b / np.maximum(g, 1) , 0, 1)[..., None]
    col = lum[..., None] * (t * (1 - ex * .35) + ex * .35)
    return Image.fromarray(np.clip(a * (1 - w[..., None]) + col * w[..., None] + .5, 0, 255).astype(np.uint8))
out = [orange(o) for o in out]
ref = out[-1].quantize(colors=255, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
pf = [o.quantize(palette=ref, dither=Image.Dither.NONE) for o in out]
pf[0].save(dst, save_all=True, append_images=pf[1:], duration=durs, loop=0, disposal=1, interlace=False)
out[-1].save(dst.replace('.gif', '_last.png')); print(dst, len(pf))
