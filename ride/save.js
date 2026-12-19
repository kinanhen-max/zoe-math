import {choose} from './family.js?v=26'
// The live adventure and the old Firestore game have separate inventories.
const key='zoe-math.ride.1'
let guest=new URLSearchParams(location.search).get('test')==='1'
const integer=n=>Number.isSafeInteger(n)&&n>=0
function warn(){
  let note=document.querySelector('#save-note')
  if(!note){
    note=document.createElement('div')
    note.id='save-note'
    note.setAttribute('role','status')
    document.body.append(note)
  }
  note.textContent='הַהִתְקַדְּמוּת לֹא נִשְׁמְרָה. בַּקְּשִׁי עֶזְרָה מִמְּבֻגָּר.'
}
function decode(raw,items){
  if(!raw)return null
  try{
    const s=JSON.parse(raw)
    if(!Array.isArray(s.progress)||s.progress.length!==7||!s.progress.every(p=>integer(p.stage)&&p.stage<=9&&integer(p.count)&&p.stage<=p.count&&typeof p.help==='boolean'))return null
    if(!integer(s.idx)||s.idx>6||!integer(s.coins)||!integer(s.stars)||!integer(s.pts))return null
    if(s.earned===undefined){
      if(s.pts!==5*s.stars||s.progress.reduce((t,p)=>t+p.count,0)!==s.stars)return null
    }else if(!integer(s.earned)||!integer(s.clean)||s.clean>s.earned||s.pts<s.earned)return null
    if(!Array.isArray(s.owned)||!s.owned.every(i=>integer(i)&&items[i])||![0,4,8,11].every(i=>s.owned.includes(i)))return null
    for(const slot of ['board','hair','head','top','face']){
      const i=s.gear[slot]
      if(slot==='face'&&i===undefined)continue
      if(!integer(i)||!s.owned.includes(i)||items[i][0]!==slot)return null
    }
    if(s.gear.pet!=null&&(!s.owned.includes(s.gear.pet)||items[s.gear.pet][0]!=='pet'))return null
    if(!s.gear.wheels||typeof s.gear.wheels!=='object'||Object.values(s.gear.wheels).some(n=>!integer(n)||n>11))return null
    if(s.owned.includes(23)&&s.unicorn!==true)return null
    if(!Array.isArray(s.routine)||!s.routine.every(n=>integer(n)&&n<4)||!Array.isArray(s.played)||!s.played.every(n=>integer(n)&&n<=12))return null
    if(s.tutor!==undefined){
      const t=s.tutor
      if(!t||typeof t!=='object'||!integer(t.step)||t.step>4)return null
      if(t.learnedOn!=null&&typeof t.learnedOn!=='string')return null
      if(t.retention!=null&&(typeof t.retention!=='object'||typeof t.retention.ok!=='boolean'))return null
    }
    return s
  }catch{return null}
}
export async function storage(items){
  const session=await choose(raw=>decode(raw,items))
  guest=guest||session?.guest
  let raw=null,valid=false
  function read(){
    if(guest)return
    try{
      raw=localStorage.getItem(key)
      const current=decode(raw,items)
      valid=!!current
      const state=current||decode(localStorage.getItem(key+'.backup'),items)
      if(raw&&!state)warn()
      return state
    }catch{warn()}
  }
  function write(data){
    if(guest)return
    try{
      if(localStorage.getItem(key)!==raw){warn();return}
      const next=JSON.stringify(data)
      if(!decode(next,items))throw Error('Invalid checkpoint')
      if(valid)localStorage.setItem(key+'.backup',raw)
      localStorage.setItem(key,next)
      raw=next;valid=true
      session?.changed()
      document.querySelector('#save-note')?.remove()
    }catch{warn()}
  }
  if(!guest)window.addEventListener('storage',e=>{
    if(e.key===key&&e.newValue!==raw)location.reload()
  })
  return {read,write,allowReport:!guest}
}
