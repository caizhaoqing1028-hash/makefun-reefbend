import { sea, spray, rings, coral, bird, bowWave } from './water.js'
import { drawFish, atWaterline } from './species.js'
import { drawRod, trace, bobber } from './rod.js'
import { charge } from './angler.js'
import { projectRun, gap, clamp } from './line-fight.js'
import { coasts, tides, rods, shoals, castPath, weather, findBite } from './tidewater.js'
import { total } from './catch-log.js'
import { ink,milk,gold,red,mint,PI,sin,cos,fill,box,oval,poly,line,label,local,gradient,random } from './paint.js'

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
  label(c,'CAST '+Math.min(5,d.casts+Number(['aim','charge'].includes(g.mode)))+' / 5',x+184,38,14,mint,'center')
  button(c,g,'pause',1194,119,66,34,'Ⅱ   P',milk,15)
  button(c,g,'mute',1094,119,92,34,g.muted?'Muted M':'Sound M',milk,15)
}
export const surfaceY=m=>592-17.6*m
function casting(c,g) {
  const d=g.day,t=g.clock,rig=rods[d.rod],flight=g.mode==='flight'
  const schools=shoals(d)
  const a=g.mode==='charge'?charge(g):1
  const cast=flight?g.cast:castPath(d,g.aim,rig,a)
  for(const s of schools){
    const x=s.x,y=surfaceY(s.metres)
    for(let j=0;j<5;j++){
      const X=x+sin(j*8+t*.8)*68,Y=y+cos(j*6.8+t)*17
      c.globalAlpha=.56
      drawFish(c,s.fish,X,Y,52+j*7,j%2?1:-1,.11,t+j)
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
  oval(c,...end,54,14,'#fff9a642',ink,7)
  oval(c,...end,54,14,null,gold,4)
  line(c,...end,end[0]+cast.drift,end[1],milk,4)
  oval(c,end[0]+cast.drift,end[1],6,6,mint,ink,2)
  if(flight){
    const pos=at(Math.min(1,g.time/.8))
    trace(c,tip,pos,42,t);bobber(c,...pos,g.time*9)
  } else for(const s of schools){
    const active=Math.abs(s.x-cast.x-cast.drift)<105 && Math.abs(cast.metres-s.metres)<1.75
    const ready=active&&findBite(d,cast)
    const col=ready?gold:active?'#ff9878':ink
    flag(c,s.x,surfaceY(s.metres)-72,s.fish.name+'  ·  '+s.depth+' m',19,col,active?ink:milk)
  }
  const y=561
  box(c,229,y,821,63,16,ink)
  label(c,rig.name+'   /   '+rig.range+' m max',249,y+19,17,mint)
  label(c,rig.hint,249,y+43,17,milk)
  label(c,cast.metres.toFixed(1)+' m',563,y+30,30,gold,'center')
  const spot=schools.find(s=>Math.abs(s.x-cast.x-cast.drift)<105 && Math.abs(cast.metres-s.metres)<1.75)
  const help=spot&&spot.depth!==d.depth?'Set depth to '+spot.depth+' m':spot?.fish.depth===1&&d.rod===1?'Jig too loud · swap rig':'Hold click or Space to cast'
  label(c,flight?'Casting…':g.mode==='charge'?'Release to cast':help,1028,y+20,21,milk,'right')
  label(c,weather[d.sky]+'   '+(schools[0].flow>0?'→':'←')+'   '+Math.abs(schools[0].flow).toFixed(2)+' m/s',1028,y+45,16,mint,'right')
  if(!flight) {
    button(c,g,'site',23,643,184,53,'1   '+coasts[d.site].name)
    button(c,g,'tide',214,643,209,53,'2   '+tides[d.tide])
    button(c,g,'rig',430,643,192,53,'3   '+rig.name)
    button(c,g,'depth',629,643,168,53,'4   Depth '+d.depth+' m',mint)
    button(c,g,'target',804,643,188,53,'Tab   School')
    button(c,g,'book',999,643,258,53,'B   Log & gear   $'+d.coins,gold)
  }
}
function underwater(c,g) {
  const d=g.day,t=g.clock,fish=g.spot?.fish
  const bite=g.mode==='strike',time=bite?g.time:g.time-g.cast.seconds
  const peck=!bite && time>=0 && time<fish?.taps*.78?Math.max(0,1-(time%.78)*4):0
  box(c,0,0,1280,720,0,gradient(c,0,0,0,720,'#77efff','#17bdbb','#036789','#032a52'))
  const r=random(216)
  for(let i=0;i<23;i++){
    const x=r()*1600
    poly(c,[[x,0],[x+34+r()*27,0],[x-280+sin(t)*22,720],[x-497,720]],gradient(c,0,0,0,640,'#efffab34','#fffdd500'))
  }
  for(let i=0;i<330;i++){
    const x=r()*1280,y=r()*106
    oval(c,x,y,8+r()*63,1+r()*4,'#f7ffda66',null,1,.05*sin(t+x))
  }
  for(let i=0;i<30;i++){
    const x=r()*1280,y=650-r()*100
    oval(c,x,y,110,76,'#103e61')
    coral(c,x,y,1+r()*1.8,i%2?'#154964':'#0c5c76',i)
  }
  coral(c,86,648,2.9,'#ee6953',55);coral(c,1240,618,2.4,'#faba51',86)
  for(let i=0;i<89;i++){
    const u=r()*1280,v=720-(t*(24+r()*53)+r()*720)%720
    const sz=r()*7+2
    oval(c,u,v,sz,sz,null,'#bbffff70',1.3)
    oval(c,u-1,v-sz*.6,sz*.43,1.1,'#e5ffff')
  }
  const x=457+(bite?g.time*42:0)+peck*10
  const y=322+Math.min(0,time/g.cast.seconds)*207+peck*12+sin(t*3)*4
  const buoy=62+(bite?112:peck*25)
  line(c,371,0,x,buoy,ink,4)
  line(c,x,buoy,x,y,ink,5);line(c,x,buoy,x,y,milk,2.3)
  bobber(c,x,buoy,peck*.44,2.1)
  if(fish){
    const off=bite?0:58+Math.max(0,-time)*170-peck*56
    drawFish(c,fish,x+off,y,fish.kg<4?431:572,-1,sin(t*2)*.1,t,bite?1.7:.54)
  }
  fill(c,'M'+x+' '+y+'q0 31 21 8 l-3 -8',null,ink,6)
  oval(c,x,y,12,9,red,ink,3)
  rings(c,x,y,t,44+peck*69)
  flag(c,640,577,bite?'BITE!   LIFT NOW':peck?'TAP   ·   Wait for the dive':time<0?'Sinking to '+d.depth+' m':'Watch the float',34,bite?gold:ink,bite?ink:milk)
  flag(c,640,640,bite?'Click or Space   ·   '+Math.max(0,fish.bite-time).toFixed(1)+' s':'Click only when the float dives',20)
}
function outcome(f) {
  if(f.end==='Reef snag'||f.scrape)return 'SNAG'
  if(f.end==='Line snapped')return 'SNAP'
  if(f.end==='Empty spool')return 'OUT'
  if(f.end==='Slack hook')return 'SLACK'
  if(f.end==='net')return 'NET'
  return Math.max(0,gap(f)).toFixed(1)+' m clear'
}
function fightHud(c,g) {
  const f=g.f,sign=f.side
  const quiet=f.phase==='rest',warn=f.phase==='load'
  const dir=sign<0?'LEFT':'RIGHT',key=sign<0?'D':'A'
  const danger=f.tension>76
  const sec=(quiet?f.fish.rest+Math.min(1.8,f.run*.22):warn?f.fish.warn:f.fish.burst)-f.time
  const lead=quiet?'TIRED':warn?'COILING '+dir:(f.fish.style==='leap'?'LEAP ':f.fish.style==='dive'?'DIVE ':'DASH ')+dir
  const caution=f.scrape?'REEF!   '+(.92-f.scrape).toFixed(1)+' s':f.slack?'SLACK!   Take up line':lead
  const y=575
  box(c,210,y,1050,123,21,'#052739f7','#e5fff1',2.4)
  label(c,'LINE LOAD',233,y+24,16,milk)
  label(c,Math.round(f.tension)+'%',431,y+26,29,danger?red:gold,'right')
  box(c,232,y+51,198,15,7,'#295466')
  if(f.tension)box(c,232,y+51,1.98*f.tension,15,7,danger?red:mint)
  line(c,386,y+46,386,y+71,milk,2)
  label(c,f.distance.toFixed(1)+' m to net',233,y+94,21,milk)
  line(c,451,y+19,451,y+105,'#42707b',2)
  label(c,caution,474,y+28,27,f.scrape||danger?red:gold,'left',900,320)
  label(c,f.fish.name+'   /   '+sec.toFixed(1)+' s',474,y+63,20,milk)
  label(c,f.fray?'FREED   +1.25 m':quiet?'Hold to reel  ·  rest the rod':'A / D or move to steer',474,y+95,18,mint)
  line(c,804,y+19,804,y+105,'#42707b',2)
  if(!quiet){
    const lose=projectRun(f,false,0),turn=projectRun(f,false,-sign),hold=projectRun(f,true,0)
    const row=(i,what,p)=>{
      const phrase=outcome(p)
      label(c,what,828,y+27+i*35,20,milk)
      label(c,phrase,1234,y+27+i*35,21,/clear|NET/.test(phrase)?mint:'#ff8966','right')
    }
    row(0,'Hold to reel',hold)
    row(1,'Release',lose)
    row(2,'Release + '+key+' '+(sign<0?'→':'←'),turn)
  }else{
    label(c,'HOLD   ·   REEL IN',828,y+34,27,gold)
    label(c,'Spool reserve    '+(f.rig.spool-f.distance).toFixed(1)+' m',828,y+72,20,milk)
    label(c,'Release before the next rush',828,y+99,17,mint)
  }
}
function fighting(c,g) {
  const f=g.f,t=g.clock,rush=f.phase==='run',warn=f.phase==='load'
  const leap=rush?sin(PI*f.time/f.fish.burst):0
  const s=f.side,L=clamp(240+f.fish.kg*29,268,492)
  const air=f.fish.style==='leap'?leap:f.fish.style==='dive'?-.28*leap:.36*leap
  const x=clamp(713+f.lane*36+s*38,s>0?L+209:403,s<0?1168-L:983)
  const y=363+13*sin(t*3)-136*air+(warn?22*sin(f.time*4):0)
  const turn=warn?.09*sin(f.time*6):0
  const tilt=-s*(.106+air*.384+turn)
  const tailX=x-s*L*.78*cos(tilt),tailY=y-s*L*.78*sin(tilt)
  const surface=426+sin(t*3)*6
  oval(c,x-s*L*.45,surface+34,L*.48,24,'#00336452')
  rings(c,x-s*L*.35,surface,t,197)
  spray(c,tailX,Math.max(surface-31,tailY),rush?1.36:.64,t,31)
  atWaterline(c,f.fish,x,y,L,s,tilt,t,rush?1.4:warn?.8:.46,surface)
  if(air<.35){
    spray(c,x-s*L*.61,surface+.2,air<0?1.25:.68,t,43)
    rings(c,x,surface,t,102)
  }else bowWave(c,tailX+30*s,surface+3,.89,t,s)
  const tip=drawRod(c,f.tension,f.pull,t,g.day.rod,g.held)
  trace(c,tip,[x,y],f.tension,t)
  if(f.phase!=='rest'){
    const u=s<0?212:1088
    const dist=gap(f)
    const risk=projectRun(f,false,0)
    const hot=risk.scrape||risk.end==='Reef snag'
    const v=504
    const col=hot?'#ff6340':gold
    const end=x+s*39
    const a=s<0?u+22:u-22
    line(c,a,v,end,v,ink,8);line(c,a,v,end,v,col,4)
    for(let i=0;i<3;i++){
      const X=end+s*(i*24+12)
      if(Math.abs(a-end)>100)fill(c,'M'+X+' 492 l'+s*12+' 12 l'+(-s*12)+' 12',null,ink,7)
    }
    line(c,a,v-14,a,v+14,ink,6)
    flag(c,(a+end)*.5,v+32,'REEF   '+dist.toFixed(1)+' m',22,col,ink)
  }
  fightHud(c,g)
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
  sea(c,g.day,g.clock)
  if(g.mode==='fight')fighting(c,g)
  else if(g.mode==='wait'||g.mode==='strike')underwater(c,g)
  else if(g.mode==='net'||g.mode==='lift')landing(c,g)
  else casting(c,g)
  masthead(c,g)
}
