import { readFloat } from './angler.js'
import { drawFish } from './species.js'
import { bobber } from './rod.js'
import { coral } from './water.js'
import { box, fill, ink, milk, gold, mint, gradient, sin, cos, oval, line, label, local, random, poly } from './paint.js'

let bed,lighting
function rockShelf(c,r,y,colour,shadow){
  for(let i=0;i<25;i++){
    const x=i*55
    const distance=Math.abs(x-627)*.21
    const v=y+r()*54-distance
    const size=38+r()*85
    poly(c,[[x-size,v+45],[x-size*.44,v-12],[x+8,v-27],[x+size,v+44],[x+size,720],[x-size,720]],shadow)
    poly(c,[[x-size,v+45],[x-size*.44,v-12],[x+8,v-27],[x+size,v+44],[x,v+6]],colour)
  }
}
function sandbar(day){
  const id=day.site*3+day.tide
  if(lighting===id)return bed
  lighting=id
  bed=document.createElement('canvas')
  bed.width=1280
  bed.height=720
  const c=bed.getContext('2d')
  c.lineCap='round'
  const r=random(id+8012)
  const water=[
    ['#ffe0a3','#609fb9','#23587b','#17234f'],
    ['#a1ffff','#1bb8bd','#06688f','#042e45'],
    ['#ffc786','#349aae','#12507c','#25163e']
  ][day.tide]
  box(c,0,0,1280,720,0,gradient(c,0,0,0,720,...water))
  const glow=c.createRadialGradient(495,38,0,495,38,615)
  glow.addColorStop(0,'#fffab255')
  glow.addColorStop(1,'#a2ffff00')
  box(c,0,0,1280,720,0,glow)
  rockShelf(c,r,510,'#155770','#164968')
  for(let i=0;i<17;i++){
    const x=r()*1280
    const y=610-Math.abs(x-640)*.21
    c.globalAlpha=.36
    coral(c,x,y,.6+r()*1.2,'#066080',i*73)
  }
  c.globalAlpha=1
  rockShelf(c,r,593,'#123e57','#082c4c')
  for(let side=0;side<=1;side++){
    local(c,side?1280:0,0,0,side?-1:1,1)
    for(let j=0;j<5;j++){
      const x=64+j*58
      const y=510+j*35+r()*45
      const tone=['#f87155','#ffc15a','#d44667','#7dc9ac','#3ca4be'][j]
      coral(c,x,y,1.82-r()*.64,tone,j*33+side*14)
    }
    for(let j=0;j<52;j++){
      const x=r()*381
      const y=518+x*.41+r()*82
      const w=8+r()*43
      oval(c,x,y,w,w*.72,'#082540')
      oval(c,x,y-3,w*.93,w*.58,'#0b4157')
      oval(c,x,y-10,w*.55,w*.16,'#227287')
    }
    c.restore()
  }
  return bed
}
function shafts(c,t) {
  const r=random(992)
  const light=gradient(c,0,0,0,600,'#fffddb4f','#bdf8fe00')
  for(let i=0;i<14;i++){
    const u=r()*1520+sin(t*.65+i)*17
    poly(c,[[u,0],[u+r()*46+8,0],[u-195,600],[u-310,600]],light)
  }
  for(let i=0;i<211;i++){
    const x=r()*1280
    const y=r()*r()*96
    const w=9+r()*76
    const shift=sin(t*2+x*.43)
    oval(c,x+shift*8,y+2*shift,w,1+r()*4,'#fff5c380',null,1,shift*.04)
  }
  for(let i=0;i<80;i++){
    const x=r()*1280
    const y=730-(t*(24+r()*53)+r()*720)%744
    const size=1+r()*6
    oval(c,x,y,size,size,null,'#c4fffdaa',1)
    oval(c,x-1,y-size*.55,size*.47,1,'#ffffdf')
  }
  for(let i=0;i<14;i++){
    const x=1300-((t*18+i*96)%1390)
    const y=220+sin(i*17+t)*22+31*(i%3)
    oval(c,x,y,19,6,'#17496946')
    poly(c,[[x+15,y],[x+28,y-6],[x+28,y+6]],'#17496946')
  }
}
export function biteCamera(c,g) {
  const fish=g.spot?.fish
  const t=g.clock
  const biting=g.mode==='strike'
  const signal=readFloat(g)
  const age=biting?g.time:signal.age
  const twitch=biting?0:signal.peck
  c.drawImage(sandbar(g.day),0,0)
  shafts(c,t)
  const dive=biting?Math.min(1,g.time*7):0
  const x=432+(biting?g.time*53:0)+twitch*10
  const y=306+Math.min(0,age/g.cast.seconds)*181+twitch*12+sin(t*3)*4+dive*13
  const floatY=77+108*dive+23*twitch
  line(c,348,0,x,floatY,ink,5)
  line(c,348,0,x,floatY,milk,2)
  line(c,x,floatY,x,y,ink,5)
  line(c,x,floatY,x,y,milk,2)
  bobber(c,x,floatY,twitch*.53-.15*dive,2.04)
  if(fish){
    const offset=biting?0:74+Math.max(0,-age)*160-twitch*72
    const size=fish.kg<4?411:fish.style==='roll'?532:543
    const lean=sin(t*2)*.063
    const force=biting?1.45:.47
    drawFish(c,fish,x+offset,y,size,-1,lean,t,force)
  }
  fill(c,'M'+x+' '+y+'q0 26 21 8 l-2 -8',null,ink,5)
  oval(c,x,y,12,8,'#ff5739',ink,3)
  oval(c,x-3,y-3,5,2,milk)
  if(biting||twitch){
    for(let i=0;i<9;i++){
      const p=(t*2+i*.73)%1
      const u=x-22-p*(21+i*5)
      const v=y-84*p*p+sin(i)*36
      oval(c,u,v,3+p*3,3+p*3,'#ffffff3b',milk,1)
    }
  }
  const heading=biting?'BITE!   LIFT NOW':twitch?'TAP   ·   WAIT':age<0?'SINKING':'WATCH THE FLOAT'
  const seconds=biting?Math.ceil(10*(fish.bite-age))/10:0
  const hint=biting?'Click or Space   ·   '+seconds.toFixed(1)+' s':'Hold still until the float dives'
  box(c,404,550,472,112,20,ink,milk,2)
  if(biting){
    box(c,415,559,450,53,12,gold)
    box(c,428,651,424*seconds/fish.bite,5,2,mint)
  }
  label(c,heading,640,587,33,biting?ink:gold,'center',900)
  label(c,hint,640,633,20,milk,'center')
}
