#!/usr/bin/env node
// still.js <project> <seconds> <out.png|jpg> [scale=1] : one full-size frame
const F=require('../engine/film'),{createCanvas}=require('../engine/draw'),[,,d,t,o,s=1]=process.argv,c=createCanvas(1920*s,1080*s);F.paint(c.getContext('2d'),F.load(d),+t,+s);require('fs').writeFileSync(o,c.toBuffer(/jpg$/.test(o)?'image/jpeg':'image/png',90));
