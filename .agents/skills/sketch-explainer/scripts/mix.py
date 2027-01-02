#!/usr/bin/env python3
"""mix.py <project> : voice + library music + library effects, joined to out/picture.mp4 -> <project>/<name>.mp4
Reads out/cues.json (written by render.js). The voice is never cut or moved. Levels are measured against the voice: music 20%, effects 30%."""
import sys,os,json,subprocess as sp,numpy as np,soundfile as sf; from scipy import signal
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import sound
P=sys.argv[1].rstrip('/')+'/'; name=os.path.basename(P[:-1]); SR=48000; Q=json.load(open(P+'out/cues.json')); D=Q['duration']; N=int(D*SR); L=Q['levels']
def load(f): return np.frombuffer(sp.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
vo,_=sf.read(P+'voice.wav'); vo=np.pad(vo,(0,max(0,N-len(vo))))[:N]; w=int(.05*SR)
rms=lambda x:np.sqrt(np.maximum(0,signal.oaconvolve(x**2,np.ones(w)/w,'same'))); rv=rms(vo); V=np.sqrt((rv[rv>.15*rv.max()]**2).mean()); pk=np.percentile(np.abs(vo),99.5)
fx=np.zeros((N+SR*8,2)); plan=[]
for c in Q['cues']:
    f,sy=sound.effect(c['name']); x=load(f); m=np.abs(x).max(1); x=x/m.max(); sy=int(np.argmax(m))/SR if sy is None else sy
    if c.get('len'): n=int(c['len']*SR); x=x[:n].copy(); k=min(len(x),int(.08*SR)); x[-k:]*=np.linspace(1,0,k)[:,None]
    if 'fx' in L: # every effect equally audible: its loudest 50 ms sits L['fx'] dB from the voice, its peak never above the voice's
        k=min(V*10**(L['fx']/20)/rms(x.mean(1)).max(),pk*L.get('fxpeak',1)/np.abs(x).max()); x=x*k/(pk*L.get('sfx',.30)/.7*.7)
    i=int((c['t']-(0 if c.get('from')=='start' else sy))*SR); 
    if i<0: x=x[-i:]; i=0
    fx[i:i+len(x)]+=x[:len(fx)-i]*c.get('g',.7); plan.append((c['t'],c['name'],c.get('why','')))
fx=fx[:N]*pk*L.get('sfx',.30)/.7
mu=np.zeros((N,2)); M=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/../library/music.json'))
for m in Q['music']:
    x=load(sound.get(M[m['file']]['path'] if m['file'] in M else m['file'])); a=int(m['start']*SR); n=min(N,int(m['end']*SR))-a; x=x[int(m.get('from',0)*SR):]; X=int(2*SR)
    while len(x)<n: # loop with a 2 s crossfade
        k=np.linspace(0,1,X)[:,None]; b=load(sound.get(M[m['file']]['path'] if m['file'] in M else m['file'])); x=np.concatenate([x[:-X],x[-X:]*np.cos(k*np.pi/2)+b[:X]*np.sin(k*np.pi/2),b[X:]])
    x=x[:n].copy(); r=rms(x.mean(1)); x*=V*L.get('music',.20)*m.get('g',1)/np.sqrt((r[r>.1*r.max()]**2).mean())
    for z,rev in((m.get('in',1.5),0),(m.get('out',3),1)):
        k=min(n//2,int(z*SR)); e=np.sin(np.linspace(0,1,k)*np.pi/2)[:,None]
        if k and not rev: x[:k]*=e
        elif k: x[-k:]*=e[::-1]
    mu[a:a+n]+=x; plan.append((m['start'],'MUSIC '+m['file'],m.get('why','')))
g=int(.25*SR); act=np.clip(signal.oaconvolve(rv,np.hanning(g)/np.hanning(g).sum(),'same')/(V*.35),0,1); mu*=(1-.35*act)[:,None] # music leans back under words
mx=vo[:,None]+fx+mu; sf.write(P+'out/mix.wav',mx/max(1,np.abs(mx).max()/.99),SR,subtype='PCM_24')
for n,x in(('music',mu),('effects',fx)): sf.write(P+f'out/stem_{n}.wav',np.clip(x,-1,1),SR)
# loudness: one gain for everything, then a gentle limiter
def lufs(f):
    e=sp.run(['ffmpeg','-i',f,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr.split('Summary:')[1]; return float(e.split('I:')[1].split()[0]),float(e.split('Peak:')[1].split()[0])
I,_=lufs(P+'out/mix.wav'); final=P+name+'.mp4'
sp.run(['ffmpeg','-y','-v','error','-i',P+'out/picture.mp4','-i',P+'out/mix.wav','-map','0:v','-map','1:a','-c:v','copy','-af',f'volume={L.get("lufs",-15)-I:.2f}dB,alimiter=limit=0.74:level=false:attack=3:release=60','-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart','-t',str(D),final],check=True)
I,pkdb=lufs(final); A=load(final).mean(1)[:N]; k=min(len(A),N,SR*120); q=signal.correlate(A[:k],vo[:k],'full',method='fft'); lag=(int(np.argmax(q))-k+1)/SR*1000
v=float(sp.run(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=duration','-of','csv=p=0',final],capture_output=True,text=True).stdout.strip().strip(','))
print('\n'.join(f'{t:7.2f}  {n:34} {y}' for t,n,y in sorted(plan)))
print(f'{final}: picture {v:.2f} s / voice {D:.2f} s, {I} LUFS, peak {pkdb} dB, voice moved {lag:.1f} ms'); ok=abs(v-D)<.05 and abs(lag)<25 and pkdb<-.5; print('ready' if ok else '!! NOT ready: check the numbers above')
