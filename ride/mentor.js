import {studio} from './studio.js?v=26'
import {defaultLook} from './figure.js?v=22'

// A ten stays intact when taken away. Only the correction touches loose pieces.
export function classroom(field,play){
 const room=document.createElement('section')
 room.id='cove'
 room.hidden=true
 room.innerHTML=`<div class="mist"></div><div class="sky"></div>
 <div class="mentor"><canvas></canvas></div>
 <div class="speech"><strong></strong><div aria-live="polite"></div></div>
 <div class="table" dir="ltr"></div>
 <button class="repeat">רֶמֶז ✦</button>
 <button class="sail"></button>`
 field.append(room)
 const $=s=>room.querySelector(s)
 const table=$('.table'),action=$('.sail'),line=$('.speech div')
 let animal,step,done,kind,onHint,advance
 const token=()=>'<i class="gem t'+kind+'"></i>'
 const row=n=>Array.from({length:n},token).join('')
 const number=n=>'<b>'+n+'</b>'
 const title=s=>$('.speech strong').textContent=s
 function cue(text,label,fn){
   line.textContent=text
   action.textContent=label
   action.dir=/[א-ת]/.test(label)?'rtl':'ltr'
   advance=fn
   action.onclick=fn
   table.onclick=e=>{const part=e.target.closest('.pick');if(part)fn(part)}
 }
 function start(x,y,index,launch,hint){
   room.hidden=false
   field.classList.add('learning')
   if(!animal){
     animal=studio($('.mentor canvas'),'wild')
     animal.set({...defaultLook(),board:23})
     animal.turn(-2)
   }
   kind=index%3
   done=launch
   onHint=hint
   const tens=Math.round(y/10),fix=tens*10-y
   let remaining=x,groups=tens,units=Math.abs(fix)
   function prompt(){
     title(remaining+' − '+(remaining-x+y))
     const loose=remaining%10
     const hundreds=Math.floor(remaining/100)
     const bars=Math.floor(remaining/10)%10
     const unpack=groups>0&&!bars
     const ten=(enabled)=>'<button class="pack '+(enabled?'pick':'')+'" '+(enabled?'':'disabled')+' aria-label="עֲשָׂרָה">'+row(10)+'</button>'
     const blocks=unpack?10:bars
     const small=Array.from({length:loose},(_,i)=>'<button '+(!groups&&fix<0?'class="pick"':'disabled')+' aria-label="אַחַת">'+token()+'</button>').join('')
     table.innerHTML=(hundreds-Number(unpack)?number(100*(hundreds-Number(unpack))):'')+
        '<div class="bars">'+Array.from({length:blocks},()=>ten(groups>0)).join('')+'</div>'+
        '<div class="loose">'+small+(!groups&&fix>0?'<button class="pick return" aria-label="הַחֲזִירִי">+'+token()+'</button>':'')+'</div>'
     if(groups){
       const text=unpack?'נִפְרֹט מֵאָה לְעֶשֶׂר עֲשָׂרוֹת. קְחִי עֲשָׂרָה אַחַת.':
        y===10?'גְּעִי בָּעֲשָׂרָה כְּדֵי לְהוֹרִיד אוֹתָהּ. מָה יִשָּׁאֵר?':
        groups===tens&&fix>0?'בִּמְקוֹם '+y+' נוֹרִיד '+(tens*10)+' וְנַחְזִיר '+fix+'. נַתְחִיל בְּ־10.':
        groups===tens?'נְפָרֵק אֶת '+y+' לְ־'+(tens*10)+' וְעוֹד '+units+'. קְחִי עֲשָׂרָה.':
        'נִשְׁאֲרוּ '+remaining+'. קְחִי עוֹד עֲשָׂרָה.'
       cue(text,'− 10',target=>{remaining-=10;groups--;move(target)})
     }else if(units){
       const text=fix>0?'הוֹרַדְנוּ '+(tens*10)+' בִּמְקוֹם '+y+'. הַחֲזִירִי יְחִידָה אַחַת.':'נִשְׁאַר לְהוֹרִיד '+units+'. קְחִי אַחַת.'
       title(remaining+(fix>0?' + ':' − ')+units)
       cue(text,fix>0?'+ 1':'− 1',target=>{remaining+=Math.sign(fix);units--;move(target)})
     }else{
       title(x+' − '+y+' = '+remaining)
       animal.gallop()
       cue(y===10?'בְּדִיּוּק! הָעֲשָׂרָה נֶעֶלְמָה וְהַיְּחִידוֹת נִשְׁאֲרוּ.':
          fix>0?'יָפֶה! הוֹרַדְתְּ '+tens*10+' וְהֶחְזַרְתְּ '+fix+'.':'יָפֶה! קֹדֶם עֲשָׂרוֹת וְאָז יְחִידוֹת.',
          'לַגַּל ←',()=>{room.hidden=true;field.classList.remove('learning');done()})
     }
   }
   function move(target){
     const selected=target?.nodeType?target:table.querySelector('.pick')
     if(selected && selected.getBoundingClientRect && !matchMedia('(prefers-reduced-motion: reduce)').matches){
       const rect=selected.getBoundingClientRect()
       const fly=selected.cloneNode(true)
       fly.className='offering'
       const measure=getComputedStyle(selected.querySelector('i')).width
       fly.style.cssText='left:'+rect.x+'px;top:'+rect.y+'px;width:'+rect.width+'px;height:'+rect.height+'px;--size:'+measure
       fly.disabled=true
       room.append(fly)
       const right=innerWidth*.82-rect.x-rect.width/2
       const receive=selected.classList.contains('return')
       const path=[{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate('+right*.55+'px,-12vh) scale(.82) rotate(12deg)',opacity:1},{transform:'translate('+right+'px,0) scale(.13)',opacity:0}]
       fly.animate(receive?path.reverse():path,{duration:590,easing:'ease-in-out'}).onfinish=()=>fly.remove()
       animal.gallop()
     }
     play('spray')
     table.animate?.([{transform:'scale(.96)'},{transform:'scale(1)'}],{duration:240})
     prompt()
   }
   step=0
   if(index!==0||y!==10 || x>=20)return prompt()
   function count(){
     title(step===0?'5':'5 + 5')
     table.innerHTML='<div class="pair">'+[0,1].map(i=>'<button '+(i===step?'class="pick"':'disabled')+' aria-label="חָמֵשׁ">'+row(5)+'</button>').join('')+'</div>'
     table.querySelectorAll('.pick i').forEach((gem,i)=>gem.animate?.([{transform:'translateY(0)'},{transform:'translateY(-9px)',filter:'brightness(1.6)'},{transform:'translateY(0)'}],{duration:420,delay:i*310}))
     cue(step?'עוֹד חָמֵשׁ. כַּמָּה יֵשׁ בִּשְׁתֵּי הַשּׁוּרוֹת יַחַד?':'זוֹאִי, סִפְרִי אִתִּי. גְּעִי בַּשּׁוּרָה שֶׁל חָמֵשׁ.',
       step?'5 + 5':'5',()=>{play('spray');if(++step===2){
         title('5 + 5 = 10')
         table.innerHTML='<div class="pack joined">'+row(10)+'</div>'
         cue('יָצַרְנוּ עֲשָׂרָה! נוּכַל לְהָזִיז אֶת כֻּלָּהּ בְּיַחַד.','נְנַסֶּה ←',prompt)
       }else count()})
   }
   count()
 }
 $('.repeat').onclick=()=>{
   onHint()
   const piece=table.querySelector('.pick')||action
   piece.animate?.([{scale:'1'},{scale:'1.12'},{scale:'1'}],{duration:620,iterations:2})
   animal.gallop()
 }
 function key(k){
   if(room.hidden)return false
   if(k==='ArrowUp')$('.repeat').click()
   else if(k==='Enter'||k===' '||k===(action.textContent==='− 1'?'ArrowDown':action.textContent==='+ 1'?'ArrowRight':'ArrowLeft'))advance()
   return true
 }
 return {start,key}
}
