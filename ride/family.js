// A private per-family key is only transferred in a link fragment.
// Firestore receives an opaque field name and an authenticated ciphertext.
const root='zoe-math.ride.1', family=root+'.family', player=root+'.player'
const endpoint='https://firestore.googleapis.com/v1/projects/zoe-math/databases/(default)/documents/saves/zoe'
const bytes=new TextEncoder()
const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('')
const random=()=>hex(crypto.getRandomValues(new Uint8Array(16)))
const keyOK=k=>/^[0-9a-f]{32}$/.test(k)
const read=k=>localStorage.getItem(k)
function archive(raw){
 if(raw)localStorage.setItem(root+'.history.'+Date.now(),raw)
}
async function cloud(secret,validate){
 const field='ride_'+hex(await crypto.subtle.digest('SHA-256',bytes.encode(secret))).slice(0,32)
 const key=await crypto.subtle.importKey('raw',Uint8Array.from(secret.match(/../g),x=>parseInt(x,16)),'AES-GCM',false,['encrypt','decrypt'])
 async function request(url,init={}){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8500)
  try{
   const res=await fetch(url,{cache:'no-store',referrerPolicy:'no-referrer',...init,signal:controller.signal})
   if(!res.ok)throw Error('cloud '+res.status)
   return await res.json()
  }finally{clearTimeout(timer)}
 }
 async function get(){
  const doc=await request(endpoint+'?mask.fieldPaths='+field)
  if(!doc.updateTime)throw Error('missing version')
  const f=doc.fields?.[field]
  if(!f)return {version:doc.updateTime}
  const data=Uint8Array.from(atob(f.stringValue),x=>x.charCodeAt(0))
  const clear=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},key,data.slice(12))
  const save=JSON.parse(new TextDecoder().decode(clear))
  if(!keyOK(save.id)||!validate(save.raw))throw Error('invalid save')
  return {...save,version:doc.updateTime}
 }
 async function put(version,raw,id){
  const iv=crypto.getRandomValues(new Uint8Array(12))
  const enc=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,bytes.encode(JSON.stringify({raw,id})))
  const value=btoa(String.fromCharCode(...iv,...new Uint8Array(enc)))
  const url=new URL(endpoint)
  url.searchParams.set('currentDocument.updateTime',version)
  url.searchParams.set('updateMask.fieldPaths',field)
  url.searchParams.set('mask.fieldPaths',field)
  const doc=await request(url,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({fields:{[field]:{stringValue:value}}}),keepalive:true})
  if(!doc.updateTime)throw Error('missing version')
  return doc.updateTime
 }
 async function snapshot(data){
  if(!data){
   const raw=read(root)
   if(!validate(raw))throw Error('no data')
   const iv=crypto.getRandomValues(new Uint8Array(12))
   const box=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,bytes.encode(raw))
   return btoa(String.fromCharCode(...iv,...new Uint8Array(box))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
  }
  const buf=Uint8Array.from(atob(data.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
  const raw=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(0,12)},key,buf.slice(12)))
  if(!validate(raw))throw Error('invalid')
  return raw
 }
 return {get,put,snapshot}
}
function promptBox(title,desc,options){
 return new Promise(resolve=>{
  const box=document.createElement('dialog')
  box.className='family'
  const h=document.createElement('h2'),p=document.createElement('p')
  h.textContent=title;p.textContent=desc
  box.append(h,p)
  for(const [txt,val] of options){
   const b=document.createElement('button')
   if(!box.querySelector('button'))b.className='gold'
   b.textContent=txt;b.onclick=()=>{box.close();box.remove();resolve(val)}
   box.append(b)
  }
  box.oncancel=e=>e.preventDefault()
  document.body.append(box);box.showModal()
 })
}
function summary(raw){
 if(!raw)return ''
 const s=JSON.parse(raw)
 return s.pts+' נְקֻדּוֹת · '+s.coins+' מַטְבְּעוֹת · '+s.owned.length+' פְּרִיטִים'
}
export async function choose(validate){
 if(new URLSearchParams(location.search).get('test')==='1')return null
 const incoming=location.hash.match(/^#family=([0-9a-f]{32})(?:\.[A-Za-z0-9_-]+)?$/)?.[1]
 const portable=incoming&&location.hash.split('.')[1]
 const guest={guest:true}
 const remembered=incoming?null:read(player)
 let entry=incoming||remembered==='zoe'?1:remembered==='guest'?0:await promptBox('מִי מְשַׂחֶקֶת?','הַמּוֹפָע שֶׁל זוֹאִי', [['זוֹאִי',1],['אוֹרַחַת · בְּלִי שְׁמִירָה',0]])
 if(!entry){localStorage.setItem(player,'guest');install(guest);return guest}
 localStorage.setItem(player,'zoe')
 try{
 const original=read(root),oldKey=read(family)
 let raw=validate(original)?original:read(root+'.backup')
 if(!validate(raw)){
  if(original||raw)throw Error('invalid local')
  raw=null
 }
 let secret=incoming||oldKey
 if(!secret&&!raw){
  const action=await promptBox('מַכְשִׁיר חָדָשׁ?','כְּדֵי לְהַמְשִׁיךְ, פִּתְחִי אֶת הַקִּשּׁוּר הַמִּשְׁפַּחְתִּי מֵהַמַּכְשִׁיר הַקּוֹדֵם.',[['לְשַׂחֵק כְּאוֹרַחַת',0],['לִיצֹר שְׁמִירָה חֲדָשָׁה',1]])
  if(!action){install(guest);return guest}
 }
 if(!secret)secret=random()
 if(!keyOK(secret))throw Error('invalid key')
 const api=await cloud(secret,validate),metaKey=family+'.'+secret
 let meta=JSON.parse(read(metaKey)||'{}')
 const session={secret,status:'בִּסְנְכְרוּן'}
 let remote,version,uploading=false,blocked=false
 const validTab=()=>read(family)===secret&&read(metaKey)===JSON.stringify(meta)
 function status(t){session.status=t;const b=document.querySelector('#family');if(b)b.textContent='זוֹאִי · '+t}
 function storeMeta(){localStorage.setItem(metaKey,JSON.stringify(meta))}
 function conflict(){blocked=true;status('יֵשׁ שְׁתֵּי שְׁמִירוֹת')}
 async function push(){
  if(uploading||blocked||!meta.dirty||!validTab())return
  uploading=true
  try{
   while(meta.dirty&&validTab()){
    status('שׁוֹמֶרֶת…')
    const snapshot=read(root)
    if(!validate(snapshot))throw Error('invalid')
    if(!version){
     const latest=await api.get()
     if(!validTab())return
     if(latest.id!==meta.base&&latest.raw!==snapshot){conflict();return}
     version=latest.version
    }
    const id=random()
    version=await api.put(version,snapshot,id)
    if(!validTab())return
    meta={base:id,dirty:read(root)!==snapshot};storeMeta()
    status('נִשְׁמַר בֶּעָנָן')
   }
  }catch{version=null;status('נִשְׁמַר רַק כָּאן')}
  finally{uploading=false}
 }
 session.changed=()=>{if(!validTab()){conflict();return}meta.dirty=true;storeMeta();push()}
 session.snapshot=api.snapshot
 session.link=()=>location.origin+location.pathname.replace(/ride\/(studio\.html|index\.html)?$/,'').replace(/index\.html$/,'')+'#family='+secret
 try{remote=await api.get()}catch{
  if(!portable&&(incoming&&incoming!==oldKey||!raw))throw Error('offline')
 }
 if(portable&&!remote?.raw){
  const {snapshot}=await cloud(secret,validate)
  const restored=await snapshot(portable)
  remote={raw:restored,offline:true}
 }
 if(incoming&&!remote?.raw&&incoming!==oldKey)throw Error('not paired')
 if(remote){
  version=remote.version
  let useCloud=!!remote.raw
  if(remote.raw&&raw&&remote.raw!==raw){
   if(!remote.offline&&meta.base===remote.id&&oldKey===secret)useCloud=false
   else if(remote.offline||!meta.base||meta.dirty||oldKey!==secret){
    const choice=await promptBox('אֵיזוֹ שְׁמִירָה לִפְתֹּחַ?','הַשְּׁמִירָה שֶׁתִּבְחֲרִי תַּעֲבֹר לְכָל הַמַּכְשִׁירִים. בַּקְּשִׁי עֶזְרָה מֵאַבָּא.',[['בֶּעָנָן · '+summary(remote.raw),'cloud'],['כָּאן · '+summary(raw),'local'],['בִּטּוּל','cancel']])
    if(choice==='cancel'){location.reload();return new Promise(()=>{})}
    useCloud=choice==='cloud'
    archive(useCloud?raw:remote.raw)
   }
  }
  if(original!==read(root)||oldKey!==read(family))throw Error('changed')
  if(useCloud&&remote.raw!==raw){
   if(raw&&oldKey===secret&&meta.base&&!meta.dirty)archive(raw)
   raw=remote.raw;localStorage.setItem(root,raw)
  }
  meta={base:remote.id,dirty:remote.offline||!!raw&&raw!==remote.raw}
 }else if(raw&&!meta.base)meta.dirty=true
 localStorage.setItem(family,secret);storeMeta()
 if(incoming)history.replaceState(null,'',location.pathname+location.search)
 install(session)
 status(remote?.raw&&!remote.offline?'נִשְׁמַר בֶּעָנָן':'נִשְׁמַר רַק כָּאן')
 if(meta.dirty)push()
 window.addEventListener('online',push)
 setInterval(()=>{if(!document.hidden)push()},30000)
 return session
 }catch{
 const action=await promptBox('לֹא הִצְלַחְנוּ לְהִתְחַבֵּר','הַשְּׁמִירָה לֹא הֻחְלְפָה. בִּדְקִי אֶת הַחִבּוּר לָאִינְטֶרְנֶט.',[['נַסִּי שׁוּב',1],['אוֹרַחַת',0]])
 if(action){location.reload();return new Promise(()=>{})}
 install(guest);return guest
 }
}
function install(session){
 const b=document.createElement('button')
 b.id='family';b.textContent='אוֹרַחַת · הַחְלָפָה'
 document.querySelector('header').append(b)
 b.onclick=async()=>{
  if(session.guest){
   const pick=await promptBox('אוֹרַחַת','אֶפְשָׁר לְהַחְלִיף שַׂחְקָנִית בְּכָל רֶגַע.',[['הַמְשִׁיכִי כְּאוֹרַחַת',0],['זוֹאִי',1]])
   localStorage.setItem(player,pick?'zoe':'guest')
   return location.reload()
  }
  const list=[['דּוּחַ הוֹרִים',4],['חֲזָרָה לַמִּשְׂחָק',0],['הַחְלָפַת שַׂחְקָנִית',5],['הַחְלָפָה אוֹ סִנְכְרוּן מֵחָדָשׁ',1]]
  if(session.status==='נִשְׁמַר בֶּעָנָן')list.unshift(['הַעְתָּקַת קִשּׁוּר מִשְׁפַּחְתִּי',2])
  else if(read(root))list.unshift(['הַעְתָּקַת גִּבּוּי לְמַכְשִׁיר אַחֵר',3])
  const a=await promptBox('זוֹאִי · '+session.status,'רַק לַמִּשְׁפָּחָה. כָּל מִי שֶׁיֵּשׁ לוֹ קִשּׁוּר יוּכַל לְשַׂחֵק וּלְשַׁנּוֹת אֶת הַשְּׁמִירָה.',list)
  if(a===4)window.dispatchEvent(new Event('parents'))
  if(a===5){localStorage.removeItem(player);location.reload()}
  if(a===1)location.reload()
  if(a===2||a===3){
   const url=session.link()+(a===3?'.'+await session.snapshot():'')
   try{await navigator.clipboard.writeText(url);await promptBox('הַקִּשּׁוּר הֹעְתַּק','פִּתְחִי אוֹתוֹ בַּמַּכְשִׁיר הֶחָדָשׁ.',[['חֲזָרָה',0]])}
   catch{window.prompt('הַעְתִּיקִי אֶת הַקִּשּׁוּר',url)}
  }
 }
}
document.addEventListener('keydown',e=>{if(document.querySelector('dialog.family[open]'))e.stopPropagation()},true)
