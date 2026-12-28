s=open('t.py').read();a=s.index("cut('head'");b=s.index("if __name__")
new='''cut('p2',330,'Storefront<br>decals','that stop people on the sidewalk',178,58)
cut('p3',330,'Perforated<br>film','your brand outside, a clear view inside',178,50)
cut('p4',330,'Frosted<br>film','clean edges, no bubbles, more privacy',190,52)
P['p5']='<div style="top:292px;font-size:108px;line-height:1">One partner<i style="background:#92C64B"></i><br>Every location<i style="background:#92C64B"></i></div><div style="top:518px;font-size:58px">agcflow<i style="background:#92C64B;margin:0 .06em 0 .07em"></i>com</div>'
'''
exec(compile(s[:a]+new+s[b:],'t','exec'),{'__name__':'__main__'})
import build,cv2,numpy as np
r=[]
for k,t in(('p2',8.0),('p3',7.0),('p4',9.2),('p5',14.6)):
    if k!='p5': build.hd=build.rd(k)[...,3]/255;build.hg=build.rd(k+'_g')[...,3]/255
    else: build.ur=build.rd(k)
    f=build.frame(int(t*30));cv2.imwrite(f'Window graphics page {k[1]}.jpg',f,[1,93]);r.append(f)
cv2.imwrite('psheet.png',cv2.resize(np.vstack([np.hstack(r[:2]),np.hstack(r[2:])]),(1500,1500),interpolation=cv2.INTER_AREA))
