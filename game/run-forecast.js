import { gap, projectRun, remaining, wakeBand, clamp } from './line-fight.js'
import { behaviour } from './tidewater.js'
import { ink, milk, gold, mint, red, label, line, poly, sin, cos, PI, local, gradient,
  caps, shade, jewel, arc, rule, serif, panel, shadow } from './paint.js'

const losses={'Reef snag':'SNAG','Line snapped':'SNAP','Empty spool':'OUT OF LINE','Slack hook':'HOOK OFF'}
const direction=side=>side<0?'LEFT':'RIGHT'
const keyFor=side=>side<0?'A':'D'
const seconds=t=>(Math.ceil(Math.max(0,t)*10)/10).toFixed(1)+' s'
function prediction(f,reel,sweep) {
  const future=projectRun(f,reel,sweep)
  const failure=losses[future.end]
  const room=future.wall-Math.abs(future.lane)
  const cost=future.saves>f.saves
  let result=room.toFixed(1)+' m clear'
  if(future.rides>f.rides)result='WAKE  −2 m'
  if(cost)result='SAVE +1.25 m'
  if(future.scrape)result='SCRAPE'
  if(future.end==='net')result='NET'
  if(failure)result=failure
  return {reel,sweep,result,room,cost,ride:future.rides>f.rides,unsafe:!!failure||future.scrape>0}
}
export function comparePulls(f) {
  if(f.phase==='rest'&&!f.scrape)return []
  const away=f.scrape?-Math.sign(f.lane):-f.side
  return [prediction(f,true,0),prediction(f,false,0),prediction(f,false,away)]
}
function tension(c,f) {
  const val=Math.min(99,Math.round(f.tension))
  const tone=f.tension>78?red:f.tension<16?gold:mint
  const angle=x=>PI*(.74+1.52*x/100)
  local(c,97,632)
  arc(c,0,0,66,angle(0),angle(100),'#bfccd245',2)
  arc(c,0,0,53,angle(0),angle(100),'#365064',7)
  arc(c,0,0,53,angle(78),angle(100),'#8e382b',6)
  arc(c,0,0,53,angle(0),angle(val),tone,6)
  for(let i=0;i<=100;i+=5){
    const a=angle(i)
    const u=cos(a),v=sin(a)
    const r=i%10?62:67
    line(c,u*59,v*59,u*r,v*r,i>=80?red:'#d6e6e5',1.27)
  }
  jewel(c,cos(angle(val))*53,sin(angle(val))*53,5.1,milk)
  label(c,val+'%',0,-4,32,milk,'center',820)
  caps(c,'Tension',0,22,13,tone,'center',96,.91)
  c.restore()
}
function reefNeedle(c,g,shot,options){
  const f=g.f
  const side=f.scrape?Math.sign(f.lane):f.side
  const [x,y]=shot.reef
  const anchor=clamp(x,88,1192)
  const bottom=clamp(y,431,498)
  const room=f.scrape?0:gap(f)
  const warn=f.scrape||options[1]?.unsafe
  const tone=warn?red:gold
  const band=wakeBand(f)
  const w=176
  const start=anchor-w/2
  c.save()
  c.shadowBlur=0
  line(c,anchor,bottom-18,anchor,bottom+13,tone,1.5)
  jewel(c,anchor,bottom-18,4.6,tone)
  panel(c,start,bottom+7,w,35,'#021420e8',tone,4)
  shadow(c)
  const call=f.scrape?'SNAG IN '+seconds((f.rig.grace??.92)-f.scrape):'REEF  '+room.toFixed(1)+' m'
  label(c,call,anchor,bottom+23,19,tone,'center',800,w-14)
  c.restore()
  if(!band)return
  const py=bottom+42
  const at=n=>anchor-side*(w/2)*(n/f.wall-1)
  line(c,start+1,py,start+w-1,py,ink,7)
  line(c,at(band[0]),py,at(band[1]),py,mint,6)
  jewel(c,at(room),py,5.5,milk)
}
function instruction(f,options){
  if(f.scrape)return 'Release + '+keyFor(-Math.sign(f.lane))+' to free the line'
  if(f.motor>0)return 'Tow used   /   +3 m out'
  if(f.fray>0)return 'Line saved   /   +1.25 m out'
  if(f.glide>0)return 'Rode the wake!   −2 m'
  if(f.slack>0)return 'Slack!   Take up line'
  if(!options.length)return 'Wind now to gain line'
  if(f.tension>84)return 'Ease off the reel'
  if(options.every(o=>o.unsafe))return 'Alternate pulls and sweeps'
  if(options[1].unsafe&&!options[2].unsafe)return 'Release + sweep '+direction(-f.side).toLowerCase()
  if(options.some(o=>o.ride))return 'Catch the wake   /   −2 m'
  if(options[0].unsafe&&!options[1].unsafe)return 'Release to cushion the run'
  return 'Sweep with A / D or mouse'
}
function outcomes(c,g,choices){
  const f=g.f
  const axis=+g.keys.has('right')-g.keys.has('left')||g.steer
  const current=choices.findIndex(o=>o.reel===g.held&&Math.abs(o.sweep-axis)<.05)
  if(!choices.length){
    const gain=Math.max(0,Math.min(f.distance-1,2.8*f.rig.speed*remaining(f)))
    caps(c,'Open water',879,587,16,mint)
    label(c,'Reel in up to '+gain.toFixed(1)+' m',879,622,26)
    label(c,'Centre the rod before the turn',879,663,19,'#bedaeb')
    return
  }
  caps(c,f.scrape?'Rock contact':'If held through this rush',878,563,14,milk,'left',369,1.66)
  rule(c,878,580,367,'#afc3c5')
  choices.forEach((o,i)=>{
    const y=602+36*i
    const name=i===0?'Hold reel':i===1?'Release':'Release + '+keyFor(o.sweep)+(o.sweep>0?'  →':'  ←')
    const tone=o.unsafe?red:o.ride?gold:mint
    if(i===current){
      c.fillStyle=gradient(c,865,0,1256,0,'#15706771','#2667751c')
      c.fillRect(865,y-16,391,32)
      jewel(c,867,y,4.5,gold)
    }
    label(c,name,882,y,20,milk,'left',650)
    line(c,1040,y,1066,y,tone,1.6)
    poly(c,[[1064,y-4],[1071,y],[1064,y+4]],tone)
    label(c,o.result,1246,y,22,tone,'right',800,167)
  })
}
export function drawReadout(c,g,shot){
  const f=g.f
  const choices=comparePulls(f)
  const verb=f.phase==='load'?'Coiling':behaviour[f.fish.style][0]
  const title=f.phase==='rest'?'Tired':verb+' '+direction(f.side)
  shade(c,496,224,ink,'ff',true)
  c.save()
  shadow(c)
  if(choices.length)reefNeedle(c,g,shot,choices)
  tension(c,f)
  const x=188
  caps(c,f.fish.kind+(g.spot.giant?'   /   TAG TRAIL':''),x,575,15,gold,'left',345,1.96)
  serif(c,f.fish.name,x,615,40,milk,'left',338)
  label(c,Math.max(0,f.distance-1).toFixed(1)+' m to net',x,662,23,mint)
  label(c,'/   '+Math.max(0,f.rig.spool-f.distance).toFixed(1)+' m spare',x+165,663,17,'#cadee2','left',600,157)
  const tone=f.phase==='rest'?mint:f.phase==='run'?red:gold
  line(c,529,572,529,681,'#e0eee749',1)
  line(c,844,572,844,681,'#e0eee749',1)
  caps(c,title,552,586,21,tone,'left',192,.59)
  label(c,seconds(remaining(f)),818,585,19,milk,'right')
  const span=remaining(f)+f.time
  line(c,554,609,819,609,'#6e8699',3)
  line(c,554,609,554+265*clamp(remaining(f)/span,0,1),609,tone,3)
  label(c,instruction(f,choices),552,640,20,milk,'left',720,267)
  const band=wakeBand(f)
  const note=f.grazed?'Wake lost until next run':band?'Wake   '+band[0].toFixed(1)+'–'+band[1].toFixed(1)+' m   /   22–78%':'A / D   Turn the fish'
  label(c,note,552,673,17,mint,'left',630,266)
  outcomes(c,g,choices)
  c.restore()
}
