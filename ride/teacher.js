// Static Mazal clips ship with the game. Custom ElevenLabs production stays optional.
const lines={
 ten:'זוֹאִי, בּוֹאִי נִקְפֹּץ בַּעֲשָׂרוֹת! וּכְשֶׁנִּתְקָרֵב לַשַּׁעַר, נַעֲבֹר לִצְעָדִים קְטַנִּים.',
 near:'זוֹאִי, יֵשׁ לִי טְרִיק! 39 זֶה כִּמְעַט 40. נוֹרִיד 40, וְנַחְזִיר 1. נְנַסֶּה יַחַד?',
 back:'עָבַרְנוּ אֶת הַשַּׁעַר! בּוֹאִי נַחְזֹר צַעַד אֶחָד, וְנִבְדֹּק אֵיפֹה אֲנַחְנוּ.',
 small:'נִשְׁאַר רַק קְצָת. בּוֹאִי נִתְקַדֵּם צַעַד אֶחָד בְּכָל פַּעַם.',
 round:'בּוֹאִי נוֹרִיד עוֹד 10. אִם נַעֲבֹר אֶת הַשַּׁעַר, נַחְזֹר בִּצְעָדִים קְטַנִּים.',
 skate:'תִּסְתַּכְּלִי עַל שְׁתֵּי הָרַמְפּוֹת הָרִאשׁוֹנוֹת. בְּכַמָּה הַמִּסְפָּר הִשְׁתַּנָּה? נַמְשִׁיךְ בְּאוֹתָהּ קְפִיצָה!',
 share:'בּוֹאִי נִתֵּן לְכָל גּוּר חָטִיף אֶחָד, לְפִי הַתּוֹר. כֻּלָּם קִבְּלוּ? עַכְשָׁיו עוֹד סִבּוּב!',
 large:'תְּדַמְיְנִי שֶׁכָּל גּוּר מְקַבֵּל 10 חֲטִיפִים. כַּמָּה חִלַּקְתְּ? עַכְשָׁיו נְחַלֵּק אֶת מָה שֶׁנִּשְׁאַר.',
 trays:'בּוֹאִי נְמַלֵּא מַגָּשׁ אֶחָד. בְּכָל מַגָּשׁ אוֹתוֹ מִסְפָּר, אָז קוֹפְצִים כָּל פַּעַם אוֹתוֹ דָּבָר.',
 change:'נַתְחִיל מֵהַמְּחִיר. קֹדֶם נַגִּיעַ לָעֲשָׂרָה הַבָּאָה, וְאָז לַסְּכוּם שֶׁשֻּׁלַּם. נְחַבֵּר אֶת שְׁתֵּי הַקְּפִיצוֹת!',
 path:'נַתְחִיל בְּצַעַד קָטָן לַנְּקֻדָּה לְיָדֵנוּ. וּבַסּוֹף חוֹזְרִים בְּדִיּוּק לַהַתְחָלָה.',
 rect:'נַתְחִיל מֵהַצֵּלָע שֶׁלָּרֹחַב, וְאָז נַעֲבֹר לַגֹּבַהּ. הַצֵּלָע שֶׁמִּמּוּל בְּאוֹתוֹ אֹרֶךְ.',
 perimeter:'נִסְפֹּר כַּמָּה צְעָדִים יֵשׁ מִסָּבִיב לַמַּלְבֵּן. וְעַכְשָׁיו נַכְפִּיל בָּאֹרֶךְ שֶׁל צַעַד אֶחָד.',
 dance:'בּוֹאִי נַעֲקֹב אַחֲרֵי הַחִצִּים, מִשְּׂמֹאל לְיָמִין. הַשּׁוּרָה נִגְמְרָה? מַתְחִילִים אוֹתָהּ שׁוּב!',
 repeats:'כַּמָּה צְעָדִים יֵשׁ בְּסִבּוּב אֶחָד? כָּל סִבּוּב נוֹסָף, מוֹסִיפִים שׁוּב אוֹתוֹ מִסְפָּר.',
 note:'אֵיפֹה הַתָּו יוֹשֵׁב? עַל קַו, אוֹ בֵּין שְׁנֵי קַוִּים? עַכְשָׁיו נְחַפֵּשׂ אֶת הַשֵּׁם שֶׁלּוֹ עַל הַקְּלִידִים.',
 interval:'נַתְחִיל מֵהַקְּלִיד שֶׁסִּמַּנְתְּ. כָּל קְלִיד סָמוּךְ הוּא חֲצִי טוֹן. וְגַם קְלִיד שָׁחֹר נִסְפָּר!'
}
export const clips=[
 ...Object.keys(lines),
 'react_count_ones','react_overshoot','react_good_strategy','react_after_hint_success','react_two_misses',
 'tutor_model_intro','tutor_model_round','tutor_model_fix',
 'tutor_guided_start','tutor_guided_jump','tutor_guided_fix',
 'tutor_solo','tutor_solo_success','tutor_retention','tutor_retention_success','tutor_explain_prompt'
]
const store='zoe-coach-v1',choice='zoe.explanations.v1',mute='zoe.voice.off'
const known=new Set(clips)
let audio,serial=0,unlocked=false
const cachePath=(id,k)=>new URL('./voice-cache/'+encodeURIComponent(id)+'/'+k,import.meta.url).href
const mazalPath=k=>new URL('./voice/mazal/zoe_'+k+'.mp3',import.meta.url).href
export function voiceOn(){return localStorage.getItem(mute)!=='1'}
export function stopTalk(){
 serial++
 if(audio){audio.pause();if(audio.dataset.blob)URL.revokeObjectURL(audio.src)}
 audio=null
}
function unlock(){
 if(unlocked)return
 unlocked=true
 const warm=new Audio(mazalPath('ten'))
 warm.preload='auto'
 warm.play().then(()=>{warm.pause();warm.currentTime=0}).catch(()=>{})
}
export function preload(){
 clips.forEach(k=>{const a=new Audio();a.preload='auto';a.src=mazalPath(k)})
}
document.addEventListener('pointerdown',()=>{unlock();preload()},{once:true,passive:true})
async function playSrc(src,job,blob){
 if(serial!==job||!voiceOn())return
 audio=new Audio(src)
 if(blob)audio.dataset.blob='1'
 try{await audio.play()}catch{}
}
export async function talk(k){
 try{
  if(!voiceOn()||!known.has(k))return
  stopTalk()
  const job=serial
  const id=localStorage.getItem(choice)
  if(id&&id!=='mazal'&&lines[k]){
   const clip=await (await caches.open(store)).match(cachePath(id,k))
   if(clip&&serial===job){
    const blob=await clip.blob()
    if(serial!==job)return
    return playSrc(URL.createObjectURL(blob),job,true)
   }
  }
  await playSrc(mazalPath(k),job,false)
 }catch{}
}
export function configure(panel){
 panel.insertAdjacentHTML('beforeend',`<p>הַקּוֹל שֶׁל סָבְתָא מַזָּל פָּעִיל כִּבְרֵרַת מֶחְדָּל, בְּלִי מַפְתֵּחַ וּבְלִי הַגְדָּרָה. אֶפְשָׁר לְכַבּוֹת, לְהַשְׁמִיעַ דֻּגְמָה, אוֹ לְהַשְׁאִיר קוֹל מוּתְאָם שֶׁכְּבָר נִשְׁמַר בַּמַּכְשִׁיר.</p>
 <button id="listenCoach">הַשְׁמָעַת דֻּגְמָה</button><button id="silentCoach">כִּבּוּי הַהֶסְבֵּרִים</button><button id="mazalCoach">הַפְעָלַת הַקּוֹל שֶׁל מַזָּל</button>
 <details><summary>קוֹל מוּתְאָם מִמַּכְשִׁיר אוֹ מֵחֶשְׁבּוֹן</summary>
 <button id="exportCoach">שְׁמִירַת קוֹל מוּתְאָם לְהַעֲבָרָה</button>
 <label>טְעִינַת קוֹל מוּתְאָם<input type="file" accept=".zoevoice"></label>
 <label>מַפְתֵּחַ זְמַנִּי שֶׁל ElevenLabs<input type="password" dir="ltr" autocomplete="off"></label>
 <button id="loadCoach">הַצָּגַת הַקּוֹלוֹת בַּחֶשְׁבּוֹן</button>
 <section hidden><select dir="ltr" aria-label="קוֹל"></select><button id="sampleCoach">הֲפָקַת דֻּגְמָה</button><button id="allCoach">הֲפָקַת הַהֶסְבֵּרִים הַחֲסֵרִים</button></section></details><p role="status"></p>`)
 const $=s=>panel.querySelector(s),out=$('[role=status]'),key=$('input[type=password]'),sel=$('select')
 const status=()=>{
  if(!voiceOn())out.textContent='הַהֶסְבֵּרִים הַקּוֹלִיִּים כְּבוּיִים'
  else if(localStorage.getItem(choice)&&localStorage.getItem(choice)!=='mazal')out.textContent='קוֹל מוּתְאָם פָּעִיל. אִם הַקּוֹבֶץ חָסֵר, מַזָּל מַשְׁמִיעָה בִּמְקוֹמוֹ.'
  else out.textContent='הַקּוֹל שֶׁל מַזָּל פָּעִיל'
 }
 status()
 panel.closest('dialog').addEventListener('close',()=>{key.value='';stopTalk()})
 $('#silentCoach').onclick=()=>{stopTalk();localStorage.setItem(mute,'1');status()}
 $('#mazalCoach').onclick=()=>{localStorage.removeItem(mute);localStorage.setItem(choice,'mazal');status();talk('near')}
 $('#listenCoach').onclick=()=>{localStorage.removeItem(mute);status();talk('near')}
 const bind=(s,fn)=>$(s).onclick=async()=>{
  const controls=panel.querySelectorAll('button,input,select')
  controls.forEach(x=>x.disabled=true)
  try{await fn()}catch{out.textContent='הַפְּעֻלָּה לֹא הֻשְׁלְמָה. הַקּוֹל שֶׁל מַזָּל נִשְׁאַר זָמִין.'}
  finally{controls.forEach(x=>x.disabled=false)}
 }
 bind('#exportCoach',async()=>{
  const id=localStorage.getItem(choice)
  if(!id||id==='mazal'){out.textContent='אֵין קוֹל מוּתְאָם לְיִצּוּא. הַקּוֹל שֶׁל מַזָּל כְּבָר נִמְצָא בַּמִּשְׂחָק.';return}
  const db=await caches.open(store),parts=[],header=new DataView(new ArrayBuffer(4*Object.keys(lines).length))
  for(const k of Object.keys(lines)){
   const b=await (await db.match(cachePath(id,k))).blob()
   header.setUint32(4*parts.length,b.size);parts.push(b)
  }
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob(['ZV01',header,...parts]))
  a.download='zoe.zoevoice';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 })
 $('input[type=file]').onchange=async e=>{
  try{
   const file=e.target.files[0]
   if(!file||file.size>15000000||await file.slice(0,4).text()!=='ZV01')throw Error()
   const names=Object.keys(lines),id='copy-'+crypto.randomUUID()
   let offset=4+4*names.length
   const header=new DataView(await file.slice(4,offset).arrayBuffer()),db=await caches.open(store)
   for(const [i,k] of names.entries()){
    const size=header.getUint32(i*4)
    if(size<100||offset+size>file.size)throw Error()
    const blob=file.slice(offset,offset+size,'audio/mpeg')
    const sig=new Uint8Array(await blob.slice(0,3).arrayBuffer())
    if(!(sig[0]===255&&sig[1]>=224||sig[0]===73&&sig[1]===68&&sig[2]===51))throw Error()
    await db.put(cachePath(id,k),new Response(blob));offset+=size
   }
   if(offset!==file.size)throw Error()
   localStorage.removeItem(mute);localStorage.setItem(choice,id);status();talk('near')
  }catch{out.textContent='הַקּוֹבֶץ לֹא נִטְעַן. הַקּוֹל הַקּוֹדֵם נִשְׁאַר.'}
 }
 async function api(endpoint,body){
  if(!key.value.trim()||!panel.isConnected)throw Error()
  const r=await fetch('https://api.elevenlabs.io/'+endpoint,{method:body?'POST':'GET',body:body&&JSON.stringify(body),headers:{'xi-api-key':key.value.trim(),...(body?{'Content-Type':'application/json'}:{})},cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'})
  if(!r.ok)throw Error()
  return r
 }
 bind('#loadCoach',async()=>{
  sel.replaceChildren()
  let next=''
  do{
   const result=await (await api('v2/voices?page_size=50'+(next?'&next_page_token='+encodeURIComponent(next):''))).json()
   for(const v of result.voices)sel.add(new Option(v.name+' · '+v.voice_id.slice(-5),v.voice_id))
   next=result.has_more?result.next_page_token:''
  }while(next&&sel.length<500)
  if(!sel.length)throw Error()
  $('section').hidden=false;out.textContent=Object.keys(lines).length+' הֶסְבֵּרִים. הַקּוֹל שֶׁל מַזָּל נִשְׁאַר בְּרֵרַת הַמֶּחְדָּל.'
 })
 async function make(sample){
  const id=sel.value,db=await caches.open(store)
  for(const [k,text] of Object.entries(lines)){
   if(sample&&k!=='near')continue
   const url=cachePath(id,k)
   out.textContent='מְכִינָה הֶסְבֵּר'
   if(!await db.match(url)){
    const r=await api('v1/text-to-speech/'+encodeURIComponent(id)+'?output_format=mp3_44100_128',{text,model_id:'eleven_v3',language_code:'he'})
    const blob=await r.blob()
    if(!blob.size||!blob.type.startsWith('audio/'))throw Error()
    await db.put(url,new Response(blob))
   }
   if(sample){
    stopTalk();audio=new Audio(URL.createObjectURL(await (await db.match(url)).blob()))
    audio.controls=true;panel.querySelector('audio')?.remove();panel.append(audio);audio.play().catch(()=>{})
    out.textContent='הַדֻּגְמָה מוּכָנָה.'
   }
  }
  if(!sample){localStorage.removeItem(mute);localStorage.setItem(choice,id);key.value='';status();talk('near')}
 }
 bind('#sampleCoach',()=>make(true));bind('#allCoach',()=>make(false))
}
