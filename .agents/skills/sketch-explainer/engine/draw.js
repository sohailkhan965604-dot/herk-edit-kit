// draw.js : ink lines that draw themselves, and word-by-word text. Everything is a pure function of time.
const path=require('path'),{GlobalFonts,createCanvas}=require('@napi-rs/canvas');
const F=path.join(__dirname,'..','library','fonts');
GlobalFonts.registerFromPath(F+'/anton-latin-400-normal.woff2','Ink');
GlobalFonts.registerFromPath(F+'/anton-latin-ext-400-normal.woff2','InkExt');
GlobalFonts.registerFromPath(F+'/khand-devanagari-700-normal.woff2','InkHindi');
GlobalFonts.registerFromPath(F+'/lalezar-arabic-400-normal.woff2','InkUrdu');
const C={bg:'#d1d1d1',skin:'#d1d1d1',ink:'#0c0c0c',red:'#d31c24',grey:'#929292',card:'#ededed',green:'#1f9a3c',yellow:'#f2d35b',orange:'#e9a23b',brown:'#7a4b2c',pink:'#f08fb0',blue:'#3b7dd8',white:'#ffffff'};
const col=c=>C[c]||c;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k;
const ease={io:k=>{k=clamp(k);return k*k*(3-2*k)},out:k=>1-Math.pow(1-clamp(k),3),back:k=>{k=clamp(k);const s=1.7;return 1+(s+1)*Math.pow(k-1,3)+s*Math.pow(k-1,2)},lin:k=>clamp(k)};
// ---- strokes: {p:[[x,y]..], f:fill, s:stroke, w:width factor, z:closed}
const pts=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const line=(a,o={})=>{const q=[];for(let i=0;i<a.length-1;i++){const[x,y]=a[i],[X,Y]=a[i+1],n=Math.max(1,Math.ceil(Math.hypot(X-x,Y-y)/9));for(let j=i?1:0;j<=n;j++)q.push([lerp(x,X,j/n),lerp(y,Y,j/n)])}return{p:q,...o}};
const poly=(a,o={})=>({...line([...a,a[0]]),z:1,...o});
const ell=(x,y,rx,ry=rx,o={})=>{const r=o.rot||0,c=Math.cos(r),s=Math.sin(r),a0=o.a0??-1.2;return{p:pts(Math.max(40,Math.ceil(Math.max(rx,ry)/2.2)),k=>{const a=a0+k*6.2832,u=Math.cos(a)*rx,v=Math.sin(a)*ry;return[x+u*c-v*s,y+u*s+v*c]}),z:1,...o}};
const arc=(x,y,r,a0,a1,o={})=>({p:pts(Math.max(22,Math.ceil(Math.abs(a1-a0)*r/7)),k=>{const a=lerp(a0,a1,k);return[x+Math.cos(a)*r,y+Math.sin(a)*(o.ry||r)]}),...o});
const rr=(x,y,w,h,r=10,o={})=>{r=Math.min(r,w/2,h/2);const q=[],S=(a,b)=>q.push(...line([a,b]).p),K=(cx,cy,a)=>q.push(...arc(cx,cy,r,a,a+1.5708).p);S([x+r,y],[x+w-r,y]);K(x+w-r,y+r,-1.5708);S([x+w,y+r],[x+w,y+h-r]);K(x+w-r,y+h-r,0);S([x+w-r,y+h],[x+r,y+h]);K(x+r,y+h-r,1.5708);S([x,y+h-r],[x,y+r]);K(x+r,y+r,3.1416);return{p:q,z:1,...o}};
const path_=(d,o={})=>{ // M L H V Q C Z, absolute
  const t=d.match(/[MLHVQCZ]|-?\d*\.?\d+/g);let i=0,x=0,y=0,sx=0,sy=0,c='M';const q=[],n=()=>+t[i++],add=(f,m=14)=>{for(let j=1;j<=m;j++)q.push(f(j/m))};
  while(i<t.length){if(/[A-Z]/.test(t[i]))c=t[i++];const a=x,b=y;
    if(c=='M'){x=sx=n();y=sy=n();q.push([x,y]);c='L'}else if(c=='Z'){if(Math.hypot(sx-a,sy-b)>.5)add(k=>[lerp(a,sx,k),lerp(b,sy,k)],6);x=sx;y=sy;o={z:1,...o}}
    else if(c=='L'||c=='H'||c=='V'){if(c!='V')x=n();if(c!='H')y=n();const X=x,Y=y;add(k=>[lerp(a,X,k),lerp(b,Y,k)],Math.max(1,Math.ceil(Math.hypot(X-a,Y-b)/10)))}
    else if(c=='Q'){const u=n(),v=n();x=n();y=n();const X=x,Y=y;add(k=>[(1-k)**2*a+2*k*(1-k)*u+k*k*X,(1-k)**2*b+2*k*(1-k)*v+k*k*Y])}
    else{const u=n(),v=n(),r=n(),s=n();x=n();y=n();const X=x,Y=y;add(k=>[(1-k)**3*a+3*k*(1-k)**2*u+3*k*k*(1-k)*r+k**3*X,(1-k)**3*b+3*k*(1-k)**2*v+3*k*k*(1-k)*s+k**3*Y],18)}}
  return{p:q,...o}};
const LW=5.2; // ink width at 1920 wide
const len=p=>{let s=0;for(let i=1;i<p.length;i++)s+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return s};
// draw a list of strokes, each after the other, up to progress k. seed gives every line its own small hand wobble.
function ink(c,list,k=1,o={}){
  const sc=o.s??1,lw=(o.w??LW),seed=o.seed||1,wob=o.wob??1.3;if(k<=0)return;
  const L=list.map(s=>Math.pow(Math.max(6,(s._l??=len(s.p))),.7)),T=L.reduce((a,b)=>a+b,0);let acc=0;
  c.lineCap='round';c.lineJoin='round';
  list.forEach((s,i)=>{const a=acc/T;acc+=L[i];const q=k>=1?1:clamp((k-a)/(L[i]/T));if(q<=0)return;
    const n=s.p.length,m=q>=1?n:Math.max(2,Math.ceil(n*q)),f1=seed*1.7+i*2.3,f2=seed*3.1+i*1.1;let d=0;
    c.beginPath();for(let j=0;j<m;j++){let[x,y]=s.p[j];x*=sc;y*=sc;if(j)d+=Math.hypot(x-s.p[j-1][0]*sc,y-s.p[j-1][1]*sc);const e=s.z?Math.sin(Math.PI*j/(n-1)):1;
      x+=wob*e*(Math.sin(d/47+f1)*.7+Math.sin(d/19+f2)*.3);y+=wob*e*(Math.cos(d/53+f2)*.7+Math.sin(d/23+f1)*.3);j?c.lineTo(x,y):c.moveTo(x,y)}
    if(s.z&&q>=1)c.closePath();
    if(s.f&&q>=1){c.fillStyle=col(s.f);c.fill()}
    if(s.s!=='none'){c.strokeStyle=col(s.s||o.color||'ink');c.lineWidth=lw*(s.w||1);c.stroke()}});
}
// ---- text. *word* = red, ~word~ = grey, _word_ = struck through
const _m=createCanvas(8,8).getContext('2d'),_mc=new Map();
const font=s=>`${s}px Ink, InkExt, InkHindi, InkUrdu, sans-serif`,RTL=/[\u0600-\u06ff]/;
const measure=(t,s)=>{const k=s+'|'+t;if(!_mc.has(k)){_m.font=font(s);_mc.set(k,_m.measureText(t).width)}return _mc.get(k)};
function layout(txt,size,o={}){ // -> {words:[{t,x,y,w,c,strike}],w,h}
  const lh=size*(o.lh||1.22),sp=size*.235,lines=txt.split('\n').map(l=>{let mode=null;const ws=[];
    for(let t of l.split(' ').filter(Boolean)){let c=mode;for(const[ch,cc]of[['*','red'],['~','grey'],['_','strike']]){if(t[0]===ch){mode=c=cc;t=t.slice(1)}}let end=false;
      for(const ch of'*~_'){const r=t.replace(/[.,!?:;]+$/,'');if(r.endsWith(ch)){t=r.slice(0,-1)+t.slice(r.length);end=true}}if(end)mode=null;ws.push({t,c,w:measure(t,size)})}return ws});
  const W=lines.map(l=>l.reduce((a,b)=>a+b.w,0)+sp*Math.max(0,l.length-1)),w=Math.max(0,...W),out=[];
  lines.forEach((l,i)=>{const al=o.align||'center',x0=al=='left'?0:al=='right'?w-W[i]:(w-W[i])/2,rtl=l.some(q=>RTL.test(q.t));let x=rtl?x0+W[i]:x0;for(const q of l){if(rtl)x-=q.w;out.push({...q,x,y:i*lh+lh/2});x+=rtl?-sp:q.w+sp}});
  return{words:out,w,h:lines.length*lh}}
// every letter gets a thin outline of its own colour: the weight of the reference face
const put=(c,t,x,y,size)=>{c.lineJoin='round';c.strokeStyle=c.fillStyle;c.lineWidth=size*.015;c.strokeText(t,x,y);c.fillText(t,x,y)};
// words appear one by one: times[i] = when word i starts
function words(c,L,x,y,size,t,times,o={}){c.font=font(size);c.textBaseline='alphabetic';c.textAlign='left';
  L.words.forEach((q,i)=>{const k=ease.out((t-times[i])/.2);if(k<=0)return;c.save();c.globalAlpha*=k;const yy=y+q.y+size*.36+(1-k)*size*.28;c.fillStyle=col(q.c=='red'?(o.hot||'red'):q.c=='grey'?'grey':(o.color||'ink'));put(c,q.t,x+q.x,yy,size);
    if(q.c=='strike'){const r=ease.io((t-times[i]-.35)/.25);if(r>0){c.strokeStyle=C.red;c.lineWidth=size*.1;c.beginPath();c.moveTo(x+q.x-6,y+q.y);c.lineTo(x+q.x-6+(q.w+12)*r,y+q.y-3);c.stroke()}}c.restore()})}
module.exports={C,col,clamp,lerp,ease,line,poly,ell,arc,rr,path:path_,ink,layout,words,put,measure,font,LW,createCanvas};
