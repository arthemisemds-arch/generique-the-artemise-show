import sys,librosa
from faster_whisper import WhisperModel
m=WhisperModel('small',compute_type='int8')
for f in sys.argv[1:]:
    y,_=librosa.load(f,sr=16000); print(f,round(len(y)/16000,2),'|',' '.join(s.text for s in m.transcribe(y,language='fr')[0]))
