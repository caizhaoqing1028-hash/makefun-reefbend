import { fishery, rods } from './tidewater.js'
export function newDay(old, repeat=false) {
  const number = old ? old.number + (repeat?0:1) : 1
  const seed = 7831 + number*17
  const bank = repeat ? old.start : old
  const day = {
    number, seed, sky:(number-1)%3, site:old?.site??0, tide:old?.tide??1, depth:1,
    coins:bank?.coins??0, owned:[...(bank?.owned??[0])], rod:bank?.rod??0,
    best:{...bank?.best}, history:bank?.history??0, log:[], casts:0
  }
  day.start = { coins:day.coins, owned:[...day.owned], rod:day.rod, best:{...day.best}, history:day.history }
  return day
}
export const total = day => day.log.reduce((v,c)=>v+c.value,0)
export const challenge = day => 70 + (day.number%4)*10
export const worth = (fish,kg) => Math.round(kg*fish.rate)
export function weigh(day, catchOfDay) {
  const {fish,kg} = catchOfDay
  if(day.log.some(c=>c.cast===day.casts))return
  const record = kg > (day.best[fish.name]||0)
  day.log.push({name:fish.name,kg,cast:day.casts,value:worth(fish,kg),record,sold:false})
  if(record)day.best[fish.name]=kg
  day.history=Math.max(day.history,total(day))
}
export function sell(day, item) {
  if(!day.log.includes(item)||item.sold)return
  item.sold=true
  day.coins+=item.value
}
export function fitRig(day,index) {
  if(!day.owned.includes(index)){
    if(day.coins<rods[index].price)return
    day.coins-=rods[index].price
    day.owned.push(index)
  }
  day.rod=index
}
const key = 'reefbend.v1'
export function storeDay(day) {
  try {localStorage.setItem(key,JSON.stringify(day));return true} catch {return false}
}
export function resumeDay() {
  try {
    const day=JSON.parse(localStorage.getItem(key))
    if(day && rods[day.rod] && day.start && day.log.every(c=>fishery.some(f=>f.name===c.name)))return day
  } catch {}
  return newDay()
}
