import { resident } from './field-notes.js'
export { fishery, giantFor, resident, behaviour } from './field-notes.js'

export const coasts=[
  {name:'Widow Light',wall:6,bias:0,current:.34,offset:1.12,span:1.81,landmark:'The lighthouse'},
  {name:'Lost Armada',wall:5.4,bias:.25,current:.48,offset:.88,span:1.5,landmark:'Wreck alley'},
  {name:'Glacier Sound',wall:6.3,bias:1,current:.64,offset:1.62,span:1.4,landmark:'Blue ice'},
  {name:'Devil’s Arch',wall:4.9,bias:.3,current:.79,offset:.62,span:1.28,landmark:'Lava gate'},
  {name:'Drowned Abbey',wall:5.1,bias:.67,current:.57,offset:.81,span:1.44,landmark:'Sunken spires'},
  {name:'Rig Thirteen',wall:5.8,bias:1.22,current:.95,offset:1.33,span:1.36,landmark:'The platform'},
  {name:'Black Mangrove',wall:4.65,bias:0,current:.7,offset:1.04,span:1.37,landmark:'The dead trees'},
  {name:'Ember Caldera',wall:5.26,bias:1.46,current:.88,offset:.76,span:1.51,landmark:'Smoky rim'}
]
export const tides=['Dawn · Flood','Noon · High','Dusk · Ebb']
export const weather=['Breeze','Calm','Storm']
export const rods=[
  {name:'Cork float',price:0,speed:1,brake:1,spool:25,range:15,sink:.62,loft:166,sound:340,hint:'Quiet entry • short reach'},
  {name:'Brass jig',price:24,speed:1.16,brake:.9,spool:28,range:20,sink:1.6,loft:97,sound:135,hint:'Fast sink • scares surface fish'},
  {name:'Silk clutch',price:60,speed:.92,brake:1.26,spool:30,range:18,sink:1,loft:176,sound:240,spring:.86,hint:'Soft drag • slower reel'},
  {name:'Wire leader',price:110,speed:1.03,brake:1,spool:31,range:21,sink:1.87,loft:112,sound:175,response:3.6,grace:1.68,hint:'Extra rock time • heavy turns'},
  {name:'Storm reel',price:215,speed:1.24,brake:1.13,spool:34,range:22,sink:1.43,loft:118,sound:280,slip:.67,response:5.6,spring:1.09,hint:'Fast sweep • stiffer line'},
  {name:'Abyss winch',price:420,speed:1.32,brake:1.28,spool:41,range:23,sink:2.2,loft:82,sound:108,slip:.56,hookTime:1.41,response:3.15,grace:1.19,hint:'Huge spool • slow to steer'}
]
export const shoalRadius=day=>day.sky===2?79:day.sky===1?114:99
export const stormBonus=day=>day.sky===2?1.35:1
export const flowAt=day=>[1,.15,-1][day.tide]*coasts[day.site].current*[1,.5,1.51][day.sky]
export function currents(day){
  const water=coasts[day.site]
  return {offset:water.offset+[.31,0,-.15][day.tide],span:water.span*(day.sky===2?.88:1),
    heave:[1,.96,1.097][day.sky],flow:flowAt(day),sky:day.sky}
}

export function shoals(day) {
  const water=coasts[day.site]
  const link=day.trail===day.site?(day.chain||1):0
  const first=[3,0,6][day.tide]
  return [0,1,2].map(i=>{
    let id=first+i
    if(i===2&&day.sky===2&&day.tide===1)id=13
    if(link===1&&i>0)id=i===1?9:10
    if(link===2){
      if(i===1)id=11
      if(i===2&&(day.sky===2||day.crest))id=12
    }
    const fish=resident(day.site,id)
    const giant=id>=9&&id<=12
    const slot=([0,2,1][i]+day.tide)%3
    const x=[360,675,1010][slot]+28*Math.sin(day.seed+i)
    const range=giant?(id===9?13.4:id===10?15.9:id===11?14.5:17.3):[8,12,15.8][i]
    const metres=range+water.bias+[0,1,-1][day.tide]
    const depth=Math.max(1,fish.depth-Number(day.tide===2))
    return {x,metres,fish,depth,slot,giant,flow:flowAt(day),index:i}
  })
}
export function castPath(day,aim,rig,power) {
  const metres=Math.min(aim.metres,rig.range*power)
  const seconds=day.depth/rig.sink
  const drift=flowAt(day)*seconds*25
  const loft=rig.loft*metres/rig.range
  const wind=(day.sky===2?1:day.sky===1?0:.28)*(day.tide===2?-1:1)*loft*.18
  return {x:aim.x+wind,metres,drift,seconds,loft,wind}
}
export function inspectCast(day,cast) {
  const landedX=cast.x+cast.drift
  const near=shoals(day).find(s=>Math.abs(landedX-s.x)<shoalRadius(day))
  if(!near)return {tip:'Lead the current',detail:'Aim upstream. Put the blue drift mark inside a feeding ring.'}
  const rig=rods[day.rod]
  if(near.metres-rig.range>=1.75)return {tip:'Out of range',detail:'Try a longer rig, or fish at ebb when schools move closer.'}
  if(Math.abs(cast.metres-near.metres)>=1.75){
    const short=cast.metres<near.metres
    return {tip:short?'Cast farther':'Aim closer',detail:'The school is feeding at '+near.metres.toFixed(1)+' m.'}
  }
  if(near.depth!==day.depth)return {tip:'Set depth to '+near.depth+' m',detail:'Press 4 to match the feeding depth.'}
  if(rig.sound<150&&near.fish.depth===1)return {tip:'Too loud',detail:'A quiet float keeps surface feeders nearby.'}
  return {spot:near}
}
export function findBite(day,cast){return inspectCast(day,cast).spot}
