// Every building block on a page. node engine/render.js projects/gallery sheet t..  Open this to see what exists.
module.exports=K=>{const{person,text,badge,icon,item,bubble,card,screen,loop,arrow,ground,bars,balance,list,mark,burst,counter,progress,desk,stairs,scene,ICONS,POSES,FACES}=K;
const o={in:'none'},T=(s,x,y,z=30)=>text(s,{x,y,size:z,in:'words',sync:false,at:-2});
const grid=(a,n,dx,dy,x0,y0,f)=>a.flatMap((v,i)=>f(v,x0+i%n*dx,y0+Math.floor(i/n)*dy,i));
const hairs=['tuft','spiky','bald','long','bun','curly','short','scarf','old'],wears=['tie','headphones','chef','glasses','crown','cap','cape','beard','backpack','dupatta'];
return{music:[],scenes:[
 scene(0,grid(POSES,10,186,520,123,450,(p,x,y)=>[person({x,y,h:370,pose:p,at:-2}),T(p,x,y+45)]),{cam:'still'}),
 scene(4,grid(FACES,6,310,0,185,0,(f,x,y,i)=>{const Y=330+Math.floor(i/6)*345;return[person({x,y:Y,h:300,face:f,at:-2}),T(f,x+95,Y-245)]}),{cam:'still'}),
 scene(8,[...grid(hairs,9,206,0,136,480,(h,x,y)=>[person({x,y,h:380,hair:h,at:-2}),T(h,x,y+45)]),...grid(wears,10,186,0,123,990,(w,x,y)=>[person({x,y,h:380,wear:[w],at:-2}),T(w,x,y+42)])],{cam:'still'}),
 scene(12,grid(ICONS,13,145,178,92,90,(n,x,y)=>[icon(n,{x,y,s:.58,...o}),T(n,x,y+84,24)]),{cam:'still'}),
 scene(16,[balance({x:420,y:560,w:520,h:480,left:{icon:'heart',s:.8},right:{icon:'money',n:4,s:.5},tips:[{at:.5,to:-1}]}),bars([{v:2,label:'1st',top:'few'},{v:4,label:'2nd'},{v:7,label:'NOW',top:'many',hot:1}],{x:1000,y:500,height:330,w:90,gap:40,size:40}),
  person({x:1480,y:560,h:420,pose:'type',legs:'sit',wear:['headphones'],at:0}),desk({x:1480,y:560,h:420}),bubble('Would you *like* this?',{x:330,y:690,size:46,at:0}),person({x:270,y:1040,h:260,pose:'point',talk:true}),bubble('hmm...',{x:640,y:690,size:46,think:true}),person({x:700,y:1040,h:240,pose:'think'}),screen({x:1010,y:790,w:280}),loop({x:1010,y:790,r:140,w:2.2}),progress({x:1010,y:1000,w:360,h:60}),
  card('word',{x:1300,y:700}),badge('GROUP A',{x:1310,y:830}),text('_old way_',{x:1310,y:950,size:60}),counter(0,2500,{x:1620,y:720,size:110,pre:'$'}),person({x:1560,y:1030,h:220,legs:'run',pose:'stand'}),person({x:1760,y:1030,h:220,legs:'walk',hair:'long'})],{cam:'still'}),
 scene(20,[text('एक छोटा *प्रयोग*',{x:500,y:200,size:120}),text('ایک چھوٹا *تجربہ*',{x:1400,y:200,size:120}),bubble('کیا آپ تیار ہیں؟',{x:1400,y:480,size:70}),bubble('क्या आप तैयार हैं?',{x:500,y:480,size:70}),person({x:500,y:1000,h:440,talk:1}),person({x:1400,y:1000,h:440,hair:'scarf'})],{cam:'still'})]}};
