import sys,json,numpy as np,cv2,subprocess,os,shutil
from PIL import Image
src,dst,layer=sys.argv[1:4];BOX=json.loads(sys.argv[4]);SB=json.loads(sys.argv[5]);DOT=json.loads(sys.argv[6])
CARD=np.array([0x0b,0x0c,0x0e]);im=Image.open(src);la=np.asarray(Image.open(layer).convert('RGBA')).astype(np.float32);al=la[...,3:]/255
d='fr_'+os.path.basename(dst)[:-4];shutil.rmtree(d,ignore_errors=True);os.makedirs(d)
for i in range(im.n_frames):
    im.seek(i);g=np.asarray(im.convert('RGB')).copy()
    if DOT:                      # the top left green dot is cut off in some frames of the source: its upper half is mirrored down
        x0,x1,cy,h=DOT;g[cy+1:cy+1+h,x0:x1]=g[cy-h:cy,x0:x1][::-1]
    for (x0,y0,x1,y1),k in [(BOX,11),(SB,5)]:
        r=g[y0:y1,x0:x1].copy();ri=r.astype(int);lum=ri.mean(2)
        m=(lum>55)|((ri[...,1]-ri[...,0]>30)&(ri[...,1]>120)) if k==11 else (lum>60)&(ri.max(2)-ri.min(2)<40)
        m=cv2.dilate(m.astype(np.uint8)*255,np.ones((k,k),np.uint8));ip=cv2.inpaint(np.ascontiguousarray(r[...,::-1]),m,4,cv2.INPAINT_TELEA)[...,::-1]
        if k==11: b=cv2.GaussianBlur(ip,(0,0),22);m3=cv2.GaussianBlur(m,(0,0),3)[...,None]/255.;ip=ip*(1-m3)+b*m3
        g[y0:y1,x0:x1]=ip
    f=np.clip(g*(1-al)+la[...,:3]*al+.5,0,255).astype(np.uint8);f[np.abs(f.astype(int)-CARD).max(2)<=3]=CARD
    Image.fromarray(f).save(f'{d}/{i:03d}.png')
p=d+'/pal.png'
subprocess.run(['ffmpeg','-v','error','-y','-framerate','10','-i',d+'/%03d.png','-vf','palettegen=max_colors=250:stats_mode=full:reserve_transparent=1',p],check=True)
a=cv2.imread(p,-1);c=np.abs(a[...,:3].astype(int)-CARD[::-1]).max(2);op=a[...,3]>0;n=(c<=5)&op
if not n.any(): n=(c==c[op].min())&op
a[...,:3][n]=CARD[::-1]
w=np.abs(a[...,:3].astype(int)-np.array([0x4b,0xc6,0x92])).max(2);w[~op]=999;k=np.unravel_index(w.argmin(),w.shape);a[k[0],k[1],:3]=[0x4b,0xc6,0x92]
cv2.imwrite(p,a)
subprocess.run(['ffmpeg','-v','error','-y','-framerate','10','-i',d+'/%03d.png','-i',p,'-lavfi','paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle','-loop','0',dst],check=True)
