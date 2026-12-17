"""AGC Flow ARTWORK REEL template v2 (Wednesday daily posts, Chris Dec 17 2026: v1 'could be way better': faster pace,
better look, and sound from the website). No job photos, so no client OK needed.
1080x1920, 30 fps, about 11 s, H.264 + AAC. AGC green #92C64B only, green squares never dots, agcflow.com on screen the whole time.

LOOK: the AGC Flow globe slowly pushes in; words slide in with ease out; stage squares pop with a green flash; a progress bar fills.
SOUND: the agcflow.com homepage synth rebuilt offline (index.html: D major pad chords CH, FM 'star' sparkles from SCALE,
0.42 s delay with 0.38 feedback, lowpass on the pad), plus one sparkle on every beat and a soft whoosh into each cut.

  python3 reel_stages.py OUT.mp4 "Title line 1|Title line 2" "Beat 1|Beat 2|..." ["end line 1|end line 2"] [--tracker]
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
    img = space(51, glow=((540, 1750, 760, 420, 0.16),), w=W, h=H, stars=650)
    jan = Image.open(R + '2027-01_agcflow_portrait_1080x1350.jpg').convert('RGB')
    globe = jan.crop((0, 1000, 1080, 1350)); mask = Image.linear_gradient('L').resize((1080, 350))
    img.paste(globe, (0, H - 350), mask)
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
    n = int(total * SR); t = np.arange(n) / SR; L = np.zeros(n); Rr = np.zeros(n)
    for ci, (t0, t1) in enumerate(((0, total * 0.55), (total * 0.45, total))):  # pad: two chords crossfading
        env = np.clip((t - t0) / 1.2, 0, 1) * np.clip((t1 - t) / 1.2, 0, 1)
        for i, m in enumerate(CH[ci]):
            for det in (-6, 6):
                f = hz(m) * 2 ** (det / 1200); ph = 2 * np.pi * f * t
                w = np.sin(ph) if i < 2 else 2 / np.pi * np.arcsin(np.sin(ph))
                (L if det < 0 else Rr)[:] += w * env * 0.045
    mid = lowpass((L + Rr) / 2, 700); side = (L - Rr) * 0.15; L = mid + side; Rr = mid - side
    rng = np.random.default_rng(4)
    for k, bt in enumerate(beats):                                                # FM sparkle on every beat, rising
        m = SCALE[min(len(SCALE) - 1, 1 + k * 2)] if k < len(beats) - 1 else SCALE[0]
        i0 = int(bt * SR); tt = np.arange(int(3.0 * SR)) / SR; f = hz(m)
        env = np.minimum(tt / 0.02, 1) * np.exp(-tt / 0.9)
        s = np.sin(2 * np.pi * f * tt + 0.9 * np.sin(2 * np.pi * 2.01 * f * tt) * env) * env * 0.22
        pan = rng.uniform(-0.6, 0.6); e = min(n, i0 + len(s)); s = s[:e - i0]
        L[i0:e] += s * (1 - pan) / 1.2; Rr[i0:e] += s * (1 + pan) / 1.2
        w0 = max(0, i0 - int(0.35 * SR)); wn = i0 - w0                           # soft whoosh into the cut
        if wn > 0:
            nz = lowpass(rng.standard_normal(wn), 900) * np.linspace(0, 1, wn) ** 2 * 0.25; L[w0:i0] += nz; Rr[w0:i0] += nz
    D = int(0.42 * SR)                                                            # the site's 0.42 s echo
    from scipy.signal import lfilter
    L = lfilter([1], np.r_[1, np.zeros(D - 1), -0.38 * 0.6], L); Rr = lfilter([1], np.r_[1, np.zeros(D - 1), -0.38 * 0.6], Rr)
    fade = np.clip((total - t) / 0.8, 0, 1) * np.clip(t / 0.3, 0, 1)
    st = np.stack([L * fade, Rr * fade], 1); st /= max(1e-9, np.abs(st).max()) / 0.22   # subtle, like the website (Chris Dec 17: v2 was way too loud)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())


# ---------------- picture ----------------
def build(out, title, beats, end=('One partner.', 'Every location.'), tracker=False):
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
                text_c(d, 1000, f'STAGE {k + 1} OF {len(beats)}', nf, GREY, a * out_a)
            y = 1060 if tracker else 860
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
    a = [x for x in sys.argv[1:] if x != '--tracker']
    if len(a) < 3: raise SystemExit(__doc__)
    build(a[0], a[1].split('|'), a[2].split('|'), tuple(a[3].split('|')) if len(a) > 3 else ('One partner.', 'Every location.'),
          tracker='--tracker' in sys.argv)
