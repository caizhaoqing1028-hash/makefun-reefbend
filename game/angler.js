import { fightTick, hookFish, clamp, step, motorTow, lastChance } from './line-fight.js'
import { inspectCast, shoals, rods, coasts, currents, castPath, fishery, resident } from './tidewater.js'
import { newDay, weigh, storeDay, tagCatch, sell, fitRig, unsold } from './catch-log.js'

export function launch(day,sound) {
  const g={day,sound,clock:0,keys:new Set(),buttons:[],paused:false,muted:false,notice:'',yaw:0}
  try{g.muted=localStorage.getItem('reefbend.sound')==='off'}catch{}
  if(day.awaiting&&day.log.at(-1)?.cast===day.casts){
    focusSchool(g,0)
    enter(g,'land')
  }else ready(g,day.trail===day.site?1:0)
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
  g.spot=null
  g.f=null
  if(g.day.pin!=null&&g.day.casts<5&&!otherTrail(g.day))plotCourse(g)
  else focusSchool(g,index)
  enter(g,g.day.casts<5?'aim':'dock')
}
function otherTrail(d){
  return d.trail!==null&&d.trail!==fishery[d.pin]?.site
}
export function focusSchool(g,index) {
  const school=shoals(g.day)[index]
  g.target=index
  g.aim={metres:school.metres,x:school.x}
}
function chart(g,cmd){
  const trip=g.trip
  if(cmd==='back'||cmd==='chart'){enter(g,'aim');return}
  if(cmd==='sail'){
    const {site,tide,sky}=trip
    Object.assign(g.day,{site,tide,sky})
    const spot=shoals(g.day)[trip.index]
    g.day.depth=spot.depth
    focusSchool(g,trip.index)
    enter(g,'aim')
    g.sound('save')
    return
  }
  if(cmd==='tide')trip.tide=(trip.tide+1)%3
  if(cmd==='sky')trip.sky=(trip.sky+1)%3
  if(cmd==='target')trip.index=(trip.index+1)%3
  if(cmd.startsWith('water'))trip.site=Number(cmd.slice(5))
  if(cmd.startsWith('group'))trip.index=Number(cmd.slice(5))
  if(cmd==='next'||cmd==='previous')trip.site=(trip.site+coasts.length+(cmd==='next'?1:-1))%coasts.length
}
export function openGuide(g){
  g.origin=g.mode
  const pin=fishery[g.day.pin]
  g.page=pin?.site??g.day.site
  g.pick=pin?.slot??(g.day.log.at(-1)?.site===g.page?fishery[g.day.log.at(-1).id].slot:0)
  g.yaw=0
  enter(g,'guide')
}
// Planning preselects conditions and depth. Power and compensation for lateral
// drift stay in the player's hands. A pin cannot grant an unearned live tag.
function plotCourse(g){
  const d=g.day
  const wanted=fishery[d.pin]
  if(!wanted){focusSchool(g,0);return}
  d.site=wanted.site
  if(wanted.slot<=8){
    d.tide=[1,0,2][Math.floor(wanted.slot/3)]
    if(wanted.slot===2&&d.sky===2)d.sky=0
  }
  if(wanted.slot===13){d.sky=2;d.tide=1}
  if(wanted.slot>=9&&wanted.slot<=12){
    d.tide=2
    if(wanted.slot===12&&!d.crest)d.sky=2
  }
  const schools=shoals(d)
  let target=schools.find(s=>s.fish===wanted)
  if(!target&&d.chain===1&&d.trail===d.site&&wanted.tier>=4&&wanted.tier<=5)target=schools[1]
  target??=schools[0]
  d.depth=target.depth
  const selected=[d.rod,...d.owned].find(i=>rods[i].range>target.metres-1.75&&(target.fish.depth!==1||rods[i].sound>=150))
  if(selected!==undefined)d.rod=selected
  focusSchool(g,target.index)
}
function browse(g,cmd){
  if(cmd==='page'||cmd==='prev'){
    g.page=(g.page+coasts.length+(cmd==='prev'?-1:1))%coasts.length
    g.yaw=0
  }
  if(cmd.startsWith('pick')){g.pick=Number(cmd.slice(4));g.yaw=0}
  if(cmd==='up'||cmd==='down'){g.pick=(g.pick+(cmd==='down'?1:13))%14;g.yaw=0}
  if(cmd==='plan'&&g.day.casts<5){
    const kind=resident(g.page,g.pick)
    g.day.pin=g.day.pin===kind.id?null:kind.id
    if(g.day.pin!=null)plotCourse(g)
    enter(g,'aim')
    g.sound('save')
  }
  if(cmd==='back'||cmd==='book')enter(g,g.origin==='aim'?'aim':'dock')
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
      if(g.mode==='land'||g.mode==='dock')day.awaiting=false
      if(g.mode==='confirm'||g.mode==='history')enter(g,'dock')
      else if(day.casts===5)enter(g,'dock')
      else{
        if(day.pin!=null&&!otherTrail(day))plotCourse(g)
        enter(g,'aim')
      }
      break
    case 'book':
      enter(g,'dock')
      break
    case 'guide':
      if(g.mode==='dock')openGuide(g)
      break
    case 'history':
      enter(g,'history')
      break
    case 'recent':
      if(g.mode==='dock'&&last&&!last.tagged&&last.cast===day.casts)enter(g,'land')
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
  if(cmd==='guide')return openGuide(g)
  if(cmd==='chart'){
    g.trip={site:day.site,tide:day.tide,sky:day.sky,index:g.target}
    return enter(g,'chart')
  }
  if(cmd==='unpin')day.pin=null
  if(cmd==='target')focusSchool(g,(g.target+1)%3)
  if(cmd.startsWith('school'))focusSchool(g,Number(cmd.at(-1)))
  if(cmd==='tide'||cmd==='site'||cmd==='sky'){
    day[cmd]=(day[cmd]+1)%(cmd==='site'?coasts.length:3)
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
    try{localStorage.setItem('reefbend.sound',g.muted?'off':'on')}catch{}
    return
  }
  if(cmd==='pause'){
    g.paused=!g.paused
    clearControls(g)
    g.liftRequested=false
    if(g.mode==='charge')enter(g,'aim')
    g.help=0
    return
  }
  if(g.paused&&cmd==='help'){g.help=1-g.help;return}
  if(g.paused)return
  if(g.mode==='chart')return chart(g,cmd)
  if(g.mode==='guide')return browse(g,cmd)
  if(['land','lost','dock','confirm','history'].includes(g.mode))return shop(g,cmd)
  if(g.mode==='aim')return selectCast(g,cmd)
  if(cmd==='tow'&&g.mode==='fight'&&g.day.fuel&&motorTow(g.f)){
    g.day.fuel--
    g.day.events.push('Emergency tow on cast '+g.day.casts)
    g.saved=storeDay(g.day)
    g.steer=0
    g.sound('motor')
    return
  }
  if(cmd!=='go')return
  switch(g.mode){
    case 'wait':escapeHook(g,'Too early','Ignore the taps. Lift when the float dives.');break
    case 'strike':setHook(g);break
    case 'fight':g.held=true;break
    case 'net':
      if(g.time<.185){g.liftRequested=true;return}
      g.liftRequested=false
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
  g.f=null
  g.review=null
  g.liftRequested=false
  day.awaiting=false
  g.miss=reading.detail
  g.departing=shoals(day)
  if(day.trail!==null){
    day.trail=null
    day.lastGuide=null
    day.chain=0
    day.crest=false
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
  g.f=hookFish(g.spot.fish,rods[rod],lane,g.cast.metres,wall,seed+casts,currents(g.day))
  g.recent=[]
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
  'Reef snag':'The line stayed on the rock too long. Start the turn sooner.',
  'Line snapped':'The load reached 100%. Ease off before the peak.',
  'Slack hook':'Wind in the moment the fish tires.',
  'Empty spool':'Save a few metres for a late run.'
}
function playRun(g,axis) {
  const f=g.f
  const steps=Math.round(f.elapsed/step)
  if(steps%12===0){
    g.recent.push({state:{...f},steps})
    if(g.recent.length>51)g.recent.shift()
  }
  const previous=f.phase
  const saves=f.saves
  const rides=f.rides
  const before=f.side
  const scraped=f.scrape>0
  fightTick(f,g.held,axis||g.steer)
  if(f.side!==before){
    g.oldSide=before
    g.turnTime=g.clock
  }
  if(f.scrape&&!scraped)g.sound('rock')
  if(f.saves>saves)g.sound('save')
  if(f.rides>rides)g.sound('ride')
  if(f.phase!==previous){
    const at={load:'tap',run:'splash',rest:'chime'}
    g.sound(at[f.phase])
  }
  if(g.held&&g.time%.14<step)g.sound('reel')
  if(f.end==='net')enter(g,'net')
  else if(f.end){
    g.review=lastChance(g.recent,f)
    escapeHook(g,f.end,recover[f.end])
  }
}
export function tick(g) {
  if(g.paused)return
  g.clock+=step
  g.time+=step
  const axis=+g.keys.has('right')-g.keys.has('left')
  switch(g.mode){
    case 'aim': {
      const range=+g.keys.has('up')-g.keys.has('down')
      g.aim.x=clamp(g.aim.x+axis*290*step,125,1170)
      g.aim.metres=clamp(g.aim.metres+range*6*step,3,21)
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
      if(g.liftRequested&&g.time>=.185)action(g,'go')
      else if(g.time>=3.4)escapeHook(g,'Missed the lift','Click again when the net or sling opens.')
      break
    case 'guide':
    case 'land':
    case 'dock':
      g.yaw=(g.yaw+axis*1.88*step)%6.283185307179586
      break
    case 'lift':
      if(g.time>=.454&&g.time<.454+step)g.sound(g.kg>=70?'winch':'tap')
      if(g.time>=1.08){
        weigh(g.day,{fish:g.spot.fish,kg:g.kg,rides:g.f.rides,saves:g.f.saves,elapsed:g.f.elapsed})
        enter(g,'land')
        g.yaw=0
        g.sound('land')
      }
  }
}
