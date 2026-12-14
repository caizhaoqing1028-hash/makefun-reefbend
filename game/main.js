import { action, launch, release, tick } from './angler.js'
import { clamp, step } from './line-fight.js'
import { rods } from './tidewater.js'
import { resumeDay } from './catch-log.js'
import { button, surfaceY, waterView } from './on-water.js'
import { dockView, fieldGuide } from './dock.js'
import { box, gold, ink, label, milk } from './paint.js'
import { cue, unlock } from './sound.js'

const screen=document.querySelector('canvas')
const ctx=screen.getContext('2d',{alpha:false})
ctx.lineCap=ctx.lineJoin='round'
const game=launch(resumeDay(),name=>{
  if(!game.muted)cue(name,rods[game.day.rod])
})
const arrows=new Map([
  ['ArrowLeft','left'],['KeyA','left'],['ArrowRight','right'],['KeyD','right'],
  ['ArrowUp','up'],['KeyW','up'],['ArrowDown','down'],['KeyS','down']
])
const shortcuts={
  aim:{Digit1:'site',Digit2:'tide',Digit3:'rig',Digit4:'depth',Tab:'target',KeyB:'book'},
  land:{KeyB:'book',KeyS:'sell',KeyT:'tag',Space:'back'},
  lost:{Space:'back'},
  guide:{KeyB:'back',Space:'page',Tab:'page'},
  confirm:{KeyR:'reset',Space:'back'},
  dock:{KeyB:'back',KeyG:'guide',KeyR:'retry',KeyS:'sellAll',
    Digit1:'rig0',Digit2:'rig1',Digit3:'rig2'}
}
function command(code) {
  if(code==='KeyM')return 'mute'
  if(code==='KeyP'||code==='Escape'||game.paused&&code==='Space')return 'pause'
  if(game.mode==='dock'&&code==='Space')return game.day.casts===5?'next':'back'
  return shortcuts[game.mode]?.[code]??(code==='Space'?'go':null)
}
let pointer=null
let holdingKey=false
function cancel() {
  pointer=null
  holdingKey=false
  if(!game.paused)action(game,'pause')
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
  action(game,command(code))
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
  if(game.mode==='aim'&&my>190&&my<560){
    game.aim={x:clamp(mx,240,1120),metres:clamp((surfaceY(0)-my)/17.6,3,19)}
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
  action(game,hit?.key??'go')
})
screen.addEventListener('pointerup',event=>{
  if(event.pointerId!==pointer)return
  pointer=null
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
function render() {
  game.buttons.length=0
  const mode=game.mode
  if(mode==='guide')fieldGuide(ctx,game)
  else if(['dock','land','lost','confirm'].includes(mode))dockView(ctx,game)
  else waterView(ctx,game)
  if(!game.saved)label(ctx,'Save disabled',386,36,18,ink)
  if(game.paused){
    overlay('PAUSED',[
      '1 Coast   /   2 Tide   /   3 Rig   /   4 Depth   /   Tab Change school',
      'Aim with mouse or arrows. Hold click or Space until the ring turns gold.',
      'Lift on the dive. Wind when tired. Read the three outcomes before a surge.',
      'A / D or mouse to sweep. Centre to rest. Escaping a scrape costs 1.25 m.',
      'Click again to net. Sell for tackle or tag to follow a giant next cast.',
      'Five casts per day. Open B on shore to buy, browse or replay.'
    ])
    button(ctx,game,'pause',465,531,350,58,'P   Resume',gold,24)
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
