import { fishery, rods, coasts, resident, stormBonus } from './tidewater.js'
export function newDay(old, repeat=false) {
  const number = old ? old.number + (repeat?0:1) : 1
  const seed = 7831 + number*17
  const bank = repeat ? old.start : old
  const day = {
    number, seed, sky:(number+1)%3, site:old?.site??0, tide:old?.tide??1, depth:1,
    coins:bank?.coins??0, owned:[...(bank?.owned??[0])], rod:bank?.rod??0,
    best:{...bank?.best}, history:bank?.history??0, log:[], casts:0, trail:null,
    chain:0,crest:false,goalPaid:false,events:[],archive:[...(bank?.archive??[])],
    medals:{...bank?.medals},rides:0,pin:bank?.pin??null,fuel:1,lastGuide:null,awaiting:false
  }
  if(old&&!repeat){
    const kept=old.log.filter(c=>!c.sold&&!c.tagged)
    day.archive.unshift({number:old.number,value:total(old),caught:old.log.length,
      kept:kept.map(c=>c.name),best:old.log.reduce((v,c)=>Math.max(v,c.kg),0),rides:old.rides})
    day.archive.length=Math.min(7,day.archive.length)
  }
  day.start = { coins:day.coins, owned:[...day.owned], rod:day.rod, best:{...day.best},
    history:day.history,archive:[...day.archive],site:day.site,tide:day.tide,sky:day.sky,medals:{...day.medals},pin:day.pin}
  if(repeat){
    day.site=day.start.site=bank.site??0
    day.tide=day.start.tide=bank.tide??1
    day.sky=day.start.sky=bank.sky??2
  }
  return day
}
export const total = day => day.log.reduce((v,c)=>v+c.value,0)
export const challenge = day => 80 + (day.number%4)*40
export const worth = (fish,kg,sky=0) => Math.round(kg*fish.rate*stormBonus({sky}))
export const tagLevel=fish=>fish.tier===3?2:fish.tier===4||fish.tier===5?0:1
export const lengthOf=(fish,kg)=>fish.length*Math.cbrt(kg/ fish.kg)
export function weigh(day, catchOfDay) {
  const {fish,kg} = catchOfDay
  if(day.log.some(c=>c.cast===day.casts))return
  const record = kg > (day.best[fish.name]||0)
  const value=worth(fish,kg,day.sky)
  const catchRecord={
    name:fish.name,kg,cast:day.casts,value,record,sold:false,tagged:false,
    id:fish.id,site:day.site,tide:day.tide,rig:day.rod,depth:day.depth,sky:day.sky,
    rides:catchOfDay.rides??0,saves:catchOfDay.saves??0,elapsed:catchOfDay.elapsed??0
  }
  day.log.push(catchRecord)
  day.awaiting=true
  day.rides+=catchRecord.rides
  if(record)day.best[fish.name]=kg
  if(day.pin===fish.id)day.pin=null
  day.history=Math.max(day.history,total(day))
  if(!day.goalPaid&&total(day)>=challenge(day)){
    day.goalPaid=true
    day.coins+=12
    day.events.push('Goal met   +$12')
  }
  if(day.rides>=2&&!day.events.includes('Wake pair')){
    day.events.push('Wake pair')
    day.coins+=36
    day.fuel=1
  }
  if(fish.tier===4||fish.tier===5)day.medals[fish.id]=day.number
  return catchRecord
}
export function tagCatch(day) {
  const last=day.log.at(-1)
  if(!last||last.sold||last.tagged||day.casts===5||last.cast!==day.casts)return
  const level=tagLevel(fishery[last.id])
  if(!level)return
  last.tagged=true
  day.awaiting=false
  day.trail=last.site
  day.chain=level
  day.crest=last.rides>0
  day.lastGuide=last.id
  day.events.push('Follow '+resident(last.site,level===1?9:11).name)
  return true
}
export function unsold(day) {
  return day.log.filter(c=>!c.sold&&!c.tagged).reduce((n,c)=>n+c.value,0)
}
export function sell(day, item) {
  if(!day.log.includes(item)||item.sold||item.tagged)return
  item.sold=true
  if(item.cast===day.casts)day.awaiting=false
  day.coins+=item.value
  day.events.push(item.name+'   +$'+item.value)
}
export function fitRig(day,index) {
  if(!rods[index])return
  if(!day.owned.includes(index)){
    if(day.coins<rods[index].price)return 'Need $'+(rods[index].price-day.coins)+' more'
    day.coins-=rods[index].price
    day.owned.push(index)
    day.events.push(rods[index].name+'   −$'+rods[index].price)
  }
  day.rod=index
  return rods[index].name+' fitted'
}
const key = 'reefbend.v2'
export function storeDay(day) {
  try {localStorage.setItem(key,JSON.stringify(day));return true} catch {return false}
}
export function resumeDay() {
  try {
    const day=JSON.parse(localStorage.getItem(key))
    if(day&&validDay(day))return {trail:null,archive:[],events:[],fuel:1,lastGuide:null,...day}
  } catch {}
  return newDay()
}
function validDay(day) {
  if(!Number.isSafeInteger(day.number)||day.number<1||!Number.isFinite(day.seed))return false
  if(!Number.isInteger(day.casts)||day.casts<0||day.casts>5)return false
  if(![day.tide,day.sky,day.chain].every(v=>[0,1,2].includes(v)))return false
  if(!Number.isInteger(day.site)||!coasts[day.site]||!day.medals||!Array.isArray(day.events)||!Array.isArray(day.archive))return false
  if(day.trail!==null&&(!Number.isInteger(day.trail)||!coasts[day.trail]))return false
  if(day.pin!=null&&(!Number.isInteger(day.pin)||!fishery[day.pin]))return false
  if(!Number.isInteger(day.rod)||!Number.isFinite(day.rides)||!Number.isFinite(day.history))return false
  if(!day.archive.every(d=>Number.isFinite(d.best)&&Number.isFinite(d.value)&&Array.isArray(d.kept)))return false
  if(![1,2,3].includes(day.depth)||!day.start||!day.best)return false
  if(!Array.isArray(day.owned)||!day.owned.includes(day.rod)||!day.owned.every(n=>Number.isInteger(n)&&rods[n]))return false
  if(!Array.isArray(day.start.owned)||!day.start.owned.includes(day.start.rod)||!day.start.owned.every(n=>rods[n]))return false
  if(!Number.isFinite(day.start.coins)||!day.start.best||!Array.isArray(day.start.archive))return false
  if(!Number.isFinite(day.coins)||day.coins<0||!Array.isArray(day.log))return false
  return day.log.length<=day.casts&&day.log.every(c=>{
    const species=fishery.find(f=>f.name===c.name)
    return species&&species.id===c.id&&Number.isFinite(c.kg)&&c.kg>0&&c.value===worth(species,c.kg,c.sky)
      &&rods[c.rig]&&Number.isFinite(c.elapsed)&&coasts[c.site]&&!(c.tagged&&c.sold)
  })
}
