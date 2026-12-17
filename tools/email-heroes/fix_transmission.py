# Transmission slide: body text ran into the footer. Shrink the icon a little and lift stage/title/body by 48px.
import cv2, numpy as np, sys
src, out = sys.argv[1], sys.argv[2]
o = cv2.imread(src); im = o.copy(); D = 48
# 1) lift stage label, title and body (rows 440..935) by D
im[440-D:935-D] = o[440:935]
# 2) icon: rows 216..434, find its columns
reg = o[210:440]; mk = (reg.max(2) > 70).astype(np.uint8)
xs = np.where(mk.sum(0) > 2)[0]; x0, x1 = xs.min(), xs.max()
# clear rows 205..392 where the icon was (inpaint the icon mask on the lifted canvas)
band = im[205:440-D].copy()
m2 = np.zeros(band.shape[:2], np.uint8); m2[:, max(0,x0-8):x1+9] = (band[:, max(0,x0-8):x1+9].max(2) > 45)
m2 = cv2.dilate(m2*255, np.ones((7,7),np.uint8))
band = cv2.inpaint(band, m2, 5, cv2.INPAINT_TELEA); im[205:440-D] = band
# 3) paste the icon scaled so it ends 48px higher
ic = o[214:436, x0-4:x1+5]; h = ic.shape[0]; s = (h - D) / h
ics = cv2.resize(ic, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
a = np.clip((ics.max(2).astype(np.float32) - 25) / 60, 0, 1)[..., None]
y = 214; xx = x0 - 4
roi = im[y:y+ics.shape[0], xx:xx+ics.shape[1]].astype(np.float32)
im[y:y+ics.shape[0], xx:xx+ics.shape[1]] = (roi*(1-a) + ics*a).astype(np.uint8)
# 4) clear the old last body line left below the lifted block
b2 = im[935-D:942].copy(); mk3 = cv2.dilate(((b2.max(2) > 60)*255).astype(np.uint8), np.ones((5,5),np.uint8))
im[935-D:942] = cv2.inpaint(b2, mk3, 5, cv2.INPAINT_TELEA)
cv2.imwrite(out, im, [cv2.IMWRITE_JPEG_QUALITY, 92])
