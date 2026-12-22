import numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('voice/kokoro.onnx','voice/voices.bin')
for n,ts,gap in [('F1',["Tout était parfait.","Puis les invités sont arrivés."],.26),('F2',["Ils avaient promis d'arriver à l'heure.","À Noël, on croit à tout."],.2),('F3',["Ils avaient dit : pas de cadeaux.","Évidemment, tout le monde a menti."],.18)]:
    out=[]
    for t in ts:
        s,sr=k.create(t,voice='ff_siwis',speed=.93 if n=='F1' else .9,lang='fr-fr'); i=np.where(abs(s)>.01)[0]; s=s[max(0,i[0]-200):i[-1]+1200]/abs(s).max(); s[-1200:]*=np.linspace(1,0,1200); out+=[s,np.zeros(int(gap*sr))]
    y=np.concatenate(out[:-1]); sf.write(f'aud/{n}.wav',y,sr); print(n,round(len(y)/sr,2))
