import cv2, numpy as np, sys
R='/home/claude/agc-website/email/marketing/'
def make(square, hero, out):
    sq = cv2.imread(R+square).astype(np.float32)
    if sq.shape[:2] != (1080, 1080): sq = cv2.resize(sq, (1080, 1080), interpolation=cv2.INTER_AREA)
    he = cv2.imread(R+hero).astype(np.float32)
    he = cv2.resize(he, (1080, 360), interpolation=cv2.INTER_AREA)
    canvas = np.zeros((1350, 1080, 3), np.float32)
    # continue the square's own background downward (mirror its bottom band, darkened) so the seam is invisible
    band = cv2.GaussianBlur(sq[810:1080][::-1].copy(), (0, 0), 18)
    canvas[1080:1350] = band*np.linspace(1, 0.5, 270)[:, None, None]
    canvas[:1080] = sq
    # hero at the bottom, faded in over its top 120 px
    y0 = 1350-360
    a = (np.clip(np.linspace(0, 1, 220), 0, 1)**1.5)[:, None, None]
    region = canvas[y0:1350]
    fade = np.ones((360, 1, 1), np.float32); fade[:220] = a
    canvas[y0:1350] = np.maximum(region*(1-fade), he)
    # keep the square's text on top where it overlaps the hero (lighten)
    canvas[y0:1080] = np.maximum(canvas[y0:1080], sq[y0:1080])
    cv2.imwrite(out, np.clip(canvas, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 90])
jobs = [
 ('2026-12_holiday_square_1080x1080.jpg','2026-12_holiday_email-hero_1200x400.jpg','2026-12_holiday_portrait_1080x1350.jpg'),
 ('2027-01_agcflow_square_1080x1080.jpg','2027-01_clients_agcflow_email-hero_1200x400.jpg','2027-01_agcflow_portrait_1080x1350.jpg'),
]
import glob, os
for f in sorted(glob.glob(R+'2027-02_carousel_*_1080x1080.jpg')):
    b = os.path.basename(f).replace('_1080x1080', '_1080x1350')
    jobs.append((os.path.basename(f), '2027-02_rollout_email-hero_1200x400.jpg', b))
for s, h, o in jobs:
    make(s, h, 'social/'+o)
print(len(jobs))
