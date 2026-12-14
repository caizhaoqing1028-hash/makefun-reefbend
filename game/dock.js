import { sea } from './water.js'
import { ink,milk,gold,mint,red,box,oval,line,label,local,sin,gradient } from './paint.js'
import { fishery,rods } from './tidewater.js'
import { challenge,total } from './catch-log.js'
import { drawFish } from './species.js'
import { button } from './on-water.js'

export function dockView(c,g) {
  const d=g.day,land=g.mode==='land',over=d.casts>=5
  sea(c,d,g.clock)
  box(c,0,0,1280,720,0,'#06263d66')
  if(g.mode==='lost'){
    box(c,308,215,664,280,28,ink,milk,3)
    label(c,g.why,640,281,45,gold,'center')
    label(c,g.tip,640,352,20,milk,'center')
    button(c,g,'back',455,403,370,55,over?'Day log   ·   Space':'Cast again   ·   Space',mint)
    return
  }
  const item=land?d.log.at(-1):d.log.reduce((a,b)=>!a||a.kg<b.kg?b:a,null)
  box(c,36,33,1208,654,31,ink,milk,3)
  label(c,land?'ON THE SCALE':over?'DAY '+d.number+'   /   FINAL LOG':'TACKLE SHED',74,85,36,gold)
  label(c,'Seed '+d.seed+'    ·    '+d.casts+' / 5 casts',745,85,18,milk,'right')
  box(c,66,133,688,329,20,gradient(c,0,133,0,462,'#fff9dd','#ffc469'))
  for(let i=0;i<=60;i++){
    const x=103+i*10.2
    line(c,x,413,x,413-(i%5===0?19:8),ink,i%5===0?2:1)
    if(i%10===0)label(c,i*2+' cm',x,435,14,ink,'center')
  }
  if(item){
    const f=fishery.find(f=>f.name===item.name)
    const width=133+Math.min(311,Math.sqrt(item.kg)*95)
    label(c,item.name,729,170,26,ink,'right')
    label(c,item.kg.toFixed(1)+' kg',729,234,40,ink,'right',900,163)
    oval(c,103+width*.5,382,width*.45,9,'#9d543239')
    drawFish(c,f,103,f.name==='Roosterfish'?295:282,width,-1,.006,g.clock,.14)
    if(item.record)label(c,'PERSONAL BEST',730,284,15,'#a43b24','right')
  }else label(c,'No landings yet',410,300,39,ink,'center')
  label(c,'DAY VALUE',786,74,17,mint)
  label(c,'$'+total(d),1200,86,55,gold,'right')
  label(c,d.log.length+' landed',786,108,25,milk)
  line(c,785,143,1205,143,'#45818b',2)
  for(let i=0;i<5;i++){
    const a=d.log[i],y=176+i*45
    label(c,a?a.name:'—',787,y,20,milk)
    if(a){
      label(c,a.kg.toFixed(1)+' kg',1053,y,18,milk,'right')
      label(c,'$'+a.value,1120,y,19,gold,'right')
      label(c,a.sold?'SOLD':'KEPT',1200,y,15,mint,'right')
    }
  }
  label(c,'Goal $'+challenge(d)+(total(d)>=challenge(d)?' ✓':'')+'    /    Best day $'+d.history,789,412,18,mint)
  label(c,'Purse   $'+d.coins,789,446,23,gold)
  if(land){
    if(!item.sold)button(c,g,'sell',979,422,228,45,'S   Sell for $'+item.value,gold)
    label(c,item.sold?'Added to purse':'Keep it or sell for tackle',80,514,24,milk)
    label(c,'Peak load  '+Math.round(g.f.peak)+'%    /    '+g.f.saves+' saves    /    '+g.f.elapsed.toFixed(1)+' s',80,553,19,mint)
    button(c,g,'book',778,515,428,57,'B   Open log & buy tackle',mint)
    button(c,g,'back',778,594,428,57,over?'Space   Day report':'Space   Next cast',gold)
    label(c,'Field guide    '+Object.keys(d.best).length+' / 9 species',80,623,20,milk)
  } else {
    if(d.log.some(a=>!a.sold))button(c,g,'sellAll',1014,420,193,44,'S   Sell kept fish',gold,17)
    for(let i=0;i<3;i++){
      const rig=rods[i],x=68+i*387
      const state=i===d.rod?'Fitted':d.owned.includes(i)?'Equip':'Buy $'+rig.price
      button(c,g,'rig'+i,x,485,363,50,(i+1)+'   '+rig.name+'    /    '+state,i===d.rod?mint:milk,19)
      label(c,rig.hint+'  ·  '+rig.range+' m',x+8,563,17,milk)
    }
    button(c,g,'guide',69,602,311,52,'G   Field guide    '+Object.keys(d.best).length+' / 9')
    button(c,g,'retry',397,602,333,52,'R   Replay day · roll back')
    button(c,g,over?'next':'back',747,602,459,52,over?'Space   Start next day':'Space   Return to water',gold)
  }
}
export function fieldGuide(c,g) {
  box(c,0,0,1280,720,0,ink)
  label(c,'FIELD GUIDE   /   PERSONAL BESTS',44,49,32,gold)
  fishery.forEach((f,i)=>{
    const x=40+i%3*402,y=96+Math.floor(i/3)*176
    box(c,x,y,389,161,15,'#12495a')
    drawFish(c,f,x+16,y+86,142,-1,.02,g.clock)
    label(c,f.name,x+178,y+32,22,milk)
    label(c,f.style.toUpperCase()+'   ·   '+f.taps+' taps',x+178,y+68,17,mint)
    label(c,'$'+f.rate+' / kg',x+178,y+99,17,gold)
    label(c,g.day.best[f.name]?g.day.best[f.name].toFixed(1)+' kg':'Not caught',x+178,y+132,18,milk)
  })
  button(c,g,'book',460,636,360,55,'Back to log   ·   B',gold)
}
