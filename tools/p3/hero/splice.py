"""Append ambient-loop frames to the ORIGINAL door GIF bytes (door frames untouched), unchanged pixels transparent,
and add the NETSCAPE loop block so the email never ends on a frozen frame.
Usage: python3 splice.py in.gif out.gif cycles"""
import sys, io, struct
import numpy as np
from PIL import Image
sys.argv, keep = sys.argv[:3], sys.argv[3:]
src, dst = sys.argv[1], sys.argv[2]
CYCLES = int(keep[0]) if keep else 3
import importlib.util
spec = importlib.util.spec_from_file_location('loopfx', '/home/claude/hero/loopfx.py'); fx = importlib.util.module_from_spec(spec)
sys.argv = ['x', src]; spec.loader.exec_module(fx)
cycle, last, P, DUR = fx.cycle, fx.last, fx.P, fx.DUR

pal_img = Image.fromarray(last.astype(np.uint8)).quantize(colors=255, method=Image.Quantize.MEDIANCUT)
def q(arr):
    return np.asarray(Image.fromarray(arr).quantize(palette=pal_img, dither=Image.Dither.NONE))
palette = pal_img.getpalette()[:255 * 3] + [0, 0, 0]
TR = 255

def frame_bytes(idx, x, y, w, h, delay_cs):
    im = Image.fromarray(idx.astype(np.uint8), 'P'); im.putpalette(palette)
    bio = io.BytesIO(); im.save(bio, 'GIF', transparency=TR, optimize=False, interlace=False); g = bio.getvalue()
    fl = g[10]; gct = 3 * (2 ** ((fl & 7) + 1)) if fl & 0x80 else 0
    pos = 13 + gct
    # skip extensions, find the image descriptor
    while g[pos] == 0x21:
        pos += 2
        while g[pos]:
            pos += g[pos] + 1
        pos += 1
    assert g[pos] == 0x2C
    dflags = g[pos + 9]
    px, py, pw, ph = struct.unpack('<HHHH', g[pos + 1:pos + 9]); x, y, w, h = x + px, y + py, pw, ph
    img_data = g[pos + 10:-1]          # (local table if any) + LZW min code + sub-blocks
    gce = b'\x21\xF9\x04' + bytes([(1 << 2) | 1]) + struct.pack('<H', delay_cs) + bytes([TR]) + b'\x00'
    if dflags & 0x80:
        desc = b'\x2C' + struct.pack('<HHHH', x, y, w, h) + bytes([dflags])
        return gce + desc + img_data
    # no local table in the one-frame file: carry its global table as a local one
    desc = b'\x2C' + struct.pack('<HHHH', x, y, w, h) + bytes([0x80 | (fl & 7)])
    return gce + desc + g[13:13 + gct] + img_data

# displayed image before the ambient part = last door frame
prev = q(last.astype(np.uint8))
blocks = bytearray()
cyc_q = [q(np.asarray(c)) for c in cycle]
seq = []
for c in range(CYCLES):
    seq += cyc_q
for cur in seq:
    diff = cur != prev
    if not diff.any():
        ys, xs = np.array([0]), np.array([0])
    else:
        ys, xs = np.where(diff)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    sub = cur[y0:y1, x0:x1].copy()
    sub[~diff[y0:y1, x0:x1]] = TR
    blocks += frame_bytes(sub, int(x0), int(y0), int(x1 - x0), int(y1 - y0), DUR // 10)
    prev = cur

raw = open(src, 'rb').read()
assert raw[-1] == 0x3B
flags = raw[10]
gct = 3 * (2 ** ((flags & 7) + 1)) if flags & 0x80 else 0
head_end = 13 + gct
netscape = b'\x21\xFF\x0BNETSCAPE2.0\x03\x01\x00\x00\x00'   # loop forever
body = raw[head_end:-1]
assert b'NETSCAPE2.0' not in raw[:head_end + 40]
out = raw[:head_end] + netscape + body + bytes(blocks) + b'\x3B'
open(dst, 'wb').write(out)
print(dst, round(len(out) / 1e6, 2), 'MB', 'ambient frames', len(seq))
