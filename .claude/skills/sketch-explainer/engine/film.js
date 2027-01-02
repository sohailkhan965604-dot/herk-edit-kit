// film.js : loads a project, resolves every time against the voice, and paints frame t.
const fs=require('fs'),path=require('path'),D=require('./draw'),K=require('./scene');const{clamp,lerp,ease}=D;
const norm=s=>s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu,'');
const OUT=.2,LEAD=.12;
function load(dir){
  const T=JSON.parse(fs.readFileSync(path.join(dir,'timings.json'))),W=T.words.map(w=>({...w,n:norm(w.w)})),dur=T.duration;
  const env=fs.existsSync(path.join(dir,'env.json'))?JSON.parse(fs.readFileSync(path.join(dir,'env.json'))):[];
  const find=(s,a,b)=>{const q=s.split(/\s+/).map(norm).filter(Boolean);for(let i=0;i<W.length;i++)if(W[i].s>=a-.02&&W[i].s<b&&q.every((v,j)=>W[i+j]&&W[i+j].n===v))return W[i].s;return null};
  const S=require(path.resolve(dir,'story.js'))(K),sc=S.scenes;let prev=-1;
  sc.forEach((s,i)=>{let f=s.from;if(typeof f=='string'){const v=find(f,prev+.05,1e9);if(v==null)throw Error(`scene ${i+1}: "${f}" is not in the voice after ${prev.toFixed(1)}s. Next words: ${W.filter(w=>w.s>prev).slice(0,14).map(w=>w.w).join(' ')}`);prev=v;f=Math.max(0,v-LEAD)}else prev=f;s.t0=i?f:0;s.i=i});
  sc.forEach((s,i)=>s.t1=sc[i+1]?sc[i+1].t0:dur);const cues=[];
  for(const s of sc){const at=v=>{if(v==null)return s.t0;if(typeof v=='number')return s.t0+v;if(typeof v=='object')return(v.t??at(v.of))+(v.after||0);const r=find(v,s.t0-.05,s.t1);if(r==null)throw Error(`scene ${s.i+1} (${s.t0.toFixed(1)}-${s.t1.toFixed(1)}s): "${v}" is not said here. Said: ${W.filter(w=>w.s>=s.t0-.05&&w.s<s.t1).map(w=>w.w).join(' ')}`);return Math.max(s.t0,r-.06)};
    const x=s.x={at,near:(w,a,b)=>{const n=norm(w);if(!n)return null;const h=W.find(q=>q.s>=a&&q.s<Math.min(b,s.t1)&&q.n===n);return h?h.s-.04:null},env:t=>env[Math.round(t*30)]||0};
    for(const e of s.els){e.t0=at(e.at);e.t1=e.out!=null?at(e.out):null;e.M=(e.move||[]).map(m=>({...m,at:at(m.at)}));e.start(x);
      if(e.sfx){const o=typeof e.sfx=='string'?{name:e.sfx}:e.sfx;cues.push({t:+(e.t0+(o.dt??(e.in=='pop'?.1:0))).toFixed(3),...o,why:o.why||`${e.kind} ${typeof e.s=="string"?e.s:e.n||""}`.trim(),scene:s.i+1})}}
    for(const o of s.sfx||[])cues.push({...o,t:at(o.at)+(o.dt||0),scene:s.i+1});
    if(Array.isArray(s.cam))s.cam=s.cam.map(q=>({x:960,y:540,z:1,...q,at:at(q.at)}))}
  const col=S.colors||{};Object.assign(D.C,col,{skin:col.skin||col.bg||D.C.skin}); // e.g. colors:{bg:'#8cc4f2',skin:'#f4f4f4'}
  const mus=(S.music||[]).map(m=>{const r=v=>typeof v=='string'?find(v,0,1e9):v;return{...m,start:r(m.start)??0,end:r(m.end)??dur}});
  return{dir,dur,scenes:sc,cues:cues.sort((a,b)=>a.t-b.t),music:mus,levels:S.levels||{},W}}
function cam(s,t){const k=clamp((t-s.t0)/(s.t1-s.t0));if(Array.isArray(s.cam)){const a=s.cam;if(t<=a[0].at)return a[0];for(let i=1;i<a.length;i++){const p=a[i-1],q=a[i],d=q.dur||.7;if(t<q.at)return p;if(t<q.at+d){const e=ease.io((t-q.at)/d);return{x:lerp(p.x,q.x,e),y:lerp(p.y,q.y,e),z:lerp(p.z,q.z,e)}}}return a[a.length-1]}
  return{push:{x:960,y:540,z:1+.035*k},pull:{x:960,y:540,z:1.035-.035*k},left:{x:975-30*k,y:540,z:1.02},right:{x:945+30*k,y:540,z:1.02},still:{x:960,y:540,z:1}}[s.cam]||{x:960,y:540,z:1}}
function paint(c,F,t,sc=1){c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.fillStyle=D.C.bg;c.fillRect(0,0,1920*sc,1080*sc);
  const s=F.scenes.find(s=>t>=s.t0&&t<s.t1)||F.scenes[F.scenes.length-1];c.setTransform(sc,0,0,sc,0,0);const q=cam(s,t),last=s.i==F.scenes.length-1;c.translate(960,540);c.scale(q.z,q.z);c.translate(-q.x,-q.y);
  const k=last&&s.hold!==false?0:clamp((t-(s.t1-OUT))/OUT);if(k>0){const e=k*k;if(s.out=='left')c.translate(-2100*e,0);else if(s.out=='right')c.translate(2100*e,0);else if(s.out=='up')c.translate(0,-1250*e);else if(s.out=='zoom'){c.translate(960,540);c.scale(1+e*1.2,1+e*1.2);c.translate(-960,-540);c.globalAlpha=1-e}else if(s.out!='cut')c.globalAlpha=1-k}
  for(const e of s.els){if(t<e.t0||(e.t1!=null&&t>e.t1+.2))continue;c.save();if(e.t1!=null&&t>e.t1)c.globalAlpha*=1-clamp((t-e.t1)/.2);
    let x=e.x,y=e.y,z=1,r=e.rot||0;for(const m of e.M)if(t>=m.at){const k=(m.lin?ease.lin:ease.io)((t-m.at)/(m.dur||.5));x=lerp(x,m.x??x,k);y=lerp(y,m.y??y,k);z=lerp(z,m.s??z,k);r=lerp(r,m.rot??r,k)}
    if(e.alpha!=null)c.globalAlpha*=e.alpha;c.translate(x,y);const a=t-e.t0;if(e.in=='pop'){const k=ease.back(a/.28);c.scale(Math.max(.01,lerp(.2,1,k)),Math.max(.01,lerp(.2,1,k)));c.globalAlpha*=clamp(a/.08)}else if(e.in=='left'||e.in=='right'||e.in=='up'||e.in=='down'){const k=1-ease.out(a/.4),v={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[e.in];c.translate(v[0]*1900*k,v[1]*1100*k)}
    if(z!=1)c.scale(z,z);if(e.shake){const[q,d]=[e.shake===true?6:e.shake,t*31];c.translate(Math.sin(d)*q,Math.cos(d*1.3)*q*.6)}
    if(e.sway!==false&&['badge','card','screen','icon','bubble'].includes(e.kind))r+=Math.sin(t*1.6+e.seed)*.01;if(e.swing)r+=Math.sin(t*3+e.seed)*e.swing;if(e.float)c.translate(Math.sin(t*1.1+e.seed)*e.float*.6,Math.sin(t*1.7+e.seed*2)*e.float);if(r)c.rotate(r);e.draw(c,t,s.x);c.restore()}}
module.exports={load,paint};
