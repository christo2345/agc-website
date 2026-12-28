import sys,os,cv2,numpy as np
P='/tmp/claude-0/s/692206091717/scratchpad/';w=sys.argv[1];os.chdir(P+('table' if w=='r' else 'floor'));sys.path.insert(0,os.getcwd());sys.argv=['x']
src=open('build.py').read();src=src[:src.index('if len(sys.argv)>1:')];g={}
if w=='f2':src=src.replace("cv2.imread('way.png',-1)","cv2.imread('../pages/way2.png',-1)")
exec(src,g)
def rd(k):return cv2.imread(P+f'pages/{k}.png',-1).astype(np.float32)
def out(k,f):cv2.imwrite(P+f'pages/page_{k}.png',f)
if w=='r':
    for k,s in(('r2',16.1),('r3',16.1),('r4',16.1),('r5',17.0)):
        U=rd(k);g['ua']=U[...,3:]/255;g['uc']=U[...,:3]
        g['holo']=lambda D,s,i:D;out(k,g['frame'](int(s*30)))
elif w=='f2':
    g['hd']=rd('f2');out('f2',g['frame'](142))
else:
    for k,s in(('f3',6.0),('f4',7.05)):
        if k=='f4':g['R']=[]
        g['hd']=rd(k);out(k,g['frame'](int(s*30)))
    g['ur']=rd('f5');out('f5',g['frame'](int(16.2*30)))
