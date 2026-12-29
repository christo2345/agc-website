"""Sharp 3D spinning AGC mark for the email signature card (black background).
Thin extrusion, coin spin around the vertical axis, first frame upright.
Usage: python3 render.py <mark.png> <out.gif> [size=176] [frames=90] [ms=80]
"""
import sys, math
import numpy as np
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
SIZE = int(sys.argv[3]) if len(sys.argv) > 3 else 176
FR = int(sys.argv[4]) if len(sys.argv) > 4 else 90
MS = int(sys.argv[5]) if len(sys.argv) > 5 else 80
SS = 3                      # supersampling
C = SIZE * SS               # canvas
FILL = 0.95                 # same size as the old still mark (room for the side is enough: max width = sqrt(W^2 + D^2))
DEPTH = 0.09                # thickness as share of the mark width (the thin version)

m = np.asarray(Image.open(src).convert('RGB')).astype(np.float32)
mx = m.max(axis=2)
a = np.clip((mx - 8) / 55.0, 0, 1)                   # alpha from the black matte
rgb = np.where(a[..., None] > 0, m / np.maximum(a[..., None], 1e-3), 0)
rgb = np.clip(rgb, 0, 255)
# crop to content
ys, xs = np.where(a > 0.02)
y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
rgb, a = rgb[y0:y1, x0:x1], a[y0:y1, x0:x1]
h, w = a.shape
scale = C * FILL / max(w, h)
W, H = int(round(w * scale)), int(round(h * scale))
face = Image.fromarray(np.dstack([rgb, a * 255]).astype(np.uint8), 'RGBA').resize((W, H), Image.LANCZOS)
fa = np.asarray(face).astype(np.float32)
side = fa.copy()
# flat side colours, from a blurred face so the bevel rim doesn't streak
from PIL import ImageFilter
blur = np.asarray(face.filter(ImageFilter.GaussianBlur(radius=W * 0.04))).astype(np.float32)
isgreen = (blur[..., 1] > blur[..., 0] + 25)
side[..., :3] = np.where(isgreen[..., None], np.array([92, 128, 38], np.float32), np.array([168, 170, 174], np.float32))
side[..., 3] = np.where(fa[..., 3] > 110, 255, 0)     # solid side, no ghost lines
side_img = Image.fromarray(side.astype(np.uint8), 'RGBA')
D = DEPTH * W
N = max(8, int(D))

frames = []
for i in range(FR):
    th = 2 * math.pi * i / FR
    c, s = math.cos(th), math.sin(th)
    cw = max(1, int(round(abs(c) * W)))
    canvas = Image.new('RGBA', (C, C), (0, 0, 0, 255))
    oy = (C - H) // 2
    zs = [(-D / 2 + D * k / (N - 1)) for k in range(N)]
    zs.sort(key=lambda z: z * c)                      # far to near
    light = 0.80 + 0.20 * abs(c)
    for k, z in enumerate(zs):
        front = (k == len(zs) - 1)
        img = face if front else side_img
        if c < 0:
            img = img.transpose(Image.FLIP_LEFT_RIGHT)
        sl = img.resize((cw, H), Image.LANCZOS if front else Image.NEAREST)
        if not front:
            arr = np.asarray(sl).astype(np.float32); arr[..., 3] = np.where(arr[..., 3] > 100, 255, 0)
            arr[..., :3] *= 0.82 + 0.18 * (k / max(1, len(zs) - 2)) * (0.6 + 0.4 * abs(s))
            sl = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGBA')
        if front and light < 0.999:
            arr = np.asarray(sl).astype(np.float32); arr[..., :3] *= light
            sl = Image.fromarray(arr.astype(np.uint8), 'RGBA')
        ox = int(round(C / 2 - cw / 2 + z * s))
        canvas.alpha_composite(sl, (ox, oy))
    frames.append(canvas.convert('RGB').resize((SIZE, SIZE), Image.LANCZOS))

# one shared palette so the colours don't flicker between frames
strip = Image.new('RGB', (SIZE, SIZE * FR))
for i, f in enumerate(frames):
    strip.paste(f, (0, i * SIZE))
pal = strip.quantize(colors=64, method=Image.MEDIANCUT, dither=Image.NONE)
qs = [f.quantize(palette=pal, dither=Image.NONE) for f in frames]
qs[0].save(out, save_all=True, append_images=qs[1:], duration=MS, loop=0, optimize=True, disposal=1)
print(out, SIZE, FR, MS)
