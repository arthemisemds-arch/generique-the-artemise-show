import numpy as np,soundfile as sf,librosa,pyloudnorm as ln
from pedalboard import *
SR=48000;N=18*SR;mus=sf.read('aud/music18.wav')[0][:N];r=np.random.default_rng(3)
def shutter(g=1):
    n=int(.22*SR);t=np.arange(n)/SR;y=np.zeros(n)
    for a,d,k in((0,.006,1),(.045,.012,.7)):
        q=np.clip(t-a,0,None);y+=(t>=a)*r.normal(0,1,n)*np.exp(-q/d)*k
    y+=.12*np.sin(2*np.pi*(2500*t+9000*t*t))*np.exp(-t/.05); return Pedalboard([HighpassFilter(900),LowpassFilter(9500)])(y.astype(np.float32),SR)*g
def lamp(g=1):
    n=int(.5*SR);t=np.arange(n)/SR;y=np.sin(2*np.pi*(70*t+18*np.exp(-t*30)))*np.exp(-t/.09)+.5*r.normal(0,1,n)*np.exp(-t/.008); return Pedalboard([LowpassFilter(3500)])(y.astype(np.float32),SR)*g
def pearl(f,g):
    n=int(.12*SR);t=np.arange(n)/SR;return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*2.7*t))*np.exp(-t/.013)*g
def sfx(d):
    y=np.zeros(N)
    def p(t,s): a=int(t*SR);e=min(N,a+len(s));y[a:e]+=s[:e-a]
    if d=='A':
        for t in(6,6.5):p(t,shutter(.16))
        for b,m in((3.35,12),(10.05,16)):
            t=b;g=.13
            for i in range(m):p(t,pearl(r.uniform(2300,4300),.16*.93**i));g*=.88;t+=max(g,.03)
        p(11.3,pearl(2900,.25))
    else:
        for t in(3.3,4,5,5.75,6.5,8.42):p(t,shutter(.2))
        for t in(9,9.5,10,10.5,11):p(t,lamp(.4))
        for t in(9.6,10.05,11.7,12.5,13.4,14.4):p(t,shutter(.06))
        p(14.88,lamp(.3))
    return y
def voix(f,t0=.12):
    v=np.zeros(N);y,_=librosa.load(f'aud/{f}.wav',sr=SR);a=int(t0*SR);v[a:a+len(y)]+=y/abs(y).max();print(f,'fin',round(t0+len(y)/SR,2))
    b=Pedalboard([HighpassFilter(85),PeakFilter(190,2.5,.8),PeakFilter(3200,1.5,.9),PeakFilter(7200,-3,1.5),HighShelfFilter(10000,2.5),Compressor(-22,3.2,4,90),Gain(4)])(v.astype(np.float32),SR);s=np.stack([b,b]);return s+Pedalboard([HighpassFilter(300),Reverb(room_size=.35,damping=.6,wet_level=.13,dry_level=0,width=.9)])(s,SR)
def out(name,d,f):
    s=voix(f) if f else np.zeros((2,N)); m=mus*.8+s.T*.6+sfx(d)[:,None]
    m*=10**((-14-ln.Meter(SR).integrated_loudness(m))/20);m=Pedalboard([Limiter(-3,120)])(m.T.astype(np.float32),SR).T;m*=10**((-14-ln.Meter(SR).integrated_loudness(m))/20)
    print(name,round(ln.Meter(SR).integrated_loudness(m),1),'LUFS pic',round(20*np.log10(abs(m).max()),1));sf.write(f'aud/{name}.wav',m,SR)
out('dA','A','F1');out('dB','B','F1');out('p2','B','F2');out('p3','B','F3');out('musique','A',None)
