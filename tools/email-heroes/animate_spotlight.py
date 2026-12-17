"""Minimal motion for a spotlight slide: slow push-in on the background, headline eases up and fades in. 3 s, 30 fps, silent."""
import sys, subprocess, numpy as np, cv2
sys.path.insert(0, '/home/claude/agc-website/tools/email-heroes')
from daily_posts import spotlight
def ease(x): x = min(max(x, 0), 1); return 1 - (1 - x) ** 3
def make(out, n, total, headline, green='', sub=''):
    spotlight('/tmp/full.jpg', n, total, headline, green, sub)
    spotlight('/tmp/bare.jpg', n, total, ' ', '', '')
    full = cv2.imread('/tmp/full.jpg'); bare = cv2.imread('/tmp/bare.jpg')
    diff = cv2.absdiff(full, bare).max(axis=2); mask = np.zeros_like(diff)
    mask[560:1180, 60:1020] = (diff[560:1180, 60:1020] > 10) * 255
    mask = cv2.GaussianBlur(cv2.dilate(mask, np.ones((3, 3), np.uint8)), (3, 3), 0)
    H, W = full.shape[:2]; T, FPS = 3.0, 30
    p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    for f in range(int(T * FPS)):
        t = f / FPS; s = 1 + 0.025 * t / T
        M = cv2.getRotationMatrix2D((W * 0.7, H * 0.3), 0, s); frame = cv2.warpAffine(bare, M, (W, H), borderMode=cv2.BORDER_REFLECT)
        a = ease((t - 0.15) / 0.7); dy = int(40 * (1 - a))
        tm = np.roll(mask, -dy, axis=0); tx = np.roll(full, -dy, axis=0)
        al = (tm.astype(np.float32) / 255 * a)[..., None]
        frame = (frame * (1 - al) + tx * al).astype(np.uint8)
        p.stdin.write(frame.tobytes())
    p.stdin.close(); p.wait()
if __name__ == '__main__':
    import json; S = json.loads(sys.argv[2]); pre = sys.argv[1]
    for i, (h, g, s) in enumerate(S, 1): make(f'{pre}_{i}-of-{len(S)}.mp4', i, len(S), h, g, s)
