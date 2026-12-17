"""AGC Flow ARTWORK REEL template (Wednesday daily posts, Chris Dec 17 2026: no job photos, so no client OK needed).
1080x1920, 30 fps, about 15 s, H.264 MP4. Space background with the AGC Flow globe at the bottom, AGC green #92C64B only,
green squares never dots. A title beat, then one beat per stage (big word + stage tracker lighting up), then an end card.

  python3 reel_stages.py OUT.mp4 "Title" "Stage 1|Stage 2|..." ["end line 1|end line 2"]
"""
import sys, os, subprocess, tempfile, numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from daily_posts import font, space, logo, brand, wrap, AGC, DIM, WHITE, GREY, MUTE, R

W, H, FPS = 1080, 1920, 30


def base():
    img = space(51, glow=((540, 1700, 760, 420, 0.16),), w=W, h=H, stars=650)
    jan = Image.open(R + '2027-01_agcflow_portrait_1080x1350.jpg').convert('RGB')
    globe = jan.crop((0, 1000, 1080, 1350))                       # the lit globe edge from the AGC Flow portrait
    mask = Image.linear_gradient('L').resize((1080, 350))          # fade its top into the space above
    img.paste(globe, (0, H - 350), mask)
    logo(img, 84, 110, 72); d = ImageDraw.Draw(img); brand(d, 176, 128, 32)
    return img


def ease(t):
    t = max(0.0, min(1.0, t)); return t * t * (3 - 2 * t)


def build(out, title, stages, end=('One partner.', 'Every location.')):
    b = base(); T_TITLE, T_STAGE, T_END = 3.0, 2.0, 2.6
    total = T_TITLE + T_STAGE * len(stages) + T_END; n = int(total * FPS)
    tmp = tempfile.mkdtemp()
    big, tf, sf, af = font(118, 800), font(84, 800), font(40, 700), font(34, 500)
    for f in range(n):
        t = f / FPS; img = b.copy(); d = ImageDraw.Draw(img)
        if t < T_TITLE:                                             # title beat
            a = ease(t / 0.6); y = 760 + (1 - a) * 40
            for i, ln in enumerate(wrap(d, title, tf, 900)):
                col = tuple(int(c * a) for c in (WHITE if i == 0 else AGC))
                d.text((540 - d.textlength(ln, font=tf) / 2, y), ln, font=tf, fill=col); y += 100
        elif t < T_TITLE + T_STAGE * len(stages):                   # stage beats
            k = int((t - T_TITLE) // T_STAGE); lt = (t - T_TITLE) - k * T_STAGE; a = ease(lt / 0.45)
            # tracker, left column
            y0 = 420
            for i, s in enumerate(stages):
                on = i < k or (i == k and a > 0.5)
                if i: d.line((99, y0 + i * 92 - 62, 99, y0 + i * 92), fill=AGC if i <= k else (60, 66, 58), width=3)
                d.rectangle((84, y0 + i * 92, 114, y0 + i * 92 + 30), fill=AGC if on else (10, 12, 10), outline=AGC if i <= k else (90, 96, 88), width=3)
                d.text((140, y0 + i * 92 - 6), s, font=sf, fill=WHITE if i <= k else MUTE)
            # big stage word
            st = stages[k]; y = 1040 + (1 - a) * 50; col = tuple(int(c * a) for c in AGC)
            for ln in wrap(d, st, big, 940):
                d.text((540 - d.textlength(ln, font=big) / 2, y), ln, font=big, fill=col); y += 130
            nt = f'STAGE {k + 1} OF {len(stages)}'; nf = font(28, 800)
            d.text((540 - d.textlength(nt, font=nf) / 2, 990), nt, font=nf, fill=tuple(int(c * a) for c in GREY))
        else:                                                       # end card
            a = ease((t - T_TITLE - T_STAGE * len(stages)) / 0.6); y = 800 + (1 - a) * 40
            for i, ln in enumerate(end):
                col = tuple(int(c * a) for c in (WHITE if i == 0 else AGC))
                d.text((540 - d.textlength(ln, font=tf) / 2, y), ln, font=tf, fill=col); y += 104
            u = 'agcflow.com'; d.text((540 - d.textlength(u, font=af) / 2, y + 30), u, font=af, fill=tuple(int(c * a) for c in GREY))
        img.save(f'{tmp}/f{f:04d}.jpg', quality=90)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', f'{tmp}/f%04d.jpg',
                    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], check=True)
    return out


if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) < 3: raise SystemExit(__doc__)
    build(a[0], a[1], a[2].split('|'), tuple(a[3].split('|')) if len(a) > 3 else ('One partner.', 'Every location.'))
