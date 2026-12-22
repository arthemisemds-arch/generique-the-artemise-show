import numpy as np,soundfile as sf,librosa,pyloudnorm as ln,sys
from pedalboard import *
SR=48000; mus,_=sf.read('aud/music.wav'); N=15*SR; mus=mus[:N]
S={'A':[('A1',7.45),('A2',9.42)],'B':[('B1',7.0),('B2',8.28)],'C':[('C1',7.2),('C2',9.3)]}
for k,lines in S.items():
    v=np.zeros(N)
    for f,t in lines:
        y,_=librosa.load(f'aud/{f}_70.wav',sr=SR); y=y/abs(y).max(); y[-1500:]*=np.linspace(1,0,1500); a=int(t*SR); v[a:a+len(y)]+=y; print(k,f,'fin',round(t+len(y)/SR,2))
    b=Pedalboard([HighpassFilter(85),PeakFilter(190,2.5,.8),PeakFilter(3200,1.5,.9),PeakFilter(7200,-3,1.5),HighShelfFilter(10000,2.5),Compressor(-22,3.2,4,90),Gain(4)])(v.astype(np.float32),SR)
    st=np.stack([b,b]); st=st+Pedalboard([HighpassFilter(300),Reverb(room_size=.35,damping=.6,wet_level=.13,dry_level=0,width=.9)])(st,SR)
    env=np.convolve(abs(b),np.ones(4800)/4800,'same'); d=1-.55*np.clip(env/.04,0,1); d=np.convolve(d,np.ones(9600)/9600,'same')
    m=mus*d[:,None]*.8+st.T*.62
    m*=10**((-14-ln.Meter(SR).integrated_loudness(m))/20); m=Pedalboard([Limiter(-3,120)])(m.T.astype(np.float32),SR).T; m*=10**((-14-ln.Meter(SR).integrated_loudness(m))/20)
    vs=slice(int(7.3*SR),int(10.4*SR)); print(k,'LUFS',round(ln.Meter(SR).integrated_loudness(m),1),'pic',round(20*np.log10(abs(m).max()),1),'voix/musique dB',round(20*np.log10(np.sqrt((st.T[vs]**2).mean())*.62/np.sqrt(((mus*d[:,None])[vs]**2).mean())/.8),1))
    sf.write(f'aud/mix_{k}.wav',m,SR); sf.write(f'aud/nar_{k}.wav',m[int(6.8*SR):int(11.05*SR)],SR)
