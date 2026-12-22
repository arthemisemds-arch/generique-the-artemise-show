import mido,subprocess,numpy as np,soundfile as sf
from pedalboard import *
SF='/usr/share/sounds/sf3/MuseScore_General_Full.sf3'; SR=48000; B=.5; DUR=15.5
stems={}
def st(name,prog,gain=0,pan=0,rev=.2,drum=False): stems[name]=dict(p=prog,g=gain,pan=pan,rev=rev,d=drum,n=[])
def n(name,beat,pitch,ln=.9,v=80): stems[name]['n'].append((beat*B,pitch,ln*B,v))
def ch(name,beat,ps,ln=.9,v=80):
    for i,p in enumerate(ps): n(name,beat+i*.012,p,ln,v)
st('piano',0,0,-.1,.22); st('cel',8,-2,.3,.35); st('pizz',45,2,.2,.25); st('vln',48,0,-.25,.3); st('vln2',49,-4,.25,.35)
st('spic',44,-3,.1,.3); st('vc',42,0,.3,.25); st('bass',32,2,0,.05); st('ebass',33,1,0,.03); st('brass',61,-4,.15,.25); st('tpt',59,-5,.2,.3)
st('harp',46,0,-.4,.35); st('timp',47,0,0,.3); st('kit',0,0,0,.08,True); st('perc',48,-3,0,.35,True); st('gtr',27,-6,-.5,.15); st('choir',52,-8,0,.4); st('glock',9,-6,.35,.4)
# HOOK "plot twist" : re-fa-la-SOL#-la  (la quarte augmentee = le clin d'oeil), finit retourne en majeur
D5=74
# 0-3s : mystere
for i,(b,p) in enumerate([(0,74),(.5,77),(1,81),(1.75,80),(2.25,81)]):
    n('piano',b,p,1.3,64+i*3); n('cel',b,p+12,1.2,58)
ch('piano',0,[38,50],3,60); ch('vc',0,[38,45],3,45); ch('vln',0,[62,69,76],3,34)
for b in (.5,1,1.5,2,2.5): n('pizz',b,50 if b%1 else 57,.3,60)
# 1.5s (beat 3) le collier casse
n('spic',3,86,.4,95); n('spic',3,85,.4,80)
rng=np.random.default_rng(7)
t=3.15;gap=.42
while t<5.4:
    n('glock',t,int(rng.choice([86,89,93,92,98])),.5,int(75-14*(t-3))); n('cel',t+.06,int(rng.choice([86,89,93,92,98])),.4,62); gap*=.86; t+=max(gap,.11)
for i,p in enumerate([50,53,56,57,62,65,68,69]): n('pizz',4+i*.25,p,.25,62+i*6); n('spic',4+i*.25,p+12,.22,50+i*8)
for i in range(16): n('timp',4+i*.125,45,.14,int(30+i*5))
# 3-7s : groove (beats 6-14), 1 accord / 2 temps
prog=[([62,65,69],38),([58,62,65],34),([60,65,69],41),([61,64,67,69],45)]
for k,(c,bs) in enumerate(prog):
    b=6+k*2
    ch('piano',b,[bs,bs+12]+c,.6,92)
    for o in (.5,1,1.5): ch('piano',b+o,[x+12 for x in c],.35,74)
    for o,oct in ((0,0),(.5,12),(.75,0),(1,12),(1.5,0),(1.75,12)): n('ebass',b+o,bs-(0 if bs<40 else 12)+oct,.28,96)
    for o in np.arange(0,2,.25): ch('spic',b+o,[x+12 for x in c[-2:]],.2,72 if o%.5 else 92)
    ch('vln2',b,[x+12 for x in c],1.9,58)
    for o in (.5,.75,1.5): ch('gtr',b+o,[x+12 for x in c],.12,80)
    for o in (0,1): n('kit',b+o,36,.2,112)
    n('kit',b+1,38,.2,104); n('kit',b+1,39,.2,80)
    for o in np.arange(0,2,.25): n('kit',b+o,42,.1,58 if o%.5 else 78)
    for o in (.5,1.5): n('kit',b+o,46,.2,70); n('kit',b+o,54,.2,70)
n('kit',6,49,2,105); n('timp',6,38,1,105); n('timp',6,50,.8,80)
mel=[(6,74,.5),(6.5,77,.5),(7,81,.75),(7.75,80,.25),(8,81,.95),(9,82,.5),(9.5,81,.5),(10,79,.5),(10.5,77,.5),(11,81,.75),(11.75,80,.25),(12,81,.75),(12.75,76,.25),(13,79,.5),(13.5,76,.4)]
for b,p,l in mel: n('vln',b,p,l,104); n('vln',b,p+12,l,86); n('tpt',b,p-12+0,l*.8,62)
for i in range(4): n('kit',13+i*.25,[38,45,43,41][i],.2,88+6*i)
# 7-11s : la narratrice (beats 14-22) on se tait presque
n('timp',14,38,1.5,70); ch('piano',14,[31,43],2,62)
for i,b in enumerate(np.arange(14,18.1,.5)): n('pizz',b,[43,50,55,50,45,52,57,52,45][i],.3,52)
ch('vln',14,[58,62,67],2,30); ch('vln',16,[57,61,67],2.4,34); ch('vc',14,[43],2,44); ch('vc',16,[45],2.4,46)
for b,p in ((15,82),(15.5,81),(16.5,79),(17,76)): n('cel',b,p,.8,44)
# beat 18.4 : silence. "Sauf la suite."
gl=[57,59,61,64,66,69,71,73,76,78,81,83,85,88,90,93]
for i,p in enumerate(gl): n('harp',20.7+i*1.3/16,p,.8,46+i*3)
for i in range(12): n('perc',20.8+i*.1,49 if i==11 else 38,.1,20)
for i in range(10): n('timp',20.75+i*.125,45,.13,34+i*6)
ch('vln',20.7,[69,73,79],1.25,58)
# 11s (beat 22) : TITRE — bascule en RE MAJEUR
def hit(b,c,bs,l,v):
    ch('piano',b,[bs-12,bs]+c,l,v); ch('brass',b,c,l*.8,v-10); ch('vln2',b,[x+12 for x in c],l,v-14); ch('vc',b,[bs,bs+7],l,v-10); n('bass',b,bs-0 if bs<40 else bs-12,l,v); ch('choir',b,[x+12 for x in c],l,v-25)
hit(22,[62,66,69],38,1.9,112); hit(24,[62,67,71],43,.95,100); hit(25,[61,64,67],45,.95,102); hit(26,[62,66,69],38,1.8,108)
n('timp',22,38,2,118); n('timp',26,38,1.5,105); n('kit',22,49,3,112); n('kit',22,36,.5,118); n('perc',22,57,3,90); n('kit',26,49,3,88); n('kit',26,36,.4,108)
for i,p in enumerate((38,42)): pass
for b in np.arange(22,26,1): n('kit',b,36,.2,104)
for b in (23,25): n('kit',b,38,.2,100); n('kit',b,39,.2,76)
for b in np.arange(22,26,.25): n('kit',b,42,.1,52 if b%.5 else 72)
for b in np.arange(22,26,.25): ch('spic',b,[69,74] if b<24 else ([71,74] if b<25 else [69,73]),.2,76 if b%.5 else 92)
for b,p,l in [(22,74,.5),(22.5,78,.5),(23,81,.75),(23.75,80,.25),(24,81,.5),(24.5,83,.5),(25,85,.5),(25.5,83,.25),(25.75,85,.25),(26,86,1.8)]:
    n('vln',b,p,l,112); n('vln',b,p+12,l,92); n('tpt',b,p-12,l*.85,76)
# 13-15s : titre d'episode, la signature sonore (5 notes, version majeure) puis le "bouton"
for i,(b,p) in enumerate([(27,86),(27.25,90),(27.5,93),(27.8,92),(28.1,93)]): n('glock',b,p,.9,72); n('cel',b,p,.9,74); n('piano',b,p,.9,58)
ch('pizz',29,[38,50,57,62,66],.4,104); ch('piano',29,[26,38],1.6,88); n('timp',29,38,1,72); n('glock',29.0,98,1.5,64)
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
g=np.interp(t,[0,9.15,9.3,10.25,10.4,15,15.45],[1,1,.12,.12,1,1,0]); m*=g[:,None]
m=Pedalboard([LowShelfFilter(110,1.5),PeakFilter(2800,-1.5,.8),HighShelfFilter(9000,2),Compressor(-16,2.2,12,140),Gain(3)])(m.T.astype(np.float32),SR).T
sf.write('aud/music.wav',m/abs(m).max()*.9,SR)
for a in range(0,15): print(a,round(20*np.log10(np.sqrt((m[a*SR:(a+1)*SR]**2).mean())+1e-9),1),end=' | ')
