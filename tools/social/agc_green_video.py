import sys,subprocess,cv2,numpy as np;sys.path.insert(0,'/tmp/claude-0/s/692206091717/scratchpad/floor')
from agc_green import agc
from multiprocessing import Pool
a,b=sys.argv[1:3];cap=cv2.VideoCapture(a);fps=cap.get(5);W,H=int(cap.get(3)),int(cap.get(4))
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);C=dict(porthole=(774,346,120,200),patch=(884,185,75,150),transmission=(1001,97,60,110)).get(a.split('_')[-1][:-4])
K=0 if C is None else np.clip((C[3]-np.hypot(xx-C[0],yy-C[1]))/(C[3]-C[2]),0,1)[...,None]
def go(f):
    f=f.astype(np.float32);o=agc(f);k=K
    if C is not None:
        y=np.clip((f[...,2]-f[...,1]*.80)/(.12*np.maximum(f[...,1],1)),0,1)[...,None];k=K*y
    return np.clip(o*(1-k)+f*k,0,255).astype(np.uint8)
def fr():
    while 1:
        ok,f=cap.read()
        if not ok:return
        yield f
p=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r {fps} -i - -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -movflags +faststart'.split()+[b],stdin=subprocess.PIPE)
n=0
with Pool() as po:
    for f in po.imap(go,fr(),8):p.stdin.write(f.tobytes());n+=1
p.stdin.close();p.wait();print(b,n,fps)
