"""Retitle a hero GIF: inpaint the old title (several boxes) and subline, lay the Chrome-rendered words on top. Usage: rt2.py in.gif out.gif layer.png boxes subbox"""
import sys, json, numpy as np, cv2
from PIL import Image
src, dst, layer = sys.argv[1:4]; BOXES = json.loads(sys.argv[4]); SBOX = json.loads(sys.argv[5]); FLAT = 326 if 'phone' not in dst else 300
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
        mask = cv2.dilate(((lum > 55) | gr).astype(np.uint8) * 255, np.ones((5, 5), np.uint8), iterations=1)
        g2[y0:y1, x0:x1] = cv2.inpaint(np.ascontiguousarray(reg[..., ::-1]), mask, 4, cv2.INPAINT_TELEA)[..., ::-1]
    a0, b0, a1, b1 = SBOX
    r2 = g2[b0:b1, a0:a1].copy(); ri = r2.astype(int)
    m2 = cv2.dilate(((ri.mean(axis=2) > 90) & (ri.max(axis=2) - ri.min(axis=2) < 40)).astype(np.uint8) * 255, np.ones((5, 5), np.uint8), iterations=1)
    g2[b0:b1, a0:a1] = cv2.inpaint(np.ascontiguousarray(r2[..., ::-1]), m2, 4, cv2.INPAINT_TELEA)[..., ::-1]
    for x0, y0, x1, y1 in BOXES + [SBOX]:
        reg = g2[y0:y1, x0:x1].astype(np.float32); med = np.median(reg.reshape(-1, 3), axis=0); d = np.abs(reg - med).max(axis=2)
        k = (d < 26) & (np.arange(y0, y1)[:, None] < FLAT); reg[k] = med; g2[y0:y1, x0:x1] = reg.astype(np.uint8)
    out.append(Image.fromarray(np.clip(g2.astype(np.float32) * (1 - alpha) + la[..., :3] * alpha + 0.5, 0, 255).astype(np.uint8)))
ref = out[-1].quantize(colors=255, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
pf = [o.quantize(palette=ref, dither=Image.Dither.NONE) for o in out]
pf[0].save(dst, save_all=True, append_images=pf[1:], duration=durs, loop=0, disposal=1, interlace=False)
out[-1].save(dst.replace('.gif', '_last.png')); print(dst, len(pf))
