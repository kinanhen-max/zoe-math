import {talk,stopTalk} from './teacher.js?v=26'

export const today=()=>new Date().toLocaleDateString('en-CA')
export function blankTutor(){return {step:0,learnedOn:'',retention:null}}
export function needsRetention(tutor){
 return tutor?.step>=3&&tutor.learnedOn&&tutor.learnedOn<today()&&!tutor.retention
}
const problems={
 model:{x:622,y:39,n:40,d:1,mid:582,a:583},
 guided:{x:512,y:29,n:30,d:1,mid:482,a:483},
 solo:{x:453,y:29,n:30,d:1,mid:423,a:424},
 retention:{x:731,y:39,n:40,d:1,mid:691,a:692}
}
const btn=(k,t,c='')=>'<button class="'+c+'" data-k="'+k+'">'+t+'</button>'
const keys=()=>'<div class="digits" dir="ltr"><output>?</output>'+[1,2,3,4,5,6,7,8,9,0,'del','go'].map(k=>btn('d'+k,k==='go'?'✓':k==='del'?'⌫':k,k==='go'?'gold':'')).join('')+'</div>'

export function openTutor(main,tutor,save,done){
 const retention=needsRetention(tutor)
 let phase=retention?'retention':tutor.step>=3?'solo':tutor.step===2?'solo':tutor.step===1?'guided':'model'
 if(!retention&&tutor.step>=3){done();return}
 let part=0,input='',locked=false,helped=false,midway=false
 const box=()=>main.querySelector('#tutor')
 function paint(html){
  stopTalk()
  main.innerHTML='<section id="tutor" class="tutor-card">'+html+'</section>'
 }
 function say(text){const el=box()?.querySelector('[role=status]');if(el)el.textContent=text}
 function hear(key,text){say(text);talk(key)}
 function showModel(){
  const p=problems.model
  input=''
  paint('<p class="tutor-step">שָׁלָב 1 מִתּוֹךְ 4 · הַדְגָּמָה</p><h2>חִסּוּר בְּעִגּוּל</h2><div class="formula" dir="ltr">'+p.x+' − '+p.y+'</div><p role="status"></p><div class="tutor-work" dir="ltr"></div><div class="tutor-actions">'+btn('go','הַרְאִי לִי','gold')+'</div>')
  hear('tutor_model_intro','זוֹאִי, תִּרְאִי אֵיךְ אֲנִי פּוֹתֶרֶת. יֵשׁ לִי טְרִיק מַמָּשׁ נוֹחַ!')
 }
 function showGuided(){
  const p=problems.guided
  input=''
  paint('<p class="tutor-step">שָׁלָב 2 מִתּוֹךְ 4 · יַחַד</p><h2>עַכְשָׁיו אַתְּ וַאֲנִי</h2><div class="formula" dir="ltr">'+p.x+' − '+p.y+'</div><p role="status"></p><div class="tutor-work" dir="ltr"></div><div class="tutor-actions">'+btn('n20','20')+btn('n30','30')+btn('n40','40')+'</div>')
  hear('tutor_guided_start','עַכְשָׁיו אַתְּ וַאֲנִי יַחַד. אֵיזֶה מִסְפָּר עָגֹל קָרוֹב לְ־29?')
 }
 function showSolo(){
  const p=problems.solo
  input=''
  paint('<p class="tutor-step">שָׁלָב 3 מִתּוֹךְ 4 · לְבַד</p><h2>תּוֹרֵךְ</h2><div class="formula" dir="ltr">'+p.x+' − '+p.y+' = ?</div><p role="status"></p>'+keys())
  hear('tutor_solo','עַכְשָׁיו תּוֹרֵךְ לְבַד. 453 פָּחוֹת 29. אֵיזֶה טְרִיק תִּבְחֲרִי?')
 }
 function showRetention(){
  const p=problems.retention
  input=''
  paint('<p class="tutor-step">שָׁלָב 4 מִתּוֹךְ 4 · זוֹכֶרֶת?</p><h2>בְּדִיקָה לְמָחֳרָת</h2><div class="formula" dir="ltr">'+p.x+' − '+p.y+' = ?</div><p role="status"></p>'+keys())
  hear('tutor_retention','זוֹכֶרֶת אֶת הַטְּרִיק שֶׁלָּמַדְנוּ? 731 פָּחוֹת 39. נְנַסֶּה לְבַד?')
 }
 function askNumber(question){
  const work=box().querySelector('.tutor-work')
  work.innerHTML=keys()
  box().querySelector('.tutor-actions')?.replaceChildren()
  say(question)
  input=''
 }
 function draw(){const out=box()?.querySelector('output');if(out)out.textContent=input||'?'}
 function finishStep(next){
  tutor.step=Math.max(tutor.step,next)
  save()
 }
 function afterSolo(){
  hear('tutor_explain_prompt','אַתְּ יְכוֹלָה לְהַסְבִּיר לִי אֵיךְ הִגַּעַתְּ לַתְּשׁוּבָה?')
  box().querySelector('.digits')?.remove()
  box().insertAdjacentHTML('beforeend','<div class="tutor-actions">'+btn('explained','הִסְבַּרְתִּי','gold')+'</div>')
 }
 if(phase==='retention')showRetention()
 else if(phase==='solo')showSolo()
 else if(phase==='guided')showGuided()
 else showModel()
 return {
  click(k){
   if(locked&&k!=='done')return
   if(phase==='model'){
    const p=problems.model,work=box().querySelector('.tutor-work')
    if(k==='go'&&part===0){
     part=1
     work.innerHTML='<b>'+p.x+' − '+p.n+' = '+p.mid+'</b>'
     hear('tutor_model_round','39 זֶה כִּמְעַט 40. אָז בִּמְקוֹם 39, נוֹרִיד 40.')
     box().querySelector('.tutor-actions').innerHTML=btn('go','וְעַכְשָׁיו הַתִּקּוּן','gold')
     return
    }
    if(k==='go'&&part===1){
     part=2
     work.innerHTML='<b>'+p.x+' − '+p.n+' = '+p.mid+'</b><b>'+p.mid+' + '+p.d+' = '+p.a+'</b>'
     hear('tutor_model_fix','הוֹרַדְנוּ אֶחָד יוֹתֵר מִדַּי. אָז מַחְזִירִים 1. קִבַּלְנוּ אֶת הַתְּשׁוּבָה!')
     box().querySelector('.tutor-actions').innerHTML=btn('next','לַשָּׁלָב הַבָּא','gold')
     return
    }
    if(k==='next'){finishStep(1);phase='guided';part=0;showGuided()}
    return
   }
   if(phase==='guided'){
    const p=problems.guided,work=box().querySelector('.tutor-work')
    if(part===0){
     if(k!=='n30'){say('29 קָרוֹב יוֹתֵר לְ־30. נַסִּי שׁוּב.');return}
     part=1
     work.innerHTML='<b>'+p.x+' − 30 = ?</b>'
     hear('tutor_guided_jump','נָכוֹן, 30! בּוֹאִי נוֹרִיד 30. לְאָן הִגַּעְנוּ?')
     askNumber('לְאָן הִגַּעְנוּ אַחֲרֵי שֶׁהוֹרַדְנוּ 30?')
     return
    }
    if(typeof k==='string'&&k.startsWith('d')){
     const v=k.slice(1)
     if(v==='del')input=input.slice(0,-1)
     if(/^\d$/.test(v)&&input.length<4)input=String(Number(input+v))
     if(v==='go'&&input){
      if(part===1&&+input===p.mid){
       part=2;input=''
       work.innerHTML='<b>'+p.x+' − 30 = '+p.mid+'</b>'
       hear('tutor_guided_fix','הוֹרַדְנוּ אֶחָד יוֹתֵר מִדַּי. כַּמָּה צָרִיךְ לְהַחְזִיר?')
       askNumber('כַּמָּה צָרִיךְ לְהַחְזִיר?')
       return
      }
      if(part===2&&+input===p.d){
       part=3
       work.innerHTML='<b>'+p.x+' − 30 = '+p.mid+'</b><b>'+p.mid+' + 1 = '+p.a+'</b>'
       say('נָכוֹן! '+p.x+' − '+p.y+' = '+p.a)
       box().querySelector('.digits')?.remove()
       box().insertAdjacentHTML('beforeend','<div class="tutor-actions">'+btn('next','לַשָּׁלָב הַבָּא','gold')+'</div>')
       return
      }
      input='';say(part===1?'נֵרֵד בַּעֲשָׂרוֹת. ⁦512 → 502 → 492⁩. עוֹד 10 פָּחוֹת, לְאָן נַגִּיעַ?':'מִ־29 עַד 30, כַּמָּה חָסֵר?')
     }
     draw()
    }
    if(k==='next'){finishStep(2);phase='solo';part=0;showSolo()}
    return
   }
   if(phase==='solo'||phase==='retention'){
    const p=problems[phase]
    if(k==='explained'&&phase==='solo'){
     finishStep(3)
     tutor.learnedOn=today()
     save()
     done('solo')
     return
    }
    if(k==='done')return done('retention')
    if(part===4)return
    if(typeof k!=='string'||!k.startsWith('d'))return
    const v=k.slice(1)
    if(v==='del')input=input.slice(0,-1)
    if(/^\d$/.test(v)&&input.length<4)input=String(Number(input+v))
    if(v==='go'&&input){
     if(midway){
      if(+input===p.mid){
       midway=false
       box().querySelector('.formula').textContent=p.mid+' + 1 = ?'
       say('הוֹרַדְנוּ אֶחָד יוֹתֵר מִדַּי. הַחֲזִירִי אוֹתוֹ.')
      }else{
       say('נֵרֵד בַּעֲשָׂרוֹת. ⁦'+Array.from({length:p.n/10},(_,i)=>p.x-10*i).join(' → ')+' → ?⁩')
      }
      input='';draw();return
     }
     if(+input===p.a){
      box().querySelector('.formula').textContent=p.x+' − '+p.y+' = '+p.a
      if(phase==='solo'){
       part=4
       afterSolo()
       return
      }
      tutor.retention={date:today(),ok:!helped,helped}
      save()
      if(helped)say('כָּל הַכָּבוֹד! עִגַּלְתְּ וְתִקַּנְתְּ.')
      else hear('tutor_retention_success','וָאוּ, אַתְּ זוֹכֶרֶת אֶת הַטְּרִיק! זֶה אוֹמֵר שֶׁלָּמַדְתְּ אוֹתוֹ בֶּאֱמֶת.')
      box().querySelector('.digits')?.remove()
      box().insertAdjacentHTML('beforeend','<div class="tutor-actions">'+btn('done','לַמַּפָּה','gold')+'</div>')
      locked=true
      return
     }
     if(helped){
      say('הִתְחִילִי בְּ־'+p.mid+' וְהִתְקַדְּמִי צַעַד אֶחָד.')
     }else{
      helped=true
      midway=true
      box().querySelector('.formula').textContent=p.x+' − '+p.n+' = ?'
      say('נְעַגֵּל אֶת '+p.y+' לְ־'+p.n+'. כַּמָּה נִשְׁאַר?')
      if(retention){tutor.retention={date:today(),ok:false,helped:true};save()}
     }
     input=''
    }
    draw()
    return
   }
   if(k==='done')done('retention')
  },
  key(k){
   if(k==='Enter'&&box()?.querySelector('[data-k=next],[data-k=go],[data-k=done],[data-k=explained]')){
    const b=box().querySelector('[data-k=next],[data-k=go],[data-k=done],[data-k=explained]')
    this.click(b.dataset.k);return true
   }
   if(!/^\d$/.test(k)&&k!=='Backspace'&&k!=='Enter')return false
   this.click('d'+(k==='Backspace'?'del':k==='Enter'?'go':k))
   return true
  }
 }
}
