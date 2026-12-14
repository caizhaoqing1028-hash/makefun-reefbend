import { fightTick, hookFish, clamp, step } from './line-fight.js'
import { inspectCast, shoals, rods, coasts, castPath } from './tidewater.js'
import { newDay, weigh, storeDay, tagCatch, sell, fitRig, unsold } from './catch-log.js'

export function launch(day,sound) {
  const g={day,sound,clock:0,keys:new Set(),buttons:[],paused:false,muted:false,notice:''}
  ready(g,day.trail===day.site?1:0)
  return g
}
function clearControls(g) {
  g.keys.clear()
  g.held=false
  g.steer=0
  g.buttons.length=0
}
function enter(g,next) {
  clearControls(g)
  g.mode=next
  g.time=0
  g.notice=''
  if(['flight','aim','land','dock'].includes(next))g.saved=storeDay(g.day)
}
function ready(g,index) {
  focusSchool(g,index)
  enter(g,g.day.casts<5?'aim':'dock')
}
export function focusSchool(g,index) {
  const school=shoals(g.day)[index]
  g.target=index
  g.aim={metres:school.metres,x:school.x}
}
function shop(g,cmd) {
  const day=g.day
  const last=day.log.at(-1)
  switch(cmd){
    case 'next':
      if(day.casts!==5)return
      g.day=newDay(day)
      ready(g,0)
      break
    case 'retry':
      enter(g,'confirm')
      break
    case 'reset':
      g.day=newDay(day,true)
      ready(g,0)
      break
    case 'back':
      if(g.mode==='confirm'||g.mode==='guide')enter(g,'dock')
      else if(day.casts===5)enter(g,'dock')
      else enter(g,'aim')
      break
    case 'book':
      enter(g,'dock')
      break
    case 'guide':
      if(g.mode==='dock'){g.page=0;enter(g,'guide')}
      break
    case 'page':
      g.page=1-g.page
      break
    case 'tag':
      if(g.mode==='land'&&tagCatch(day)){
        day.site=last.site
        ready(g,1)
        g.sound('save')
      }
      break
    case 'sell':
      if(!last||last.sold||last.tagged)return
      sell(day,last)
      g.sound('chime')
      break
    case 'sellAll': {
      const amount=unsold(day)
      if(!amount)return
      for(const item of day.log)sell(day,item)
      g.notice='Sold catch   +$'+amount
      g.sound('chime')
      break
    }
    default:
      if(cmd.startsWith('rig')){
        g.notice=fitRig(day,Number(cmd.at(-1)))
        g.sound(g.notice?.startsWith('Need')?'tap':'save')
      }
  }
  g.saved=storeDay(g.day)
}
function selectCast(g,cmd) {
  const day=g.day
  if(cmd==='go'){
    enter(g,'charge')
    g.held=true
    return
  }
  if(cmd==='book')return enter(g,'dock')
  if(cmd==='target')focusSchool(g,(g.target+1)%3)
  if(cmd==='tide'||cmd==='site'){
    day[cmd]=(day[cmd]+1)%3
    focusSchool(g,g.target)
  }
  if(cmd==='depth')day.depth=1+day.depth%3
  if(cmd==='rig'){
    const next=(day.owned.indexOf(day.rod)+1)%day.owned.length
    day.rod=day.owned[next]
    if(day.owned.length===1)enter(g,'dock')
  }
  g.saved=storeDay(day)
}
export function action(g,cmd) {
  if(!cmd)return
  if(cmd==='mute'){
    g.muted=!g.muted
    return
  }
  if(cmd==='pause'){
    g.paused=!g.paused
    clearControls(g)
    if(g.mode==='charge')enter(g,'aim')
    return
  }
  if(g.paused)return
  if(['land','lost','dock','confirm','guide'].includes(g.mode))return shop(g,cmd)
  if(g.mode==='aim')return selectCast(g,cmd)
  if(cmd!=='go')return
  switch(g.mode){
    case 'wait':escapeHook(g,'Too early','Ignore the taps. Lift when the float dives.');break
    case 'strike':setHook(g);break
    case 'fight':g.held=true;break
    case 'net':
      if(g.time<.28)return
      enter(g,'lift')
      g.sound('splash')
      break
  }
}
export function charge(g) {
  return clamp(.25+1.1*g.time,.25,1)
}
export function release(g) {
  g.held=false
  if(g.mode!=='charge')return
  const day=g.day
  const rig=rods[day.rod]
  g.cast=castPath(day,g.aim,rig,charge(g))
  const reading=inspectCast(day,g.cast)
  g.spot=reading.spot
  g.miss=reading.detail
  if(day.trail!==null){
    day.trail=null
    focusSchool(g,g.target)
  }
  day.casts+=1
  const roll=(day.seed*13+day.casts*37)%101
  const size=.84+.0036*roll
  g.kg=g.spot?Math.round(10*g.spot.fish.kg*size)/10:0
  g.strikes=0
  enter(g,'flight')
  g.sound('whip')
}
function setHook(g) {
  const {site,rod,seed,casts}=g.day
  const {wall}=coasts[site]
  const offset=(g.cast.x+g.cast.drift-675)/335
  const lane=clamp(offset*(wall-1.7),.8-wall,wall-.8)
  g.f=hookFish(g.spot.fish,rods[rod],lane,g.cast.metres,wall,seed+casts)
  g.hookDelay=g.time
  g.turnTime=-1
  g.oldSide=g.f.side
  enter(g,'fight')
  g.sound('hook')
}
function escapeHook(g,title,help) {
  g.why=title
  g.tip=help
  enter(g,'lost')
  g.sound('lose')
}
export function readFloat(g) {
  const age=g.time-g.cast.seconds
  const count=g.spot?.fish.taps??0
  const interval=g.spot?.giant ? .64 : .78
  const index=Math.floor(age/interval)
  const peck=index>=0&&index<count?Math.max(0,1-(age%interval)*4):0
  return {age,peck,index,commit:age>count*interval+.32}
}
function waitForTake(g) {
  if(!g.spot){
    if(g.time>3.5)escapeHook(g,'No bite',g.miss)
    return
  }
  const event=readFloat(g)
  if(event.peck&&event.index>=g.strikes){
    g.strikes++
    g.sound('tap')
  }
  if(event.commit){
    enter(g,'strike')
    g.sound('bite')
  }
}
const recover={
  'Reef snag':'Release and sweep away before the rock cuts the line.',
  'Line snapped':'Stop winding before the surge. A sweep adds load.',
  'Slack hook':'Wind in the moment the fish tires.',
  'Empty spool':'Save a few metres for a late run.'
}
function playRun(g,axis) {
  const f=g.f
  const previous=f.phase
  const saves=f.saves
  const before=f.side
  const scraped=f.scrape>0
  fightTick(f,g.held,axis||g.steer)
  if(f.side!==before){
    g.oldSide=before
    g.turnTime=g.clock
  }
  if(f.scrape&&!scraped)g.sound('rock')
  if(f.saves>saves)g.sound('save')
  if(f.phase!==previous){
    const at={load:'tap',run:'splash',rest:'chime'}
    g.sound(at[f.phase])
  }
  if(g.held&&g.time%.14<step)g.sound('reel')
  if(f.end==='net')enter(g,'net')
  else if(f.end)escapeHook(g,f.end,recover[f.end])
}
export function tick(g) {
  if(g.paused)return
  g.clock+=step
  g.time+=step
  const axis=+g.keys.has('right')-g.keys.has('left')
  switch(g.mode){
    case 'aim': {
      const range=+g.keys.has('up')-g.keys.has('down')
      g.aim.x=clamp(g.aim.x+axis*290*step,240,1120)
      g.aim.metres=clamp(g.aim.metres+range*6*step,3,19)
      break
    }
    case 'flight':
      if(g.time>=.8){enter(g,'wait');g.sound('splash')}
      break
    case 'wait':waitForTake(g);break
    case 'strike':
      if(g.time>=g.spot.fish.bite)escapeHook(g,'Spat the bait','Lift on the hard dive, before the float rises.')
      break
    case 'fight':playRun(g,axis);break
    case 'net':
      if(g.time>=3.4)escapeHook(g,'Missed the net','Click again when the hoop opens.')
      break
    case 'lift':
      if(g.time>=1.08){
        weigh(g.day,{fish:g.spot.fish,kg:g.kg})
        enter(g,'land')
        g.sound('land')
      }
  }
}
