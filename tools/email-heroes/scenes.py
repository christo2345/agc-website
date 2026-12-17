"""Six text-free AGC email heroes (1200x400) on the night-Earth plate."""
import numpy as np, cv2, math, sys
import earth as e

W, H = 1200, 400
G = (149/255, 200/255, 62/255)          # AGC green #95c83e
GL = (0.80, 1.0, 0.55)                  # light green for cores

CAM = e.camera(lat=20, lon=-90, alt=0.35, fov=66, horizon_y=110)

def base():
    img, hit = e.render_base(CAM)
    img = e.add_glow(img, e.city_points(CAM))
    horizon = np.argmax(hit, axis=0).astype(np.float32)   # first earth row per column
    horizon[~hit.any(0)] = H
    return img, hit, horizon

def bloom(layer, s1=2.0, s2=7.0, k1=1.2, k2=1.6):
    q = cv2.resize(layer, (W//4, H//4), interpolation=cv2.INTER_AREA)
    b = cv2.GaussianBlur(q, (0, 0), s1)*k1 + cv2.GaussianBlur(q, (0, 0), s2)*k2
    return cv2.resize(b, (W, H), interpolation=cv2.INTER_LINEAR)

def comp(img, layer, glow=True, **kw):
    out = img + layer
    if glow: out = out + bloom(layer, **kw)
    return np.clip(out, 0, 1)

def line(layer, pts, col, w=1.5, closed=False):
    p = np.round(np.array(pts)*8).astype(np.int32)
    cv2.polylines(layer, [p], closed, col, max(1, int(round(w))), cv2.LINE_AA, shift=3)

def surf_pt(lat, lon, r=1.0):
    return e.project(CAM, lat, lon, r)

# ---------------- scenes ----------------
def holiday(img, hit, hz):
    """Green aurora over the planet."""
    rng = np.random.default_rng(12)
    layer = np.zeros((H, W, 3), np.float32)
    xs = np.arange(W)
    for k, (amp, base_off, height, alpha) in enumerate([(16, 8, 85, .42), (12, 26, 60, .26), (22, 0, 115, .18)]):
        ph = rng.uniform(0, 6.3)
        y0 = hz - base_off - amp*np.sin(xs/170 + ph) - 6*np.sin(xs/53 + ph*2)
        fine = 0.35 + 0.65*np.abs(np.sin(xs/11.0 + rng.uniform(0, 6) + 2.5*np.sin(xs/90.0)))**3 * (0.5+0.5*np.sin(xs/37.0 + rng.uniform(0, 6)))
        env = np.clip(np.sin(np.pi*(xs - rng.uniform(-200, 100))/rng.uniform(900, 1300)), 0, 1)**1.2
        ys = np.arange(H)[:, None]
        t = (y0[None, :] - ys)/height                 # 0 at curtain bottom, 1 at top
        prof = np.where(t >= 0, np.exp(-t*2.4)*(1 - np.exp(-t*25)), np.exp(t*18)*0.6)
        prof = prof*(fine*env)[None, :]*alpha
        col = np.dstack([prof*0.45, prof*1.0, prof*0.35])
        # violet tint high up
        col[..., 0] += prof*np.clip(t, 0, 1)*0.15
        layer += col.astype(np.float32)
    layer[hit] *= 0.25                                # faint reflection over the land only
    return comp(img, layer, s1=3, s2=10, k1=.6, k2=.9)

def launch(img, hit, hz):
    """Rocket trail rising off the horizon."""
    layer = np.zeros((H, W, 3), np.float32)
    x0 = 300; y0 = float(hz[x0]) + 2
    ts = np.linspace(0, 1, 400)
    px = x0 + 600*ts**1.7            # rises steeply first, then pitches over to the right
    py = y0 - (y0 - 40)*np.sin(ts*np.pi/2)**0.9
    plume = np.zeros_like(layer)
    for i in range(len(ts)-1):
        a = ts[i]
        w = int(3 + 20*(1-a)**1.5)
        k = 0.15 + 0.5*a
        cv2.line(plume, (int(px[i]), int(py[i])), (int(px[i+1]), int(py[i+1])), (G[0]*k, G[1]*k, G[2]*k), w, cv2.LINE_AA)
    plume = cv2.GaussianBlur(plume, (0, 0), 7)*0.9
    for i in range(len(ts)-1):
        a = ts[i]**1.3
        cv2.line(layer, (int(px[i]), int(py[i])), (int(px[i+1]), int(py[i+1])),
                 (0.55+0.45*a, 0.8+0.2*a, 0.4+0.4*a), 2 if a > .35 else 1, cv2.LINE_AA)
    tx, ty = px[-1], py[-1]
    dx, dy = px[-1]-px[-6], py[-1]-py[-6]; L = math.hypot(dx, dy); dx, dy = dx/L, dy/L
    # rocket: small bright body along the direction of travel, hot core behind it
    cv2.line(layer, (int(tx-dx*4), int(ty-dy*4)), (int(tx+dx*9), int(ty+dy*9)), (1, 1, 1), 3, cv2.LINE_AA)
    core = np.zeros_like(layer)
    cv2.circle(core, (int(tx-dx*6), int(ty-dy*6)), 6, (1, 1, .8), -1, cv2.LINE_AA)
    core = cv2.GaussianBlur(core, (0, 0), 5)*1.6
    flash = np.zeros_like(layer)
    cv2.ellipse(flash, (x0, int(y0)), (40, 9), 0, 0, 360, (G[0], G[1], G[2]), -1, cv2.LINE_AA)
    flash = cv2.GaussianBlur(flash, (0, 0), 12)*0.9
    return comp(img, layer + plume + core + flash, s1=2, s2=8, k1=1.0, k2=1.6)

def orbits(img, hit, hz):
    """Orbit rings with satellites."""
    layer = np.zeros((H, W, 3), np.float32)
    rings = [((600, 340), (780, 265), -9), ((560, 370), (700, 310), 11), ((640, 300), (860, 225), -16)]
    sats = []
    for k, (c, ax, rot) in enumerate(rings):
        pts = cv2.ellipse2Poly(c, ax, rot, 0, 360, 1)
        pts = pts.astype(np.float32)
        cy = c[1]
        for i in range(len(pts)-1):
            x1, y1 = pts[i]; x2, y2 = pts[i+1]
            xm = int(np.clip((x1+x2)/2, 0, W-1)); ym = (y1+y2)/2
            behind = ym < cy and ym > hz[xm] - 1          # far side, below the horizon line
            if behind: continue
            if not (-5 <= xm <= W+5 and -5 <= ym <= H+5): continue
            a = .55 if ym < cy else .8
            cv2.line(layer, (int(x1), int(y1)), (int(x2), int(y2)), (G[0]*a, G[1]*a, G[2]*a), 1, cv2.LINE_AA)
        # pick satellite spots on the visible upper arc (in space)
        for ang in [(200, 250, 300), (215, 290, 330), (235, 275, 320)][k]:
            t = math.radians(ang)
            x = c[0] + ax[0]*math.cos(t); y = c[1] + ax[1]*math.sin(t)
            r = math.radians(rot)
            X = c[0] + (x-c[0])*math.cos(r) - (y-c[1])*math.sin(r)
            Y = c[1] + (x-c[0])*math.sin(r) + (y-c[1])*math.cos(r)
            if 15 < X < W-15 and 8 < Y < H-8 and (Y < hz[int(X)] - 4 or Y > c[1]):
                sats.append((X, Y))
    for X, Y in sats:
        x, y = int(X), int(Y)
        cv2.rectangle(layer, (x-9, y-2), (x-4, y+2), (G[0]*.9, G[1]*.9, G[2]*.9), -1, cv2.LINE_AA)
        cv2.rectangle(layer, (x+4, y-2), (x+9, y+2), (G[0]*.9, G[1]*.9, G[2]*.9), -1, cv2.LINE_AA)
        cv2.circle(layer, (x, y), 3, (1, 1, .9), -1, cv2.LINE_AA)
    return comp(img, layer, s1=1.5, s2=6, k1=1.3, k2=1.8)

def slerp(a, b, t):
    a = np.array(a); b = np.array(b)
    om = math.acos(np.clip(a@b, -1, 1))
    return (math.sin((1-t)*om)*a + math.sin(t*om)*b)/math.sin(om)

def ll2v(lat, lon):
    la, lo = math.radians(lat), math.radians(lon)
    return np.array([math.cos(la)*math.cos(lo), math.cos(la)*math.sin(lo), math.sin(la)])

def v2ll(v):
    return math.degrees(math.asin(v[2])), math.degrees(math.atan2(v[1], v[0]))

def rollout(img, hit, hz):
    """Green locations linked by flight paths."""
    layer = np.zeros((H, W, 3), np.float32)
    hubs = [(41.88, -87.63), (40.71, -74.0), (43.65, -79.38), (33.75, -84.39), (29.76, -95.37),
            (39.74, -104.99), (45.5, -73.57), (32.78, -96.8), (25.76, -80.19), (44.98, -93.27),
            (35.23, -80.84), (39.1, -94.58), (49.9, -97.14), (51.05, -114.07), (33.45, -112.07)]
    routes = [(0, 1), (0, 2), (0, 3), (0, 4), (0, 5), (0, 9), (1, 6), (3, 8), (4, 7), (5, 13),
              (9, 12), (11, 4), (3, 10), (10, 1), (7, 14), (12, 13)]
    for a, b in routes:
        va, vb = ll2v(*hubs[a]), ll2v(*hubs[b])
        pts = []
        for t in np.linspace(0, 1, 60):
            v = slerp(va, vb, t)
            r = 1 + 0.035*math.sin(math.pi*t)*math.acos(np.clip(va@vb, -1, 1))*1.6
            p = e.project(CAM, *v2ll(v), r=r)
            if p: pts.append(p)
        if len(pts) > 2:
            for i in range(len(pts)-1):
                if i % 4 < 3:   # dashed
                    line(layer, [pts[i], pts[i+1]], (G[0]*.9, G[1]*.9, G[2]*.9), 1)
    for la, lo in hubs:
        p = surf_pt(la, lo)
        if p:
            x, y = int(p[0]), int(p[1])
            cv2.circle(layer, (x, y), 7, (G[0]*.6, G[1]*.6, G[2]*.6), 1, cv2.LINE_AA)
            cv2.circle(layer, (x, y), 3, (1, 1, .85), -1, cv2.LINE_AA)
    return comp(img, layer, s1=1.5, s2=6, k1=1.2, k2=1.6)

def survey(img, hit, hz):
    """Measuring grid and dimension lines over the horizon."""
    layer = np.zeros((H, W, 3), np.float32)
    gcol = (G[0]*.35, G[1]*.35, G[2]*.35)
    for lat in range(10, 80, 5):            # surface graticule
        pts = [p for lo in np.linspace(-140, -40, 200) if (p := surf_pt(lat, lo))]
        if len(pts) > 1: line(layer, pts, gcol, 1)
    for lo in range(-140, -35, 5):
        pts = [p for la in np.linspace(0, 85, 200) if (p := surf_pt(la, lo))]
        if len(pts) > 1: line(layer, pts, gcol, 1)
    c = (G[0]*1.1, G[1]*1.1, G[2]*1.1)
    def dim_h(x1, x2, y, tick=10):
        cv2.line(layer, (x1, y), (x2, y), c, 1, cv2.LINE_AA)
        for x in (x1, x2):
            cv2.line(layer, (x, y-tick), (x, y+tick), c, 1, cv2.LINE_AA)
        for x, d in ((x1, 1), (x2, -1)):
            cv2.line(layer, (x, y), (x+8*d, y-4), c, 1, cv2.LINE_AA); cv2.line(layer, (x, y), (x+8*d, y+4), c, 1, cv2.LINE_AA)
    def dim_v(x, y1, y2, tick=10):
        cv2.line(layer, (x, y1), (x, y2), c, 1, cv2.LINE_AA)
        for y in (y1, y2):
            cv2.line(layer, (x-tick, y), (x+tick, y), c, 1, cv2.LINE_AA)
        for y, d in ((y1, 1), (y2, -1)):
            cv2.line(layer, (x, y), (x-4, y+8*d), c, 1, cv2.LINE_AA); cv2.line(layer, (x, y), (x+4, y+8*d), c, 1, cv2.LINE_AA)
    # horizontal span across the planet's crest, with leader lines down to the horizon
    xa, xb = 360, 840
    yd = int(min(hz[xa], hz[xb])) - 46
    dim_h(xa, xb, yd)
    for x in (xa, xb):
        for y in range(yd+12, int(hz[x])-2, 6):
            cv2.line(layer, (x, y), (x, min(y+3, int(hz[x])-2)), c, 1, cv2.LINE_AA)
    # vertical height from horizon up into space, right side
    xv = 1010
    dim_v(xv, 26, int(hz[xv]) - 4)
    # small tick ruler along the horizon
    for x in range(380, 830, 12):
        yy = int(hz[x]) - 3
        L = 7 if (x-380) % 60 == 0 else 3
        cv2.line(layer, (x, yy-L), (x, yy), (G[0]*.8, G[1]*.8, G[2]*.8), 1, cv2.LINE_AA)
    # crosshair on a city
    p = surf_pt(41.88, -87.63)
    if p:
        x, y = int(p[0]), int(p[1])
        cv2.circle(layer, (x, y), 14, c, 1, cv2.LINE_AA)
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            cv2.line(layer, (x+dx*9, y+dy*9), (x+dx*22, y+dy*22), c, 1, cv2.LINE_AA)
    return comp(img, layer, s1=1.2, s2=5, k1=1.0, k2=1.2)

def birthday(img, hit, hz):
    """Green fireworks over the horizon."""
    rng = np.random.default_rng(5)
    layer = np.zeros((H, W, 3), np.float32)
    bursts = [(285, 64, 50, 0), (610, 54, 52, 1), (920, 62, 48, 2), (452, 74, 28, 3), (1075, 64, 28, 4)]
    for cx, cy, R, k in bursts:
        n = 44 if R > 40 else 28
        warm = k in (1, 3)
        for i in range(n):
            a = rng.uniform(0, 2*math.pi)
            r = R*rng.uniform(.6, 1.0)
            sag = rng.uniform(.1, .25)*r
            pts = [(cx + math.cos(a)*r*t, cy + math.sin(a)*r*t + sag*t*t) for t in np.linspace(.35, 1, 9)]
            for j in range(len(pts)-1):
                f = ((j+1)/len(pts))**2
                col = (.95, 1, .8) if (warm and j > 5) else G
                kk = 0.08 + 0.85*f
                line(layer, [pts[j], pts[j+1]], (col[0]*kk, col[1]*kk, col[2]*kk), 1)
            ex, ey = pts[-1]
            cv2.circle(layer, (int(ex*8), int(ey*8)), 11, (col[0]*.9, col[1]*.9, col[2]*.9), -1, cv2.LINE_AA, shift=3)
        halo = np.zeros_like(layer)
        cv2.circle(halo, (cx, cy), int(R*.5), (G[0]*.08, G[1]*.08, G[2]*.08), -1, cv2.LINE_AA)
        layer += cv2.GaussianBlur(halo, (0, 0), R*.4)
        hx = int(cx + rng.uniform(-25, 25))
        if 0 <= hx < W and k != 4:
            for y in range(int(hz[hx]) - 2, cy + int(R*.35), -4):
                f = float((hz[hx] - y)/(hz[hx] - cy))
                cv2.circle(layer, (int(hx + (cx-hx)*f), y), 1, (G[0]*.45*f, G[1]*.45*f, G[2]*.45*f), -1, cv2.LINE_AA)
    for _ in range(90):
        x, y = rng.uniform(140, 1160), rng.uniform(15, 175)
        if y < hz[int(x)] - 3:
            v = rng.uniform(.3, .9)
            cv2.circle(layer, (int(x), int(y)), 1, (G[0]*v, G[1]*v, G[2]*v), -1, cv2.LINE_AA)
    return comp(img, layer, s1=1.5, s2=7, k1=1.0, k2=1.4)

SCENES = {
    '2026-12_holiday': holiday,
    '2027-01_clients_agcflow': launch,
    '2027-01_partners_fieldflow': orbits,
    '2027-02_rollout': rollout,
    '2027-03_site-surveys': survey,
    'birthday': birthday,
}

if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else 'out'
    import os; os.makedirs(out, exist_ok=True)
    img0, hit, hz = base()
    for name, fn in SCENES.items():
        e.save(fn(img0.copy(), hit, hz), f'{out}/{name}_email-hero_1200x400.jpg')
    print('ok')
