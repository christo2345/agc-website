"""AGC Flow TESTIMONIAL template, style C 'centered orbit' (Chris picked C, Dec 17 2026). 1080x1350 for Facebook, LinkedIn, Instagram.
Space background, faint AGC green glow (AGC green #92C64B ONLY, never any other green), thin AGC green orbit rings, logo top centre,
pill line, centered quote (auto wrap + auto size, last phrase in AGC green), square bullet, name + role, AGC FLOW + agcflow.com at the bottom.
Green squares, never dots. Only use a quote with the person's written OK (note it on the MARKETING SENDS row). NAME = first name + last initial only, e.g. 'Geoff K.' (Chris, Dec 17 2026): never the full last name.

  python3 testimonial_portrait.py OUT.jpg "Quote" "Name" "Role" ["green end phrase"] ["PILL TEXT"]
  green end phrase = the last words of the quote (default: its last sentence). PILL TEXT default FROM OUR PARTNERS (FROM OUR CLIENTS for clients).
"""
import sys, cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
R = '/home/claude/agc-website/email/marketing/'
W, H = 1080, 1350
F = '/usr/share/fonts/truetype/google-fonts/ofl/montserrat/Montserrat[wght].ttf'
AGC, WHITE, GREY = (146, 198, 75), (255, 255, 255), (200, 204, 198)
AGC_BGR = np.array([75, 198, 146], np.float32)
def font(sz, w):
    f = ImageFont.truetype(F, sz); f.set_variation_by_axes([w]); return f

def build(out, quote, name, role, green=None, pill='FROM OUR PARTNERS', seed=11):
    quote = ' '.join(quote.replace('\u201c', '').replace('\u201d', '').replace('"', '').split())
    if not green:
        parts = [p for p in quote.replace('!', '.').split('. ') if p]
        green = parts[-1] if len(parts) > 1 else ''
    green = green.strip()
    if green and not quote.endswith(green): raise SystemExit('green phrase must be the end of the quote')
    rng = np.random.default_rng(seed); bg = np.zeros((H, W, 3), np.float32)
    yy, xx = np.mgrid[0:H, 0:W]
    bg += np.exp(-(((xx - 540) / 520) ** 2 + ((yy - 675) / 420) ** 2))[..., None] * AGC_BGR * 0.16
    for _ in range(420):
        x, y = rng.integers(0, W), rng.integers(0, H); b = rng.uniform(60, 230)
        cv2.circle(bg, (int(x), int(y)), int(rng.choice([1, 1, 1, 2])), (b, b, b), -1, cv2.LINE_AA)
    img = Image.fromarray(cv2.cvtColor(np.clip(bg, 0, 255).astype(np.uint8), cv2.COLOR_BGR2RGB)); d = ImageDraw.Draw(img)
    for r, wd in ((560, 2), (620, 1)):
        d.arc((540 - r, 675 - r, 540 + r, 675 + r), start=200, end=340, fill=AGC, width=wd)
        d.arc((540 - r, 675 - r, 540 + r, 675 + r), start=20, end=160, fill=(90, 122, 46), width=wd)
    jan = Image.open(R + '2027-01_agcflow_portrait_1080x1350.jpg').convert('RGB'); img.paste(jan.crop((106, 92, 224, 210)), (481, 90))
    pf = font(26, 800); tw = d.textlength(pill, font=pf)
    d.rectangle((540 - tw / 2 - 30, 240, 540 - tw / 2 - 16, 254), fill=AGC); d.text((540 - tw / 2, 234), pill, font=pf, fill=WHITE)
    nw = len(green.split()) if green else 0; words = quote.split()
    tagged = [(w, i >= len(words) - nw) for i, w in enumerate(words)]
    tagged[0] = ('\u201C' + tagged[0][0], tagged[0][1]); tagged[-1] = (tagged[-1][0] + '\u201D', tagged[-1][1])
    top, bottom, maxw = 330, 1000, 820
    for size in range(54, 29, -1):
        qf = font(size, 700); lh = int(size * 1.32); lines, cur = [], []
        for t in tagged:
            if cur and d.textlength(' '.join(a for a, _ in cur + [t]), font=qf) > maxw: lines.append(cur); cur = []
            cur.append(t)
        lines.append(cur)
        if len(lines) * lh + 165 <= 1228 - 265 - 120: break
    # the whole text block (quote top to role bottom) is centred on the orbit circle's centre (540, 675) (Chris, Dec 17)
    block = len(lines) * lh - (lh - size) + 165
    # optical centre: equal empty space between the pill line (bottom ~265) and AGC FLOW at the bottom (top ~1228) (Chris, Dec 17: '675' still looked high)
    y = (265 + 1228) / 2 - block / 2 + 9
    for ln in lines:
        full = ' '.join(a for a, _ in ln); x = 540 - d.textlength(full, font=qf) / 2
        for i, (a, g) in enumerate(ln):
            t = a + (' ' if i < len(ln) - 1 else ''); d.text((x, y), t, font=qf, fill=AGC if g else WHITE); x += d.textlength(t, font=qf)
        y += lh
    d.rectangle((533, y + 40, 547, y + 54), fill=AGC)
    nf = font(36, 800); d.text((540 - d.textlength(name, font=nf) / 2, y + 80), name, font=nf, fill=WHITE)
    rf = font(27, 400); d.text((540 - d.textlength(role, font=rf) / 2, y + 128), role, font=rf, fill=GREY)
    wf = font(32, 800); t1, t2 = 'AGC ', 'FLOW'; x = 540 - d.textlength(t1 + t2, font=wf) / 2
    d.text((x, 1230), t1, font=wf, fill=WHITE); d.text((x + d.textlength(t1, font=wf), 1230), t2, font=wf, fill=AGC)
    af = font(24, 500); d.text((540 - d.textlength('agcflow.com', font=af) / 2, 1280), 'agcflow.com', font=af, fill=GREY)
    img.save(out, quality=92); return size, len(lines)

if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) < 4: raise SystemExit(__doc__)
    print(build(a[0], a[1], a[2], a[3], a[4] if len(a) > 4 and a[4] else None, a[5] if len(a) > 5 else 'FROM OUR PARTNERS'))
