"""AGC Flow ARTWORK REEL template v2 (Wednesday daily posts, Chris Dec 17 2026: v1 'could be way better': faster pace,
better look, and sound from the website). No job photos, so no client OK needed.
1080x1920, 30 fps, about 11 s, H.264 + AAC. AGC green #92C64B only, green squares never dots, agcflow.com on screen the whole time.

LOOK: a perspective location grid (no globe, no rocket) slowly pushes in; words slide in with ease out; stage squares pop with a green flash; a progress bar fills.
SOUND: the homepage NATIONAL ROLLOUT view sounds (charge while the line draws, one bell per stage, site reverb), over a very
quiet pad bed; subtle levels like the website (Chris Dec 17).

  python3 reel_stages.py OUT.mp4 "Title line 1|Title line 2" "Beat 1|Beat 2|..." ["end line 1|end line 2"] [--tracker]
  --icons=a.png,b.png  one coloured icon per beat from email/ (agc-mission-*.png), shown above the beat word
  --tracker shows the stage list (for stage stories); without it each beat is a big word on its own.
"""
import sys, os, subprocess, tempfile, wave, numpy as np, cv2
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from daily_posts import font, space, logo, brand, wrap, AGC, WHITE, GREY, MUTE, R

W, H, FPS, SR = 1080, 1920, 30, 44100
T_TITLE, T_BEAT, T_END = 2.2, 1.25, 2.6


def ease(t): t = max(0.0, min(1.0, t)); return 1 - (1 - t) ** 3


def base_big():
    """No globe, no rocket (Chris Dec 17: 'I hate that you're using the same globe with a rocket on everything').
    A perspective location grid instead: a faint AGC green floor grid running to a horizon, scattered green location squares
    joined by thin route lines, space above."""
    import random
    img = space(51, glow=((540, 1250, 900, 260, 0.12),), w=W, h=H, stars=520)
    d = ImageDraw.Draw(img); hy, vx = 1180, 540                      # horizon and vanishing point
    for i in range(-14, 15):                                         # floor lines toward the vanishing point
        x = vx + i * 140; d.line((vx + i * 6, hy, x, H), fill=(34, 52, 20), width=1)
    yy = hy
    for k in range(1, 16):                                           # rows getting further apart toward the viewer
        yy = hy + (H - hy) * (k / 15) ** 2.2; d.line((0, yy, W, yy), fill=(30, 46, 18), width=1)
    rnd = random.Random(9); pts = []
    for _ in range(26):                                              # location squares on the floor, perspective scaled
        u, v = rnd.uniform(-1, 1), rnd.uniform(0.08, 1)
        y = hy + (H - hy) * v ** 1.6; x = vx + u * (40 + 560 * v ** 1.6); r = 2 + 7 * v ** 1.6; pts.append((x, y, r))
    for (x1, y1, _), (x2, y2, _) in zip(pts, pts[1:]):
        if abs(x1 - x2) < 260: d.line((x1, y1, x2, y2), fill=(60, 86, 34), width=1)
    for x, y, r in pts: d.rectangle((x - r, y - r, x + r, y + r), fill=AGC)
    d.line((0, hy, W, hy), fill=(74, 104, 40), width=2)
    return cv2.cvtColor(np.array(img), cv2.COLOR_RGB2BGR)


def frame_bg(big, t, total):
    s = 1.0 + 0.07 * (t / total)                                               # slow push in toward the globe
    M = np.float32([[s, 0, (1 - s) * W / 2], [0, s, (1 - s) * H * 0.85]])
    return Image.fromarray(cv2.cvtColor(cv2.warpAffine(big, M, (W, H), flags=cv2.INTER_LINEAR), cv2.COLOR_BGR2RGB))


def chrome(img, d, p):
    logo(img, 84, 110, 72); brand(d, 176, 128, 32)
    af = font(30, 600); d.text((W - 84 - d.textlength('agcflow.com', font=af), 130), 'agcflow.com', font=af, fill=GREY)
    d.rectangle((84, H - 120, W - 84, H - 114), fill=(40, 46, 38)); d.rectangle((84, H - 120, 84 + (W - 168) * p, H - 114), fill=AGC)


def text_c(d, y, s, f, col, a=1.0, dx=0):
    c = tuple(int(v * a) for v in col); d.text((540 - d.textlength(s, font=f) / 2 + dx, y), s, font=f, fill=c)


# ---------------- sound ----------------
def hz(m): return 440 * 2 ** ((m - 69) / 12)
CH = [[38, 45, 54, 61, 64, 69], [35, 42, 57, 62, 64, 69], [31, 38, 59, 62, 66, 69], [33, 40, 57, 61, 64, 71]]
SCALE = [74, 76, 78, 81, 83, 86, 88, 90, 93]


def lowpass(x, fc):
    from scipy.signal import lfilter
    a = np.exp(-2 * np.pi * fc / SR); return lfilter([1 - a], [1, -a], x)


def soundtrack(total, beats, path):
    """The homepage's NATIONAL ROLLOUT view sounds (index.html AGC_sound.charge + step, Chris Dec 17: 'they should sound like the
    national rollout view, those icon sounds'): a soft rising charge while the line draws (saw/triangle/sine 110 Hz up an octave,
    lowpass 500 to 2200 Hz), then one bell per stage (sine + triangle an octave up, 1.4 s decay) on STEPN D5 F#5 A5 D6, the last
    stage on F#6, through the site's reverb (6 s noise impulse, decay 2.6). A very quiet pad bed underneath. Subtle levels."""
    from scipy.signal import fftconvolve, lfilter
    n = int(total * SR); t = np.arange(n) / SR; L = np.zeros(n); Rr = np.zeros(n)
    # quiet pad bed (site: music gain .3, pad .075)
    for ci, (t0, t1) in enumerate(((0, total * 0.55), (total * 0.45, total))):
        env = np.clip((t - t0) / 1.5, 0, 1) * np.clip((t1 - t) / 1.5, 0, 1)
        for i, m in enumerate(CH[ci]):
            for det in (-6, 6):
                f = hz(m) * 2 ** (det / 1200); ph = 2 * np.pi * f * t
                w = np.sin(ph) if i < 2 else 2 / np.pi * np.arcsin(np.sin(ph))
                (L if det < 0 else Rr)[:] += w * env * 0.3 * 0.075 / 6
    L = lowpass(L, 520); Rr = lowpass(Rr, 520)
    fxL = np.zeros(n)
    # charge: from the first stage to the last (site: charge(5), gain .022, fx .65)
    t0, e = beats[0] - 0.3, beats[-2] + 0.4; i0, i1 = int(t0 * SR), min(n, int((e + 0.4) * SR)); tt = np.arange(i1 - i0) / SR; sec = e - t0
    fr = lambda f0: f0 * 2 ** np.clip(tt / sec, 0, 1)
    ph = lambda f0: 2 * np.pi * np.cumsum(fr(f0)) / SR
    saw = lambda x: 2 * ((x / (2 * np.pi)) % 1) - 1
    c = saw(ph(110)) * .35 + (2 / np.pi * np.arcsin(np.sin(ph(110.6)))) * .6 + np.sin(ph(220)) * .4
    g = np.interp(tt, [0, .8, sec - .6, sec + .4], [0, .022, .022, .0001])
    fc = 500 * (2200 / 500) ** np.clip(tt / sec, 0, 1); y = np.zeros_like(c); z = 0.0
    a = np.exp(-2 * np.pi * fc / SR)
    for k in range(len(c)): z = (1 - a[k]) * c[k] + a[k] * z; y[k] = z
    fxL[i0:i1] += y * g
    # one bell per stage (site: step(k), vol .06)
    STEPN = [74, 78, 81, 86]
    for k, bt in enumerate(beats[:-1]):
        m = 90 if k >= len(beats) - 2 else STEPN[min(k, 3)]
        j0 = int(bt * SR); tb = np.arange(int(1.5 * SR)) / SR; f = hz(m)
        env = np.minimum(tb / .008, 1) * np.exp(np.log(.0001 / .06) * tb / 1.4) * .06
        w = (np.sin(2 * np.pi * f * tb) + .25 * 2 / np.pi * np.arcsin(np.sin(2 * np.pi * 2 * f * tb))) * env
        e2 = min(n, j0 + len(w)); fxL[j0:e2] += w[:e2 - j0]
    fx = fxL * .65
    rng = np.random.default_rng(7); ir_n = int(6 * SR); dec = (1 - np.arange(ir_n) / ir_n) ** 2.6
    irL = rng.uniform(-1, 1, ir_n) * dec; irR = rng.uniform(-1, 1, ir_n) * dec
    wetL = fftconvolve(fx + (L + Rr) / 2, irL)[:n]; wetR = fftconvolve(fx + (L + Rr) / 2, irR)[:n]
    wetL *= .9 / np.abs(wetL).max() * np.abs(fx).max(); wetR *= .9 / np.abs(wetR).max() * np.abs(fx).max()
    L = L + fx + wetL * .5; Rr = Rr + fx + wetR * .5
    fade = np.clip((total - t) / 0.8, 0, 1) * np.clip(t / 0.3, 0, 1)
    st = np.stack([L * fade, Rr * fade], 1); st /= max(1e-9, np.abs(st).max()) / 0.22   # subtle, like the website
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())


# ---------------- picture ----------------
def build(out, title, beats, end=('One partner.', 'Every location.'), tracker=False, icons=None):
    ICONS = [Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../email', f)).convert('RGBA') for f in (icons or [])]
    total = T_TITLE + T_BEAT * len(beats) + T_END; n = int(total * FPS); big = base_big()
    tmp = tempfile.mkdtemp(); tf, bf, sf, nf = font(92, 800), font(132, 800), font(40, 700), font(28, 800)
    beat_times = [T_TITLE + i * T_BEAT for i in range(len(beats))] + [T_TITLE + T_BEAT * len(beats)]
    for fi in range(n):
        t = fi / FPS; img = frame_bg(big, t, total); d = ImageDraw.Draw(img)
        chrome(img, d, min(1, t / (total - 0.4)))
        if t < T_TITLE:
            for i, ln in enumerate(title):
                a = ease((t - 0.12 * i) / 0.5); text_c(d, 780 + i * 108 + (1 - a) * 60, ln, tf, WHITE if i == 0 else AGC, a)
        elif t < T_TITLE + T_BEAT * len(beats):
            k = int((t - T_TITLE) // T_BEAT); lt = t - T_TITLE - k * T_BEAT
            a = ease(lt / 0.35); out_a = 1 - ease((lt - (T_BEAT - 0.18)) / 0.18)
            if tracker:
                y0 = 430
                for i, s in enumerate(beats):
                    on = i < k or (i == k and a > 0.4); yy = y0 + i * 92
                    if i: d.line((99, yy - 62, 99, yy), fill=AGC if i <= k else (60, 66, 58), width=3)
                    if i == k:
                        r = int(15 + 12 * (1 - a)); d.rectangle((99 - r, yy + 15 - r, 99 + r, yy + 15 + r), outline=AGC, width=2)
                    d.rectangle((84, yy, 114, yy + 30), fill=AGC if on else (10, 12, 10), outline=AGC if i <= k else (90, 96, 88), width=3)
                    d.text((140, yy - 6), s, font=sf, fill=WHITE if i <= k else MUTE)
                text_c(d, 1150, f'STAGE {k + 1} OF {len(beats)}', nf, GREY, a * out_a)
            if ICONS and k < len(ICONS):                                          # the stage's coloured mission icon pops in
                sc = 0.6 + 0.4 * a; sz = int(230 * sc * out_a + 1)
                ic = ICONS[k].resize((sz, sz), Image.LANCZOS)
                if a * out_a < 1: ic.putalpha(ic.getchannel('A').point(lambda v: int(v * a * out_a)))
                img.paste(ic, (540 - sz // 2, (1000 if not tracker else 990) - sz // 2), ic)
            y = 1210 if tracker else 860
            for ln in wrap(d, beats[k], bf, 940):
                text_c(d, y, ln, bf, AGC if tracker or k % 2 else WHITE, a * out_a, dx=(1 - a) * 160 - (1 - out_a) * 120); y += 146
        else:
            lt = t - T_TITLE - T_BEAT * len(beats)
            for i, ln in enumerate(end):
                a = ease((lt - 0.12 * i) / 0.5); text_c(d, 800 + i * 110 + (1 - a) * 50, ln, tf, WHITE if i == 0 else AGC, a)
            a = ease((lt - 0.35) / 0.5); text_c(d, 1050, 'agcflow.com', font(44, 600), GREY, a)
        img.save(f'{tmp}/f{fi:04d}.jpg', quality=90)
    wav = f'{tmp}/a.wav'; soundtrack(total, beat_times, wav)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', f'{tmp}/f%04d.jpg', '-i', wav,
                    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k',
                    '-shortest', '-movflags', '+faststart', out], check=True)
    return out


if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if x != '--tracker' and not x.startswith('--icons=')]
    if len(a) < 3: raise SystemExit(__doc__)
    build(a[0], a[1].split('|'), a[2].split('|'), tuple(a[3].split('|')) if len(a) > 3 else ('One partner.', 'Every location.'),
          tracker='--tracker' in sys.argv,
          icons=[x.split('=', 1)[1] for x in sys.argv if x.startswith('--icons=')][0].split(',') if any(x.startswith('--icons=') for x in sys.argv) else None)
