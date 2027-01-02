#!/usr/bin/env python3
"""sound.py search WORDS.. | get PATH | list : the creator's free CC0 library (Robj1925/free-sfx-library).
Ready names (320 effects with their sync point, 25 tracks) are in library/sounds.json and library/music.json."""
import sys,os,json,csv,io,urllib.request,urllib.parse
H=os.path.dirname(os.path.abspath(__file__))+'/../'; B='https://raw.githubusercontent.com/Robj1925/free-sfx-library/813cc8a0956de622a273504a2d173e1462894e3b/'; C=H+'library/cache/'
def get(path):
    f=C+path
    if not os.path.exists(f):
        os.makedirs(os.path.dirname(f),exist_ok=True)
        try: d=urllib.request.urlopen(B+urllib.parse.quote(path),timeout=60).read()
        except Exception as e: sys.exit(f'!! download failed: {path} ({e}). Tell the creator; do not make a substitute.')
        open(f+'.part','wb').write(d); os.replace(f+'.part',f)
    return f
def effect(name):
    S=json.load(open(H+'library/sounds.json'))
    if name in S: return get(S[name]['path']),S[name]['sync']
    if '/' in name: return get(name),None
    sys.exit(f'no effect called {name}: use a name from library/sounds.json or a path from "sound.py search"')
if __name__=='__main__':
    a=sys.argv[1:] or ['list']
    if a[0]=='get': print(get(a[1]))
    elif a[0]=='search':
        n=0; S=json.load(open(H+'library/sounds.json'))
        for k,v in S.items():
            if all(q.lower() in (k+v['use']).lower() for q in a[1:]): print(f"{k:32} {v['len']:.2f}s  {v['use']}")
        for r in csv.DictReader(open(get('CATALOG.csv'),encoding='utf8')):
            if all(q.lower() in r['path'].lower() for q in a[1:]) and '/sfx-kit/' not in r['path']:
                n+=1
                if n<=30: print(r['path'],r['duration_s']+'s')
    else: print('\n'.join(f"{k:32} {v['use']}" for k,v in json.load(open(H+'library/sounds.json')).items()))
