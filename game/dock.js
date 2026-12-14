import {ink,milk,gold,mint,red,box,oval,line,label,local,sin,cos,gradient,serif,caps,
  panel,shade,shadow,rule,compass,jewel,kgText,arc,PI} from './paint.js'
import {fishery,rods,coasts,resident,tides,weather} from './tidewater.js'
import {challenge,total,unsold,tagLevel,lengthOf} from './catch-log.js'
import {button} from './on-water.js'

const muted='#a9c6d2'
const money=val=>'$'+val.toLocaleString('en-US')
const disposition=item=>item.sold?'SOLD':item.tagged?'TAGGED':'KEPT'
const bestCatch=d=>d.log.reduce((a,b)=>!a||a.value<b.value?b:a,null)
const tally=d=>Object.keys(d.best).length+' / '+fishery.length
const lengthText=metres=>metres<1?Math.round(metres*100)+' cm':metres.toFixed(2)+' m'
function display(c,g,kind,oceanFrame,atlas=false){
  const x=atlas?370:351,y=atlas?307:235
  const yaw=(g.yaw??0)-.067
  oceanFrame(g,{kind,x,y,width:atlas?660:645,height:atlas?336:264,yaw,spin:atlas?.316:.193})
  c.save()
  c.fillStyle=gradient(c,0,0,0,720,'#01090f5d','#00102000','#010b14d1')
  c.fillRect(0,0,1280,720)
  const right=atlas?742:696
  c.fillStyle=gradient(c,right-73,0,right+93,0,'#02091300','#03111ae3','#07141dee')
  c.fillRect(right-73,0,1280-right+73,720)
  line(c,right,18,right,atlas?698:454,'#94bfca45',1)
  const light=kind?.tier>=3?'#ecc681':'#abe8e8'
  for(const s of [-1,1])for(const f of [-1,1]){
    const u=x+s*(atlas?333:310),v=y+f*(atlas?162:109)
    line(c,u,v,u-22*s,v,light+'9d',1.3)
    line(c,u,v,u,v-17*f,light+'9d',1.3)
  }
  if(!kind){
    compass(c,x,y,2.34);caps(c,'Five casts to chart the deep',x,y+91,16,mint,'center')
  }
  c.restore()
}
function ruler(c,kind,item){
  const len=lengthOf(kind,item.kg)
  const x=43,y=364,w=614
  line(c,x,y,x+w,y,'#badbd8a6',1)
  for(let j=0;j<=50;j++){
    const x0=x+w*j/50
    line(c,x0,y,x0,y-(j%10===0?14:j%5===0?9:4),j%5===0?gold:'#b3d6db97',1.5)
  }
  label(c,'0',x,y+16,14,muted)
  label(c,'Est. length   '+lengthText(len),x+w,y+17,15,muted,'right',650)
  caps(c,'Drag to turn   /   A  D',x+w/2,y+17,12,muted,'center',295,1.3)
}
function sample(c,g,item,land,oceanFrame){
  const d=g.day,over=d.casts===5
  const fish=fishery[item?.id]
  display(c,g,fish,oceanFrame)
  shadow(c)
  compass(c,55,53,.813)
  caps(c,land?(item.record?'Personal best    /    Weighed':'Catch weighed'):over?'Expedition complete':'Tackle house',92,35,15,gold)
  serif(c,fish?.name??'Widow’s Exchange',91,75,38,milk,'left',441)
  if(item){
    caps(c,fish.kind,657,39,14,fish.tier>=3?gold:mint,'right',206,1.4)
    label(c,'Cast '+item.cast+' / 5',657,74,17,muted,'right')
    ruler(c,fish,item)
    serif(c,kgText(item.kg),43,425,36,milk,'left',218)
    label(c,money(item.value),277,424,28,gold)
    label(c,item.rides+(item.rides===1?' wake':' wakes')+'   /   '+item.saves+(item.saves===1?' save':' saves'),657,414,19,mint,'right')
    label(c,item.elapsed.toFixed(1)+' s   ·   '+rods[item.rig].name,657,438,15,muted,'right',630)
  }else{
    label(c,'Sell a catch for tackle or tag it to follow a giant.',49,423,21,milk)
  }
}
function journal(c,g,land){
  const d=g.day,over=d.casts===5
  const last=d.log.at(-1)
  const x=730
  caps(c,'Day '+d.number+'  /  '+(over?'Final log':'Log')+'  ·  '+d.casts+' of 5 casts',x,35,16,mint)
  caps(c,'Catch value',1242,35,15,gold,'right')
  serif(c,d.log.length+' landed',x,79,32)
  serif(c,money(total(d)),1242,79,41,gold,'right')
  rule(c,x,111,512,gold)
  for(let i=0;i<5;i++){
    const a=d.log.find(r=>r.cast===i+1)
    const y=138+i*39
    if(a&&last===a&&land){
      c.fillStyle=gradient(c,714,0,1255,0,'#31707064','#19262c40')
      c.fillRect(715,y-17,535,36)
    }
    label(c,String(i+1).padStart(2,'0'),x,y,14,muted)
    label(c,a?a.name:d.casts>i?'Lost':'—',765,y,18,a?milk:muted,'left',a?710:470,177)
    if(a){
      label(c,kgText(a.kg),1054,y,17,milk,'right',670,105)
      label(c,money(a.value),1153,y,18,gold,'right',710,93)
      caps(c,disposition(a),1243,y,13,a.tagged?mint:muted,'right',79,.91)
    }
    line(c,x,y+19,1242,y+19,'#98d0d41d')
  }
  const wake=d.rides>=2
  label(c,'Goal  '+money(challenge(d))+(d.goalPaid?'    ✓ +$12':'    / +$12'),x,342,16,d.goalPaid?mint:muted)
  label(c,d.rides+(d.rides===1?' wake':' wakes')+(wake?'    ✓ +$36':'    / 2 for $36'),1242,342,16,wake?mint:muted,'right')
  rule(c,x,365,512,'#6399a6')
  caps(c,'Spendable',x,392,14,muted)
  serif(c,money(d.coins),x,428,34,gold)
  const proceeds=land?last.sold?0:last.value:unsold(d)
  if(proceeds>0){
    button(c,g,land?'sell':'sellAll',948,393,293,53,'S   Sell '+(land?'catch':'all')+'  +'+money(proceeds),gold,19)
  }else label(c,land?'Paid to purse':'No unsold catch',1240,421,19,mint,'right')
}
function market(c,g){
  const d=g.day,over=d.casts===5
  c.fillStyle='#04101aee';c.fillRect(0,463,1280,257)
  rule(c,40,464,1202,'#bba677')
  caps(c,'Tackle shop',41,488,15,gold)
  const text=g.notice||'Select a rig to buy or equip   ·   Gear stays with your boat'
  label(c,text,1243,487,17,g.notice?mint:muted,'right',670,906)
  rods.forEach((r,i)=>{
    const x=37+(i%3)*405,y=507+Math.floor(i/3)*62,w=391,h=55
    const owned=d.owned.includes(i),equipped=d.rod===i,afford=r.price<=d.coins
    const hot=g.mx>=x&&g.mx<x+w&&g.my>=y&&g.my<y+h
    const tone=equipped?mint:afford||owned?gold:muted
    panel(c,x,y,w,h,hot?'#235267':equipped?'#0c343d':'#10222f',hot?milk:tone+'7a',5)
    label(c,(i+1)+'   '+r.name,x+14,y+16,18,milk)
    caps(c,equipped?'Fitted':owned?'Equip':afford?'Buy '+money(r.price):money(r.price),x+w-12,y+16,14,tone,'right',119,1.12)
    label(c,r.hint+'  ·  '+r.range+' m',x+14,y+39,15,'#bdd3da','left',560,w-26)
    g.buttons.push({key:'rig'+i,x,y,w,h})
  })
  button(c,g,'guide',37,645,224,49,'G   Atlas    '+tally(d),mint,17)
  button(c,g,'history',270,645,171,49,'H   History',milk,17)
  button(c,g,'retry',450,645,188,49,'R   Replay day',milk,17)
  const latest=d.log.at(-1)
  const show=latest&&!latest.tagged&&latest.cast===d.casts
  if(show)button(c,g,'recent',648,645,186,49,'L   Last catch',milk,17)
  else label(c,'Seed  '+d.seed,740,670,16,muted,'center')
  button(c,g,over?'next':'back',844,645,394,49,over?'Space   Start next day':'Space   Return to sea',gold,19)
}
function report(c,g,item){
  const d=g.day
  const level=tagLevel(fishery[item.id])
  const over=d.casts>=5
  const trace=!item.sold&&!over&&level>0
  c.fillStyle='#061420ef';c.fillRect(0,463,1280,257)
  rule(c,40,464,1202,'#bba677')
  caps(c,trace?'A live trail   /   One cast only':item.sold?'Sale complete':over?'End of day':'In your hold',42,501,15,mint)
  if(trace){
    const next=resident(item.site,level===1?9:11)
    const alternate=resident(item.site,level===1?10:12)
    const note=level===2&&!item.rides?'   ·   Storm required for the mythic':''
    serif(c,'Tag to find '+next.name,42,542,30,milk,'left',682)
    label(c,'Or hunt '+alternate.name+note,43,580,18,muted,'left',650,685)
  }else{
    serif(c,over?'Settle at the tackle house':item.sold?'Proceeds banked':'Recorded in the atlas',42,542,30)
    label(c,'Atlas   '+tally(d)+'    /    '+Object.keys(d.medals).length+' of 16 legends landed',43,580,18,muted)
  }
  const available=rods.find((r,i)=>!d.owned.includes(i)&&r.price<=d.coins)
  const upcoming=rods.find((r,i)=>!d.owned.includes(i))
  caps(c,available?'Available now':'Tackle house',778,501,15,gold)
  label(c,available?available.name+'    '+money(available.price):upcoming?'Next    '+upcoming.name+'   '+money(upcoming.price):'All six rigs owned',778,541,22,milk)
  label(c,available?.hint??'Open the log to compare rigs',778,578,17,muted)
  if(trace)button(c,g,'tag',39,621,418,62,'T   Release & track    −'+money(item.value)+' sale',mint,19)
  else label(c,'Best day    '+money(d.history),43,653,20,muted)
  button(c,g,'book',474,621,317,62,'B   Shop & log',milk,20)
  button(c,g,'back',808,621,434,62,over?'Space   See day report':item.sold?'Space   Next cast':'Space   Keep & cast again',gold,20)
}
function history(c,g,oceanFrame){
  const d=g.day
  display(c,g,null,oceanFrame)
  box(c,0,0,1280,720,0,'#03121cf4')
  caps(c,'Logbook    /    Last seven expeditions',55,52,16,gold)
  serif(c,'Return passages',55,106,40)
  label(c,'Best day  '+money(d.history)+'     /     Atlas  '+tally(d),1211,99,21,mint,'right')
  rule(c,54,153,1157,gold)
  const cols=[55,156,305,451,593,747]
  ;['Day','Landed','Value','Heaviest','Wakes','Kept specimens'].forEach((text,i)=>caps(c,text,cols[i],184,14,gold))
  d.archive.forEach((run,i)=>{
    const y=233+i*52
    ;[run.number,run.caught,money(run.value),kgText(run.best),run.rides,run.kept.join(', ')||'—'].forEach((text,j)=>{
      label(c,text,cols[j],y,18,milk,'left',620,j===5?450:124)
    })
    line(c,57,y+23,1207,y+23,'#91aac643')
  })
  if(!d.archive.length)label(c,'Start your next day to archive this expedition.',640,374,23,milk,'center')
  button(c,g,'back',443,619,393,57,'B   Back to the log',gold)
}
function fightReview(c,g){
  const f=g.f
  const frames=[...g.recent.map(o=>o.state),f]
  const save=g.review
  const start=frames[0].elapsed,len=Math.max(.01,f.elapsed-start)
  const X=t=>61+(t-start)/len*575,Y=t=>486-.661*t
  panel(c,34,374,632,290,'#051520e6','#81c5ce82',12)
  caps(c,'Final '+len.toFixed(1)+' s   /   Tension',59,400,15,mint)
  label(c,'Peak '+Math.round(f.peak)+'%',634,400,16,gold,'right')
  box(c,61,422,575,13,0,'#a94c3d56')
  box(c,61,480,575,8,0,'#ce984646')
  line(c,61,486,636,486,'#c6e3ee54',1.2)
  for(let j=1;j<frames.length;j++){
    const a=frames[j-1],b=frames[j]
    const tone=b.scrape||b.tension>=78?red:b.tension<12?gold:mint
    line(c,X(a.elapsed),Y(a.tension),X(b.elapsed),Y(b.tension),tone,2.7)
  }
  jewel(c,636,Y(f.tension),5.4,red)
  if(save){
    const x=X(save.state.elapsed)
    line(c,x,417,x,494,gold,1.25)
    jewel(c,x,Y(save.state.tension),5.9,milk)
    const dt=(save.ticks/120).toFixed(2)+' s'
    caps(c,'Alternate input   /   '+dt+' before loss',60,523,14,gold)
    serif(c,save.command,60,566,31)
    const result=save.net?'Net ready':Math.round(save.tension)+'% tension    ·    '+save.room.toFixed(1)+' m clear'
    label(c,result,61,608,21,mint)
    label(c,'Projected at the instant of loss',61,639,15,muted,'left',600)
  }else{
    caps(c,'Try on your next run',60,531,15,gold)
    label(c,f.fish.cue,60,579,23,milk,'left',720,573)
    label(c,'Watch for the windup. Leave room to turn.',60,624,17,muted)
  }
}
export function dockView(c,g,oceanFrame){
  const d=g.day
  const land=g.mode==='land'
  if(g.mode==='history')return history(c,g,oceanFrame)
  if(g.mode==='lost'){
    const fish=g.spot?.fish
    display(c,g,fish,oceanFrame)
    caps(c,'Cast '+d.casts+' of 5   /   Lost',756,154,16,red)
    serif(c,g.why,754,219,41,milk,'left',479)
    label(c,fish?.name??'No target',756,280,24,gold)
    const words=(g.tip||'Try another feeding ring.').split(' ')
    let row='',y=334
    for(const part of words){
      if((row+part).length>40){label(c,row,756,y,19,milk);row='';y+=30}
      row+=part+' '
    }
    label(c,row,756,y,19,milk)
    if(g.f&&g.f.end&&g.f.end!=='net'){
      label(c,'Saves   '+g.f.saves+'    /    Wakes   '+g.f.rides+'    /    '+g.f.elapsed.toFixed(1)+' s',756,447,18,muted)
      fightReview(c,g)
    }
    button(c,g,'back',756,513,446,59,d.casts===5?'Space   Day log':'Space   Cast again',gold)
    return
  }
  const item=land?d.log.at(-1):bestCatch(d)
  c.save()
  sample(c,g,item,land,oceanFrame)
  journal(c,g,land)
  c.restore()
  if(land)report(c,g,item)
  else market(c,g)
}
function habitat(f){
  if(f.slot===13)return 'Storm at high tide   /   Deep ring'
  if(f.tier===3)return 'Release one tagged catch here. Follow it next cast.'
  if(f.tier===4)return 'Release a prehistoric catch here. Follow it next cast.'
  if(f.tier===5)return 'Tag a prehistoric fish. Ride its wake or call a storm.'
  const when=tides[[1,0,2][Math.floor(f.slot/3)]]
  return when+'    /    '+Math.max(1,f.depth-Number(f.slot>5))+' m deep'+(f.slot===2?'    /    No storm':'')
}
export function fieldGuide(c,g,oceanFrame){
  const d=g.day
  const kind=resident(g.page,g.pick)
  const caught=d.best[kind.name]
  display(c,g,kind,oceanFrame,true)
  c.save()
  shadow(c)
  compass(c,54,49,.827)
  caps(c,'Field atlas   /   '+tally(d),92,39,16,gold)
  caps(c,kind.kind+'   •   No. '+String(kind.id+1).padStart(3,'0'),92,68,14,mint)
  serif(c,kind.name,40,113,37,milk,'left',478)
  label(c,caught?'Best   '+kgText(caught):'Uncaught',701,111,18,caught?mint:muted,'right')
  caps(c,'Drag or A / D to turn',367,477,12,muted,'center')
  label(c,habitat(kind),41,516,19,milk,'left',665,653)
  label(c,kind.cue+'    /    '+kind.taps+(kind.taps===1?' tap':' taps'),41,551,17,mint,'left',620,646)
  label(c,'Typical   '+kgText(kind.kg)+'    ·    '+money(kind.price)+'    ·    '+kind.bite.toFixed(2)+' s to lift',41,583,17,muted)
  c.restore()
  if(d.casts<5)button(c,g,'plan',41,620,382,59,d.pin===kind.id?'Space   Clear hunt':'Space   Plot a hunt',gold,20)
  else label(c,'Chart a hunt on the next day',42,649,19,gold)
  button(c,g,'back',439,620,262,59,'B   Back',milk,19)
  const x=766
  button(c,g,'prev',x,27,62,45,'‹ Q',milk,17)
  button(c,g,'page',1180,27,63,45,'E ›',milk,17)
  serif(c,coasts[g.page].name,1007,48,27,milk,'center',327)
  caps(c,'Ground 0'+(g.page+1)+' / 08     ·     ↑ ↓  Browse',1006,95,14,mint,'center')
  for(let j=0;j<14;j++){
    const row=resident(g.page,j)
    const y=120+j*40
    const hot=g.mx>x&&g.mx<1244&&g.my>y&&g.my<y+38
    const active=j===g.pick
    const tone=row.tier===5?gold:row.tier===4?red:row.tier>=3?mint:milk
    if(active||hot)panel(c,x,y,477,37,active?'#19434e':'#142837',active?gold:'#68919a',4)
    else line(c,x,y+38,1242,y+38,'#c0d9e024')
    const cond=j<9?['High','Flood','Ebb'][Math.floor(j/3)]:j===13?'Storm':row.kind
    label(c,cond,x+11,y+18,15,active?milk:muted,'left',600,98)
    label(c,row.name,x+124,y+18,18,tone,'left',700,213)
    const best=d.best[row.name]
    label(c,best?kgText(best):d.pin===row.id?'HUNT':'—',1229,y+18,16,best?mint:gold,'right',700,108)
    g.buttons.push({x,y,w:477,h:37,key:'pick'+j})
  }
}
