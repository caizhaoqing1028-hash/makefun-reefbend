// One lateral metre changes the clearance on BOTH sides of the boat.
export function hookFish(fish, rig, lane, distance, wall, seed) {
  return {
    fish, rig, lane, distance, wall, seed, end: '', phase: 'load', time: 0,
    run: 0, side: lane < 0 ? -1 : 1, tension: 48, slack: 0, scrape: 0,
    peak: 48, elapsed: 0, pull: 0, saves: 0, fray: 0
  }
}

export const step = 1 / 120
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
export const gap = f => f.wall - f.side * f.lane
export const windup = f => f.fish.warn + (f.fish.style==='weave'&&f.run%2 ? .37:0)
export const burst = f => f.fish.burst - (f.fish.style==='sprint'&&f.run%2 ? .47:0)
export const rest = f => f.fish.rest + Math.min(1.8, f.run * .22)
export const remaining = f => (f.phase==='run'?burst(f):f.phase==='rest'?rest(f):windup(f))-f.time
export function surge(f) {
  const strength=f.fish.power*Math.max(.63,1-.07*f.run)
  if(f.phase!=='run')return strength
  const progress=f.time/burst(f)
  switch(f.fish.style){
    case 'sprint':return strength*(progress<.42?1.35:.72)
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
  f.pull += clamp(steer - f.pull, -d * 4, d * 4)
  const load = Math.abs(f.pull)
  const strain = rush ? 34 * power : quiet ? -20 : 4
  // The clutch feathers the last bit of tension while a fish is still pulling.
  const feather = !quiet && f.tension < 16 ? .65 : 1
  const drag = reel ? (quiet ? 6 : 19) * f.rig.speed : -43 * f.rig.brake * feather
  f.tension += (strain + drag + load * (rush ? 29 : 23)) * d
  if (reel && quiet && f.tension < 32) f.tension += 45 * d
  f.tension = clamp(f.tension, 0, 100)
  f.peak = Math.max(f.peak, f.tension)
  f.slack = f.tension < 5 ? f.slack + d : Math.max(0, f.slack - d * 3)

  // Under load, line can peel off even against the clutch.
  const payout = rush ? (reel ? .32 : 1.45) * power : reel ? 0 : .26
  f.distance += d * (payout - (reel ? (quiet ? 2.8 : rush ? .24 : 1.02) * f.rig.speed : 0))
  // Let the clutch slip and lever off the lip. Recovery costs retrieved line.
  const lift = f.scrape && !reel && f.pull * f.lane < 0
  const sweep = lift ? 5.8 : rush ? 2.15 : 3.35
  f.lane += d * ((rush ? f.side * power * (reel ? 1.32 : 2.48) : 0) + f.pull * sweep)
  if (Math.abs(f.lane) >= f.wall) {
    f.lane = Math.sign(f.lane) * f.wall
    f.scrape += d
    if (f.scrape >= .92) f.end = 'Reef snag'
  } else if (f.scrape && Math.abs(f.lane) < f.wall - .18) {
    f.saves++
    f.distance += 1.25
    f.lane -= Math.sign(f.lane) * 1.2
    f.scrape = 0
    f.fray = 1.2
  }
  f.fray = Math.max(0, f.fray - d)
  if (f.end) return
  if (f.tension >= 100) f.end = 'Line snapped'
  else if (f.slack >= 1.05) f.end = 'Slack hook'
  else if (f.distance >= f.rig.spool) f.end = 'Empty spool'
  else if (f.distance <= 1 && !f.scrape) f.end = 'net'
  if (f.end) return

  if (f.time + 1e-9 >= (rush ? burst(f) : quiet ? rest(f) : windup(f))) {
    f.time = 0
    f.phase = rush ? 'rest' : quiet ? 'load' : 'run'
    if (quiet) {
      f.run++
      f.seed = (Math.imul(1664525, f.seed) + 1013904223) >>> 0
      f.side=nextDirection(f)
    }
  }
}

// Stop at the end of the committed rush. Never peek at the next random turn.
export function projectRun(f, reel, steer) {
  const copy = { ...f }
  while (copy.phase !== 'rest' && !copy.end) fightTick(copy, reel, steer)
  return copy
}
