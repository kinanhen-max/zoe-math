import {studio} from './studio.js?v=26'
import {defaultLook} from './figure.js?v=22'

export function nextProblem(s){
 const n=s.n,k=s.level
 const variants=[[10],[11,12],[19],[18,19],[29,28,39],[38,49,21,32],[19,28,39,48],[58,69,78,89,42]]
 const review=k>1&&n%6===5
 const level=review?k-1:k
 const list=variants[level]
 const b=list[(n+s.set)%list.length]
 const tens=Math.round(b/10)
 const unit=[4,6,2,7,3,8,5,9][n%8]
 const x=n===0&&level===2?34:n===1&&level===2?46:n===2&&level===2?52:level===0?10+unit:level<6?(tens+1+(n*7%Math.min(4,9-tens)))*10+unit:
   (level===6?100:200+100*(n%7))+10*((n*7)%8)+unit
 return {x,b,level,review}
}
export function advance(s,independent,review,needed){
 s.n++
 if(independent){s.solo++;s.miss=0;if(!review)s.wins++}
 else if(needed){s.miss++;s.wins=0}
 s.guide=false
 if(s.miss>=2){s.level=Math.max(0,s.level-1);s.miss=0;s.guide=true}
 if(s.wins>=2){s.level=Math.min(7,s.level+1);s.wins=0;s.guide=true}
 s.set=Math.floor(s.n/6)
}
export function rainbow(main,gear,state,save){
 const s=state
 main.innerHTML=`<section id="rain"><div class="dust"></div>
 <svg class="bridge" viewBox="0 0 1000 500" aria-hidden="true">${['#ff6489','#ffa254','#ffe062','#55edac','#54d8ff','#ba95ff'].map((color,i)=>'<path d="M '+(19+i*21)+' 495 A '+(481-i*21)+' '+(481-i*21)+' 0 0 1 '+(981-i*21)+' 495" stroke="'+color+'"/>').join('')}</svg>
 <canvas class="kid"></canvas><canvas class="pony"></canvas>
 <div class="learnPanel"><div class="meter"></div><div class="sum" dir="ltr"></div><div class="story" role="status"></div>
 <div class="objects" dir="ltr"></div><div class="controls" dir="ltr"></div>
 <button data-k="hint" class="teachHint">רֶמֶז ✦</button></div></section>`
 const $=q=>main.querySelector(q)
 const pony=studio($('.pony'),'wild')
 pony.set({...defaultLook(),board:23});pony.turn(-2)
 studio($('.kid'),'stand').set(gear)
 let p,phase,typed,left,help,tries,levelHint,round,mid,fix,seen
 const message=t=>$('.story').textContent=t
 const sum=t=>$('.sum').textContent=t
 const colors=['#ff6489','#ffa254','#ffe062','#55edac','#54d8ff','#ba95ff']
 function paint(){
   const filled=phase==='won'?(s.n-1)%6+1:s.n%6
   main.querySelectorAll('.bridge path').forEach((path,i)=>path.classList.toggle('lit',i<filled))
   $('.meter').innerHTML='גֶּשֶׁר הַקֶּשֶׁת · '+(Math.floor((s.n-Number(phase==='won'))/6)+1)+'<span dir="ltr">'+colors.map((c,i)=>'<i style="--c:'+c+'">'+(i<filled?'★':'')+'</i>').join('')+'</span>'
 }
 const gem=()=>'<i class="jewel j'+(s.n%3)+'"></i>'
 const row=n=>Array.from({length:n},gem).join('')
 function board(n,active){
   const tens=Math.floor(n/10)
   const show=Math.min(tens,6)
   $('.objects').innerHTML=(tens>show?'<b>'+((tens-show)*10)+'</b>':'')+
    '<div class="piles">'+Array.from({length:show},()=>'<button aria-label="עֲשָׂרָה" '+(active?'data-k="take"':'disabled')+'>'+row(10)+'</button>').join('')+'</div><div class="extras">'+row(n%10)+'</div>'
 }
 function keyRow(){
   $('.controls').innerHTML=[1,2,3,4,5,6,7,8,9,0,'del','go'].map(k=>'<button data-k="'+k+'">'+(k==='del'?'⌫':k==='go'?'✓':k)+'</button>').join('')
 }
 function draw(){
   const a=phase==='undo'?round+' − '+p.b:phase==='mid'?p.x+' − '+round:phase==='final'?mid+(fix>0?' + ':' − ')+Math.abs(fix):p.x+' − '+p.b
   sum(a+' = '+(typed||'?'))
 }
 function ask(mode,text){
   phase=mode;typed='';tries=0;levelHint=0
   draw();message(text);keyRow()
 }
 function remove(){
   phase='take';levelHint=0
   sum(left+' − '+(p.b-(p.x-left)))
   board(left,true)
   message(left!==p.x?'נִשְׁאֲרוּ '+left+'. קְחִי עוֹד עֲשָׂרָה.':
     p.b===10?'בְּכָל מַגָּשׁ יֵשׁ 10. גְּעִי בְּמַגָּשׁ אֶחָד.':
     fix>0?'נַדְלִיק אֶת הַקֶּשֶׁת! בִּמְקוֹם '+p.b+' נוֹרִיד '+round+'. גְּעִי בְּמַגָּשׁ שֶׁל 10.':
     'נְפָרֵק אֶת '+p.b+' לְ־'+round+' וְעוֹד '+(-fix)+'. גְּעִי בְּמַגָּשׁ שֶׁל 10.')
   $('.controls').innerHTML='<button class="wide" data-k="take">− 10</button>'
 }
 function begin(){
   p=nextProblem(s);round=Math.round(p.b/10)*10;mid=p.x-round;fix=round-p.b
   help=s.guide||!!s.pending;left=p.x;seen=0
   $('.teachHint').hidden=false
   $('.objects').replaceChildren()
   if(help)remove()
   else ask('solo',p.review?'זוֹכֶרֶת אֵיךְ עִגַּלְנוּ? נַסִּי בְּעַצְמֵךְ.':'תּוֹרֵךְ! כַּמָּה יִשָּׁאֵר?')
   paint()
 }
 function correct(){
   const independent=!help
   phase='won';pony.gallop()
   sum(p.x+' − '+p.b+' = '+(p.x-p.b))
   $('.objects').innerHTML='<div class="proof">'+p.x+' − '+round+' = '+mid+(fix?' &nbsp; → &nbsp; '+mid+(fix>0?' + ':' − ')+Math.abs(fix)+' = '+(p.x-p.b):'')+'</div>'
   s.history=[...(s.history||[]),{q:p.x+' − '+p.b,independent,level:p.level,errors:seen,review:p.review,time:Date.now()}].slice(-30)
   advance(s,independent,p.review,seen>0||!!s.pending)
   s.pending=false
   paint();save(s.n%6===0)
   message(s.n%6===0?'הַקֶּשֶׁת שְׁלֵמָה! זָכִית בְּכוֹכָב.':independent?'פָּתַרְתְּ בְּעַצְמֵךְ! עוֹד צֶבַע נִדְלַק.':'יָפֶה, זוֹאִי! הוֹסַפְתְּ צֶבַע לַקֶּשֶׁת.')
   $('.teachHint').hidden=true
   $('.controls').innerHTML='<button class="wide gold" data-k="more">'+(s.n%6?'לַצֶּבַע הַבָּא':'לַקֶּשֶׁת הַבָּאָה')+' ←</button>'
 }
 function hint(){
   help=true;s.pending=true;save(false)
   levelHint++
   if(phase==='solo'){
     if(levelHint===1)return message(fix>0?'אֵיזוֹ עֲשָׂרָה קְרוֹבָה לְ־'+p.b+' מִלְמַעְלָה?':'הוֹרִידִי קֹדֶם אֶת הָעֲשָׂרוֹת.')
     return remove()
   }
   if(phase==='take'){
     message('שְׁתֵּי שׁוּרוֹת שֶׁל חָמֵשׁ הֵן עֲשָׂרָה. גְּעִי בְּמַגָּשׁ.')
     $('.piles button')?.animate?.([{scale:1},{scale:1.1},{scale:1}],{duration:500,iterations:2})
   }else if(phase==='undo'){
     message('סִפְרִי כַּמָּה צְעָדִים יֵשׁ מִ־'+p.b+' עַד '+round+'.')
     $('.objects').innerHTML='<div class="proof">'+Array.from({length:fix+1},(_,i)=>p.b+i).join(' → ')+'</div>'
   }else if(phase==='mid'){
     message('סִפְרִי אֶת הַמַּגָּשִׁים בַּעֲשָׂרוֹת וְהוֹסִיפִי אֶת הַיְּחִידוֹת.')
     board(mid,false)
   }else{
     message(fix>0?'הוֹרַדְנוּ יוֹתֵר מִדַּי. הִתְקַדְּמִי יָמִינָה.':'נִשְׁאַר לְהוֹרִיד אֶת הַיְּחִידוֹת. חִזְרִי שְׂמֹאלָה.')
     $('.objects').innerHTML='<div class="proof">'+(fix>0?mid+' → '+row(fix):row(-fix)+' ← '+mid)+'</div>'
   }
 }
 function click(k){
   if(phase==='won'){if(k==='more'||k==='go')begin();return}
   if(k==='hint')return hint()
   if(phase==='take'){
     if(k!=='take')return
     left-=10;pony.gallop()
     $('.objects').animate?.([{transform:'scale(.94)',opacity:.55},{transform:'scale(1)',opacity:1}],{duration:290})
     if(left>mid)return remove()
     board(mid,false)
     return ask('mid','כַּמָּה נִשְׁאַר אַחֲרֵי שֶׁהוֹרַדְתְּ '+round+'?')
   }
   if(/^\d$/.test(k)&&typed.length<3)typed+=k
   if(k==='del')typed=typed.slice(0,-1)
   draw()
   if(k!=='go'||!typed)return
   const target=phase==='mid'?mid:phase==='undo'?fix:p.x-p.b
   if(+typed!==target){
     tries++;seen++;typed='';draw()
     if(phase==='solo')return removeAfterMiss()
     if(tries>=2&&s.level>0){
       s.history=[...(s.history||[]),{q:p.x+' − '+p.b,independent:false,errors:seen,level:p.level,unfinished:true,time:Date.now()}].slice(-30)
       s.level--;s.wins=s.miss=0;s.guide=true;s.pending=false
       save(false);begin()
       message('נְנַסֶּה יַחַד בִּצְעָדִים קְטַנִּים. גְּעִי בְּמַגָּשׁ שֶׁל 10.')
       return
     }
     return hint()
   }
   if(phase==='mid'&&fix>0){
     $('.objects').innerHTML='<div class="proof">'+p.x+' − '+round+' = '+mid+'</div>'
     return ask('undo','הוֹרַדְנוּ '+round+' בִּמְקוֹם '+p.b+'. כַּמָּה צָרִיךְ לְהַחֲזִיר?')
   }
   if((phase==='mid'&&fix<0)||phase==='undo'){
     $('.objects').innerHTML='<div class="proof">'+p.x+' − '+p.b+'</div>'
     return ask('final',fix>0?'הַחֲזִירִי אֶת מָה שֶׁהוֹרַדְנוּ בְּטָעוּת. כַּמָּה יֵשׁ עַכְשָׁיו?':'וְעַכְשָׁיו נוֹרִיד אֶת הַיְּחִידוֹת. כַּמָּה נִשְׁאַר?')
   }
   correct()
 }
 function removeAfterMiss(){help=true;s.pending=true;save(false);remove()}
 begin()
 return {click,key(k){
   if(k==='Enter'&&document.activeElement?.matches('#back,[data-k="hint"]'))return false
   if(!/^[0-9]$/.test(k)&&!['Backspace','Enter','ArrowLeft','ArrowUp'].includes(k))return false
   click(k==='Enter'?'go':k==='Backspace'?'del':k==='ArrowUp'?'hint':k==='ArrowLeft'?'take':k)
   return true
 }}
}
