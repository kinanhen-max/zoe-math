// Only the fixed explanation below is sent when a parent explicitly requests production.
const lines={
 ten:'בואי נתחיל בקפיצות של עשר. כשנגיע קרוב לשער, נעבור לצעדים קטנים.',
 near:'שלושים ותשע זה אחד פחות מארבעים. נוריד ארבעים בארבע קפיצות, ואז נחזיר אחד ימינה.',
 back:'גלשנו קצת רחוק. בואי נחזיר צעד אחד ימינה, ונבדוק איפה אנחנו.',
 small:'עכשיו נשאר מרחק קטן. בואי נתקדם צעד אחד שמאלה בכל פעם.',
 round:'בואי נרד עוד עשר. אם נעבור את השער, נוכל לחזור בצעדים קטנים ימינה.',
 skate:'תסתכלי על שתי הרמפות הראשונות. כמה הוספנו או הורדנו? נסי את אותה קפיצה שוב.',
 share:'בואי ניתן לכל גור חטיף אחד בתורו. רק אחרי שכולם קיבלו, נתחיל עוד סיבוב.',
 large:'דמייני שכל גור מקבל עשרה חטיפים. כמה חטיפים חילקת? עכשיו חלקי את מה שנשאר שווה בשווה.',
 trays:'בואי נמלא מגש אחד. בכל מגש יש אותו מספר עוגיות, אז אפשר לקפוץ בכל פעם באותו גודל.',
 change:'תתחילי במחיר. קודם תגיעי למספר העגול הבא, ואז לסכום ששולם. חברי את שתי הקפיצות.',
 path:'נתחיל בצעד קטן לנקודה השכנה. בסוף צריך לחזור בדיוק לנקודה שממנה יצאנו.',
 rect:'נתחיל בצלע אחת לרוחב, ואז נפנה לגובה. הצלע שממול תהיה באותו אורך.',
 perimeter:'ספרי כמה צעדים עשית מסביב למלבן. עכשיו הכפילי במספר המטרים של כל צעד.',
 dance:'בואי נעקוב אחרי החצים משמאל לימין. כשנגמרת השורה, מתחילים אותה שוב.',
 repeats:'ספרי צעדים בסיבוב אחד. לכל סיבוב נוסף, תוסיפי שוב את אותו מספר צעדים.',
 note:'הסתכלי איפה התו יושב. על קו, או ברווח בין שני קווים? חפשי את השם שלו על הקלידים.',
 interval:'התחילי בקליד שסימנת. כל מעבר לקליד הבא הוא חצי טון. ספרי גם קלידים שחורים.'
}
const store='zoe-coach-v1',choice='zoe.explanations.v1'
let audio,serial=0
const path=(id,k)=>new URL('./voice-cache/'+encodeURIComponent(id)+'/'+k,import.meta.url).href
export function stopTalk(){serial++;audio?.pause();if(audio?.src)URL.revokeObjectURL(audio.src);audio=null}
export async function talk(k){
 try{
  const id=localStorage.getItem(choice)
  if(!id||!lines[k])return
  stopTalk()
  const job=serial,clip=await (await caches.open(store)).match(path(id,k))
  if(!clip)return
  const blob=await clip.blob()
  if(serial!==job)return
  audio=new Audio(URL.createObjectURL(blob));await audio.play()
 }catch{}
}
export function configure(panel){
 panel.insertAdjacentHTML('beforeend',`<p>הקול נשמע רק ברמז או אחרי טעות. ההקלטות נשמרות בדפדפן הזה. בחרו את אותו קול כמו אצל דין.</p>
 <button id="listenCoach">השמעת הסבר שמור</button><button id="silentCoach">כיבוי ההסברים</button>
 <button id="exportCoach">שמירת קובץ להעברה למכשיר נוסף</button>
 <label>טעינת קובץ קולי קיים ללא עלות<input type="file" accept=".zoevoice"></label>
 <label>מפתח זמני של ElevenLabs עם Voices Read ו־Text to Speech<input type="password" dir="ltr" autocomplete="off"></label>
 <button id="loadCoach">הצגת הקולות בחשבון</button>
 <section hidden><select dir="ltr" aria-label="קול"></select><button id="sampleCoach">הפקת דוגמה בתשלום</button><button id="allCoach">הפקת ההסברים החסרים בתשלום והפעלה</button></section><p role="status"></p>`)
 const $=s=>panel.querySelector(s),out=$('[role=status]'),key=$('input[type=password]'),sel=$('select')
 const status=()=>{out.textContent=localStorage.getItem(choice)?'הסברים קוליים פעילים':'הסברים קוליים כבויים'}
 status()
 panel.closest('dialog').addEventListener('close',()=>{key.value='';stopTalk()})
 $('#silentCoach').onclick=()=>{stopTalk();localStorage.removeItem(choice);status()}
 $('#listenCoach').onclick=()=>talk('near')
 const bind=(s,fn)=>$(s).onclick=async()=>{
  const controls=panel.querySelectorAll('button,input,select')
  controls.forEach(x=>x.disabled=true)
  try{await fn()}catch{out.textContent='הפעולה לא הושלמה. בדקו מפתח, הרשאות, אחסון ויתרה. הקלטות שכבר נשמרו לא יופקו שוב.'}
  finally{controls.forEach(x=>x.disabled=false)}
 }
 bind('#exportCoach',async()=>{
  const id=localStorage.getItem(choice)
  if(!id){out.textContent='בחרו קול פעיל לפני הייצוא.';return}
  const db=await caches.open(store),parts=[],header=new DataView(new ArrayBuffer(4*Object.keys(lines).length))
  for(const k of Object.keys(lines)){
   const b=await (await db.match(path(id,k))).blob()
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
    await db.put(path(id,k),new Response(blob));offset+=size
   }
   if(offset!==file.size)throw Error()
   localStorage.setItem(choice,id);status();talk('near')
  }catch{out.textContent='הקובץ לא נטען. הקול הקודם נשאר.'}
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
  $('section').hidden=false;out.textContent=Object.keys(lines).length+' הסברים. הפקה חדשה צורכת קרדיטים לפי התוכנית.'
 })
 async function make(sample){
  const id=sel.value,db=await caches.open(store)
  for(const [k,text] of Object.entries(lines)){
   if(sample&&k!=='near')continue
   const url=path(id,k)
   out.textContent='מכין הסבר · '+text
   if(!await db.match(url)){
    const r=await api('v1/text-to-speech/'+encodeURIComponent(id)+'?output_format=mp3_44100_128',{text,model_id:'eleven_v3',language_code:'he'})
    const blob=await r.blob()
    if(!blob.size||!blob.type.startsWith('audio/'))throw Error()
    await db.put(url,new Response(blob))
   }
   if(sample){
    stopTalk();audio=new Audio(URL.createObjectURL(await (await db.match(url)).blob()))
    audio.controls=true;panel.querySelector('audio')?.remove();panel.append(audio);audio.play().catch(()=>{})
    out.textContent='הדוגמה מוכנה. אפשר לשמוע שוב ללא עלות.'
   }
  }
  if(!sample){localStorage.setItem(choice,id);key.value='';status();talk('near')}
 }
 bind('#sampleCoach',()=>make(true));bind('#allCoach',()=>make(false))
}
