import mido,subprocess,numpy as np,soundfile as sf
from pedalboard import *
SF='/usr/share/sounds/sf3/MuseScore_General_Full.sf3'; SR=48000; B=.5; DUR=18.5
stems={}
def st(name,prog,gain=0,pan=0,rev=.2,drum=False): stems[name]=dict(p=prog,g=gain,pan=pan,rev=rev,d=drum,n=[])
def n(name,beat,pitch,ln=.9,v=80): stems[name]['n'].append((beat*B,pitch,ln*B,v))
def ch(name,beat,ps,ln=.9,v=80):
    for i,p in enumerate(ps): n(name,beat+i*.012,p,ln,v)
st('piano',0,0,-.1,.22); st('cel',8,-2,.3,.35); st('pizz',45,2,.2,.25); st('vln',48,0,-.25,.3); st('vln2',49,-4,.25,.35)
st('spic',44,-3,.1,.3); st('vc',42,0,.3,.25); st('bass',32,2,0,.05); st('ebass',33,1,0,.03); st('brass',61,-4,.15,.25); st('tpt',59,-5,.2,.3)
st('harp',46,0,-.4,.35); st('timp',47,0,0,.3); st('kit',0,0,0,.08,True); st('perc',48,-3,0,.35,True); st('gtr',27,-6,-.5,.15); st('choir',52,-8,0,.4); st('glock',9,-6,.35,.4)
# HOOK "plot twist" : re-fa-la-SOL#-la  (la quarte augmentee = le clin d'oeil), finit retourne en majeur
rng=np.random.default_rng(7)
# 0-4 s : ouverture, a pas de loup sous la narratrice
for i,b in enumerate(np.arange(0,6.6,.5)): n('pizz',b,[38,50,53,57,56,57,50,45,38,50,53,57,56][i%13],.25,60 if i%2 else 70)
for b,p in [(0,74),(.5,77),(1,81),(1.75,80),(2.25,81)]: n('cel',b,p+12,.9,46)
ch('vln',0,[62,65,69],3.4,26); ch('vln',3.5,[61,64,69],3,30); ch('vc',0,[38],3.4,40); ch('vc',3.5,[45],3,42)
ch('pizz',6.6,[45,57,61,64],.25,98); ch('piano',6.6,[33,45],.8,84)
for i in range(10): n('timp',6.75+i*.125,45,.14,int(36+i*7))
for i in range(5): n('spic',6.75+i*.25,[69,73,76,79,81][i],.2,60+i*10)
# 4-9 s : le theme
prog=[([62,65,69],38),([58,62,65],34),([58,62,67],31),([60,65,69],41),([61,64,67,69],45)]
for k,(c,bs) in enumerate(prog):
    b=8+k*2
    ch('piano',b,[bs,bs+12]+c,.6,92)
    for o in (.5,1,1.5): ch('piano',b+o,[x+12 for x in c],.35,74)
    for o,oct in ((0,0),(.5,12),(.75,0),(1,12),(1.5,0),(1.75,12)): n('ebass',b+o,(bs if bs<40 else bs-12)+oct,.28,96)
    for o in np.arange(0,2,.25): ch('spic',b+o,[x+12 for x in c[-2:]],.2,72 if o%.5 else 92)
    ch('vln2',b,[x+12 for x in c],1.9,58)
    for o in (.5,.75,1.5): ch('gtr',b+o,[x+12 for x in c],.12,82)
    for o in (0,.75,1): n('kit',b+o,36,.2,112 if o!=.75 else 84)
    n('kit',b+1,38,.2,104); n('kit',b+1,39,.2,84)
    for o in np.arange(0,2,.25): n('kit',b+o,42,.1,58 if o%.5 else 78)
    for o in (.5,1.5): n('kit',b+o,46,.2,70); n('kit',b+o,54,.2,72)
n('kit',8,49,2,105); n('timp',8,38,1,105)
mel=[(8,74,.5),(8.5,77,.5),(9,81,.75),(9.75,80,.25),(10,81,.95),(11,82,.5),(11.5,81,.5),(12,79,.5),(12.5,77,.5),(13,79,.75),(13.75,78,.25),(14,79,.75),(14.75,81,.25),(15,84,.5),(15.5,82,.5),(16,81,.75),(16.75,80,.25),(17,81,.45),(17.5,76,.3)]
for b,p,l in mel: n('vln',b,p,l,104); n('vln',b,p+12,l,86); n('tpt',b,p-12,l*.8,64)
for i in range(4): n('kit',17+i*.25,[38,45,43,41][i],.2,88+6*i)
# 9-11 s : suspension, un accent par temps, montee
ch('piano',18,[26,38],1.4,100); n('timp',18,38,1.5,96)
for i,b in enumerate((18,19,20,21)): ch('vln',b,[[62,69],[64,70],[65,72],[67,73]][i],1.05,48+i*12); ch('vc',b,[[38],[40],[41],[45]][i],1.05,56+i*9); n('kit',b,36,.3,96+i*6)
for i,(b,p) in enumerate([(18,74),(18.5,77),(19,81),(19.75,80),(20.25,81)]): n('piano',b,p,1,70); n('cel',b,p+12,1,66)
for i in range(32): n('spic',18+i*.125,[69,73][i%2] if i>15 else [62,65][i%2],.11,int(34+i*2.4))
for i in range(16): n('timp',20+i*.125,45,.13,int(40+i*5))
for i,p in enumerate([57,61,64,67,69,73,76,79,81,85,88,91]): n('harp',21+i*.08,p,.8,56+i*3)
# 11-15 s : TITRE, bascule en majeur
def hit(b,c,bs,l,v):
    ch('piano',b,[bs-12,bs]+c,l,v); ch('brass',b,c,l*.85,v-10); ch('vln2',b,[x+12 for x in c],l,v-14); ch('vc',b,[bs,bs+7],l,v-10); n('bass',b,bs if bs<40 else bs-12,l,v); ch('choir',b,[x+12 for x in c],l,v-25)
for h in [(22,[62,66,69],38,1.95,112),(24,[62,67,71],43,.97,102),(25,[61,64,67],45,.97,104),(26,[62,65,70],46,.97,106),(27,[60,64,67],48,.97,108),(28,[62,66,69],38,2.4,114)]: hit(*h)
for b in (22,28): n('timp',b,38,2,118); n('kit',b,49,3,112); n('perc',b,57,3,92)
for b in range(22,28):
    n('kit',b,36,.2,106)
    if b%2: n('kit',b,38,.2,102); n('kit',b,39,.2,80)
n('kit',28,36,.3,116)
for b in np.arange(22,28,.25):
    n('kit',b,42,.1,52 if b%.5 else 72); c=[69,74] if b<24 else [71,74] if b<25 else [69,73] if b<26 else [70,74] if b<27 else [72,76]; ch('spic',b,c,.2,76 if b%.5 else 92)
for b,p,l in [(22,74,.5),(22.5,78,.5),(23,81,.75),(23.75,80,.25),(24,81,.5),(24.5,83,.5),(25,85,.5),(25.5,83,.25),(25.75,85,.25),(26,86,.5),(26.5,85,.25),(26.75,86,.25),(27,88,.75),(27.75,85,.25),(28,86,2)]: n('vln',b,p,l,112); n('vln',b,p+12,l,92); n('tpt',b,p-12,l*.85,78)
# 15-18 s : signature 5 notes puis bouton
for b,p in [(30,86),(30.5,90),(31,93),(31.75,92),(32.25,93)]: n('glock',b,p,1.2,74); n('cel',b,p,1.2,78); n('piano',b,p,1.2,60)
ch('vln',30,[62,66,69],3.4,34); ch('vc',30,[38,45],3.4,44)
ch('pizz',34,[38,50,57,62,66],.4,106); ch('piano',34,[26,38],1.6,90); n('timp',34,38,1,74); n('glock',34,98,1.6,66)
# rendu par pupitres
mix=np.zeros((int(DUR*SR),2)); wet=np.zeros_like(mix)
def render(item):
    name,s=item
    mf=mido.MidiFile(ticks_per_beat=960); tr=mido.MidiTrack(); mf.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo',tempo=1000000))
    c=9 if s['d'] else 0; tr.append(mido.Message('program_change',channel=c,program=s['p']))
    r=np.random.default_rng(len(name)*13+s['p']); ev=[]
    for t0,p,l,v in s['n']:
        t0=max(0,t0+r.normal(0,.004)); v=int(np.clip(v+r.normal(0,3),1,127)); ev+=[(t0,1,p,v),(t0+l,0,p,0)]
    ev.sort(key=lambda e:(e[0],e[1])); last=0
    for t0,on,p,v in ev:
        k=int(t0*960); tr.append(mido.Message('note_on' if on else 'note_off',channel=c,note=int(p),velocity=v,time=k-last)); last=k
    tr.append(mido.MetaMessage('end_of_track',time=960*3))
    mf.save(f'aud/st_{name}.mid'); subprocess.run(['fluidsynth','-ni','-q','-g','.6','-R','0','-C','0','-r',str(SR),'-F',f'aud/st_{name}.wav',SF,f'aud/st_{name}.mid'],check=True,capture_output=True)
    a,_=sf.read(f'aud/st_{name}.wav'); a=a[:len(mix)]; a=np.pad(a,((0,len(mix)-len(a)),(0,0)))*10**(s['g']/20)
    a[:,0]*=min(1,1-s['pan']); a[:,1]*=min(1,1+s['pan']); return name,a
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(4) as ex:
    for name,a in ex.map(render,stems.items()): mix+=a; wet+=a*stems[name]['rev']
w=Pedalboard([HighpassFilter(220),Reverb(room_size=.72,damping=.45,wet_level=1,dry_level=0,width=1)])(wet.T.astype(np.float32),SR).T
m=mix+w*1.3
# silence dramatique avant "sauf la suite" : on coupe net (reverb courte)
t=np.arange(len(m))/SR
g=np.interp(t,[0,17.9,18.4],[1,1,0]); m*=g[:,None]
m=Pedalboard([LowShelfFilter(110,1.5),PeakFilter(2800,-1.5,.8),HighShelfFilter(9000,2),Compressor(-16,2.2,12,140),Gain(3)])(m.T.astype(np.float32),SR).T
sf.write('aud/music18.wav',m/abs(m).max()*.9,SR)
for a in range(0,18): print(a,round(20*np.log10(np.sqrt((m[a*SR:(a+1)*SR]**2).mean())+1e-9),1),end=' | ')
