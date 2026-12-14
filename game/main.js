import { action, launch, release, tick } from './angler.js'
import { clamp, step } from './line-fight.js'
import { rods } from './tidewater.js'
import { resumeDay } from './catch-log.js'
import { button, surfaceY, waterView } from './on-water.js'
import { seaChart } from './sea-chart.js'
import { dockView, fieldGuide } from './dock.js'
import { box, gold, ink, label, milk, mint, panel, serif, caps, rule, compass } from './paint.js'
import { cue, unlock, mixOcean } from './sound.js'
import { makeOcean } from './ocean-stage.js'

const screen=document.querySelector('#play')
const ctx=screen.getContext('2d')
const drawSea=makeOcean(document.querySelector('#sea'))
ctx.lineCap=ctx.lineJoin='round'
const game=launch(resumeDay(),name=>{
  if(!game.muted)cue(name,rods[game.day.rod],game)
})
const arrows=new Map([
  ['ArrowLeft','left'],['KeyA','left'],['ArrowRight','right'],['KeyD','right'],
  ['ArrowUp','up'],['KeyW','up'],['ArrowDown','down'],['KeyS','down']
])
const shortcuts={
  aim:{Digit1:'site',Digit2:'tide',Digit3:'rig',Digit4:'depth',Digit5:'sky',Tab:'target',KeyB:'book',KeyG:'guide',KeyC:'chart',KeyX:'unpin'},
  chart:{KeyC:'back',KeyA:'previous',ArrowLeft:'previous',KeyD:'next',ArrowRight:'next',Tab:'target',
    Digit1:'next',Digit2:'tide',Digit5:'sky',Space:'sail',Enter:'sail'},
  land:{KeyB:'book',KeyS:'sell',KeyT:'tag',Space:'back'},
  fight:{KeyE:'tow'},
  lost:{Space:'back'},
  guide:{KeyB:'back',KeyG:'back',Space:'plan',Tab:'page',KeyQ:'prev',KeyE:'page',
    KeyW:'up',KeyS:'down',ArrowUp:'up',ArrowDown:'down'},
  history:{KeyB:'back',KeyH:'back',Space:'back'},
  confirm:{KeyR:'reset',Space:'back'},
  dock:{KeyB:'back',KeyG:'guide',KeyR:'retry',KeyS:'sellAll',KeyH:'history',KeyL:'recent',
    Digit1:'rig0',Digit2:'rig1',Digit3:'rig2',Digit4:'rig3',Digit5:'rig4',Digit6:'rig5'}
}
function command(code) {
  if(code==='KeyM')return 'mute'
  if(game.paused&&(code==='KeyH'||code==='Tab'))return 'help'
  if(code==='KeyP'||code==='Escape'||game.paused&&code==='Space')return 'pause'
  if(game.mode==='dock'&&code==='Space')return game.day.casts===5?'next':'back'
  return shortcuts[game.mode]?.[code]??(code==='Space'?'go':null)
}
let pointer=null
let drag=null
let holdingKey=false
function cancel() {
  pointer=null
  drag=null
  holdingKey=false
  if(!game.paused)action(game,'pause')
  mixOcean(game)
}
window.addEventListener('keydown',event=>{
  const code=event.code
  if(event.ctrlKey||event.metaKey||event.altKey)return
  if(code==='Tab'||code==='Space'||arrows.has(code))event.preventDefault()
  if(event.repeat)return
  unlock()
  if(!game.paused&&arrows.has(code)){
    game.steer=0
    game.keys.add(arrows.get(code))
  }
  if(code==='Space'){
    if(pointer!==null)return
    holdingKey=true
  }
  const cmd=command(code)
  if(cmd==='pause'){pointer=null;drag=null}
  action(game,cmd)
})
window.addEventListener('keyup',event=>{
  game.keys.delete(arrows.get(event.code))
  if(event.code==='Space'&&holdingKey){
    holdingKey=false
    release(game)
  }
})
function hitTest(event) {
  const bounds=screen.getBoundingClientRect()
  const x=(event.clientX-bounds.x)*screen.width/bounds.width
  const y=(event.clientY-bounds.y)*screen.height/bounds.height
  game.mx=x
  game.my=y
  return game.buttons.find(rect=>x>=rect.x&&x<=rect.x+rect.w&&y>=rect.y&&y<=rect.y+rect.h)
}
screen.addEventListener('pointermove',event=>{
  const hit=hitTest(event)
  screen.style.cursor=hit?'pointer':'crosshair'
  if(game.paused||hit)return
  const {mx,my}=game
  if(drag&&game.mode===drag.mode){
    game.yaw=drag.start+(mx-drag.x)*.0092
    return
  }
  if(game.mode==='aim'&&my>222&&my<550){
    game.aim={x:clamp(mx,125,1170),metres:clamp((surfaceY(0)-my)/14,3,21)}
  }
  if(game.mode==='fight'){
    const deviation=mx-640
    game.steer=Math.abs(deviation)<55?0:clamp(deviation/270,-1,1)
  }
})
screen.addEventListener('pointerdown',event=>{
  if(!event.isPrimary||event.button!==0||holdingKey||pointer!==null)return
  const hit=hitTest(event)
  unlock()
  pointer=event.pointerId
  screen.setPointerCapture(pointer)
  if(!hit&&['dock','guide','land'].includes(game.mode)&&game.mx<748){
    drag={start:game.yaw,x:game.mx,mode:game.mode}
    return
  }
  action(game,hit?.key??'go')
})
screen.addEventListener('pointerup',event=>{
  if(event.pointerId!==pointer)return
  pointer=null
  drag=null
  release(game)
})
screen.addEventListener('pointercancel',cancel)
window.addEventListener('blur',cancel)
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)cancel()
})

function overlay(title,lines) {
  game.buttons.length=0
  box(ctx,0,0,1280,720,0,'#031b2aea')
  label(ctx,title,640,156,44,gold,'center')
  lines.forEach((hint,i)=>label(ctx,hint,640,225+i*47,22,milk,'center'))
}
function captainNotes(){
  game.buttons.length=0
  box(ctx,0,0,1280,720,0,'#020912ad')
  panel(ctx,154,52,972,618,'#05131bf5','#bba67b',16)
  compass(ctx,220,119,1.23)
  caps(ctx,'Reefbend     /     Field manual   0'+(1+game.help)+' of 02',272,101,15,gold)
  serif(ctx,game.help?'Read the reef':'How to fish',271,145,37)
  caps(ctx,'Paused',1073,124,16,mint,'right')
  const first=[
    ['Find a school','C opens the chart. Set a course or switch with 1 ground, 2 tide and 5 weather.'],
    ['Match the depth','Use 3 for tackle, 4 for depth. Tab or click a school name to move your aim.'],
    ['Lead the drift','Aim with the mouse or arrows. Put the mint dot inside a feeding ring.'],
    ['Cast','Hold click or Space to charge. Release at full power for the selected distance.'],
    ['Read the bite','Ignore the little taps. Click once when the float dives and BITE appears.'],
    ['Fight','Hold to reel, release to give line. Steer with A / D or the mouse. Centre to relax.'],
    ['Land','Reel while the fish rests. Click again when the net or the sling opens.'],
    ['Plan five casts','B opens the log. Sell for tackle or tag the catch. G opens your atlas.']
  ]
  const second=[
    ['Run forecast','Read all three outcomes. Each assumes you keep that input to the end of the rush.'],
    ['Line tension','100% snaps the line. Below 5% the hook slips if you leave it slack.'],
    ['Side pressure','Sweeping away buys room at the cost of tension. Start before the rush.'],
    ['Recovery','At a rock, release and turn away. A rescue gives the fish another 1.25 m.'],
    ['Emergency tow','E buys room and eases load. It costs 3 m of spare line, one fuel and this wake.'],
    ['Ride the wake','End in the mint strip at 22–78% without scraping to gain 2 m.'],
    ['Refuel','Land two wake rides in a day to refill the tank once and earn another $36.'],
    ['The food chain','Tag twice for a monster. Ride the second catch’s wake or fish a storm for a mythic.']
  ]
  rule(ctx,203,183,870,gold)
  const notes=game.help?second:first
  notes.forEach(([key,desc],i)=>{
    const y=216+i*43
    label(ctx,key,207,y,17,mint)
    label(ctx,desc,374,y,17,milk,'left',535,686)
  })
  rule(ctx,203,555,870,'#779eaa')
  button(ctx,game,'help',205,581,344,54,game.help?'H   Basics':'H   Reef & tag tactics',milk,18)
  button(ctx,game,'mute',564,581,163,54,game.muted?'M   Muted':'M   Sound',milk,18)
  button(ctx,game,'pause',741,581,331,54,'P   Resume',gold,21)
}
function render() {
  mixOcean(game)
  game.buttons.length=0
  ctx.clearRect(0,0,1280,720)
  const mode=game.mode
  if(mode==='guide')fieldGuide(ctx,game,drawSea)
  else if(mode==='chart')seaChart(ctx,game)
  else if(['dock','land','lost','confirm','history'].includes(mode))dockView(ctx,game,drawSea)
  else waterView(ctx,game,drawSea(game))
  if(!game.saved)label(ctx,'Save disabled',916,709,15,gold,'right')
  if(game.paused){
    captainNotes()
  }else if(mode==='confirm'){
    overlay('REPLAY DAY '+game.day.number+'?',[
      'Reset the purse, gear and records to the start of this day.',
      'Everything caught today will be lost.'
    ])
    button(ctx,game,'back',308,412,321,61,'Space   Go back')
    button(ctx,game,'reset',653,412,321,61,'R   Reset day',gold)
  }
}
let start=performance.now()
let carry=0
function drawFrame(time) {
  carry+=clamp((time-start)*.001,0,.25)
  start=time
  while(carry+1e-10>=step){
    tick(game)
    carry-=step
  }
  render()
  requestAnimationFrame(drawFrame)
}
requestAnimationFrame(drawFrame)
