"""Welcome aboard hero: keep the doors-open animation, then add a slow, seamless ambient loop
(stars twinkle, green blurred lights drift and breathe, the light on the top green line pulses).
Usage: python3 loop.py in.gif out.gif [cycles]"""
import sys, math
import numpy as np
from PIL import Image
from scipy import ndimage

src = sys.argv[1]
P, DUR = 60, 100   # one ambient cycle: 60 frames x 100 ms = 6 s; every effect repeats exactly once per cycle (seamless)

im = Image.open(src)
frames, durs = [], []
i = 0
while True:
    try:
        im.seek(i)
    except EOFError:
        break
    frames.append(im.convert('RGB').copy()); durs.append(im.info.get('duration', 100)); i += 1
last = np.asarray(frames[-1]).astype(np.float32)
H, W = last.shape[:2]
sx, sy = W / 1200.0, H / 400.0
phone = H > W * 0.6
lum = last.mean(axis=2)

# --- stars: small bright specks on dark sky, away from the words, the portal and the swoosh
bright = (lum > 110) & (last[..., 1] - last[..., 0] < 40)
lab, n = ndimage.label(bright)
sizes = ndimage.sum(np.ones_like(lum), lab, range(1, n + 1))
coms = ndimage.center_of_mass(np.ones_like(lum), lab, range(1, n + 1))
rng = np.random.default_rng(7)
stars = []
for k, (s, (cy, cx)) in enumerate(zip(sizes, coms)):
    if s > 12 * sx * sy:
        continue
    y0, y1, x0, x1 = int(cy) - 6, int(cy) + 7, int(cx) - 6, int(cx) + 7
    if y0 < 0 or x0 < 0 or y1 > H or x1 > W:
        continue
    if lum[y0:y1, x0:x1].mean() > 60:          # inside text / bright art, not a star
        continue
    stars.append((int(cy), int(cx), rng.uniform(0, 1), rng.choice([1, 2])))
# a few extra faint twinklers so the sky feels alive
sky = np.argwhere(lum < 18)
for (cy, cx) in sky[rng.choice(len(sky), size=int(26 * (sx + sy) / 2), replace=False)]:
    stars.append((int(cy), int(cx), rng.uniform(0, 1), rng.choice([1, 2])))

def disk(r):
    yy, xx = np.mgrid[-r:r + 1, -r:r + 1]
    return np.clip(1 - np.sqrt(yy * yy + xx * xx) / (r + 0.5), 0, 1)

# --- the top light (star on the top green line) and the green blurred lights (bokeh)
g = last[..., 1] - (last[..., 0] + last[..., 2]) / 2
top_region = lum[: int(60 * sy), int(W * 0.6):]
ty, tx = np.unravel_index(np.argmax(top_region), top_region.shape)
tx += int(W * 0.6)
bokeh = []
gl = ndimage.gaussian_filter(np.clip(g, 0, None), 6)
lab2, n2 = ndimage.label(gl > 18)
for k in range(1, n2 + 1):
    ys, xs = np.where(lab2 == k)
    if len(ys) < 300 * sx * sy or len(ys) > 9000 * sx * sy:
        continue
    cy, cx = ys.mean(), xs.mean()
    r = math.sqrt(len(ys) / math.pi)
    # only the round soft blobs in the sky (not the portal's green frame)
    if (ys.max() - ys.min()) > 3 * r or (xs.max() - xs.min()) > 3 * r:
        continue
    ring = lum[max(0, int(cy - 2.5 * r)):int(cy + 2.5 * r), max(0, int(cx - 2.5 * r)):int(cx + 2.5 * r)]
    if np.median(ring) > 30:   # inside the lit portal (e.g. the helmet), not a sky light
        continue
    bokeh.append((cy, cx, r, rng.uniform(0, 1)))

# measured on the art itself (Dec 27 2026): the top light and the soft green sky lights of each version
if (W, H) == (1200, 400):
    tx, ty = 918, 20; bokeh = [(72, 668, 16, 0.1), (50, 1175, 18, 0.45), (144, 1186, 18, 0.8)]
elif (W, H) == (780, 684):
    tx, ty = 580, 380; bokeh = [(413, 388, 12, 0.2), (398, 772, 12, 0.55), (470, 778, 10, 0.85)]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)

def glow(cy, cx, r, col, a):
    d2 = (yy - cy) ** 2 + (xx - cx) ** 2
    m = np.exp(-d2 / (2 * r * r)) * a
    return m[..., None] * np.array(col, np.float32)[None, None, :]

out_frames = [Image.fromarray(np.asarray(f)) for f in frames]
out_durs = list(durs)
base = last.copy()
cycle = []
for f in range(P):
    t = f / P
    img = base.copy()
    # stars twinkle (brighter / dimmer, each on its own phase)
    for (cy, cx, ph, per) in stars:
        a = 0.5 + 0.5 * math.sin(2 * math.pi * (per * t + ph))
        r = 2 if a > 0.85 else 1
        k = disk(r) * (60 + 150 * a ** 2)
        y0, x0 = cy - r, cx - r
        if y0 < 0 or x0 < 0 or y0 + 2 * r + 1 > H or x0 + 2 * r + 1 > W:
            continue
        img[y0:y0 + 2 * r + 1, x0:x0 + 2 * r + 1] += k[..., None] * np.array([1, 1, 1.05])[None, None, :]
    # green blurred lights: gentle drift in a small circle + slow breathing
    for (cy, cx, r, ph) in bokeh:
        dx = 5 * sx * math.cos(2 * math.pi * (t + ph)); dy = 4 * sy * math.sin(2 * math.pi * (t + ph))
        br = 0.5 + 0.5 * math.sin(2 * math.pi * (t + ph + 0.25))
        img += glow(cy + dy, cx + dx, r * 0.9, (60, 150, 40), 0.18 + 0.22 * br)
    # the light on the top green line: slow pulse
    # Chris, Dec 27 (recd8X5Uz4FVTpZOL): a clear blink, quicker and brighter, still smooth: 4 blinks per 6 s cycle, sharp peak, soft fall
    p = (0.5 + 0.5 * math.sin(2 * math.pi * 4 * t)) ** 3
    img += glow(ty, tx, 9 * sx, (255, 235, 160), 0.15 + 1.35 * p)
    img += glow(ty, tx, 26 * sx, (255, 210, 90), 0.04 + 0.45 * p)
    cycle.append(Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)))
