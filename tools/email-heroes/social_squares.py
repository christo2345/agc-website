import cv2, numpy as np, glob, re, sys
def fix(f):
    im = cv2.imread(f); b,g,r = [im[...,i].astype(int) for i in range(3)]
    m = ((g>140)&(r>90)&(r<210)&(b<120)&(g-b>70)).astype(np.uint8)
    n, lab, st, cen = cv2.connectedComponentsWithStats(m, 8)
    stage = re.search(r'carousel_[1-7]', f) is not None
    done = 0
    for i in range(1, n):
        x,y,w,h,a = st[i]
        pill = (not stage) and 138 <= x <= 150 and 16 <= w <= 21 and 16 <= h <= 21
        foot = 348 <= x <= 356 and 12 <= w <= 18 and 12 <= h <= 18 and y > 850
        if not (pill or foot): continue
        col = np.median(im[lab == i], axis=0)
        cx, cy = cen[i]; d = max(w, h)
        x0, y0, x1, y1 = x-4, y-4, x+w+4, y+h+4
        ring = np.concatenate([im[y0-3:y0, x0:x1].reshape(-1,3), im[y1:y1+3, x0:x1].reshape(-1,3),
                               im[y0:y1, x0-3:x0].reshape(-1,3), im[y0:y1, x1:x1+3].reshape(-1,3)])
        im[y0:y1, x0:x1] = np.median(ring, axis=0)
        s = d*0.86/2
        cv2.rectangle(im, (int(round((cx-s)*8)), int(round((cy-s)*8))), (int(round((cx+s)*8)), int(round((cy+s)*8))),
                      tuple(float(c) for c in col), -1, cv2.LINE_AA, shift=3)
        done += 1
    cv2.imwrite(f, im, [cv2.IMWRITE_JPEG_QUALITY, 92])
    return done
for f in sorted(glob.glob(sys.argv[1])): print(f.split('/')[-1], fix(f))
