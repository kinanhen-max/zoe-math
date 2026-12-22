import {talk,stopTalk,configure} from './teacher.js?v=26'
const subjects=['חיסור בקפיצות','זיהוי הפרש קבוע','חלוקה שווה','כפל ועודף','מסלול והיקף','סדרות וכפל','קריאת תווים ומרווחים']
const advice=['נסו 73 פחות 19. בקשו ממנה להסביר למה מחזירים אחד אחרי שהורדנו 20.','כסו את המספר הבא. בקשו ממנה למצוא את ההפרש ולבדוק אותו שוב בין שני מספרים אחרים.','חלקו 24 חפצים ל־4 קבוצות. התחילו בחמישה לכל קבוצה ובדקו מה נותר.','המחיר 37 והשטר 50. בקשו ממנה להגיע קודם ל־40 ואז ל־50 ולחבר את הקפיצות.','ציירו מלבן. ספרו את הצעדים סביבו ובדקו אילו צלעות שוות.','בצעו רצף של שלושה צעדים ארבע פעמים. בקשו ממנה לנבא מראש כמה צעדים יהיו.','מצאו שני קלידים סמוכים. ספרו מעברים, כולל הקלידים השחורים, בלי לספור את קליד ההתחלה.']
const clean=r=>(!r.practice||r.aim==="hit")&&!r.h&&!r.e&&!r.prior
export function track(saved,save,summary){
 const rows=Array.isArray(saved?.recent)?saved.recent.slice(-70):[]
 let current,last,topic
 function tick(){
  if(!current)return
  const now=Date.now()
  if(last)current.ms+=Math.max(0,now-last)
  last=document.hidden?0:now
 }
 document.addEventListener('visibilitychange',tick)
 function begin(w,n,q,prior){
  stopTalk()
  const old=rows.at(-1)
  if(!old?.done&&Date.now()-old?.t<1800000&&old?.w===w&&old.n===n&&old.q===q)current=old
  else{
   current={w,n,q,ms:0,t:Date.now(),e:0,h:0,prior:!!prior,log:[]}
   rows.push(current);if(rows.length>70)rows.shift()
  }
  last=document.hidden?0:Date.now()
  topic=['ten','skate','share','trays','path','dance','note'][w]
 }
 function event(type,detail='',speech=topic){
  if(!current)return
  tick()
  const r=current
  r.t=Date.now()
  if(type==='hint'){r.h++;talk(speech)}
  if(type==='error'){r.e++;talk(speech==='back'?'react_overshoot':speech)}
  if(detail&&r.log.length<8)r.log.push(String(detail).replace(/[\u0591-\u05bd\u05bf-\u05c7]/g,'').slice(0,60))
  if(type==='done'){r.done=true;current=null;stopTalk()}
 }
 function leave(){
  stopTalk()
  if(current){tick();current=null;save()}
 }
 const el=(p,tag,text)=>{
  const e=document.createElement(tag);e.textContent=text;p.append(e);return e
 }
 function open(){
  const box=el(document.body,'dialog','')
  box.className='family report'
  box.onclose=()=>box.remove()
  el(box,'button','סגירה ×').onclick=()=>box.close()
  el(box,'h2','דוח ההורים של זואי')
  const {earned,clean:base,counts,tutor}=summary()
  el(box,'p',counts.reduce((a,b)=>a+b,0)+' משימות במסלול · '+base+' מתוך '+earned+' השלמות במונה העצמאי של המשחק')
  el(box,'small','המונה הישן כולל תנאי יעילות בגלים. הפירוט מתחיל מהעדכון ובו עד 70 משימות אחרונות. זמן נמדד כשהלשונית גלויה.')
  if(tutor?.rainbow){
   const r=tutor.rainbow
   el(box,'p','גשר הקשת · דרגה '+(r.level+1)+' מתוך 8 · '+r.solo+' מתוך '+r.n+' פתרונות עצמאיים בסך הכול')
   const info=el(box,'details','')
   el(info,'summary','עד 30 התרגילים האחרונים עם חד הקרן')
   for(const a of [...(r.history||[])].reverse())el(info,'div','⁦'+a.q+'⁩ · '+(a.unfinished?'עברנו לצעד קל יותר':a.independent?'לבד':'בהדרכה')+(a.review?' · חזרה':''))
  }
  if(tutor?.step){
   const line=tutor.retention
    ?('בדיקת זכירה בחיסור בעיגול: '+(tutor.retention.ok?'הצליחה לבד':'עדיין צריכה חיזוק')+' · '+tutor.retention.date)
    :tutor.step>=3
     ?('שיעור החיסור בעיגול הושלם ב־'+tutor.learnedOn.split('-').reverse().join('.')+'. בדיקת הזכירה תופיע ביום אחר.')
     :('שיעור החיסור בעיגול בשלב '+tutor.step+' מתוך 4.')
   el(box,'p',line)
  }
  const details=el(box,'details','')
  el(details,'summary','הסברים קוליים · סבתא מזל')
  configure(details)
  const filter=el(box,'select','')
  filter.setAttribute('aria-label','תקופה')
  for(const name of ['המשחק האחרון','היום','כל המשימות המתועדות'])filter.add(new Option(name))
  const body=el(box,'div','')
  function draw(){
   body.replaceChildren()
   let from=rows.length-1
   while(from>0&&rows[from].t-rows[from-1].t<1800000)from--
   const list=filter.selectedIndex===0?rows.slice(from):filter.selectedIndex===1?rows.filter(r=>new Date(r.t).toDateString()===new Date().toDateString()):rows
   const done=list.filter(r=>r.done)
   el(body,'p',list.length?done.length+' הושלמו · '+done.filter(clean).length+' בלי רמז או טעות · '+list.reduce((a,r)=>a+r.e,0)+' טעויות · '+list.reduce((a,r)=>a+r.h,0)+' רמזים':'עדיין אין פירוט לתקופה הזאת.')
   el(body,'small','הפסקה של חצי שעה מתחילה משחק חדש. דרך ארוכה בגלים אינה נספרת כטעות.')
   const attempts=done.filter(r=>r.w===0&&r.aim)
   if(attempts.length)el(body,'p','מֵרוֹץ הַגַּלִּים · חישבה את הנחיתה בניסיון הראשון בלי עזרה ב־'+attempts.filter(r=>r.aim==='hit'&&clean(r)).length+' מתוך '+attempts.length+' הזדמנויות. בשאר הפעמים נעזרה בקפיצות או ברמז.')
   let focus,most=0
   subjects.forEach((name,i)=>{
    const all=rows.filter(r=>r.w===i&&r.done)
    const set=done.filter(r=>r.w===i)
    let trend=''
    if(all.length>=10){
     const num=a=>a.filter(clean).length
     trend=' · לבד בחמש הקודמות '+num(all.slice(-10,-5))+' ובאחרונות '+num(all.slice(-5))
    }
    el(body,'div',name+' · '+counts[i]+' בסך הכול'+(set.length?' · בתקופה '+set.filter(clean).length+' מתוך '+set.length+' לבד':'')+trend)
    const missed=set.filter(r=>(!r.practice||r.practice.solo)&&!clean(r)).length
    if(missed>most){most=missed;focus=i}
   })
   if(most)el(body,'p','כדאי לתרגל יחד · '+advice[focus])
   if(list.length)el(body,'h3','פירוט מהחדש לישן')
   for(const r of [...list].reverse()){
    const card=el(body,'article','')
    el(card,'b',subjects[r.w]+' · סיבוב '+(Math.floor(r.n/10)+1)+' · משימה '+(r.n%10+1))
    el(card,'div',new Date(r.t).toLocaleString('he-IL')+' · '+Math.round(r.ms/1000)+' שנ׳ · '+(!r.done?'טרם הושלמה':clean(r)?'לבד':r.practice&&!r.practice.solo?'הדגמה עם חד הקרן':'עם עזרה או תיקון')+' · טעויות '+r.e+' · רמזים '+r.h)
    el(card,'div',r.q).dir='auto'
    if(r.log.length)el(card,'small',r.log.join(' · ')).dir='auto'
    if(r.long)el(card,'div','מסלול ארוך מהדרך הקצרה')
   }
   if(list.length){
    const copy=el(body,'button','העתקת סיכום לשיתוף')
    copy.onclick=async()=>{try{await navigator.clipboard.writeText(body.innerText.split('העתקת סיכום')[0]);copy.textContent='הועתק'}catch{copy.textContent='אפשר לסמן ולהעתיק ידנית'}}
   }
  }
  filter.onchange=draw;draw();box.showModal()
 }
 window.addEventListener('parents',open)
 return {rows,begin,event,leave,set topic(t){topic=t},get current(){return current}}
}
