"""Every green in a ChatGPT picture becomes the real AGC green #92C64B (they come back 11 to 15 degrees too yellow)."""
import numpy as np
G=np.array([75,198,146],np.float32)
def agc(a,keep=0):
    b,g,r=a[...,0],a[...,1],a[...,2]
    w=np.clip((g-b-10)/26,0,1)*np.clip((g*1.06-r)/(.10*np.maximum(g,1)),0,1)
    k=np.minimum(g,198)/198
    return a*(1-w[...,None])+(k[...,None]*G)*w[...,None]
