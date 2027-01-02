#!/usr/bin/env python3
"""align.py <project> <voice file> [lang=hi] : when is every word of script.txt spoken?
Copies the voice (timing untouched) to voice.wav, finds the pauses, transcribes, matches the result to <project>/script.txt by sound
(so a Roman script matches a Hindi or Urdu transcript) and writes timings.json + env.json. Without script.txt the transcript is used."""
import sys,os,json,re,subprocess as sp,unicodedata as ud,numpy as np,soundfile as sf,sherpa_onnx
from concurrent.futures import ThreadPoolExecutor
P=sys.argv[1].rstrip('/')+'/'; lang=sys.argv[3] if len(sys.argv)>3 else 'hi'; os.makedirs(P,exist_ok=True)
sp.run(['ffmpeg','-y','-v','error','-i',sys.argv[2],'-ac','1','-ar','48000',P+'voice.wav'],check=True); y,sr=sf.read(P+'voice.wav',dtype='float32')
z=np.frombuffer(sp.run(['ffmpeg','-v','error','-i',P+'voice.wav','-ar','16000','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
# 1. phrases between pauses
w=int(.01*sr); r=np.sqrt((y[:len(y)//w*w].reshape(-1,w)**2).mean(1)); r=np.convolve(r,np.ones(3)/3,'same'); on=r>max(.003,np.percentile(r,90)*.07); seg=[];s=None;gap=0
for i,v in enumerate(np.append(on,[False]*30)):
    if v: s=i if s is None else s; gap=0
    elif s is not None:
        gap+=1
        if gap>=14: seg.append([s*.01,(i-gap+1)*.01]); s=None
seg=[q for q in seg if q[1]-q[0]>.07]
# 2. transcribe in chunks, cut in the longest pauses. Hindi and Urdu need more tokens a second, so their chunks are shorter
CH=24 if lang=='en' else 12; ch=[];i=0
while i<len(seg):
    j=i
    while j+1<len(seg) and seg[j+1][1]-seg[i][0]<CH: j+=1
    if j+1<len(seg): j=max(range(i+(j-i)//2,j+1),key=lambda k:seg[k+1][0]-seg[k][1])
    ch.append((i,j)); i=j+1
d=os.environ.get('POV_MODELS',os.path.expanduser('~/pov-models'))+'/sherpa-onnx-whisper-small/small-'
n=os.cpu_count() or 2; R=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=d+'encoder.int8.onnx',decoder=d+'decoder.int8.onnx',tokens=d+'tokens.txt',language=lang,num_threads=2,tail_paddings=500)
def hear(c):
    st=R.create_stream()
    try: st.set_option('max_tokens_per_second','25')
    except Exception: pass
    st.accept_waveform(16000,z[int(max(0,seg[c[0]][0]-.1)*16000):int((seg[c[1]][1]+.15)*16000)]); R.decode_stream(st); return st.result.text.strip()
with ThreadPoolExecutor(max(1,n//2)) as ex: heard=list(ex.map(hear,ch))
# 3. sound skeleton: consonant classes shared by Roman, Devanagari and Arabic script
G={'k':'kqcgKGक ख ग घ क़ ख़ ग़ ک ك گ خ غ ق','c':'jCच छ ज झ چ ج','t':'tdTDट ठ ड ढ त थ द ध ड़ ढ़ ت ٹ د ڈ ط ض ڑ ث','n':'nNन ण ञ ङ ं ँ ن ں','p':'pbfPBFप फ ब भ फ़ پ ب ف','m':'mम م','r':'rर ر','l':'lल ل','s':'szxSश ष स ज़ س ش ص ز ذ ظ ژ','v':'vwव و','y':'yय ی ي ے ئ','h':'hह ہ ه ھ ح'}
MAP={c:k for k,v in G.items() for c in ud.normalize('NFD',v) if c!=' ' and not('़'==c)}
def skel(t):
    t=ud.normalize('NFD',t.lower()); t=re.sub('sh|ch',lambda m:'s' if m[0]=='sh' else 'j',t); o=[MAP[c] for c in t if c in MAP]; return [c for i,c in enumerate(o) if not(i and o[i-1]==c) and c not in 'hy']
script=open(P+'script.txt',encoding='utf8').read() if os.path.exists(P+'script.txt') else ' '.join(heard)
script=re.sub(r'^\s*(#.*|\[.*\])\s*$','',script,flags=re.M); W=[q for q in script.split() if re.search(r'\w',q)]
if not W: sys.exit('no words')
a=[];ai=[]
for i,q in enumerate(W):
    for c in skel(q): a.append(c);ai.append(i)
b=[];bi=[]
for i,q in enumerate(heard):
    for c in skel(q): b.append(c);bi.append(i)
cls='kctnpmrlsv'; A=np.array([cls.index(c) for c in a]);B=np.array([cls.index(c) for c in b]); m=len(B); H=-np.arange(m+1)*1.; tr=np.zeros((len(A)+1,m+1),np.uint8); tr[0]=2
for i in range(len(A)):
    dg=H[:-1]+np.where(B==A[i],2.,-1.); up=H-1.; u=up.copy(); k=np.ones(m+1,np.uint8); g=dg>=u[1:]; u[1:][g]=dg[g]; k[1:][g]=0
    e=np.maximum.accumulate(u+np.arange(m+1))-np.arange(m+1); k[e>u+1e-9]=2; tr[i+1]=k; H=e
i,j=len(A),m; votes=[[] for _ in W]; hit=0
while i>0 and j>0:
    k=tr[i,j]
    if k==0: 
        if A[i-1]==B[j-1]: votes[ai[i-1]].append(bi[j-1]); hit+=1
        i-=1;j-=1
    elif k==1: i-=1
    else: j-=1
# 4. word -> chunk (kept in order), then words -> phrases inside the chunk so that sentence ends meet pauses
cw=[int(np.median(v)) if v else None for v in votes]; last=0
for i,v in enumerate(cw): cw[i]=last=max(last,v) if v is not None else last
def wt(q): return 1.2+len(re.findall(r'[^\W_]',q))+(3 if re.search(r'\d',q) else 0)
out=[None]*len(W)
for c,(p0,p1) in enumerate(ch):
    ids=[i for i,v in enumerate(cw) if v==c]
    if not ids: continue
    S=seg[p0:p1+1]; g=np.array([wt(W[i]) for i in ids]); cs=np.append(0,np.cumsum(g)); rate=sum(e-s for s,e in S)/cs[-1]; n=len(ids); best=np.full((len(S)+1,n+1),1e9); bk=np.zeros((len(S)+1,n+1),int); best[0,0]=0
    for k,(s,e) in enumerate(S):
        for q in range(n+1):
            for o in range(max(0,q-60),q+1):
                if best[k,o]>=1e9: continue
                x=(cs[q]-cs[o])*rate-(e-s); cost=best[k,o]+x*x/(.12+.12*(e-s))
                if k+1<len(S) and 0<q<n: pz=S[k+1][0]-e; pu=bool(re.search(r'[.,!?:;।۔،؟…-]["\')]*$',W[ids[q-1]])); cost+=-.5*min(pz,.6) if pu else .7*min(pz,.6)
                if q==o: cost+=.3
                if cost<best[k+1,q]: best[k+1,q]=cost; bk[k+1,q]=o
    q=n
    for k in range(len(S),0,-1):
        o=bk[k,q]; s,e=S[k-1]
        if q>o:
            t=s+(cs[o:q+1]-cs[o])/(cs[q]-cs[o])*(e-s)
            for j in range(o,q): out[ids[j]]=(t[j-o],t[j-o+1])
        q=o
T=[dict(w=q,s=round(float(o[0]),2),e=round(float(o[1]),2)) for q,o in zip(W,out) if o]; D=np.ceil(len(y)/sr*30)/30
json.dump(dict(duration=float(D),phrases=[dict(start=round(seg[i][0],2),end=round(seg[j][1],2),heard=h) for (i,j),h in zip(ch,heard)],words=T),open(P+'timings.json','w'),ensure_ascii=False,indent=0)
f=sr/30; e=np.array([np.sqrt((y[int(i*f):int((i+1)*f)]**2).mean()) if int(i*f)<len(y) else 0 for i in range(int(round(D*30))+2)]); json.dump([round(float(min(1,(v/max(1e-6,np.percentile(e,85)))**.8)),2) for v in e],open(P+'env.json','w'))
q=hit/max(1,len(A)); print(f'{D:.1f} s, {len(T)}/{len(W)} words, {len(W)/D*60:.0f} words a minute, match {q:.0%}')
if q<.55: print('!! weak match: wrong language code, or the voice does not follow the script. Compare "heard" in timings.json')
line=[]
for i,t in enumerate(T):
    line.append(f"{t['w']}@{t['s']:.1f}")
    if re.search(r'[.!?।۔؟]$',t['w']) or i==len(T)-1: print(' '.join(line)); line=[]
