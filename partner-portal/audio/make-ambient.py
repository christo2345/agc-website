import numpy as np, scipy.signal as sg, scipy.io.wavfile as wf
SR=44100; CH=[[38,45,54,61,64,69],[35,42,57,62,64,69],[31,38,59,62,66,69],[33,40,57,61,64,71]]; SCALE=[74,76,78,81,83,86,88,90,93]
hz=lambda m:440*2**((m-69)/12)
CHORD=12.0; N=int(SR*CHORD*len(CH)); L=np.zeros(N); R=np.zeros(N); t=np.arange(N)/SR
rng=np.random.default_rng(7)
def env_pad(n):
    a=int(SR*4); r=int(SR*4); e=np.ones(n); e[:a]=np.linspace(0,1,a); e[-r:]=np.linspace(1,0,r); return e
# pads, overlapping (each chord lasts CHORD+4 s so the next fades in under it), wrapped around for a seamless loop
for ci,ch in enumerate(CH):
    st=int(ci*CHORD*SR); n=int((CHORD+4)*SR); tt=np.arange(n)/SR; e=env_pad(n)
    for i,m in enumerate(ch):
        for det in (-6,6):
            f=hz(m)*2**((det+rng.uniform(-2,2))/1200)
            w=np.sin(2*np.pi*f*tt) if i<2 else sg.sawtooth(2*np.pi*f*tt,0.5)
            v=(0.9 if i<2 else 0.45)*e*w*0.06
            pan=-0.35 if det<0 else 0.35
            idx=(st+np.arange(n))%N
            np.add.at(L,idx,v*(1-pan)/2*2); np.add.at(R,idx,v*(1+pan)/2*2)
# gentle lowpass like the pad filter
b,a=sg.butter(2,900/(SR/2)); L=sg.lfilter(b,a,L); R=sg.lfilter(b,a,R)
# soft bell "stars"
for k in range(10):
    st=int(rng.uniform(0,N/SR-1)*SR); m=SCALE[rng.integers(len(SCALE))]; n=int(4.5*SR); tt=np.arange(n)/SR
    f=hz(m); w=np.sin(2*np.pi*f*tt+ (hz(m)*.25/(f*2.01))*np.sin(2*np.pi*f*2.01*tt)); e=np.exp(-tt*1.6)*np.minimum(1,tt/0.02)
    v=w*e*0.05; p=rng.uniform(-.8,.8); idx=(st+np.arange(n))%N
    np.add.at(L,idx,v*(1-p)/2*2); np.add.at(R,idx,v*(1+p)/2*2)
# wind
noise=rng.standard_normal(N); bb,aa=sg.butter(2,[300/(SR/2),560/(SR/2)],'band'); wind=sg.lfilter(bb,aa,noise)*0.02*(0.6+0.4*np.sin(2*np.pi*t/ (N/SR)))
L+=wind; R+=wind
# reverb: circular convolution with a decaying noise impulse so the tail wraps around the loop point
ir_n=int(SR*4); ir=rng.standard_normal((2,ir_n))*np.exp(-np.arange(ir_n)/SR*1.6)[None,:]; ir/=np.abs(ir).sum(axis=1,keepdims=True)/8
def circ(x,h):
    H=np.fft.rfft(np.concatenate([h,np.zeros(N-len(h))])); return np.fft.irfft(np.fft.rfft(x)*H,N)
L2=L*0.55+circ(L,ir[0])*0.45; R2=R*0.55+circ(R,ir[1])*0.45
out=np.stack([L2,R2],1); out/=np.abs(out).max()/0.7
wf.write('ambient.wav',SR,(out*32767).astype(np.int16))
print(N/SR,'s')
