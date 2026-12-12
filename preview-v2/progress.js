// Preview writes only its own key. A future launch can import the legacy snapshot.
const key='zoe-snow-preview-v2'
export function load(){
 try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}
}
export function save(state){
 try{localStorage.setItem(key,JSON.stringify(state));return true}catch{return false}
}
export function importLegacy(record){
 const snapshot=JSON.parse(record.fields.json.stringValue)
 if(snapshot.v!==2||!snapshot.worlds)throw Error('Unknown save')
 return {snapshot,progress:snapshot.snowV2??{unlocked:Math.max(0,Math.min(5,(snapshot.level||1)-1)),steps:[],coins:0}}
}
// Keep every original field including music, purses and legacy level 7.
// Only for an explicitly enabled live integration. Never called in preview.
export async function syncProgress(endpoint,local){
 const response=await fetch(endpoint)
 if(!response.ok)throw Error('Read failed')
 const doc=await response.json()
 const {snapshot,progress}=importLegacy(doc)
 if(!doc.updateTime)throw Error('Missing version')
 const best=(a=[],b=[])=>Array.from({length:6},(_,i)=>Math.max(a[i]||0,b[i]||0))
 const medals=best(progress.medals,local.medals)
 const steps=best(progress.steps,local.steps).map((s,i)=>medals[i]?0:s)
 const earned=medals.reduce((v,m,i)=>v+m-(progress.medals?.[i]||0),0)
 snapshot.snowV2={...progress,...local,steps,medals,unlocked:Math.max(progress.unlocked,local.unlocked),coins:medals.reduce((a,b)=>a+b,0)*10}
 snapshot.stars+=earned
 snapshot.coins+=earned*10
 const purse=snapshot.purses?.[snapshot.character]
 if(purse)purse.coins+=earned*10
 snapshot.updatedAt=Math.max(Date.now(),snapshot.updatedAt+1)
 const url=new URL(endpoint)
 url.searchParams.set('currentDocument.updateTime',doc.updateTime)
 for(const field of ['json','updatedAt'])url.searchParams.append('updateMask.fieldPaths',field)
 const result=await fetch(url,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({fields:{json:{stringValue:JSON.stringify(snapshot)},updatedAt:{integerValue:String(snapshot.updatedAt)}}})})
 if(!result.ok)throw Error('Sync conflict')
 return snapshot
}
