export const coasts = [
  { name:'Bell Cay', wall:6, bias:0, current:.34 },
  { name:'Ember Arch', wall:5, bias:.6, current:.66 },
  { name:'Jade Steps', wall:4.6, bias:1.2, current:.92 }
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
  species('Crown snapper','dive',14,6,3,1.43,1.08,1.9,2.15,3,.96,['#511852','#c73574','#ffd776','#ff9039'])
]
export function shoals(day) {
  const {site,tide,sky} = day
  const reef = coasts[site]
  return [0,1,2].map(index=>{
    const fish = fishery[site*3 + index]
    const slot = ([0,2,1][index]+tide)%3
    const x = [360,675,1010][slot] + 28*Math.sin(day.seed+index)
    const metres = [8,12,15.8][index] + reef.bias + [0,1,-1][tide]
    const flow = [1,.15,-1][tide]*reef.current*(sky===1?.5:sky===2?1.5:1)
    const depth = Math.max(1,fish.depth-(tide===2?1:0))
    return {x,metres,fish,depth,flow,slot}
  })
}
export function castPath(day, aim, rig, power) {
  const metres = Math.min(aim.metres,rig.range * power)
  const seconds = day.depth / rig.sink
  const drift = shoals(day)[0].flow * seconds * 25
  return {x:aim.x,metres,drift,seconds,loft:rig.loft*metres/rig.range}
}
export function findBite(day, cast) {
  return shoals(day).find(s=>
    Math.abs(cast.x+cast.drift-s.x) < (day.sky===2?82:105) &&
    Math.abs(cast.metres-s.metres) < 1.75 &&
    Math.abs(day.depth-s.depth) < (day.rod===1 && s.fish.depth===1 ? 0 : 1))
}
