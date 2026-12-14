// One lateral metre changes the clearance on BOTH sides of the boat.
export function hookFish(fish, rig, lane, distance, wall, seed, tide=null) {
  return {
    fish, rig, lane, distance, wall, seed, end: '', phase: 'load', time: 0,
    run: 0, side: lane < 0 ? -1 : 1, tension: 48, slack: 0, scrape: 0,
    peak: 48, elapsed: 0, pull: 0, saves: 0, fray: 0,
    tide, rides:0, glide:0, startWall:wall, grazed:false, motor:0, motorSide:0
  }
}

export const step = 1 / 120
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
export const gap = f => f.wall - f.side * f.lane
export const towCost=3
export const canTow=f=>!f.end&&f.rig.spool-f.distance>towCost+.05
// A finite fuel reserve makes this a decision across casts. Move the boat
// towards the fish, give up line, and forfeit the current wake.
export function motorTow(f){
  if(!canTow(f))return false
  f.motorSide=Math.sign(f.lane)||f.side
  f.distance+=towCost
  f.lane-=Math.min(Math.abs(f.lane),3.28)*f.motorSide
  f.tension=clamp(f.tension*.51,24,48)
  if(f.scrape)f.saves++
  f.slack=f.scrape=f.pull=0
  f.grazed=true
  f.motor=1.34
  f.fray=f.glide=0
  return true
}
export const wakeBand=f=>{
  if(!f.tide)return null
  const start=f.tide.offset+(f.run%2)*.32
  return [start,start+f.tide.span]
}
export function wakeScore(f) {
  const band=wakeBand(f)
  const room=gap(f)
  if(!band||f.grazed||f.scrape||room<band[0]||room>band[1])return 0
  if(f.tension<22||f.tension>78)return 0
  return 2
}
export const windup = f => f.fish.warn + (f.fish.style==='weave'&&f.run%2 ? .37:0)
export const burst = f => f.fish.burst - (f.fish.style==='sprint'&&f.run%2 ? .47:0)
export const rest = f => f.fish.rest + Math.min(1.8, f.run * .22)
export const remaining = f => (f.phase==='run'?burst(f):f.phase==='rest'?rest(f):windup(f))-f.time
export function surge(f) {
  const strength=f.fish.power*Math.max(.62,1-.074*f.run)
  if(f.phase!=='run')return strength
  const progress=f.time/burst(f)
  switch(f.fish.style){
    case 'sprint':return strength*(progress<.42?1.35:.72)
    case 'breach':return strength*(progress<.6?.74:1.32)
    case 'tide':return strength*(.49+.92*progress)
    case 'vault':return strength*(.81+.36*Math.sin(Math.PI*progress))
    case 'trap':return strength*(progress<.58?.41:1.67)
    case 'crush':return strength*(1.18-progress*.39)
    case 'coil':return strength*(.78+progress*.41)
    case 'bind':
    case 'roll':return strength*(1-.48*Math.cos(progress*4*Math.PI))
    case 'weave':return strength*(.72+progress*.52)
    case 'dive':return strength*(.74+progress*.52)
    default:return strength
  }
}
function nextDirection(f) {
  const nearest=f.lane<0?-1:1
  switch(f.fish.style){
    case 'dive':return nearest
    case 'crush':return f.side
    case 'trap':return f.run%2?nearest:-f.side
    case 'tide':return f.tide?.flow>0?1:-1
    case 'bind':return f.run%2?f.side:nearest
    case 'vault':
    case 'coil':
    case 'dart':return -f.side
    case 'weave':return f.run%3===0?f.side:-f.side
    case 'roll':return f.run%2?nearest:-nearest
    case 'sprint':return f.run%2?f.side:-f.side
    default:return f.seed/4294967296<.65?-f.side:f.side
  }
}

export function fightTick(f, reel, steer) {
  if (f.end) return
  const d = step
  f.time += d
  f.elapsed += d
  const rush = f.phase === 'run'
  const quiet = f.phase === 'rest'
  const power = surge(f)
  const response=d*(f.rig.response??4)
  f.pull += clamp(steer - f.pull, -response, response)
  const load = Math.abs(f.pull)
  const strain = rush ? 34 * power*(f.rig.spring??1) : quiet ? -20 : 4
  // The clutch feathers the last bit of tension while a fish is still pulling.
  const feather = !quiet && f.tension < 16 ? .65 : 1
  const drag = reel ? (quiet ? 6 : 19) * f.rig.speed : -43 * f.rig.brake * feather
  f.tension += (strain + drag + load * (rush ? 29 : 23)) * d
  if (reel && quiet && f.tension < 32) f.tension += 45 * d
  f.tension = clamp(f.tension, 0, 100)
  f.peak = Math.max(f.peak, f.tension)
  f.slack = f.tension < 5 ? f.slack + d : Math.max(0, f.slack - d * 3)

  // Under load, line can peel off even against the clutch.
  const payout = rush ? (reel ? .32 : 1.45)*(f.rig.slip??1) * power : reel ? 0 : .26
  f.distance += d * (payout - (reel ? (quiet ? 2.8 : rush ? .24 : 1.02) * f.rig.speed : 0))
  // Let the clutch slip and lever off the lip. Recovery costs retrieved line.
  const lift = f.scrape && !reel && f.pull * f.lane < 0
  const snared=rush&&f.fish.style==='bind'&&f.time>burst(f)*.51
  const sweep = lift ? 5.8 : rush ? snared?1.41:2.15 : 3.35
  const swell=rush?(f.tide?.heave??1)+f.side*(f.tide?.flow??0)*.07:0
  f.lane += d * ((rush ? f.side * power * (reel ? 1.32 : 2.48)*swell : 0) + f.pull * sweep)
  if (Math.abs(f.lane) >= f.wall) {
    f.grazed=true
    f.lane = Math.sign(f.lane) * f.wall
    f.scrape += d
    if (f.scrape >= (f.rig.grace??.92)) f.end = 'Reef snag'
  } else if (f.scrape && Math.abs(f.lane) < f.wall - .18) {
    f.saves++
    f.distance += 1.25
    f.lane -= Math.sign(f.lane) * 1.2
    f.scrape = 0
    f.fray = 1.2
  }
  f.fray = Math.max(0, f.fray - d)
  f.glide = Math.max(0,f.glide-d)
  f.motor = Math.max(0,f.motor-d)
  if (f.end) return
  if (f.tension >= 100) f.end = 'Line snapped'
  else if (f.slack >= (f.rig.hookTime??1.05)) f.end = 'Slack hook'
  else if (f.distance >= f.rig.spool) f.end = 'Empty spool'
  else if (f.distance <= 1 && !f.scrape) f.end = 'net'
  if (f.end) return

  if (f.time + 1e-9 >= (rush ? burst(f) : quiet ? rest(f) : windup(f))) {
    if(rush){
      const gain=wakeScore(f)
      if(gain>0){
        f.distance=Math.max(1,f.distance-gain)
        f.rides++
        f.glide=1.42
        if(f.distance<=1)f.end='net'
      }
    }
    f.time = 0
    f.phase = rush ? 'rest' : quiet ? 'load' : 'run'
    if (quiet) {
      f.grazed=false
      f.run++
      if(f.fish.style==='coil')f.wall=Math.max(f.startWall*.77,f.wall-.47)
      f.seed = (Math.imul(1664525, f.seed) + 1013904223) >>> 0
      f.side=nextDirection(f)
    }
  }
}

// Stop at the end of the committed rush. Never peek at the next random turn.
export function projectRun(f, reel, steer) {
  const copy = { ...f }
  const escape=copy.phase==='rest'
  while (!copy.end && (escape?copy.phase==='rest'&&copy.scrape:copy.phase!=='rest')) fightTick(copy, reel, steer)
  return copy
}

// Try another input at past positions, for exactly as many fixed steps as
// actually elapsed. Report a reprieve only if the line is still viable at
// the moment the original fight ended. This never advances the live fight.
export function lastChance(history,lost){
  for(let i=history.length-1;i>=0;i--){
    const {state,steps}=history[i]
    const ticks=Math.round(lost.elapsed/step)-steps
    if(ticks<30)continue
    const away=state.scrape?-Math.sign(state.lane):-state.side
    const side=away<0?'A':'D'
    const moves=[
      [false,0,'Release'],[false,away,'Release + '+side],
      [true,0,'Hold reel'],[true,away,'Reel + '+side]
    ]
    let best=null
    for(const [reel,pull,command] of moves){
      const sim={...state}
      for(let j=0;j<ticks&&!sim.end;j++)fightTick(sim,reel,pull)
      if(sim.end==='net')return {state,ticks,command,net:true}
      if(sim.end||sim.scrape||sim.tension<10||sim.tension>87||sim.distance>sim.rig.spool-.28)continue
      const room=sim.wall-Math.abs(sim.lane)
      if(room<.24)continue
      const merit=room*.51-Math.abs(sim.tension-45)*.043-.088*sim.distance
      if(!best||merit>best.merit)best={state,ticks,command,merit,room,tension:sim.tension}
    }
    if(best)return best
  }
  return null
}
