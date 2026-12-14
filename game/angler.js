import { hookFish, fightTick, step, clamp } from './line-fight.js'
import { shoals, castPath, findBite, coasts, rods } from './tidewater.js'
import { newDay, sell, fitRig, weigh, storeDay } from './catch-log.js'

export function launch(day, sound) {
  const state={day,clock:0,paused:false,muted:false,held:false,steer:0,keys:new Set(),buttons:[],sound}
  change(state,day.casts>=5?'dock':'aim')
  focusSchool(state,0)
  return state
}
function change(g,mode) {
  g.mode=mode
  g.time=0
  g.held=false
  g.steer=0
  g.keys.clear()
  g.buttons=[]
  g.saved=storeDay(g.day)
}
export function focusSchool(g,i) {
  const spot = shoals(g.day)[i]
  g.aim={x:spot.x,metres:spot.metres}
  g.target=i
}
export function action(g,key) {
  const d=g.day
  if(key==='mute'){g.muted=!g.muted;return}
  if(key==='pause'){
    g.paused=!g.paused
    g.held=false;g.steer=0;g.keys.clear()
    if(g.mode==='charge')change(g,'aim')
    return
  }
  if(g.paused)return
  if(['dock','land','lost'].includes(g.mode)){
    if(key==='sell')sell(d,d.log.at(-1))
    if(key==='sellAll')d.log.forEach(item=>sell(d,item))
    if(key==='next' && g.mode==='dock' && d.casts>=5){
      g.day=newDay(d)
      change(g,'aim');focusSchool(g,0)
    } else if(key==='retry' && g.mode==='dock'){
      g.day=newDay(d,true)
      change(g,'aim');focusSchool(g,0)
    } else if(key==='back'){
      change(g,d.casts>=5?'dock':'aim')
    } else if(key==='book')change(g,'dock')
    else if(key.startsWith('rig'))fitRig(d,Number(key.slice(-1)))
    g.saved=storeDay(g.day)
    return
  }
  if(g.mode==='aim'){
    if(key==='book')change(g,'dock')
    if(key==='site'||key==='tide'){
      d[key]=(d[key]+1)%3
      focusSchool(g,g.target)
    }
    if(key==='depth')d.depth=d.depth%3+1
    if(key==='rig')d.rod=d.owned[(d.owned.indexOf(d.rod)+1)%d.owned.length]
    if(key==='target')focusSchool(g,(g.target+1)%3)
    if(key==='go'){change(g,'charge');g.held=true}
  } else if(key==='go'){
    if(g.mode==='wait')lose(g,'Too early','Wait for the float to dive.')
    else if(g.mode==='strike'){
      const s=g.spot
      const wall=coasts[d.site].wall
      const lane=clamp((g.cast.x+g.cast.drift-675)/335*(wall-1.7),-wall+.8,wall-.8)
      g.f=hookFish(s.fish,rods[d.rod],lane,g.cast.metres,wall,d.seed+d.casts)
      change(g,'fight');g.sound('hook')
    } else if(g.mode==='fight')g.held=true
    else if(g.mode==='net'){
      if(g.time<.28)return
      change(g,'lift');g.sound('splash')
    }
  }
}
export function release(g) {
  g.held=false
  if(g.mode!=='charge')return
  const d=g.day
  g.cast=castPath(d,g.aim,rods[d.rod],charge(g))
  g.spot=findBite(d,g.cast)
  d.casts++
  g.kg=g.spot?Math.round(g.spot.fish.kg*(.84+.36*((d.seed*13+d.casts*37)%101)/100)*10)/10:0
  change(g,'flight')
  g.sound('whip')
}
export const charge=g=>Math.min(1,.25+g.time*1.1)
function lose(g,why,tip) {
  g.why=why;g.tip=tip
  change(g,'lost')
  g.sound('lose')
}
export function tick(g) {
  if(g.paused)return
  const d=g.day
  g.clock+=step;g.time+=step
  const axis=Number(g.keys.has('right'))-Number(g.keys.has('left'))
  if(g.mode==='aim'){
    g.aim.x=clamp(g.aim.x+axis*290*step,240,1120)
    g.aim.metres=clamp(g.aim.metres+(Number(g.keys.has('up'))-Number(g.keys.has('down')))*6*step,3,19)
  }
  if(g.mode==='flight'&&g.time>.8){
    change(g,'wait');g.sound('splash')
  } else if(g.mode==='wait'){
    const fish=g.spot?.fish
    if(!fish) {
      if(g.time>3.5)lose(g,'No bite','Match depth and drift. Jigs scare surface fish.')
      return
    }
    const age=g.time-g.cast.seconds
    if(age>=0 && age%.78<step)g.sound('tap')
    if(age>fish.taps*.78+.32){change(g,'strike');g.sound('bite')}
  } else if(g.mode==='strike' && g.time>g.spot.fish.bite)lose(g,'Spat the bait','Lift as soon as the float dives.')
  else if(g.mode==='fight'){
    const f=g.f, phase=f.phase, saves=f.saves
    fightTick(f,g.held,axis||g.steer)
    if(f.saves!==saves)g.sound('save')
    if(f.phase!==phase)g.sound(f.phase==='run'?'splash':f.phase==='rest'?'chime':'tap')
    if(g.held && g.time%.14<step)g.sound('reel')
    if(f.end==='net')change(g,'net')
    else if(f.end)lose(g,f.end,({
      'Reef snag':'Sweep away from rock while giving line.',
      'Line snapped':'Release before the rush. Sweep in short arcs.',
      'Slack hook':'Take up slack before the hook shakes free.',
      'Empty spool':'Win line back while the fish rests.'
    })[f.end])
  } else if(g.mode==='net' && g.time>3.4)lose(g,'Missed the net','Click again as the hoop rises.')
  else if(g.mode==='lift' && g.time>1.08){
    weigh(d,{fish:g.spot.fish,kg:g.kg})
    change(g,'land');g.sound('land')
  }
}
