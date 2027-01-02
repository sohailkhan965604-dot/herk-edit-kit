// people.js : the stick-figure cast. Units: 1 = body height, origin = middle of the head's top edge, y down.
const D=require('./draw'),{line,ell,arc,path,poly,lerp,ease,clamp}=D;
// arm points: [elbow x,y, hand x,y] for the viewer's left and right arm. Both start at the shoulder (0,.29)
const POSES={
 stand:{l:[-.1,.42,-.092,.585],r:[.1,.42,.092,.585]},
 point:{l:[-.105,.42,-.03,.57],r:[.135,.385,.3,.385]},
 pointup:{l:[-.105,.42,-.03,.57],r:[.14,.34,.24,.17]},
 wave:{l:[-.105,.42,-.03,.57],r:[.13,.34,.17,.13],wave:1},
 up:{l:[-.14,.3,-.2,.09],r:[.14,.3,.2,.09],wide:1,bounce:1},
 shrug:{l:[-.13,.42,-.28,.335],r:[.13,.42,.28,.335]},
 think:{l:[-.085,.435,.075,.46],r:[.1,.43,.045,.262]},
 listen:{l:[-.1,.42,-.092,.585],r:[.155,.35,.128,.15]},
 panic:{l:[-.2,.27,-.125,.13],r:[.2,.27,.125,.13]},
 hips:{l:[-.135,.42,-.03,.56],r:[.135,.42,.03,.56]},
 crossed:{l:[-.12,.395,.085,.375],r:[.12,.395,-.085,.395]},
 hold:{l:[-.05,.43,.13,.425],r:[.045,.435,.19,.42]},
 give:{l:[-.105,.42,-.03,.57],r:[.1,.43,.25,.37]},
 phone:{l:[-.1,.42,-.092,.585],r:[.09,.43,.135,.31]},
 lift:{l:[-.16,.2,-.13,-.03],r:[.16,.2,.13,-.03],wide:1},
 type:{l:[.06,.43,.24,.43],r:[.09,.42,.27,.415]},
 read:{l:[-.04,.43,.1,.39],r:[.1,.43,.16,.37]},
 sad:{l:[-.065,.43,-.05,.6],r:[.065,.43,.05,.6],droop:1},
 clap:{l:[-.11,.4,-.005,.36],r:[.11,.4,.025,.36],clap:1},
 salute:{l:[-.1,.42,-.092,.585],r:[.17,.27,.085,.085]},
};
// mouth, brows, eyes
const FACES={happy:['smile','up','dot'],grin:['grin','up','dot'],laugh:['open','up','arc'],neutral:['flat','flat','dot'],sad:['frown','sad','dot'],worried:['zig','sad','dot'],shocked:['o','high','wide'],angry:['frown','mad','dot'],smug:['smirk','one','half'],sleepy:['flat','flat','half'],wow:['open','high','wide'],cry:['frown','sad','tear'],love:['grin','up','heart']};
const R=.118,HY=.142; // head radius, head centre
function hair(k,front){const r=R,y=HY;
 const H={
 tuft:[path(`M-.02 ${y-r} Q.02 ${y-r-.045} .07 ${y-r-.04}`),path(`M-.045 ${y-r+.01} Q-.01 ${y-r-.03} .045 ${y-r-.022}`),path(`M-.055 ${y-r+.014} Q-.03 ${y-r-.01} .012 ${y-r-.012}`)],
 spiky:[-.075,-.045,-.015,.015,.045,.075].map(x=>line([[x,y-Math.sqrt(r*r-x*x)],[x*1.35,y-Math.sqrt(r*r-x*x)-.034]])),
 bald:[],
 long:[path(`M-.125 ${y-.055} Q-.1 ${y-r-.03} 0 ${y-r-.035} Q.1 ${y-r-.03} .125 ${y-.055} Q.17 ${y+.03} .165 ${y+.12} Q.155 ${y+.19} .12 ${y+.165} Q.085 ${y+.13} .1 ${y+.07} Q.13 ${y-.01} .088 ${y-.062} Q.02 ${y-.105} -.088 ${y-.062} Q-.13 ${y-.01} -.1 ${y+.07} Q-.085 ${y+.13} -.12 ${y+.165} Q-.155 ${y+.19} -.165 ${y+.12} Q-.17 ${y+.03} -.125 ${y-.055} Z`,{f:'ink'})],
 bun:[ell(.085,y-r-.015,.045,.045,{f:'ink'}),path(`M-.118 ${y-.02} Q-.11 ${y-r-.02} 0 ${y-r-.02} Q.11 ${y-r-.02} .118 ${y-.02} Q.07 ${y-.085} -.02 ${y-.07} Q-.08 ${y-.06} -.118 ${y-.02} Z`,{f:'ink'})],
 curly:[-2.95,-2.6,-2.2,-1.8,-1.4,-1,-.6,-.2].map(a=>ell(Math.cos(a)*r*.98,y+Math.sin(a)*r*.98,.031,.031,{f:'ink'})),
 short:[path(`M-.12 ${y-.005} Q-.125 ${y-r-.025} 0 ${y-r-.028} Q.125 ${y-r-.025} .12 ${y-.005} Q.1 ${y-.06} .06 ${y-.075} Q0 ${y-.06} -.06 ${y-.075} Q-.1 ${y-.06} -.12 ${y-.005} Z`,{f:'ink'})],
 scarf:[path(`M-.1 ${y+.075} Q-.16 ${y-.03} -.1 ${y-.1} Q0 ${y-.19} .1 ${y-.1} Q.16 ${y-.03} .1 ${y+.075} Q.15 ${y+.16} .12 ${y+.2} Q0 ${y+.25} -.12 ${y+.2} Q-.15 ${y+.16} -.1 ${y+.075} Z`,{f:'red'}),ell(0,y+.012,.093,.1,{f:'skin'})],
 old:[arc(-R,y+.01,.03,1.6,5.2,{s:'grey'}),arc(R,y+.01,.03,-2.1,1.5,{s:'grey'})]};
 return H[k]||H.tuft}
function wear(k){const y=HY,r=R;return({
 tie:[poly([[-.016,.285],[.016,.285],[.01,.31],[-.01,.31]],{f:'ink'}),poly([[-.009,.31],[.009,.31],[.024,.44],[0,.475],[-.02,.44]],{f:'ink'})],
 headphones:[arc(0,y,r+.014,-3.3,.16,{w:1.7}),ell(-r-.008,y+.02,.022,.036,{f:'grey'}),ell(r+.008,y+.02,.022,.036,{f:'grey'})],
 chef:[path(`M-.08 ${y-r+.02} L-.085 ${y-r-.04} Q-.15 ${y-r-.07} -.1 ${y-r-.11} Q-.07 ${y-r-.15} 0 ${y-r-.13} Q.07 ${y-r-.15} .1 ${y-r-.11} Q.15 ${y-r-.07} .085 ${y-r-.04} L.08 ${y-r+.02} Z`,{f:'card'})],
 glasses:[ell(-.04,y-.015,.032,.03),ell(.04,y-.015,.032,.03),line([[-.008,y-.015],[.008,y-.015]])],
 crown:[poly([[-.08,y-r+.02],[-.095,y-r-.075],[-.045,y-r-.03],[0,y-r-.09],[.045,y-r-.03],[.095,y-r-.075],[.08,y-r+.02]],{f:'yellow'})],
 cap:[path(`M-.115 ${y-.055} Q-.1 ${y-r-.04} 0 ${y-r-.04} Q.1 ${y-r-.04} .115 ${y-.055} Z`,{f:'red'}),line([[.1,y-.055],[.2,y-.045]],{w:2})],
 cape:[path(`M0 .29 Q-.1 .3 -.2 .62 Q-.1 .58 -.02 .6 Z`,{f:'red'})],
 beard:[path(`M-.1 ${y+.05} Q-.09 ${y+.17} 0 ${y+.18} Q.09 ${y+.17} .1 ${y+.05} Q.05 ${y+.085} .035 ${y+.03} L-.035 ${y+.03} Q-.05 ${y+.085} -.1 ${y+.05} Z`,{f:'ink'})],
 backpack:[path('M-.02 .31 L-.1 .32 Q-.13 .33 -.13 .38 L-.13 .5 L-.02 .5 Z',{f:'red'})],
 dupatta:[path('M-.02 .29 Q-.09 .36 -.05 .56 L.0 .55 Q-.03 .4 .02 .3 Z',{f:'red'})]}[k]||[])}
function face(c,f,H,t,seed,talk,gaze){const[m,b,e]=FACES[f]||FACES.happy,y=HY,g=gaze||0,lw=H*.0095,o={s:H,w:lw,wob:.4,seed};const X=x=>x+g*.02;
 const blink=((t+seed*1.37)%3.4)<.12;
 for(const s of[-1,1]){const x=X(s*.04),yy=y-.022;
  if(blink&&e!='arc')D.ink(c,[line([[x-.018,yy],[x+.018,yy]])],1,o);
  else if(e=='arc')D.ink(c,[arc(x,yy+.008,.018,Math.PI,2*Math.PI)],1,o);
  else if(e=='wide')D.ink(c,[ell(x,yy,.026,.03,{f:'white'}),ell(x,yy,.007,.008,{f:'ink'})],1,o);
  else if(e=='half')D.ink(c,[line([[x-.02,yy-.006],[x+.02,yy-.006]]),arc(x,yy-.004,.013,.1,3,{f:'ink'})],1,o);
  else if(e=='heart')D.ink(c,[path(`M${x} ${yy+.022} Q${x-.045} ${yy-.012} ${x-.016} ${yy-.022} Q${x} ${yy-.022} ${x} ${yy-.008} Q${x} ${yy-.022} ${x+.016} ${yy-.022} Q${x+.045} ${yy-.012} ${x} ${yy+.022} Z`,{f:'red',s:'red'})],1,o);
  else{D.ink(c,[ell(x+g*.004,yy,.0135,.02,{f:'ink',s:'none'})],1,o);if(e=='tear'){const d=(t*.7+seed+s*.25+9)%1;D.ink(c,[ell(x+s*.008,yy+.035+d*.06,.007,.011,{f:'blue',s:'none'})],1,o)}}
  const by=y-.064+(b=='high'?-.014:0),p={up:[[-.02,.006],[0,-.004],[.02,.006]],high:[[-.02,.006],[0,-.006],[.02,.006]],flat:[[-.018,0],[.018,0]],sad:[[-.02*s,-.008],[.02*s,.006]],mad:[[-.022*s,.012],[.022*s,-.006]],one:s>0?[[-.02,-.008],[0,-.018],[.02,-.008]]:[[-.018,0],[.018,0]]}[b];
  D.ink(c,[line(p.map(([a,q])=>[x+a,by+q]))],1,o)}
 const my=y+.05,x=X(0);let M=m;if(talk>.18&&!['o'].includes(m))M='talk';
 const mouth={smile:()=>[path(`M${x-.036} ${my-.008} Q${x} ${my+.038} ${x+.036} ${my-.008}`)],grin:()=>[path(`M${x-.042} ${my-.01} Q${x} ${my-.002} ${x+.042} ${my-.01} Q${x+.03} ${my+.036} ${x} ${my+.036} Q${x-.03} ${my+.036} ${x-.042} ${my-.01} Z`,{f:'white'})],open:()=>[path(`M${x-.042} ${my-.014} Q${x} ${my-.002} ${x+.042} ${my-.014} Q${x+.034} ${my+.046} ${x} ${my+.046} Q${x-.034} ${my+.046} ${x-.042} ${my-.014} Z`,{f:'ink'})],flat:()=>[line([[x-.024,my],[x+.024,my]])],frown:()=>[path(`M${x-.033} ${my+.02} Q${x} ${my-.022} ${x+.033} ${my+.02}`)],zig:()=>[line([[x-.038,my+.006],[x-.019,my-.008],[x,my+.006],[x+.019,my-.008],[x+.038,my+.006]])],smirk:()=>[path(`M${x-.026} ${my+.006} Q${x+.01} ${my+.014} ${x+.038} ${my-.014}`)],o:()=>[ell(x,my+.008,.016,.023,{f:'ink'})],
  talk:()=>{const q=.01+.034*talk,up=['frown','zig','flat'].includes(m)?.0:-.012;return[path(`M${x-.034} ${my+up} Q${x} ${my+up+.008} ${x+.034} ${my+up} Q${x+.028} ${my+q} ${x} ${my+q+.004} Q${x-.028} ${my+q} ${x-.034} ${my+up} Z`,{f:'ink'})]}}[M]();
 D.ink(c,mouth,1,o)}
// P: {h,hair,wear:[],seed}, s: {k draw progress, pose (arm object), face, talk, legs, t, gaze}
function person(c,P,s){const H=P.h,lw=H*.0088+.3,o={s:H,w:lw,seed:P.seed,wob:.9},t=s.t,A=s.arms,br=Math.sin(t*2.1+P.seed)*.0022;
 const sit=s.legs=='sit',run=s.legs=='run',walk=s.legs=='walk',cyc=(run?13:8)*t+P.seed;c.save();
 c.translate(0,-(sit?.84:.99)*H+(run?-Math.abs(Math.sin(cyc))*.03*H:walk?-Math.abs(Math.sin(cyc))*.012*H:0)-(A.bounce||0)*Math.abs(Math.sin(t*6+P.seed))*.012*H);
 if(run)c.rotate(.1);
 const foot=(x,y,r=0)=>ell(x+.018*(sit||run||walk?1.4:Math.sign(x)),y,.042,.017,{rot:r});let legs;
 if(sit)legs=[line([[0,.586],[.2,.6],[.2,.815]]),foot(.2,.825),line([[0,.586],[.17,.61],[.16,.815]]),foot(.16,.825)];
 else if(run||walk){const a=run?.17:.09;legs=[0,Math.PI].flatMap(f=>{const q=Math.sin(cyc+f),l=Math.max(0,Math.cos(cyc+f));const fx=q*a*1.25,fy=.968-l*(run?.16:.07);return[line([[0,.586],[fx*.5+.05+l*.05,.77-l*.03],[fx,fy]]),foot(fx,fy+.008,l*-.4)]})}
 else{const w=A.wide||0,kx=.064,fx=.068+.04*w;legs=[line([[0,.586],[-kx,.775],[-fx,.965]]),foot(-fx,.975),line([[0,.586],[kx,.775],[fx,.965]]),foot(fx,.975)]}
 const dr=(A.droop||0)*.02,hx=(A.droop||0)*.015;
 // head goes on after the body so it stays clean: order = legs, spine, head, hair, face, arms (as the reference draws it)
 const W=P.wear||[],k=s.k,seg=(a,b)=>clamp((k-a)/(b-a));
 if(W.includes('cape')&&k>.5)D.ink(c,wear('cape'),seg(.5,.8),o); if(W.includes('backpack')&&k>.5)D.ink(c,wear('backpack'),seg(.5,.8),o);
 D.ink(c,legs,seg(0,.28),o);D.ink(c,[line([[0,.586],[0,.27]])],seg(.24,.4),o);
 if(W.includes('tie'))D.ink(c,wear('tie'),seg(.36,.5),o);if(W.includes('dupatta'))D.ink(c,wear('dupatta'),seg(.36,.5),o);
 c.save();c.translate(hx*H,(br+dr)*H);c.translate(0,.27*H);c.rotate((s.tilt||0)+Math.sin(t*1.3+P.seed*2)*.012);c.translate(0,-.27*H);
 D.ink(c,[ell(0,HY,R,R,{a0:1.57,w:1.25,f:'skin'})],seg(.36,.62),o);if(!(W.includes('cap')&&['tuft','spiky'].includes(P.hair)))D.ink(c,hair(P.hair),seg(.56,.72),o);
 for(const w of['beard','headphones','chef','crown','cap'])if(W.includes(w))D.ink(c,wear(w),seg(.66,.82),o);
 if(k>.7){c.globalAlpha*=seg(.7,.82);face(c,s.face,H,t,P.seed,s.talk,s.gaze);if(W.includes('glasses'))D.ink(c,wear('glasses'),1,o)}c.restore();
 const wv=(A.wave||0)*Math.sin(t*11)*.03,cl=(A.clap||0)*Math.abs(Math.sin(t*12))*.06,ty=s.pose=='type'?Math.sin(t*19)*.008:0;
 const arm=(q,s2)=>{let[ex,ey,hx2,hy]=q;if(run){const z=Math.sin(cyc+(s2>0?Math.PI:0));ex=-.02+z*.1;ey=.41;hx2=ex+.11;hy=.38-z*.04}else if(walk){const z=Math.sin(cyc+(s2>0?Math.PI:0))*.06;ex+=z*.5-.04*s2;hx2+=z-.05*s2}
  hx2+=s2>0?wv+cl:-cl;hy+=ty*s2+br;const a=Math.atan2(hy-ey,hx2-ex);return[line([[0,.29+br],[ex,ey],[hx2,hy]]),ell(hx2+Math.cos(a)*.022,hy+Math.sin(a)*.022,.026,.018,{rot:a,f:'skin'})]};
 D.ink(c,arm(A.l,-1),seg(.72,.87),o);D.ink(c,arm(A.r,1),seg(.85,1),o);c.restore()}
const mix=(a,b,k)=>{const f=q=>a[q].map((v,i)=>lerp(v,b[q][i],k)),n=q=>lerp(a[q]||0,b[q]||0,k);return{l:f('l'),r:f('r'),wide:n('wide'),droop:n('droop'),wave:n('wave'),clap:n('clap'),bounce:n('bounce')}};
module.exports={person,POSES,FACES,mix};
