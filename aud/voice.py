import sys,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('voice/kokoro.onnx','voice/voices.bin')
L={'A1':"Elle avait tout prévu…",'A2':"Sauf la suite.",'B1':"On lui avait promis un mode d'emploi pour la vingtaine.",'B2':"Elle l'attend toujours.",
'C1':"Tout le monde a ses petits secrets.",'C2':"Artémise, elle… en a fait une émission."}
import librosa
v=k.get_voice_style('ff_siwis')
for n,t in L.items():
  for sp in ([.7,.78]):
    s,sr=k.create(t,voice=v,speed=sp,lang='fr-fr'); s=np.trim_zeros(s)
    idx=np.where(abs(s)>.01)[0]; s=s[max(0,idx[0]-200):idx[-1]+1500]
    sf.write(f'aud/{n}_{int(sp*100)}.wav',s,sr)
    print(n,sp,round(len(s)/sr,2))
