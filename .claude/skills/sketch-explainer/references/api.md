# story.js
```js
module.exports=K=>{const{person,text,icon,scene}=K;
return{
 music:[{file:'casual-afternoon',start:0,end:'number one',from:0,in:2,out:3,g:1,why:'...'}], // start/end: seconds or spoken words
 levels:{music:.20,sfx:.30,lufs:-15},   // optional; against the voice. fx:-7 = effects that many dB from it, fxpeak:1.5 = higher peaks allowed
 scenes:[ scene('I asked two',[ ...elements ],{cam:'push',out:'fade'}) ]}}
```
The page is 1920x1080, origin top left. Elements draw in the order given; later ones are on top.

**Time.** `scene(from,...)`: `from` is the first words of the scene, looked for after the previous scene's start; the first scene is `0`. Inside a scene every `at` is one of: spoken words (`'two friends'`, first time they are said in this scene), seconds after the scene starts (`.4`), `{after:.3,of:'two friends'}`, or `{t:83.2}` (second of the film). If a word comes twice, give more words. A wrong word stops with the list of what is said there. In a Roman script, write words exactly as in `script.txt`.

## On every element
`x y` · `at` · `out` (leaves early, same kinds of time) · `in`: `'pop' 'draw' 'words' 'left' 'right' 'up' 'down' 'none'` · `move:[{at,x,y,s,rot,dur}]` · `rot` · `swing:.1` `shake:true` `float:8` · `alpha:.35` (a shadow, a ghost) · `sfx:'name'` or `{name,g:.7,len:.5,dt:0}` · `over:true` (overlap is meant) · `bleed:true` (off the page is meant)

## Blocks
| Call | Notes |
|---|---|
| `person({hair,wear:[],pose,face,acts:[{at,pose,face,legs}],talk,flip,h:690,legs})` | `x` centre, `y` feet. `skin:'red'` (also in `acts`: a blush). In a dialogue `talk:[[from,to],...]` in seconds opens only the speaker's mouth. `talk:true` moves the mouth with the voice: only for the one who is telling. `legs:'sit','walk','run'`; with walk or run add `move`. `flip` faces left |
| `text('A SMALL *EXPERIMENT*',{size:84,align,sync})` | `*red*` `~grey~` `_struck out_`, `\n` new line, x,y = middle (or left edge with `align:'left'`). Words that are spoken land on the voice; `sync:false` turns that off. `in:'pop'` for one big word |
| `badge('GROUP A',{color:'ink'\|'red'})` · `card('word')` | label, white word card |
| `icon('flask',{s:1.4})` · `item('phone','PHONE AWAY',{s,size})` | `s:1` is 200 px. `item` adds the word below |
| `mark('cross'\|'tick',{s})` | drawn over something, with `over:true` |
| `bubble('text',{tail:-1\|0\|1,tailx,tailh,think})` | speech or thought; the tail side is where the speaker is |
| `list([{s,at,mark}],{x,y,size,gap})` | x,y = first mark. Mark: `tick cross star` or any icon |
| `screen({w,show:'star'})` · `loop({r,color})` | video player whose bar runs; turning arrows |
| `arrow([x,y],[x,y],{bend:.2,color,w})` · `ground()` | |
| `bars([{v,label,top,hot,at}],{height,w,gap})` | x middle, y base line |
| `balance({left:{icon\|badge,n,s,at},right:{...},tips:[{at,to:-1..1}]})` | x middle, y foot. -1 = left goes down |
| `counter(from,to,{until:'word',pre:'$',post:'%'})` · `progress({from,to,until})` | |
| `chapter(1,'TITLE\nSECOND LINE',{textAt:'word'})` | red number, title, red line. Spread it: `scene('Number one',chapter(...),{cam:'still'})` |
| `desk({x,y,h})` with `person({same x,y,h, legs:'sit',pose:'type'})` · `stairs({x,y,w,h,n})` | step i has its top at `y-i*h`, from `x+i*w` to `x+(i+1)*w` |
| `burst({r,ry})` | short rays around a big word |
| `shape([line([[0,0],[90,0]]),ell(x,y,rx,ry),arc(x,y,r,a0,a1),rr(x,y,w,h,r),poly([...]),path('M0 0 Q..')],{s})` | anything else. Each stroke takes `{f:'red',s:'ink',w:1.5}`: fill, line, thickness |

`list`, `item` and `chapter` return arrays: spread them with `...` or leave them nested, both work.

**Poses:** stand point pointup wave up shrug think listen panic hips crossed hold give phone lift type read sad clap salute
**Faces:** happy grin laugh neutral sad worried shocked angry smug sleepy wow cry love
**Hair:** tuft spiky bald long bun curly short scarf old
**Wear:** tie headphones chef glasses crown cap cape beard backpack dupatta
**Colours:** ink red grey card green yellow orange brown pink blue white, or any CSS colour. `colors:{bg:'#8cc4f2',skin:'#f4f4f4',grey:'#5b6f82',blue:'#1d4fa3'}` beside `scenes` changes the page or any named colour for the whole film (keep the page light: ink is black; `skin` fills faces and hands, else they take the page colour)

An icon that is missing: add it to `engine/icons.js` (box of -100..100, 3-8 strokes, same line, one or two fills), then look at it with `node scripts/still.js projects/gallery 14 icons.png`.

## Scene options
`cam`: `'push' 'pull' 'left' 'right' 'still'` or keyframes `[{at:0},{at:'phone',x:870,y:540,z:1.07,dur:.7},{at:'before',z:1}]` (x,y = the point in the middle of the frame, z = zoom). `out`: `'fade' 'left' 'right' 'up' 'zoom' 'cut'`. `sfx:[{name,at,g}]` for sounds without an object.

## Pitfalls
- A headline at y 130 is cut off when `z` passes 1.1. Lean in on scenes whose headline is beside the picture.
- A pointing person needs 220 px of free page on the side they point to.
- `hold`, `give`, `read` and `phone` leave the hand empty: put a small icon at the hand (about `x+.24h, y-.62h`, `s` near .5, `over:true`).
- Two talkers: give `talk:true` to one only.
