import { charge } from './angler.js'
import { clamp, canTow, towCost } from './line-fight.js'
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
  const fight=g.mode==='fight'
  const play=g.mode==='fight'||g.mode==='wait'||g.mode==='strike'
  const current=play||g.mode==='flight'||g.mode==='net'||g.mode==='lift'
  const cast=current?day.casts:day.casts+1
  shade(c,0,current?158:110,ink,'e4')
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
  const ledger=fight&&day.log.length>1
  const x=ledger?919:945
  const latest=day.log.at(-1)
  if(ledger){
    c.save()
    c.shadowBlur=0
    c.fillStyle=gradient(c,902,0,1276,0,'#020a1300','#01091389','#020914a0')
    c.fillRect(900,0,380,96+Math.min(3,day.log.length)*27)
    c.restore()
  }
  caps(c,'Day log',x,29,14,gold)
  caps(c,'Catch value',1250,29,14,gold,'right')
  label(c,day.log.length+' landed',x,61,26)
  serif(c,'$'+total(day),1250,62,34,milk,'right',146)
  rule(c,x,85,1250-x,gold)
  if(ledger){
    day.log.slice(-3).forEach((entry,j)=>{
      const y=105+j*26
      label(c,entry.name,x,y,16,milk,'left',730,143)
      label(c,kgText(entry.kg),1148,y,16,milk,'right',640,83)
      label(c,'$'+entry.value,1210,y,16,gold,'right',750,59)
      caps(c,entry.tagged?'Tag':entry.sold?'Sold':'Kept',1252,y,11,entry.tagged?mint:milk,'right',36,.26)
    })
  }else if(latest){
    label(c,latest.name,x,104,17,milk,'left',700,188)
    label(c,kgText(latest.kg),1250,104,17,mint,'right')
  }else{
    label(c,'First catch awaits',x,104,16,milk,'left',620)
    label(c,'$'+day.coins+' bank',1250,104,16,gold,'right')
  }
  c.restore()
  const by=play?189:122
  const bx=play?28:1051
  button(c,g,'mute',bx,by,96,31,g.muted?'Muted  M':'Sound  M',milk,14)
  button(c,g,'pause',bx+103,by,96,31,'Pause  P',milk,14)
  if(g.mode==='aim')button(c,g,'chart',28,108,181,39,'C   Sea chart   ›',mint,17)
  if(fight){
    const ready=day.fuel&&canTow(g.f)
    if(ready){
      const urgent=g.f.tension>78||g.f.scrape
      button(c,g,'tow',bx,230,199,34,'E   Tow once   +'+towCost+' m out',urgent?gold:mint,15)
    }else{
      c.save();shadow(c)
      label(c,day.fuel?'Tow needs 3 m spare':'Tow spent',bx+5,247,16,mutedText)
      c.restore()
    }
  }
}
const mutedText='#b9d3df'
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
  const w=228
  const by=y-106
  panel(c,x-w/2,by,w,62,'#04131eed',ready?mint:s.giant?gold:'#b6d8da62',6)
  label(c,s.fish.name,x,by+18,20,col,'center',740,w-14)
  label(c,s.metres.toFixed(1)+' m out   /   '+s.depth+' m deep',x,by+45,17,milk,'center',640)
  line(c,x,by+62,x,y-ry,col,1.26)
  jewel(c,x,y-ry,3.4,col)
  if(s.giant||s.fish.tier===6){
    c.save();shadow(c)
    caps(c,s.fish.kind,x,by-14,15,gold,'center',202);c.restore()
  }
  g.buttons.push({key:'school'+s.index,x:x-w/2,y:by,w,h:62})
}
function driftArrow(c,x,y,d,tone){
  const side=Math.sign(d)
  if(Math.abs(d)<7)return
  const stop=x+d
  for(const [col,w] of [[ink,5.8],[tone,2.5]])line(c,x,y,stop-side*5,y,col,w)
  poly(c,[[stop,y],[stop-side*11,y-6],[stop-side*11,y+6]],tone,ink,1.25)
}
function aimRibbon(c,g,shot,color,good){
  const charging=g.mode==='charge'
  c.save()
  c.beginPath()
  for(const dot of shot.arc)c.lineTo(...dot)
  c.lineWidth=3.2;c.strokeStyle='#030d18bc';c.stroke()
  c.lineWidth=1.612;c.strokeStyle=color+'d4';c.stroke()
  c.setLineDash([3.8,14.4])
  c.lineDashOffset=-g.clock*39
  c.lineWidth=7.81;c.strokeStyle='#081522cb';c.stroke()
  c.lineWidth=5.226;c.strokeStyle=good?gold:color;c.stroke()
  c.restore()
  if(charging){
    const u=Math.floor(60*charge(g))
    const [x,y]=shot.arc[u]
    oval(c,x,y,6.13,6.13,milk,ink,2)
  }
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
  polishPole(c,g,shot)
  if(aim){
    aimRibbon(c,g,shot,color,good)
    oval(c,...shot.lure,2.61,3.63,gold,ink,1.07)
    if(shot.beacon){
      const [x,y]=shot.beacon
      const [u,v]=shot.guided
      c.save()
      const phase=(g.clock*1.37)%1
      c.setLineDash([1.4,8])
      c.lineDashOffset=-41*g.clock
      line(c,x,y,u,v,mint,2.3)
      c.setLineDash([])
      c.globalAlpha=.83*(1-phase)
      oval(c,x,y,9+phase*39,3+phase*15,null,gold,2.33)
      c.restore()
    }
    for(const s of shot.schools)schoolLabel(c,g,s,forecast.spot?.fish===s.fish)
    oval(c,px,py,15,7,'#0000002c',gold,2)
    driftArrow(c,px,py,cast.drift,mint)
    jewel(c,ex,py,7,ink);jewel(c,ex,py,5,mint)
    if(charging){
      arc(c,px,py,31,0,PI*2,ink,8.3)
      arc(c,px,py,31,-PI/2,PI*(value*2-.5),value>=1?gold:mint,5.2)
    }
  }else if(shot.live){
    strand(c,shot.live,52)
    oval(c,...shot.lure,3.8,5.1,gold,ink,1.3)
  }
  c.save()
  shadow(c)
  const drift=flowAt(day)
  const wind=drift>0?'→':'←'
  const target=forecast.spot?.fish
  if(day.pin!=null&&(day.trail===null||day.trail===fishery[day.pin].site)){
    const mark=fishery[day.pin]
    const now=shot.schools.some(s=>s.fish===mark)
    caps(c,'Hunt   /   '+mark.name,365,34,17,gold,'left',370)
    const link=mark.tier===3?'Tag a catch to uncover it':day.chain===1?'Tag the prehistoric hunter':'Tag a catch, then a prehistoric fish'
    const text=now?'Target in these waters':mark.site!==day.site?'Return to '+coasts[mark.site].name:
      mark.slot<9||mark.slot===13?'G   Check tide and weather':link
    label(c,text,365,63,17,milk,'left',620,370)
    button(c,g,'unpin',750,27,108,37,'X   Unpin',milk,15)
  }else if(day.trail!==null){
    const mark=fishery[day.lastGuide]
    const active=day.trail===day.site
    caps(c,active?'Tag trail  /  '+(day.chain===1?'Prehistoric':'Abyss'):'Return to '+coasts[day.trail].name,
      365,38,17,active?mint:red,'left',514)
    label(c,active?'Follow '+(mark?.name??'the beacon')+'    ·    1 cast':'Casting here will spend the live tag',365,69,17,milk,'left',600)
  }else{
    caps(c,'Current   '+wind+'   '+Math.abs(drift).toFixed(2)+' m/s',368,38,16,mint)
    label(c,day.sky===2?'Storm   +35% catch value':'Tab   Cycle feeding rings',368,70,17,milk,'left',625)
  }
  shade(c,498,222,ink,'ff',true)
  const advice=target?'Bait on target':forecast.tip
  const call=!aim?'Line out':charging?value>=1?'Release to cast':'Hold for power':good?'Hold click or Space to cast':advice
  const hint=!aim?'Watch the drop':charging?(target?target.name+'   ·   '+target.cue:'Aim for a feeding ring'):good?
    (day.casts===0?'Aim with mouse or arrows   ·   Release at full power':'Tab   Next school   /   Match depth with 4'):forecast.detail
  serif(c,call,32,552,30,good?milk:gold,'left',680)
  label(c,hint,33,584,18,milk,'left',630,658)
  label(c,cast.metres.toFixed(1)+' m',940,557,29,gold,'right')
  label(c,rods[day.rod].range+' m max   /   '+cast.seconds.toFixed(1)+' s sink',940,586,17,mint,'right',630)
  if(charging){
    caps(c,'Cast power',997,551,14,gold)
    label(c,Math.round(100*value)+'%',1247,551,24,value>=1?gold:milk,'right')
    line(c,998,584,1246,584,'#3a515e',9)
    line(c,998,584,998+248*value,584,value>=1?gold:mint,7.5)
    for(let j=1;j<10;j++)line(c,998+24.8*j,580,998+24.8*j,588,'#081b21c7',1.5)
  }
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
  }else{
    const data=forecast.spot
    caps(c,data?'Feeding at':'Check cast',1001,633,14,data?mint:red)
    const result=data?data.depth+' m   ·   '+data.fish.taps+(data.fish.taps===1?' tap':' taps'):forecast.tip
    label(c,result,1001,666,21,milk,'left',690,231)
  }
}
export function strand(c,pts,tension){
  for(const [width,color] of [[5.04,'#040c13da'],[2.57,tension>78?'#ff815b':'#fff3ba']]){
    c.beginPath()
    for(const pt of pts)c.lineTo(...pt)
    c.lineWidth=width;c.strokeStyle=color;c.stroke()
  }
}
function polishPole(c,g,shot){
  c.save()
  c.beginPath()
  shot.pole.forEach(pt=>c.lineTo(...pt))
  c.strokeStyle='#07111984';c.lineWidth=3.5;c.stroke()
  c.strokeStyle='#8ca8b6b3';c.lineWidth=1.18;c.stroke()
  for(let i=0;i<8;i++){
    const u=Math.round(28*(1-(1-i/7)**1.385))
    const [x,y]=shot.pole[u]
    oval(c,x,y,1.6,1.65,i===7?milk:gold,ink,1.12)
  }
  c.restore()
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
    label(c,lift?'Committed':g.strikes+(g.strikes===1?' tap felt':' taps felt'),1247,642,24,milk,'right')
    label(c,fish.cue,1247,678,17,mint,'right',650,368)
  }
  c.restore()
}
export function waterView(c,g,shot){
  if(shot.arc)masthead(c,g)
  if(g.mode==='fight'){
    polishPole(c,g,shot)
    strand(c,shot.strand,g.f.tension)
    const [x,y]=shot.mouth
    oval(c,x,y,3.4,3.4,g.f.tension>78?red:gold,ink,1.35)
    drawReadout(c,g,shot)
  }else if(g.mode==='wait'||g.mode==='strike')readBite(c,g,shot)
  else if(shot.arc)castView(c,g,shot)
  else{
    polishPole(c,g,shot)
    strand(c,shot.strand,56)
    const ready=g.mode==='net',open=ready&&g.time>=.185
    const kind=g.f.fish
    shade(c,500,220,ink,'ee',true)
    const title=open?shot.heavy?'Secure the sling!':'Net now!':ready?'Get ready':shot.heavy?'Secured alongside':'Hauling in'
    c.save()
    shadow(c)
    caps(c,kind.kind,31,591,16,gold)
    serif(c,kind.name,31,634,32,milk,'left',339)
    label(c,g.f.elapsed.toFixed(1)+' s   /   Wakes  '+g.f.rides+'   /   Saves  '+g.f.saves,32,674,17,mint)
    serif(c,title,640,589,38,gold,'center',479)
    if(ready){
      line(c,468,632,812,632,'#3b5461',4)
      line(c,468,632,468+344*Math.max(0,1-g.time/3.4),632,gold,4)
      label(c,'Click or Space   /   '+Math.max(0,3.4-g.time).toFixed(1)+' s',640,666,21,milk,'center')
    }else label(c,'Weighing the catch…',640,647,21,milk,'center')
    const lift=ready?0:Math.min(1,g.time/.733)
    const value=g.kg*(1-(1-lift)**3)
    caps(c,ready?'Line load':'Scale reading',1246,591,15,gold,'right')
    serif(c,ready?Math.round(g.f.tension)+'%':kgText(value),1246,636,38,milk,'right')
    label(c,ready?'Peak  '+Math.round(g.f.peak)+'%':lift===1?'Weight locked':'Steady the load',1246,675,17,mint,'right')
    c.restore()
  }
  if(!shot.arc)masthead(c,g)
}
