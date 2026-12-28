"""Client version of the New mission details header: same picture, same animation, same title; only the subline changes
('Something has changed on your project.' -> 'Your mission details have been updated.', Chris Dec 28, relay rec5aRrHo7x0StTbw).
Usage: python3 subline.py in.gif layer.png out.gif wide|phone"""
import sys, numpy as np, cv2
from PIL import Image
src, layer, dst, kind = sys.argv[1:5]
SBOX = (60, 286, 562, 326) if kind == 'wide' else (44, 248, 690, 296)
im = Image.open(src); frames, durs = [], []; i = 0
while True:
    try: im.seek(i)
    except EOFError: break
    frames.append(np.asarray(im.convert('RGB')).copy()); durs.append(im.info.get('duration', 100)); i += 1
lay = Image.open(layer).convert('RGBA'); assert lay.size == (frames[0].shape[1], frames[0].shape[0])
la = np.asarray(lay).astype(np.float32); alpha = la[..., 3:4] / 255.0
out = []
for f in frames:
    g2 = f.copy(); a0, b0, a1, b1 = SBOX
    r2 = g2[b0:b1, a0:a1].copy(); ri = r2.astype(int)
    m2 = ((ri.mean(axis=2) > 70) & (ri.max(axis=2) - ri.min(axis=2) < 40)).astype(np.uint8) * 255
    m2 = cv2.dilate(m2, np.ones((5, 5), np.uint8), iterations=1)
    g2[b0:b1, a0:a1] = cv2.inpaint(np.ascontiguousarray(r2[..., ::-1]), m2, 4, cv2.INPAINT_TELEA)[..., ::-1]
    comp = g2.astype(np.float32) * (1 - alpha) + la[..., :3] * alpha
    out.append(Image.fromarray(np.clip(comp + 0.5, 0, 255).astype(np.uint8)))
ref = out[-1].quantize(colors=255, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
pf = [o.quantize(palette=ref, dither=Image.Dither.NONE) for o in out]
pf[0].save(dst, save_all=True, append_images=pf[1:], duration=durs, loop=0, disposal=1, interlace=False)
out[-1].save(dst.replace('.gif', '_last.png')); out[len(out)//3].save(dst.replace('.gif', '_mid.png'))
print(dst, len(pf), 'frames')
