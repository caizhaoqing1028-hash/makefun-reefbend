import { gap, projectRun, remaining } from './line-fight.js'
import { ink, milk, gold, mint, red, box, label, line, poly, sin } from './paint.js'

const losses={
  'Reef snag':'SNAG',
  'Line snapped':'SNAP',
  'Empty spool':'OUT OF LINE',
  'Slack hook':'HOOK OFF'
}
const motions={dart:'DASH',dive:'DIVE',leap:'LEAP',roll:'ROLL',sprint:'SPRINT',weave:'WEAVE'}
const leftOrRight=side=>side<0?'LEFT':'RIGHT'
const keyFor=side=>side<0?'A':'D'
const seconds=t=>(Math.ceil(Math.max(0,t)*10)/10).toFixed(1)+' s'
function prediction(f,reel,sweep) {
  const future=projectRun(f,reel,sweep)
  const failure=losses[future.end]
  const room=future.wall-Math.abs(future.lane)
  const cost=future.saves>f.saves
  let result=room.toFixed(1)+' m clear'
  if(future.end==='net')result='NET'
  if(cost)result='SAVE +1.25 m'
  if(future.scrape)result='SCRAPE'
  if(failure)result=failure
  return {reel,sweep,result,unsafe:!!failure||future.scrape>0}
}
export function comparePulls(f) {
  if(f.phase==='rest'&&!f.scrape)return []
  const away=f.scrape?-Math.sign(f.lane):-f.side
  return [
    prediction(f,true,0),
    prediction(f,false,0),
    prediction(f,false,away)
  ]
}
function showTension(c,f) {
  const x=231
  const val=Math.min(99,Math.round(f.tension))
  const colour=f.tension>76?red:f.tension<10?gold:mint
  label(c,'TENSION',x,604,17,milk)
  label(c,val+'%',435,604,31,colour,'right')
  box(c,x,628,202,15,6,'#315868')
  box(c,x+157,628,45,15,5,'#9a433d')
  if(val)box(c,x,628,2.02*val,15,6,colour)
  line(c,x+157,624,x+157,647,milk,2)
  label(c,Math.max(0,f.distance-1).toFixed(1)+' m to net',x,671,20,milk)
}
function riskBar(c,f,choices,x,t) {
  const side=f.scrape?Math.sign(f.lane):f.side
  const atRisk=choices[1]?.unsafe
  const base=side<0?231:1074
  const edge=x+side*29
  const span=Math.abs(edge-base)
  const mid=(base+edge)*.5
  const colour=atRisk?red:gold
  const y=502
  line(c,base,y,edge,y,ink,9)
  line(c,base,y,edge,y,colour,4)
  line(c,base,y-13,base,y+13,ink,6)
  for(let j=0;j<3;j++){
    const u=edge+side*(10+j*22+4*sin(9*t))
    if(span<j*22+34)break
    poly(c,[[u,y-10],[u+side*13,y],[u,y+10]],ink,ink,1.5)
  }
  const room=f.scrape?0:gap(f)
  const w=f.scrape?235:197
  box(c,mid-w/2,517,w,40,11,ink,colour,3)
  label(c,f.scrape?'ROCK   '+seconds(.92-f.scrape):'REEF   '+room.toFixed(1)+' m',mid,538,23,atRisk?'#ff9776':gold,'center',900)
}
function instruction(f,options) {
  if(f.scrape)return 'Release + '+keyFor(-Math.sign(f.lane))+' to free'
  if(f.fray>0)return 'Saved   ·   +1.25 m out'
  if(f.slack>0)return 'Slack! Take up line'
  if(!options.length)return 'Hold to win line back'
  if(f.tension>84)return 'Ease off the reel'
  if(options.every(o=>o.unsafe))return 'Mix short pulls and sweeps'
  if(options[1].unsafe&&!options[2].unsafe)return 'Sweep '+leftOrRight(-f.side).toLowerCase()+' + release'
  if(options[0].unsafe&&!options[1].unsafe)return 'Release to cushion'
  return 'A / D   or move to steer'
}
function showForecast(c,g,choices) {
  const f=g.f
  const axis=+g.keys.has('right')-g.keys.has('left')||g.steer
  const current=choices.findIndex(o=>o.reel===g.held&&Math.abs(o.sweep-axis)<.05)
  choices.forEach((o,i)=>{
    const y=603+35*i
    const name=i===0?'Hold reel':i===1?'Release':'Release + '+keyFor(o.sweep)+' '+(o.sweep>0?'→':'←')
    const color=o.unsafe?'#ff9074':mint
    if(i===current)box(c,803,y-16,438,32,7,'#214a58')
    if(i===current)poly(c,[[812,y-6],[820,y],[812,y+6]],gold)
    label(c,name,832,y,21,milk)
    line(c,1011,y,1043,y,color,2)
    poly(c,[[1041,y-5],[1049,y],[1041,y+5]],color)
    label(c,o.result,1070,y,22,color,'left',900,160)
  })
}
export function drawReadout(c,g,mouthX) {
  const f=g.f
  const choices=comparePulls(f)
  const clock=seconds(remaining(f))
  const verb=f.phase==='load'?'COIL':motions[f.fish.style]
  const title=f.phase==='rest'?'TIRED':verb+' '+leftOrRight(f.side)
  if(choices.length)riskBar(c,f,choices,mouthX,g.clock)
  box(c,210,575,1050,124,20,'#052739fb','#e5fff1',2)
  showTension(c,f)
  for(const x of [456,788])line(c,x,594,x,679,'#416977',2)
  label(c,title,477,604,26,gold,'left',900,211)
  label(c,clock,766,604,21,milk,'right')
  label(c,f.fish.name,477,639,22,milk)
  label(c,instruction(f,choices),477,672,18,mint,'left',800,303)
  if(choices.length)showForecast(c,g,choices)
  else{
    const gain=Math.min(f.distance-1,2.8*f.rig.speed*remaining(f))
    label(c,'REEL   ·   up to '+gain.toFixed(1)+' m',816,605,25,gold)
    label(c,'Spool reserve    '+(f.rig.spool-f.distance).toFixed(1)+' m',816,639,20,milk)
    label(c,'Centre the rod before the next run',816,671,18,mint)
  }
}
