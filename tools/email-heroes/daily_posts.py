"""AGC Flow DAILY POST templates (Chris, Dec 17 2026): one reusable look per post type, like the testimonial template.
All 1080x1350 portrait (Facebook, LinkedIn, Instagram). Space background, AGC green #92C64B ONLY, green squares never dots,
Montserrat, no job photos, no dashes in copy.

  SPOTLIGHT  (Monday service spotlight carousel): frame line, huge slide number, headline lower left, 6 square progress bar.
  TIP        (Tuesday tip card): INSTALL TIP pill, tape measure band, two line statement, second line green.
  FLOWDOC    (Friday AGC Flow / Alfred document + carousel): app card with a stage tracker, page dots as squares.
  (Thursday quotes use testimonial_portrait.py; Wednesday artwork Reels use reel_stages.py.)

Use from Python:  from daily_posts import spotlight, tip, flowdoc
"""
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
R = '/home/claude/agc-website/email/marketing/'
W, H = 1080, 1350
F = '/usr/share/fonts/truetype/google-fonts/ofl/montserrat/Montserrat[wght].ttf'
AGC, DIM, WHITE, GREY, MUTE = (146, 198, 75), (90, 122, 46), (255, 255, 255), (200, 204, 198), (120, 124, 120)
AGC_BGR = np.array([75, 198, 146], np.float32)


def font(sz, w):
    f = ImageFont.truetype(F, sz); f.set_variation_by_axes([w]); return f


def space(seed=5, glow=((540, 1350, 700, 520, 0.18),), w=W, h=H, stars=420):
    rng = np.random.default_rng(seed); bg = np.zeros((h, w, 3), np.float32)
    yy, xx = np.mgrid[0:h, 0:w]
    for cx, cy, rx, ry, k in glow:
        bg += np.exp(-(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2))[..., None] * AGC_BGR * k
    for _ in range(stars):
        x, y = rng.integers(0, w), rng.integers(0, h); b = rng.uniform(50, 220)
        cv2.circle(bg, (int(x), int(y)), int(rng.choice([1, 1, 1, 2])), (b, b, b), -1, cv2.LINE_AA)
    return Image.fromarray(cv2.cvtColor(np.clip(bg, 0, 255).astype(np.uint8), cv2.COLOR_BGR2RGB))


def logo(img, x, y, size=72):
    jan = Image.open(R + '2027-01_agcflow_portrait_1080x1350.jpg').convert('RGB')
    img.paste(jan.crop((106, 92, 224, 210)).resize((size, size), Image.LANCZOS), (x, y))


def brand(d, x, y, sz=30):
    f = font(sz, 800); d.text((x, y), 'AGC ', font=f, fill=WHITE); d.text((x + d.textlength('AGC ', font=f), y), 'FLOW', font=f, fill=AGC)


def wrap(d, text, f, maxw):
    lines, cur = [], ''
    for w_ in text.split():
        t = (cur + ' ' + w_).strip()
        if cur and d.textlength(t, font=f) > maxw: lines.append(cur); cur = w_
        else: cur = t
    return lines + [cur]


def pill(d, x, y, text, sz=24):
    f = font(sz, 800); d.rectangle((x, y + 6, x + 14, y + 20), fill=AGC); d.text((x + 26, y), text, font=f, fill=WHITE)


# ---------- SPOTLIGHT carousel ----------
def spotlight(out, n, total, headline, green='', sub='', kicker='SERVICE SPOTLIGHT', seed=21):
    img = space(seed, glow=((1080, 0, 620, 520, 0.20), (0, 1350, 520, 420, 0.10)))
    d = ImageDraw.Draw(img)
    d.rectangle((40, 40, W - 40, H - 40), outline=(60, 82, 34), width=2)          # thin frame line
    for r, wd, col in ((430, 2, AGC), (500, 1, DIM)):                               # orbit arcs top right
        d.arc((W - r, -r, W + r, r), start=90, end=180, fill=col, width=wd)
    logo(img, 84, 84, 64); brand(d, 166, 100)
    pill(d, 84, 190, kicker)
    num = f'{n:02d}'; nf = font(300, 800)
    d.text((W - 84 - d.textlength(num, font=nf), 300), num, font=nf, fill=(38, 52, 22))  # huge slide number, deep green
    hf = font(92 if n == 1 else 80, 800); words = headline.split(); gw = len(green.split()) if green else 0
    lines = wrap(d, headline, hf, 860); lh = int(hf.size * 1.14)
    sf = font(34, 400); sl = wrap(d, sub, sf, 860) if sub else []
    y = 1120 - len(lines) * lh - len(sl) * 48 - (30 if sl else 0)
    k = 0
    for ln in lines:
        x = 84
        for w_ in ln.split():
            col = AGC if k >= len(words) - gw else WHITE
            d.text((x, y), w_ + ' ', font=hf, fill=col); x += d.textlength(w_ + ' ', font=hf); k += 1
        y += lh
    y += 30
    for ln in sl: d.text((84, y), ln, font=sf, fill=GREY); y += 48
    bx = 84                                                                          # progress: one square per slide
    for i in range(total):
        d.rectangle((bx, 1196, bx + 18, 1214), fill=AGC if i < n else (52, 58, 50)); bx += 32
    af = font(26, 500); d.text((W - 84 - d.textlength('agcflow.com', font=af), 1192), 'agcflow.com', font=af, fill=GREY)
    img.save(out, quality=92)


# ---------- TIP card ----------
def tip(out, line1, line2, small='', number='', seed=33):
    img = space(seed, glow=((540, 675, 640, 300, 0.12),))
    d = ImageDraw.Draw(img)
    logo(img, 508, 84, 64)
    f = font(26, 800); t = 'INSTALL TIP' + (f'  {number}' if number else '')
    tw = d.textlength(t, font=f) + 26; x0 = 540 - tw / 2
    d.rectangle((x0, 196, x0 + 14, 210), fill=AGC); d.text((x0 + 26, 190), t, font=f, fill=WHITE)
    # tape measure band across the card
    y0, y1 = 560, 640
    d.rectangle((0, y0, W, y1), fill=(24, 30, 18)); d.line((0, y0, W, y0), fill=DIM, width=2); d.line((0, y1, W, y1), fill=DIM, width=2)
    nf = font(18, 600)
    for i, x in enumerate(range(20, W, 18)):
        big = i % 8 == 0; mid = i % 4 == 0
        d.line((x, y0, x, y0 + (40 if big else 26 if mid else 14)), fill=AGC if big else (110, 140, 70), width=2 if big else 1)
        if big and i: d.text((x + 4, y0 + 44), str(i // 8), font=nf, fill=GREY)
    hf = font(96, 800)
    for txt, y, col in ((line1, 330, WHITE), (line2, 700, AGC)):
        ls = wrap(d, txt, hf, 940)
        if txt is line1: y = y0 - 50 - len(ls) * 106
        for ln in ls: d.text((540 - d.textlength(ln, font=hf) / 2, y), ln, font=hf, fill=col); y += 106
    if small:
        sf = font(32, 400); y = 960
        for ln in wrap(d, small, sf, 820): d.text((540 - d.textlength(ln, font=sf) / 2, y), ln, font=sf, fill=GREY); y += 46
    brand(d, 540 - d.textlength('AGC FLOW', font=font(30, 800)) / 2, 1216)
    af = font(24, 500); d.text((540 - d.textlength('agcflow.com', font=af) / 2, 1264), 'agcflow.com', font=af, fill=GREY)
    img.save(out, quality=92)


# ---------- FLOWDOC (document / carousel) ----------
def flowdoc(out, n, total, headline, body='', stages=None, active=-1, green='', rows=None, seed=41):
    img = space(seed, glow=((540, 300, 700, 360, 0.14),))
    d = ImageDraw.Draw(img)
    logo(img, 84, 84, 64); brand(d, 166, 100)
    pf = font(22, 700); pt = f'{n} / {total}'; d.text((W - 84 - d.textlength(pt, font=pf), 104), pt, font=pf, fill=MUTE)
    # app card
    cx0, cy0, cx1, cy1 = 84, 230, W - 84, 1150
    d.rounded_rectangle((cx0, cy0, cx1, cy1), radius=36, fill=(16, 20, 14), outline=(54, 70, 36), width=2)
    for i, col in enumerate(((70, 76, 68), (70, 76, 68), AGC)):
        d.rectangle((cx0 + 36 + i * 26, cy0 + 34, cx0 + 50 + i * 26, cy0 + 48), fill=col)
    d.text((cx1 - 36 - d.textlength('AGC FLOW', font=pf), cy0 + 28), 'AGC FLOW', font=pf, fill=MUTE)
    hf = font(80, 800); words = headline.split(); gw = len(green.split()) if green else 0
    hl = wrap(d, headline, hf, cx1 - cx0 - 120); bl = wrap(d, body, font(36, 400), cx1 - cx0 - 120) if body else []
    extra = (len(stages) * 96 + 50 if stages else 0) + (len(rows) * 104 + 50 if rows else 0)
    blockh = len(hl) * 94 + (len(bl) * 52 + 24 if bl else 0) + extra
    y = int(cy0 + 90 + max(0, (cy1 - cy0 - 120 - blockh) / 2)); k = 0
    for ln in hl:
        x = cx0 + 60
        for w_ in ln.split():
            d.text((x, y), w_ + ' ', font=hf, fill=AGC if k >= len(words) - gw else WHITE); x += d.textlength(w_ + ' ', font=hf); k += 1
        y += 94
    if body:
        bf = font(36, 400); y += 24
        for ln in bl: d.text((cx0 + 60, y), ln, font=bf, fill=GREY); y += 52
    if rows:                                                                         # app rows: label + status chip
        y += 50; rf = font(34, 600); cf = font(22, 800)
        for label, status, on in rows:
            d.rounded_rectangle((cx0 + 50, y, cx1 - 50, y + 84), radius=16, fill=(24, 30, 20), outline=(44, 56, 32), width=1)
            d.rectangle((cx0 + 76, y + 33, cx0 + 94, y + 51), fill=AGC if on else (70, 76, 68))
            d.text((cx0 + 116, y + 22), label, font=rf, fill=WHITE)
            tw = d.textlength(status, font=cf); d.rounded_rectangle((cx1 - 80 - tw - 28, y + 24, cx1 - 80, y + 60), radius=18, fill=(36, 50, 22) if on else (36, 40, 36))
            d.text((cx1 - 80 - tw - 14, y + 31), status, font=cf, fill=AGC if on else GREY); y += 104
    if stages:                                                                       # stage tracker
        y += 50; sf = font(40, 700); step = 96
        top = y + 15
        for i, s in enumerate(stages):
            on = i <= active
            if i: d.line((cx0 + 79, y - step + 34, cx0 + 79, y + 2), fill=AGC if on else (60, 66, 58), width=3)
            d.rectangle((cx0 + 64, y, cx0 + 94, y + 30), fill=AGC if on else (16, 20, 14), outline=AGC if on else (90, 96, 88), width=3)
            d.text((cx0 + 124, y - 6), s, font=sf, fill=WHITE if on else MUTE)
            if i == active: d.text((cx1 - 60 - d.textlength('NOW', font=pf), y + 2), 'NOW', font=pf, fill=AGC)
            y += step
    bx = 540 - (total * 32 - 14) / 2                                                 # page squares
    for i in range(total):
        d.rectangle((bx, 1196, bx + 18, 1214), fill=AGC if i == n - 1 else (52, 58, 50)); bx += 32
    af = font(24, 500); d.text((540 - d.textlength('agcflow.com', font=af) / 2, 1250), 'agcflow.com', font=af, fill=GREY)
    img.save(out, quality=92)
