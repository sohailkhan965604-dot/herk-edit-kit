// Demo: 10 scenes, one of each common layout. Copy the closest one.
module.exports=K=>{const{person,text,badge,icon,item,screen,loop,arrow,ground,list,mark,burst,counter,chapter,stairs,shape,line,scene}=K;
const sara=o=>person({hair:'long',h:620,y:960,...o}),ali=o=>person({hair:'spiky',h:620,y:960,...o}),host=o=>person({hair:'tuft',wear:['tie'],talk:true,...o});
const pencil={name:'writing-marker-draw',g:.45,len:.8},pop='pop-medium-in';
return{music:[{file:'casual-afternoon',from:0,in:2,out:4,why:'light, everyday and steady: fits a calm how-to voice'}],
scenes:[
 scene(0,[host({x:430,pose:'think',face:'neutral',sfx:pencil,acts:[{at:'before nine',pose:'point',face:'happy'}]}),
  text('WHY DO SOME PEOPLE',{x:1230,y:250,size:96,at:.1}),text('*GET MORE DONE*',{x:1230,y:385,size:136,at:'get more'}),
  icon('alarm',{x:1230,y:670,s:1.5,at:'before nine',sfx:pop}),text('BEFORE 9 AM?',{x:1230,y:920,size:84,at:'nine'})]),
 scene('I asked two',[text('A SMALL *EXPERIMENT*',{x:960,y:130,size:104,at:'two friends'}),sara({x:380,at:'I asked',acts:[{at:'small',pose:'wave',face:'grin'}]}),ali({x:1540,at:'two friends',acts:[{at:'experiment',pose:'up',face:'grin'}]}),icon('flask',{x:960,y:610,s:2.6,at:'small',sfx:pop})]),
 scene('Sara woke',[badge('SARA',{x:330,y:130,color:'red',at:'Sara'}),sara({x:330,at:0,acts:[{at:'opened her',pose:'phone',face:'sleepy'}]}),icon('phone',{x:660,y:560,s:1.7,at:'her phone',sfx:pop}),
  shape([line([[0,0],[0,800]])],{x:960,y:140,at:.3,dur:.5}),
  badge('ALI',{x:1290,y:130,at:'Ali'}),ali({x:1290,at:'Ali',acts:[{at:'opened a',pose:'give',face:'happy'}]}),icon('book',{x:1640,y:600,s:1.7,at:'notebook'})]),
 scene('After thirty',[icon('calendar',{x:960,y:540,s:3,at:0,out:{after:-.2,of:'the result'}}),text('AFTER *30 DAYS*',{x:960,y:130,size:110,at:.1,out:{after:-.2,of:'the result'}}),
  text('THE RESULT WAS...',{x:960,y:400,size:110,at:'the result',over:true}),text('*SURPRISING!*',{x:960,y:590,size:210,at:'surprising',in:'pop',over:true,sfx:'impact-deep-soft'}),burst({x:960,y:510,r:800,ry:420,at:'surprising'})],{cam:'push'}),
 scene('Sara had',[badge('SARA',{x:330,y:130,color:'red',at:0}),sara({x:330,at:0,face:'neutral',acts:[{at:'videos',pose:'sad',face:'sad'}]}),counter(0,400,{x:690,y:400,size:150,at:'watched',until:'videos',color:'ink'}),screen({x:690,y:620,w:300,at:'watched'}),text('VIDEOS',{x:690,y:790,size:64,at:'videos'}),
  shape([line([[0,0],[0,800]])],{x:960,y:140,at:0,dur:.4}),
  badge('ALI',{x:1250,y:130,at:'Ali'}),ali({x:1250,at:'Ali',acts:[{at:'entire',pose:'up',face:'laugh'}]}),text('*1*',{x:1620,y:380,size:150,at:'an entire',in:'pop'}),icon('book',{x:1620,y:600,s:1.35,at:'entire',sfx:'notification-success-soft'}),text('*WHOLE BOOK*',{x:1620,y:780,size:64,at:'book'})]),
 scene('So what',[text('SO WHAT CHANGED?',{x:960,y:140,size:112,at:0}),person({hair:'tuft',x:400,h:680,at:0,pose:'shrug',face:'worried',acts:[{at:'first hour',pose:'up',face:'grin'}]}),
  ...list([{s:'TALENT',at:'talent',mark:'cross'},{s:'LUCK',at:'luck',mark:'cross'},{s:'*THE FIRST HOUR*',at:'first hour',mark:'tick',sfx:'tone-ding-mid'}],{x:880,y:380,size:112,gap:190})]),
 scene('Number one',chapter(1,'PROTECT YOUR\nFIRST HOUR',{textAt:'protect',sfx:'impact-medium-soft'}),{cam:'still'}),
 scene('Put the',[text('3 SMALL *RULES*',{x:960,y:130,size:100,at:.1}),...item('phone','PHONE AWAY',{x:330,y:500,s:1.7,size:66,at:'phone'}),mark('cross',{x:330,y:500,s:2,at:'another room',over:true}),
  arrow([560,500],[720,500],{at:'write',w:1.8}),...item('paper','ONE TASK',{x:960,y:500,s:1.7,size:66,at:'write'}),icon('pencil',{x:1075,y:560,s:.9,at:'one task',swing:.12,over:true}),
  arrow([1200,500],[1360,500],{at:'then finish',w:1.8}),...item('tick','*FINISH IT FIRST*',{x:1590,y:500,s:1.9,size:66,at:'finish',in:'draw',sfx:'tone-ding-high'})],{cam:[{at:0},{at:'phone',x:870,y:540,z:1.07},{at:'write',x:960,y:540,z:1.07},{at:'then finish',x:1040,y:540,z:1.07},{at:'before you',z:1}]}),
 scene('Because a',[text('A SMALL WIN',{x:560,y:190,size:112,at:'small win'}),text('= *AN EASIER DAY*',{x:560,y:330,size:96,at:'whole day'}),stairs({x:760,y:960,w:150,h:88,n:5,at:0}),icon('sun',{x:1755,y:160,s:1.15,at:'morning'}),
  person({hair:'tuft',h:330,x:600,y:960,at:.2,legs:'walk',face:'happy',over:true,move:[{at:'small win',x:830,dur:.5},{at:'morning',x:985,y:872,dur:.35},{at:'makes',x:1135,y:784,dur:.35},{at:'whole',x:1285,y:696,dur:.35},{at:'day',x:1435,y:608,dur:.3},{at:'easier',x:1590,y:520,dur:.35}],acts:[{at:'easier',pose:'up',face:'laugh',legs:'stand'}]})],{cam:'right'}),
 scene('Start tomorrow',[host({x:480,at:0,pose:'point',acts:[{at:'just',pose:'up',face:'laugh'}]}),text('START',{x:1260,y:245,size:130,at:0}),text('*TOMORROW*',{x:1260,y:450,size:190,at:'tomorrow',in:'pop',sfx:'impact-medium-soft'}),text('JUST *1 HOUR*',{x:1260,y:720,size:120,at:'just one',sync:false})]),
]}};
