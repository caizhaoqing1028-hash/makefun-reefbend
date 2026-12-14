export const coasts = [
  { name:'Bell Cay', wall:6, bias:0, current:.34, landmark:'Beacon' },
  { name:'Ember Arch', wall:5, bias:.6, current:.66, landmark:'Sea arch' },
  { name:'Jade Steps', wall:4.6, bias:1.2, current:.92, landmark:'Falls' }
]
export const tides = ['Sunrise · Flood','Noon · High','Sunset · Ebb']
export const weather = ['Trade wind','Still air','Sun shower']
export const rods = [
  { name:'Reed float', price:0, speed:1, brake:1, spool:24, range:15, sink:.62, loft:166, sound:340, hint:'Quiet splash · shallow' },
  { name:'Brass jig', price:24, speed:1.16, brake:.9, spool:28, range:20, sink:1.6, loft:97, sound:135, hint:'Fast sink · long cast' },
  { name:'Silk clutch', price:60, speed:.9, brake:1.26, spool:30, range:18, sink:1, loft:210, sound:240, hint:'Soft drag · slower reel' }
]
function species(name,style,kg,rate,depth,power,warn,burst,rest,taps,bite,paint) {
  return {name,style,kg,rate,depth,power,warn,burst,rest,taps,bite,paint}
}
export const fishery = [
  species('Sun bream','dart',1.6,9,1,.76,1.12,1.15,4.6,1,1.6,['#ad3b19','#ffa222','#fff2b1','#e95125']),
  species('Roosterfish','leap',8.2,5,2,1.12,1,1.6,2.4,2,1.3,['#103354','#35bbce','#fffae0','#ff6437']),
  species('Red grouper','dive',5.8,7,3,1.22,.95,1.7,2.6,3,1.2,['#8c273c','#fa4f34','#ffd58b','#722435']),
  species('Needle gar','dart',2.4,7,1,.94,.8,1.45,2,2,1.1,['#134466','#3bb29e','#e5feeb','#fddd54']),
  species('Gold dorado','leap',12,5,2,1.28,1.14,1.85,2.2,1,1.1,['#00677c','#a5dd27','#ffcd20','#1ba0d4']),
  species('Tiger cod','dive',9,7,3,1.32,.92,1.65,2.2,2,1.05,['#491d40','#ed8730','#ffcd65','#c74133']),
  species('Cherry trout','leap',3,9,1,1.05,1.1,1.34,2.5,3,1.1,['#323b63','#dd587b','#fff3dc','#e46942']),
  species('Blue bonito','dart',7.4,8,2,1.34,.86,1.28,1.65,1,.92,['#151e5c','#148deb','#d8faff','#ffe059']),
  species('Crown snapper','dive',14,6,3,1.43,1.08,1.9,2.15,3,.96,['#511852','#c73574','#ffd776','#ff9039']),
  species('Sailfish','sprint',22,6,2,1.48,1.24,1.66,2.37,2,1.1,['#162775','#23bdec','#fffdcf','#386ff4']),
  species('Moon opah','roll',17,9,3,1.41,1.32,2,2.54,3,.94,['#541059','#ea5752','#ffc363','#cf173f']),
  species('Dragon koi','weave',13,13,2,1.38,1,1.57,2.08,1,.94,['#792542','#f3472b','#fffbd6','#efb431'])
]
export const giantFor=site=>fishery[9+site]
export const shoalRadius=day=>day.sky===2?82:105
export function flowAt(day) {
  const wind=[1,.5,1.5][day.sky]
  return [1,.15,-1][day.tide]*coasts[day.site].current*wind
}
export function shoals(day) {
  const water=coasts[day.site]
  return [0,1,2].map(i=>{
    // Releasing a tagged catch reveals a fourth species in place of the middle school.
    const giant=day.trail===day.site && i===1
    const fish=giant ? giantFor(day.site) : fishery[day.site*3+i]
    const slot=([0,2,1][i]+day.tide)%3
    const x=[360,675,1010][slot]+28*Math.sin(day.seed+i)
    const range=giant ? 13.4 : [8,12,15.8][i]
    const metres=range+water.bias+[0,1,-1][day.tide]
    const depth=Math.max(1,fish.depth-Number(day.tide===2))
    return {x,metres,fish,depth,slot,giant,flow:flowAt(day)}
  })
}
export function castPath(day, aim, rig, power) {
  const metres = Math.min(aim.metres,rig.range * power)
  const seconds = day.depth / rig.sink
  const drift = flowAt(day) * seconds * 25
  return {x:aim.x,metres,drift,seconds,loft:rig.loft*metres/rig.range}
}
export function inspectCast(day, cast) {
  const landedX=cast.x+cast.drift
  const near=shoals(day).find(s=>Math.abs(landedX-s.x)<shoalRadius(day))
  if(!near)return {tip:'Lead the current',detail:'Put the mint dot inside a feeding ring.'}
  if(Math.abs(cast.metres-near.metres)>=1.75){
    const short=cast.metres<near.metres
    return {tip:short?'Cast farther':'Aim closer',detail:'The school is feeding at '+near.metres.toFixed(1)+' m.'}
  }
  if(near.depth!==day.depth)return {tip:'Set depth to '+near.depth+' m',detail:'Press 4 to match the feeding depth.'}
  if(day.rod===1&&near.fish.depth===1)return {tip:'Jig too loud',detail:'A quiet float keeps surface feeders nearby.'}
  return {spot:near}
}
export function findBite(day,cast) {
  return inspectCast(day,cast).spot
}
