import { biteCamera } from './bite-camera.js'
import { sea, spray, rings, bird, bowWave } from './water.js'
import { drawFish, atWaterline } from './species.js'
import { drawRod, trace, bobber } from './rod.js'
import { charge } from './angler.js'
import { clamp, burst } from './line-fight.js'
import { drawReadout } from './run-forecast.js'
import { coasts, tides, rods, shoals, castPath, weather, inspectCast, shoalRadius, giantFor } from './tidewater.js'
import { total } from './catch-log.js'
import { ink,milk,gold,mint,PI,sin,cos,box,oval,line,label,local } from './paint.js'

export function button(c,g,key,x,y,w,h,text,color=milk,size=19) {
  const on=g.mx>x&&g.mx<x+w&&g.my>y&&g.my<y+h
  box(c,x,y+4,w,h,13,'#052334')
  box(c,x,y,w,h,13,on?'white':color,ink,3)
  label(c,text,x+w*.5,y+h*.52,size,ink,'center',900,w-16)
  g.buttons.push({x,y,w,h,key})
}
export function flag(c,x,y,text,size=20,bg=ink,color=milk) {
  c.font='900 '+size+'px "Trebuchet MS", Arial'
  const w=c.measureText(text).width+32
  box(c,x-w*.5,y-size*.85,w,size*1.7,10,bg,ink,2)
  label(c,text,x,y+1,size,color,'center',900)
}
function masthead(c,g) {
  const d=g.day,latest=d.log.at(-1)
  local(c,24,19,-.043)
  c.transform(1,0,-.17,1,0,0)
  c.font='1000 43px "Arial Black", Arial';c.textAlign='left';c.textBaseline='top'
  c.lineJoin='round';c.lineWidth=10;c.strokeStyle=ink
  c.strokeText('REEFBEND',4,5)
  c.fillStyle=gold;c.fillText('REEFBEND',4,5)
  c.fillStyle=milk;c.fillText('REEFBEND',4,1)
  c.restore()
  box(c,19,78,233,63,12,'#062b40f5')
  label(c,coasts[d.site].name,34,98,21,gold)
  label(c,tides[d.tide],34,123,17,milk)
  label(c,'DAY '+d.number,237,98,15,mint,'right')
  const x=939
  box(c,x,17,323,91,17,ink,'#fffbd9',2)
  label(c,'DAY LOG',x+16,39,16,mint)
  label(c,d.log.length+' landed',x+16,64,27,milk)
  label(c,'$'+total(d),x+302,49,34,gold,'right',900)
  label(c,latest?latest.name+'  ·  '+latest.kg.toFixed(1)+' kg  ·  $'+latest.value:'Five casts   /   Fill your log',x+16,90,18,'#bde8ed')
  label(c,'CAST '+Math.min(5,d.casts+Number(['aim','charge'].includes(g.mode)))+' / 5',x+158,38,14,mint,'center')
  button(c,g,'pause',1194,119,66,34,'Ⅱ   P',milk,15)
  button(c,g,'mute',1094,119,92,34,g.muted?'Muted M':'Sound M',milk,15)
  if(g.mode==='fight'||g.mode==='aim'){
    box(c,20,151,182,38,11,ink)
    label(c,rods[d.rod].name+'  ·  '+d.depth+' m',111,171,17,milk,'center',800,164)
    if(g.mode==='fight'&&latest){
      box(c,968,116,114,40,10,ink)
      label(c,latest.tagged?'Tag trail':latest.sold?'$'+d.coins+' purse':'$'+latest.value+' kept',1025,137,17,mint,'center',800,103)
    }
  }
}
export const surfaceY=m=>592-17.6*m
function casting(c,g) {
  const d=g.day,t=g.clock,rig=rods[d.rod],flight=g.mode==='flight'
  const schools=shoals(d)
  const a=g.mode==='charge'?charge(g):1
  const cast=flight?g.cast:castPath(d,g.aim,rig,a)
  const inspect=inspectCast(d,cast)
  for(const s of schools){
    const x=s.x,y=surfaceY(s.metres)
    for(let j=0;j<(s.giant?1:4);j++){
      const X=x+sin(j*8+t*.8)*63,Y=y+cos(j*6.8+t)*17
      c.globalAlpha=s.giant ? .79 : .56
      drawFish(c,s.fish,s.giant?x-63:X,Y,s.giant?155:52+j*7,j%2?1:-1,.11,t+j)
      c.globalAlpha=1
    }
    rings(c,x,y,t+s.slot,98)
    for(let j=0;j<3;j++){
      const X=x+j*34-58,Y=y+29+j%2*9
      const sign=Math.sign(s.flow)
      line(c,X,Y,X+sign*17,Y,'#ebfff8',3)
      line(c,X+sign*17,Y,X+sign*11,Y-5,'#ebfff8',3)
    }
    if(s.fish.depth===1)bird(c,x+sin(t)*82,y-120+sin(t*3)*5,t,1.25)
  }
  const tip=drawRod(c,0,0,t,d.rod,false,g.mode==='charge'?a*.5:0)
  const end=[cast.x,surfaceY(cast.metres)]
  const loft=Math.min(cast.loft,tip[1]-.6*16+(end[1]-tip[1])*.32)
  const at=p=>[tip[0]+(end[0]-tip[0])*p,tip[1]+(end[1]-tip[1])*p-loft*p*(1-p)*4]
  const n=Math.ceil(Math.hypot(tip[0]-end[0],tip[1]-end[1])/16)
  for(let i=1;i<n;i++){
    const pt=at(i/n)
    oval(c,...pt,4,4,gold,ink,1.5)
  }
  const tone=inspect.spot?gold:'#ff9576'
  oval(c,...end,54,14,'#fff9a642',ink,8)
  oval(c,...end,54,14,null,tone,5)
  line(c,...end,end[0]+cast.drift,end[1],milk,4)
  oval(c,end[0]+cast.drift,end[1],6,6,mint,ink,2)
  if(flight){
    const pos=at(Math.min(1,g.time/.8))
    trace(c,tip,pos,42,t);bobber(c,...pos,g.time*9)
  } else for(const s of schools){
    const active=Math.abs(s.x-cast.x-cast.drift)<shoalRadius(d) && Math.abs(cast.metres-s.metres)<1.75
    const ready=active&&inspect.spot
    const col=ready?gold:active?'#ff9878':ink
    flag(c,s.x,surfaceY(s.metres)-68,(s.giant?'★ ':'')+s.fish.name+'  ·  '+s.depth+' m',19,col,active?ink:milk)
  }
  if(d.trail!=null&&!flight){
    const title=d.site===d.trail?'Released '+d.log.at(-1).name+'   →   '+giantFor(d.site).name+'   ·   one cast':'Tagged at '+coasts[d.trail].name+'   ·   return before casting'
    flag(c,675,516,title,22,gold,ink)
  }
  const y=561
  box(c,229,y,821,63,16,ink)
  label(c,rig.name+'   /   '+rig.range+' m max',249,y+19,17,mint)
  label(c,rig.hint,249,y+43,17,milk)
  label(c,cast.metres.toFixed(1)+' m',563,y+30,30,gold,'center')
  const help=inspect.tip??(g.mode==='charge'?'Release to cast':'Hold click or Space to cast')
  label(c,flight?'Casting…':help,1028,y+20,21,inspect.spot?milk:'#ff9975','right')
  label(c,weather[d.sky]+'   '+(schools[0].flow>0?'→':'←')+'   '+Math.abs(schools[0].flow).toFixed(2)+' m/s',1028,y+45,16,mint,'right')
  if(g.mode==='charge'){
    box(c,341,644,591,45,12,ink)
    box(c,359,660,395,12,6,'#527889')
    box(c,359,660,395*a,12,6,tone)
    label(c,'POWER   '+Math.round(a*100)+'%',908,667,19,milk,'right')
  }else if(!flight) {
    button(c,g,'site',23,643,184,53,'1   '+coasts[d.site].name)
    button(c,g,'tide',214,643,209,53,'2   '+tides[d.tide])
    button(c,g,'rig',430,643,192,53,'3   '+rig.name)
    button(c,g,'depth',629,643,168,53,'4   Depth '+d.depth+' m',mint)
    button(c,g,'target',804,643,188,53,'Tab   School')
    button(c,g,'book',999,643,258,53,'B   Log & gear   $'+d.coins,gold)
  }
}
function fighting(c,g) {
  const f=g.f,t=g.clock,rush=f.phase==='run',warn=f.phase==='load'
  const leap=rush?sin(PI*f.time/burst(f)):0
  const s=f.side,L=clamp(240+f.fish.kg*27+g.kg*2,268,492)
  const jump={leap:1,dive:-.28,dart:.36,sprint:1.18,weave:.65,roll:.4}
  const air=leap*jump[f.fish.style]
  const turnProgress=clamp((t-g.turnTime)/.47,0,1)
  const eased=turnProgress*turnProgress*(3-2*turnProgress)
  const pole=side=>clamp(713+f.lane*36+side*38,side>0?L+209:403,side<0?1168-L:983)
  const yaw=(eased-.5)*PI*s
  const facing=eased<.5?-s:s
  const x=pole(-s)+(pole(s)-pole(-s))*eased
  const y=361+10*sin(t*3)-142*air+(warn?17*sin(f.time*4):0)+33*cos(yaw)
  const turn=warn?.09*sin(f.time*6):0
  const tilt=-facing*(.106+air*.27+turn)
  const tailX=x-sin(yaw)*L*.78*cos(tilt),tailY=y-sin(yaw)*L*.78*sin(tilt)
  const surface=435+sin(t*3)*6
  oval(c,x-sin(yaw)*L*.45,surface+34,L*.48,24,'#00336452')
  rings(c,x-sin(yaw)*L*.35,surface,t,197)
  spray(c,tailX,Math.max(surface-31,tailY),rush?1.36:.64,t,31)
  if(air>=.35)bowWave(c,tailX-32*s,surface-4,.99,t,s)
  atWaterline(c,f.fish,x,y,L,facing,tilt,t,rush?1.4:warn?.8:.46,surface,yaw)
  if(air<.35){
    spray(c,x-sin(yaw)*L*.61,surface+.2,air<0?1.25:.68,t,43)
    rings(c,x,surface,t,102)
  }else bowWave(c,tailX-13*s,surface+3,.51,t,s)
  const tip=drawRod(c,f.tension,f.pull,t,g.day.rod,g.held)
  trace(c,tip,[x,y],f.tension,t)
  drawReadout(c,g,x)
}
function landing(c,g) {
  const t=g.clock,p=g.mode==='lift'?g.time:0
  const u=clamp((p-.19)*1.6,0,1)
  const y=442-124*u+sin(t*6)*9+sin(u*PI)*41
  const x=654
  const size=300+Math.min(180,g.kg*20)
  line(c,x+230,y,1120,788,ink,26);line(c,x+230,y,1120,788,'#da7c34',17)
  oval(c,x,y,277,118,'#174258b5',ink,14)
  for(let i=-12;i<=12;i++){
    const h=110*Math.sqrt(1-i*i/144)
    line(c,x+i*22-27,y-h,x+i*22+28,y+h,'#ebfeec99',2)
    line(c,x+i*22+27,y-h,x+i*22-28,y+h,'#ebfeec99',2)
  }
  oval(c,x,y,277,118,null,gold,7)
  drawFish(c,g.f.fish,x-size*.5,y-38,size,-1,.13,t)
  trace(c,drawRod(c,33,0,t,g.day.rod,false),[x-size*.5,y-38],33,t)
  spray(c,x+155,y+95,p?1.2:.65,t)
  flag(c,640,589,p?'LANDED!':'NET NOW   ·   Click or Space',32,gold,ink)
}
export function waterView(c,g) {
  if(g.mode==='wait'||g.mode==='strike')biteCamera(c,g)
  else{
    sea(c,g.day,g.clock)
    if(g.mode==='fight')fighting(c,g)
    else if(g.mode==='net'||g.mode==='lift')landing(c,g)
    else casting(c,g)
  }
  masthead(c,g)
}
