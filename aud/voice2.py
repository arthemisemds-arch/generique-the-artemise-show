import numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('voice/kokoro.onnx','voice/voices.bin')
for n,t in {'B1':"La vingtaine ?",'B2':"Elle attend toujours le mode d'emploi.",'C1':"Tout le monde a ses secrets.",'C2':"Elle, elle les filme."}.items():
    s,sr=k.create(t,voice='ff_siwis',speed=.72,lang='fr-fr'); i=np.where(abs(s)>.01)[0]; sf.write(f'aud/{n}_70.wav',s[max(0,i[0]-200):i[-1]+1500],sr)
