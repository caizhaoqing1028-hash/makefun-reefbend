import { launch, action, release, tick } from './angler.js'
import { resumeDay } from './catch-log.js'
import { step,clamp } from './line-fight.js'
import { rods } from './tidewater.js'
import { waterView,surfaceY,button } from './on-water.js'
import { dockView,fieldGuide } from './dock.js'
import { box,label,milk,ink,gold } from './paint.js'
import { unlock,cue } from './sound.js'

const canvas=document.querySelector('canvas')
const c=canvas.getContext('2d',{alpha:false})
c.lineCap=c.lineJoin='round'
const g=launch(resumeDay(),sound=>{if(!g.muted)cue(sound,rods[g.day.rod])})
const dir={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',KeyA:'left',KeyD:'right',KeyW:'up',KeyS:'down'}
function send(k) {
  if(g.mode==='guide' && !g.paused && ['book','back','go'].includes(k)){g.mode='dock';return}
  if(g.mode==='dock' && !g.paused && k==='guide'){g.mode='guide';return}
  if(k)action(g,k)
}
addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return
  if(['Tab','Space','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault()
  if(e.repeat)return
  unlock()
  if(g.paused && e.code==='Space'){send('pause');return}
  if(!g.paused && dir[e.code])g.keys.add(dir[e.code])
  const book=g.mode==='dock',land=g.mode==='land'
  const k={
    Space:book&&g.day.casts===5?'next':book||land||g.mode==='lost'?'back':'go',
    KeyB:book?'back':'book',KeyS:book?'sellAll':land?'sell':null,
    KeyG:'guide',KeyP:'pause',Escape:'pause',KeyM:'mute',KeyR:'retry',Tab:'target',
    Digit1:book?'rig0':'site',Digit2:book?'rig1':'tide',Digit3:book?'rig2':'rig',Digit4:'depth'
  }[e.code]
  send(k)
})
addEventListener('keyup',e=>{
  g.keys.delete(dir[e.code])
  if(e.code==='Space')release(g)
})
function cursor(e) {
  const r=canvas.getBoundingClientRect()
  g.mx=(e.clientX-r.left)*1280/r.width
  g.my=(e.clientY-r.top)*720/r.height
  return g.buttons.find(b=>g.mx>=b.x&&g.mx<=b.x+b.w&&g.my>=b.y&&g.my<=b.y+b.h)
}
canvas.onpointermove=e=>{
  const b=cursor(e)
  canvas.style.cursor=b?'pointer':'crosshair'
  if(b||g.paused)return
  if(g.mode==='aim'&&g.my<560&&g.my>190){
    g.aim.x=clamp(g.mx,240,1120)
    g.aim.metres=clamp((surfaceY(0)-g.my)/17.6,3,19)
  }
  if(g.mode==='fight')g.steer=clamp((g.mx-640)/270,-1,1)
}
canvas.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary)return
  unlock()
  canvas.setPointerCapture(e.pointerId)
  send(cursor(e)?.key||'go')
}
canvas.onpointerup=e=>{if(e.button===0&&e.isPrimary)release(g)}
function pause(){if(!g.paused)send('pause')}
canvas.onpointercancel=pause
addEventListener('blur',pause)
document.onvisibilitychange=()=>{if(document.hidden)pause()}
let last=performance.now(),debt=0
function frame(now) {
  debt+=clamp((now-last)/1000,0,.25)
  last=now
  while(debt>=step){tick(g);debt-=step}
  g.buttons=[]
  if(g.mode==='guide')fieldGuide(c,g)
  else if(['land','lost','dock'].includes(g.mode))dockView(c,g)
  else waterView(c,g)
  if(!g.saved)label(c,'Save unavailable',381,28,16,ink)
  if(g.paused){
    g.buttons=[]
    box(c,0,0,1280,720,0,'#031b2adc')
    label(c,'PAUSED',640,159,44,gold,'center')
    const hints=[
      '1 Coast   /   2 Tide   /   3 Rig   /   4 Match the depth   /   Tab Pick a school',
      'Aim with mouse or arrows. Hold Space or click to fill range, release to cast.',
      'Ignore taps. Lift on BITE. Hold to reel when tired, release in a rush.',
      'A / D or mouse to sweep. Centre the mouse to rest. Clear a scrape for 1.25 m.',
      'Click again to net. B opens the log on shore. Five casts per day.'
    ]
    hints.forEach((v,i)=>label(c,v,640,238+49*i,22,milk,'center'))
    button(c,g,'pause',462,523,356,64,'Resume   ·   P',gold,23)
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
