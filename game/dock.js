import { sea } from './water.js'
import { ink,milk,gold,mint,red,box,oval,line,label,local,sin,gradient } from './paint.js'
import { fishery,rods,coasts,giantFor } from './tidewater.js'
import { challenge,total,unsold } from './catch-log.js'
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
  if(!g.notice)label(c,'Seed '+d.seed+'    ·    '+d.casts+' / 5 casts',745,85,18,milk,'right')
  box(c,66,133,688,329,20,gradient(c,0,133,0,462,'#fff9dd','#ffc469'))
  for(let i=0;i<=60;i++){
    const x=103+i*10.2
    line(c,x,413,x,413-(i%5===0?19:8),ink,i%5===0?2:1)
    if(i%10===0)label(c,i*2+' cm',x,435,14,ink,'center')
  }
  if(item){
    const f=fishery.find(f=>f.name===item.name)
    const maxWidth=f.style==='roll'?316:f.style==='sprint'?388:f.style==='dive'?382:427
    const width=Math.min(maxWidth,133+Math.sqrt(item.kg)*95)
    label(c,item.name,729,170,26,ink,'right')
    label(c,item.kg.toFixed(1)+' kg',729,234,40,ink,'right',900,163)
    oval(c,103+width*.5,382,width*.45,9,'#9d543239')
    drawFish(c,f,103,f.name==='Roosterfish'?295:282,width,-1,.006,g.clock,.14)
    label(c,'$'+item.value+' value',727,333,24,'#813323','right')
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
      label(c,a.sold?'SOLD':a.tagged?'TAG':'KEPT',1200,y,15,mint,'right')
    }
  }
  label(c,'Goal $'+challenge(d)+(d.goalPaid?'   +$12 paid':'   /   +$12 bonus')+'    ·    Best $'+d.history,789,397,17,mint)
  label(c,'Purse   $'+d.coins,789,446,23,gold)
  if(land){
    if(!item.sold)button(c,g,'sell',979,422,228,45,'S   Sell for $'+item.value,gold)
    label(c,item.sold?'Added to purse':over?'Keep it in your day log':'Next cast keeps this fish',80,514,24,milk)
    label(c,'Peak load  '+Math.round(g.f.peak)+'%    /    '+g.f.saves+' saves    /    '+g.f.elapsed.toFixed(1)+' s',80,553,19,mint)
    button(c,g,'book',778,515,428,57,'B   Open log & buy tackle',mint)
    button(c,g,'back',778,594,428,57,over?'Space   Day report':'Space   Next cast',gold)
    if(!item.sold&&!over)button(c,g,'tag',69,596,645,57,'T   Release it to follow '+giantFor(d.site).name+' next cast',mint,21)
    else label(c,'Field guide    '+Object.keys(d.best).length+' / 12 species',80,623,20,milk)
  } else {
    const pending=unsold(d)
    if(pending)button(c,g,'sellAll',993,420,214,44,'S   Sell for $'+pending,gold,17)
    if(g.notice)label(c,g.notice,748,85,19,gold,'right',800,285)
    for(let i=0;i<3;i++){
      const rig=rods[i],x=68+i*387
      const state=i===d.rod?'Fitted':d.owned.includes(i)?'Equip':'Buy $'+rig.price
      button(c,g,'rig'+i,x,485,363,50,(i+1)+'   '+rig.name+'    /    '+state,i===d.rod?mint:milk,19)
      label(c,rig.hint+'  ·  '+rig.range+' m',x+8,563,17,milk)
    }
    button(c,g,'guide',69,602,311,52,'G   Field guide    '+Object.keys(d.best).length+' / 12')
    button(c,g,'retry',397,602,333,52,'R   Replay day · roll back')
    button(c,g,over?'next':'back',747,602,459,52,over?'Space   Start next day':'Space   Return to water',gold)
  }
}
export function fieldGuide(c,g) {
  box(c,0,0,1280,720,0,ink)
  label(c,'FIELD GUIDE   /   PERSONAL BESTS',44,49,32,gold)
  if(g.page===1){
    label(c,'Last seven days    /    catch value, top weight and kept fish',64,115,22,mint)
    if(!g.day.archive.length)label(c,'Finish a day to start your archive.',640,335,26,milk,'center')
    g.day.archive.forEach((day,i)=>{
      const y=178+i*62
      label(c,'Day '+day.number,64,y,22,milk)
      label(c,day.caught+' landed',225,y,21,mint)
      label(c,'$'+day.value,412,y,24,gold)
      label(c,day.best.toFixed(1)+' kg',557,y,20,milk)
      label(c,day.kept.join(', ')||'—',732,y,18,milk,'left',700,464)
    })
  }else{
    for(let i=0;i<3;i++){
      const x=44+i*400
      label(c,coasts[i].name,x,104,24,mint)
      for(let j=0;j<4;j++){
        const f=j===3?giantFor(i):fishery[3*i+j]
        const y=136+119*j
        box(c,x,y,380,109,14,j===3?'#584048':'#12495a')
        drawFish(c,f,x+15,y+62,131,-1,.02,g.clock,.35)
        const best=g.day.best[f.name]
        label(c,f.name,x+163,y+24,21,milk)
        label(c,f.style.toUpperCase()+'   ·   '+f.taps+(f.taps===1?' tap':' taps'),x+163,y+54,16,mint)
        label(c,'$'+f.rate+'/kg    '+(best?best.toFixed(1)+' kg':j===3?'Tag to find':'Uncaught'),x+163,y+83,16,gold)
      }
    }
  }
  button(c,g,'page',236,635,392,55,g.page?'Space   Field guide':'Space   Day archive',mint)
  button(c,g,'book',647,635,392,55,'Back to log   ·   B',gold)
}
