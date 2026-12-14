import { makeOcean } from './ocean-stage.js'
import { charge } from './angler.js'
import { clamp } from './line-fight.js'
import { drawReadout } from './run-forecast.js'
import { coasts, tides, rods, weather, inspectCast, shoalRadius, flowAt, fishery } from './tidewater.js'
import { total } from './catch-log.js'
import { ink,milk,gold,mint,red,PI,sin,box,oval,line,label,local,caps,serif,shade,panel,jewel,compass,kgText,arc,rule,shadow,gradient,poly } from './paint.js'

export const surfaceY=()=>592
export function button(c,g,key,x,y,w,h,text,color=milk,size=19){
  const on=g.mx>x&&g.mx<x+w&&g.my>y&&g.my<y+h
  const active=on||color===gold
  c.save()
  c.shadowBlur=0;c.shadowOffsetY=0
  panel(c,x,y,w,h,active?on?'#fff2c6':gold:'#0c222fec',active?milk:color+'82',6)
  label(c,text,x+w*.5,y+h*.494,size,active?ink:color,'center',700,w-18)
  c.restore()
  g.buttons.push({x,y,w,h,key})
}
function masthead(c,g){
  const day=g.day
  const play=g.mode==='fight'||g.mode==='wait'||g.mode==='strike'
  const current=play||g.mode==='flight'||g.mode==='net'||g.mode==='lift'
  const cast=current?day.casts:day.casts+1
  shade(c,0,158,ink,'e4')
  c.save()
  shadow(c)
  compass(c,48,43,.914)
  serif(c,'REEFBEND',84,45,33,milk,'left',264,3.26)
  caps(c,'Day '+day.number+'    /    Cast '+cast+' of 5',87,78,15,gold,'left',270,1.8)
  if(current){
    label(c,coasts[day.site].name,29,118,22,milk)
    label(c,tides[day.tide]+'   /   '+weather[day.sky],29,146,17,'#dbe8ee','left',610)
    label(c,rods[day.rod].name+'   ·   '+day.depth+' m',29,170,16,mint,'left',630)
  }
  const x=945
  const latest=day.log.at(-1)
  caps(c,'Day log',x,29,14,gold)
  caps(c,'Catch value',1250,29,14,gold,'right')
  label(c,day.log.length+' landed',x,61,26)
  serif(c,'$'+total(day),1250,62,34,milk,'right',146)
  rule(c,x,85,305,gold)
  if(latest){
    label(c,latest.name,x,104,17,milk,'left',700,188)
    label(c,kgText(latest.kg),1250,104,17,mint,'right')
  }else{
    label(c,'First catch awaits',x,104,16,milk,'left',620)
    label(c,'$'+day.coins+' bank',1250,104,16,gold,'right')
  }
  c.restore()
  const by=play?207:122
  const bx=play?28:1051
  button(c,g,'mute',bx,by,96,31,g.muted?'Muted  M':'Sound  M',milk,14)
  button(c,g,'pause',bx+103,by,96,31,'Pause  P',milk,14)
}
function switchCell(c,g,code,key,word,value,x,w){
  const hover=g.mx>=x&&g.mx<=x+w&&g.my>613&&g.my<694
  if(hover)panel(c,x,613,w,81,'#193545e3','#fbe8b5',4)
  caps(c,code+'   '+word,x+12,633,14,hover?milk:gold,'left',w-27)
  label(c,value,x+12,666,21,hover?gold:milk,'left',690,w-26)
  g.buttons.push({key,x,y:611,w,h:86})
}
function schoolLabel(c,g,s,ready){
  const x=s.point[0],y=s.point[1]
  const t=g.clock
  const col=s.giant?gold:ready?mint:milk
  const rx=shoalRadius(g.day)
  const ry=24
  for(let j=0;j<2;j++){
    const a=(t*.61+j*.5)%1
    c.globalAlpha=(1-a)*.5
    oval(c,x,y,rx*(.71+a*.58),ry*(.71+a*.58),null,col,1.38)
  }
  c.globalAlpha=1
  oval(c,x,y,rx,ry,'#2ccfc619','#030f1d80',4)
  oval(c,x,y,rx,ry,null,col,ready?2.5:1.22)
  const w=225
  const by=y-111
  panel(c,x-w/2,by,w,57,'#04131ee0',ready?mint:s.giant?gold:'#b6d8da62',6)
  label(c,s.fish.name,x,by+17,19,col,'center',710,w-14)
  label(c,s.metres.toFixed(1)+' m out   /   '+s.depth+' m deep',x,by+41,16,milk,'center',650)
  line(c,x,by+57,x,y-ry,col,1.26)
  jewel(c,x,y-ry,3.4,col)
  if(s.giant){
    caps(c,s.fish.kind,x,by-14,15,gold,'center',202)
  }
  g.buttons.push({key:'school'+s.index,x:x-w/2,y:by,w,h:57})
}
function castView(c,g,shot){
  const day=g.day
  const aim=g.mode!=='flight'
  const charging=g.mode==='charge'
  const value=charge(g)
  const cast=shot.cast,forecast=inspectCast(day,cast)
  const good=!!forecast.spot
  const color=charging&&value<1?milk:good?gold:'#ffb074'
  const [px,py]=shot.end
  const ex=px+cast.drift
  if(aim){
    for(let i=0;i<shot.arc.length;i+=1){
      const [x,y]=shot.arc[i]
      const r=i%3===0?3:2.2
      oval(c,x,y,r,r,color,ink,1)
    }
    for(const s of shot.schools)schoolLabel(c,g,s,forecast.spot?.fish===s.fish)
    oval(c,px,py,15,7,'#0000002c',gold,2)
    if(Math.abs(cast.drift)>4){
      line(c,px,py,ex,py,ink,5)
      line(c,px,py,ex,py,mint,2)
    }
    jewel(c,ex,py,7,ink);jewel(c,ex,py,5,mint)
    if(charging){
      arc(c,px,py,31,0,PI*2,ink,7)
      arc(c,px,py,31,-PI/2,PI*(value*2-.5),value>=1?gold:mint,4)
    }
  }
  c.save()
  shadow(c)
  const drift=flowAt(day)
  const wind=drift>0?'→':'←'
  const target=forecast.spot?.fish
  if(day.pin!=null){
    const mark=fishery[day.pin]
    const now=shot.schools.some(s=>s.fish===mark)
    caps(c,'Hunt   /   '+mark.name,365,34,17,gold,'left',370)
    label(c,now?'Target in these waters':day.chain===1?'Tag the prehistoric hunter':'Tag a catch here to follow it',365,63,17,milk,'left',620,370)
    button(c,g,'unpin',750,27,108,37,'X   Unpin',milk,15)
  }else if(day.trail!==null){
    caps(c,'Tag trail  /  '+(day.chain===1?'Prehistoric':'Abyss'),365,38,17,mint)
    label(c,'One cast before the trail goes cold',365,69,17,milk,'left',600)
  }else{
    caps(c,'Current   '+wind+'   '+Math.abs(drift).toFixed(2)+' m/s',368,38,16,mint)
    label(c,day.sky===2?'Storm   +35% catch value':'Tab   Cycle feeding rings',368,70,17,milk,'left',625)
  }
  shade(c,498,222,ink,'ff',true)
  const advice=target?'Bait on target':forecast.tip
  const call=!aim?'Line out':charging?value>=1?'Release to cast':'Hold for power':good?'Hold click or Space to cast':advice
  const hint=!aim?'Watch the drop':charging?Math.round(100*value)+'%   /   '+cast.metres.toFixed(1)+' m':good?
    (day.casts===0?'Aim with mouse or arrows   ·   Release at full power':'Tab   Next school   /   Match depth with 4'):forecast.detail
  serif(c,call,32,552,30,good?milk:gold,'left',680)
  label(c,hint,33,584,17,milk,'left',620,752)
  label(c,cast.metres.toFixed(1)+' m',940,557,29,gold,'right')
  label(c,rods[day.rod].range+' m max   /   '+cast.seconds.toFixed(1)+' s sink',940,586,16,mint,'right',630)
  c.restore()
  if(!aim)return
  rule(c,32,609,1216,'#90bfca')
  switchCell(c,g,'1','site','Ground',coasts[day.site].name,20,232)
  switchCell(c,g,'2','tide','Tide',tides[day.tide],256,213)
  switchCell(c,g,'3','rig','Tackle',rods[day.rod].name,478,201)
  switchCell(c,g,'4','depth','Depth',day.depth+' m',685,118)
  switchCell(c,g,'5','sky','Weather',weather[day.sky],813,164)
  if(!charging){
    button(c,g,'book',995,626,253,58,'B   Log & tackle    $'+day.coins,gold,19)
    button(c,g,'guide',995,550,253,46,'G   Atlas    '+Object.keys(day.best).length+' / 108',milk,18)
  }
}
export function strand(c,pts,tension){
  for(const [width,color] of [[4,'#040c13c7'],[2.13,tension>78?'#ff815b':'#fff3ba']]){
    c.beginPath()
    for(const pt of pts)c.lineTo(...pt)
    c.lineWidth=width;c.strokeStyle=color;c.stroke()
  }
}
function readBite(c,g,shot){
  const lift=g.mode==='strike'
  const dive=lift||shot.peck>.26
  const fish=g.spot?.fish
  const ready=fish&&shot.age>0
  const tell=lift?'Bite!  Lift now':dive?'Tap.  Wait.':ready?'Watch for the dive':fish?'Bait sinking':'Open water'
  shade(c,509,211,ink,'f9',true)
  c.save();shadow(c)
  if(fish){
    caps(c,fish.kind,33,600,15,gold)
    serif(c,fish.name,33,643,36,milk,'left',392)
    label(c,g.day.depth+' m deep   /   '+g.cast.metres.toFixed(1)+' m out',34,680,18,mint)
  }
  const tip=lift?'Click or press Space':'Lift only when the float dives'
  const ratio=lift?clamp(1-g.time/fish.bite,0,1):clamp(g.time/g.cast.seconds,0,1)
  const glow=lift?gold:dive?red:mint
  serif(c,tell,654,606,38,glow,'center',424)
  line(c,494,644,814,644,'#385364',4)
  line(c,494,644,494+ratio*320,644,glow,4)
  label(c,tip,654,676,20,milk,'center')
  if(fish){
    caps(c,'Bait camera',1247,601,15,gold,'right')
    label(c,lift?'Committed':g.strikes+' taps felt',1247,642,24,milk,'right')
    label(c,fish.cue,1247,678,17,mint,'right',650,368)
  }
  c.restore()
}
let ocean
export function oceanFrame(g,display){
  ocean??=makeOcean(document.querySelector('#sea'))
  return ocean(g,display)
}
export function waterView(c,g){
  const shot=oceanFrame(g)
  if(shot.arc)masthead(c,g)
  if(g.mode==='fight'){
    strand(c,shot.strand,g.f.tension)
    drawReadout(c,g,shot)
  }else if(g.mode==='wait'||g.mode==='strike')readBite(c,g,shot)
  else if(shot.arc)castView(c,g,shot)
  else{
    const ready=g.mode==='net',open=ready&&g.time>=.185
    shade(c,500,220,ink,'ee',true)
    serif(c,open?shot.heavy?'Secure the sling!':'Net now!':ready?'Get ready':shot.heavy?'Secured alongside':'Hauling in',640,590,42,gold,'center')
    if(ready){
      label(c,'Click or Space   /   '+Math.max(0,3.4-g.time).toFixed(1)+' s',640,643,22,milk,'center')
    }
  }
  if(!shot.arc)masthead(c,g)
}
