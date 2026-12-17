"""Render the AGC 'night Earth from orbit' base plate (no text), 1200x400 by default."""
import numpy as np, cv2, sys
from PIL import Image
Image.MAX_IMAGE_PIXELS = None

W, H = 1200, 400
TEX = 'bm/mpl_toolkits/basemap_data/bmng.jpg'

# North American + a few Mexican cities (lat, lon, weight)
CITIES = [
 (40.71,-74.0,1.0),(34.05,-118.24,1.0),(41.88,-87.63,1.0),(29.76,-95.37,.9),(33.45,-112.07,.8),
 (39.95,-75.17,.8),(29.42,-98.49,.7),(32.72,-117.16,.7),(32.78,-96.8,.9),(37.34,-121.89,.7),
 (30.27,-97.74,.7),(39.77,-86.16,.6),(30.33,-81.66,.6),(37.77,-122.42,.8),(39.96,-82.99,.6),
 (35.23,-80.84,.7),(47.61,-122.33,.8),(39.74,-104.99,.8),(38.91,-77.04,.9),(42.36,-71.06,.9),
 (36.17,-86.78,.6),(35.15,-90.05,.5),(45.52,-122.68,.6),(36.17,-115.14,.7),(43.04,-87.91,.5),
 (35.08,-106.65,.5),(38.58,-121.49,.5),(33.75,-84.39,.9),(25.76,-80.19,.9),(44.98,-93.27,.7),
 (39.1,-94.58,.6),(29.95,-90.07,.6),(27.95,-82.46,.6),(28.54,-81.38,.6),(40.44,-79.99,.6),
 (38.63,-90.2,.6),(39.1,-84.51,.6),(42.33,-83.05,.7),(41.5,-81.69,.5),(40.76,-111.89,.6),
 (36.85,-75.98,.4),(35.47,-97.52,.5),(36.15,-95.99,.4),(43.65,-79.38,1.0),(45.5,-73.57,.9),
 (49.28,-123.12,.8),(51.05,-114.07,.7),(53.55,-113.49,.7),(45.42,-75.7,.6),(49.9,-97.14,.5),
 (46.81,-71.21,.5),(44.65,-63.57,.4),(43.26,-79.87,.4),(52.13,-106.67,.3),(50.45,-104.6,.3),
 (19.43,-99.13,1.0),(20.66,-103.35,.7),(25.69,-100.32,.7),(20.59,-100.39,.6),(21.16,-86.85,.4),
 (32.51,-117.04,.5),(31.69,-106.42,.5),(35.6,-82.55,.3),(32.08,-81.09,.3),(30.69,-88.04,.3),
 (37.54,-77.43,.5),(35.78,-78.64,.5),(34.0,-81.03,.4),(41.26,-95.93,.4),(37.69,-97.34,.4),
 (43.62,-116.2,.4),(46.87,-96.79,.2),(44.08,-103.23,.2),(47.66,-117.43,.3),(21.31,-157.86,.3),
 (61.22,-149.9,.3),(42.89,-78.88,.4),(43.16,-77.61,.4),(42.65,-73.75,.4),(41.76,-72.68,.4),
]

def rotmat(lat, lon):
    la, lo = np.radians(lat), np.radians(lon)
    up = np.array([np.cos(la)*np.cos(lo), np.cos(la)*np.sin(lo), np.sin(la)])
    east = np.array([-np.sin(lo), np.cos(lo), 0.0])
    north = np.cross(up, east)
    return up, east, north

def camera(lat=24, lon=-93, alt=0.42, pitch=None, fov=78, roll=0, w=W, h=H, horizon_y=120):
    up, east, north = rotmat(lat, lon)
    if pitch is None:
        f0 = (w/2)/np.tan(np.radians(fov)/2)
        pitch = np.degrees(np.arcsin(1/(1+alt))) - np.degrees(np.arctan((h/2-horizon_y)/f0))
    pos = up*(1+alt)
    p = np.radians(pitch)
    fwd = -up*np.cos(p) + north*np.sin(p)
    right = east
    cup = np.cross(right, fwd)
    if roll:
        r = np.radians(roll); right, cup = right*np.cos(r)+cup*np.sin(r), cup*np.cos(r)-right*np.sin(r)
    f = (w/2)/np.tan(np.radians(fov)/2)
    return dict(pos=pos, fwd=fwd, right=right, up=cup, f=f, w=w, h=h)

def project(cam, lat, lon, r=1.0):
    la, lo = np.radians(lat), np.radians(lon)
    P = r*np.array([np.cos(la)*np.cos(lo), np.cos(la)*np.sin(lo), np.sin(la)])
    d = P - cam['pos']
    z = d@cam['fwd']
    if z <= 0: return None
    # visible? (not behind the sphere) for surface points
    if r <= 1.0001 and np.dot(P, cam['pos']-P) < 0: return None
    x = cam['w']/2 + cam['f']*(d@cam['right'])/z
    y = cam['h']/2 - cam['f']*(d@cam['up'])/z
    return x, y

def render_base(cam, seed=7):
    w, h = cam['w'], cam['h']
    tex = cv2.imread(TEX)[:, :, ::-1]
    gray = cv2.cvtColor(tex, cv2.COLOR_RGB2GRAY)
    th, tw = gray.shape
    ys, xs = np.mgrid[0:h, 0:w].astype(np.float32)
    dx = (xs - w/2)/cam['f']; dy = -(ys - h/2)/cam['f']
    D = cam['fwd'][None,None,:] + dx[...,None]*cam['right'] + dy[...,None]*cam['up']
    D /= np.linalg.norm(D, axis=-1, keepdims=True)
    O = cam['pos']
    b = D@O; c = O@O - 1
    disc = b*b - c
    hit = disc > 0
    t = -b - np.sqrt(np.maximum(disc, 0))
    P = O + D*t[...,None]
    lat = np.degrees(np.arcsin(np.clip(P[...,2], -1, 1)))
    lon = np.degrees(np.arctan2(P[...,1], P[...,0]))
    mx = ((lon+180)/360*tw).astype(np.float32); my = ((90-lat)/180*th).astype(np.float32)
    g = cv2.remap(gray, mx, my, cv2.INTER_LINEAR).astype(np.float32)/255
    # night look: dim, keep land relief, oceans near black
    land = np.clip((g-0.08)*1.6, 0, 1)
    shade = 0.025 + 0.40*land**1.35
    # limb darkening + rim light
    mu = np.clip(-(D*P).sum(-1), 0, 1)       # cos of view angle at surface
    shade *= (0.35 + 0.65*mu**0.6)
    img = np.zeros((h, w, 3), np.float32)
    img[hit] = shade[hit][:, None]*np.array([0.86, 0.9, 0.92])
    # atmosphere: distance of ray from sphere surface near limb
    closest = np.sqrt(np.maximum(c - b*b + 1, 0)) - 1   # min distance of ray to sphere surface (approx)
    ray_min = np.sqrt(np.maximum(O@O - b*b, 0))         # ray closest approach to center
    glow_out = np.exp(-np.maximum(ray_min-1, 0)/0.011) * (~hit)
    glow_in = np.exp(-np.maximum(1-ray_min, 0)/0.012) * hit
    atm = 0.75*glow_out + 0.45*glow_in
    img += atm[..., None]*np.array([0.78, 0.86, 0.95])
    # stars in space
    rng = np.random.default_rng(seed)
    n = 260
    sx = rng.integers(0, w, n); sy = rng.integers(0, h, n)
    for x, y in zip(sx, sy):
        if not hit[y, x] and glow_out[y, x] < 0.05:
            img[y, x] += rng.uniform(0.15, 0.6)
    return np.clip(img, 0, 1), hit

GREEN = np.array([149, 200, 62])/255.0

def add_glow(img, pts, color=GREEN, base=6, seed=3, extra=True):
    """pts: list of (x,y,weight). Bloom done at quarter size."""
    h, w = img.shape[:2]
    layer = np.zeros((h, w, 3), np.float32)
    core = np.zeros((h, w, 3), np.float32)
    rng = np.random.default_rng(seed)
    allp = list(pts)
    if extra:
        for x, y, wt in pts:
            for _ in range(int(6*wt)):
                allp.append((x+rng.normal(0, 22), y+rng.normal(0, 9), wt*rng.uniform(.1, .35)))
    for x, y, wt in allp:
        xi, yi = int(round(x)), int(round(y))
        if 0 <= xi < w and 0 <= yi < h:
            cv2.circle(core, (xi, yi), max(1, int(1+2.2*wt)), (1.0*wt+.2,)*3, -1, cv2.LINE_AA)
    q = cv2.resize(core, (w//4, h//4), interpolation=cv2.INTER_AREA)
    b1 = cv2.GaussianBlur(q, (0, 0), 2.0); b2 = cv2.GaussianBlur(q, (0, 0), 6.0)
    bloom = cv2.resize(b1*9 + b2*16, (w, h), interpolation=cv2.INTER_LINEAR)
    layer = bloom*color + core*np.array([0.9, 1.0, 0.75])
    return np.clip(img + layer, 0, 1)

def city_points(cam):
    out = []
    for la, lo, wt in CITIES:
        p = project(cam, la, lo)
        if p: out.append((p[0], p[1], wt))
    return out

def save(img, path):
    im = (np.clip(img, 0, 1)*255).astype(np.uint8)
    cv2.imwrite(path, im[:, :, ::-1], [cv2.IMWRITE_JPEG_QUALITY, 90])

if __name__ == '__main__':
    cam = camera()
    img, hit = render_base(cam)
    img = add_glow(img, city_points(cam))
    save(img, sys.argv[1] if len(sys.argv) > 1 else 'base.jpg')
