# Stage 7: sparkles stay still, only the badge swells. usage: star7.py <picture.png> <out.gif>
import sys,math,os,subprocess
from PIL import Image,ImageDraw
src,out=sys.argv[1:3];im=Image.open(src).convert('RGBA').resize((168,168),Image.LANCZOS)
base=Image.new('RGB',(168,168),'black');base.paste(im,(0,0),im)
SS=4;m=Image.new('L',(168*SS,)*2,0);r=58*SS;ImageDraw.Draw(m).ellipse((84*SS-r,84*SS-r,84*SS+r,84*SS+r),fill=255);m=m.resize((168,168),Image.LANCZOS)
d='f/star7';os.makedirs(d,exist_ok=True)
for n in range(32):
    u=math.sin(math.pi*min(n/32/.75,1))**2;k=1+.13*u
    M=(1/k,0,84-84/k,0,1/k,84-84/k)
    F=base.copy();F.paste(base.transform((168,168),Image.AFFINE,M,Image.BICUBIC),(0,0),m.transform((168,168),Image.AFFINE,M,Image.BICUBIC)) if n else None
    F.save(f'{d}/{n:03d}.png')
subprocess.run(['ffmpeg','-v','error','-y','-framerate','12.5','-i',d+'/%03d.png','-lavfi','split[a][b];[a]palettegen=max_colors=127:reserve_transparent=1[p];[b][p]paletteuse=dither=none:diff_mode=rectangle','-loop','0',out],check=True)
