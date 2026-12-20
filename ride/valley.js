import {studio} from './studio.js?v=26'
import {petArt} from './figure.js?v=22'

const btn=(k,label,css='')=>`<button class="${css}" data-k="${k}">${label}</button>`
const choices=[[8,27,48,7],[9,36,49,11],[7,38,46,10],[9,28,44,8],[8,34,47,9],[9,37,45,12]]
// Each story uses the same light supply across all three gates.
function story([trees,lights,used,gates]){
  const total=trees*lights,left=total-used
  const tens=lights-lights%10,ones=lights%10,correction=50-used
  const share=left/gates,chunk=Math.floor((share-1)/10)*10,rest=left-chunk*gates
  return [
    ['יַעַר הָאוֹרוֹת', 'בְּכָל אֶחָד מִ־'+trees+' הָעֵצִים יֵשׁ '+lights+' נִיצוֹצוֹת. כַּמָּה נִיצוֹצוֹת נֶאֱסֹף?',
      trees+' × '+lights,total,[
        ['נִקַּח '+tens+' נִיצוֹצוֹת מִכָּל עֵץ. כַּמָּה נֶאֱסֹף?',trees+' × '+tens,trees*tens,'חַשְּׁבִי ⁦'+trees+' × '+tens/10+'⁩ וְהוֹסִיפִי אֶפֶס מִיָּמִין.'],
        ['נִשְׁאֲרוּ '+ones+' נִיצוֹצוֹת עַל כָּל עֵץ. כַּמָּה יֵשׁ בְּכֻלָּם?',trees+' × '+ones,trees*ones,'חַבְּרִי ⁦'+trees+' × '+Math.floor(ones/2)+'⁩ וְעוֹד ⁦'+trees+' × '+Math.ceil(ones/2)+'⁩.'],
        ['חַבְּרִי אֶת שְׁתֵּי הַקְּבוּצוֹת.',trees*tens+' + '+trees*ones,total,'הוֹסִיפִי קֹדֶם '+(trees*ones-trees*ones%10)+' וְאָז '+trees*ones%10+'.']
      ]],
    ['גֶּשֶׁר הַקֶּשֶׁת','כְּדֵי לְהָאִיר אֶת הַגֶּשֶׁר נִשְׁתַּמֵּשׁ בְּ־'+used+' מִתּוֹךְ '+total+' נִיצוֹצוֹת. כַּמָּה יִשָּׁאֲרוּ?',
      total+' − '+used,left,[
        ['קַל יוֹתֵר לְהוֹרִיד 50. כַּמָּה יִשָּׁאֲרוּ בֵּינְתַיִם?',total+' − 50',total-50,'נַסִּי ⁦'+total+' − 30 − 20⁩.'],
        ['הוֹרַדְנוּ 50 בִּמְקוֹם '+used+'. כַּמָּה צָרִיךְ לְהַחְזִיר?','50 − '+used,correction,'סִפְרִי קָדִימָה מִ־'+used+' עַד 50.'],
        ['הַחֲזִירִי אֶת מַה שֶּׁהוֹרַדְנוּ בְּטָעוּת.',(total-50)+' + '+correction,left,'קִפְצִי יָמִינָה '+correction+' צְעָדִים.']
      ]],
    ['שַׁעַר הַטִּירָה','חַלְּקִי '+left+' נִיצוֹצוֹת שָׁוֶה בְּשָׁוֶה בֵּין '+gates+' אֲבָנִים. כַּמָּה תְּקַבֵּל כָּל אֶבֶן?',
      left+' ÷ '+gates,share,[
        ['נִתֵּן '+chunk+' לְכָל אֶבֶן. בְּכַמָּה נִיצוֹצוֹת הִשְׁתַּמַּשְׁנוּ?',gates+' × '+chunk,gates*chunk,'חַשְּׁבִי ⁦'+gates+' × '+chunk/10+'⁩ וְהוֹסִיפִי אֶפֶס.'],
        ['כַּמָּה נִשְׁאֲרוּ לַחֲלֻקָּה?',left+' − '+gates*chunk,rest,'סִפְרִי מִ־'+gates*chunk+' עַד '+left+'.'],
        ['כַּמָּה נוֹסִיף לְכָל אֶבֶן?',rest+' ÷ '+gates,share-chunk,'אֵיזֶה מִסְפָּר כָּפוּל '+gates+' נוֹתֵן '+rest+'?'],
        ['חַבְּרִי אֶת שְׁתֵּי הַמָּנוֹת שֶׁקִּבְּלָה כָּל אֶבֶן.',chunk+' + '+(share-chunk),share,'אֵלֶּה הָעֲשָׂרוֹת וְהַיְּחִידוֹת שֶׁאָסַפְתְּ.']
      ]]
  ]
}

export function valley(main,gear,access){
  const $=s=>main.querySelector(s)
  let stage=0,part=-1,input='',mode='',x=12,who,air=false,star=0,round=-1
  let tasks
  main.innerHTML=`<div class="fireflies"></div><div class="portal"><canvas></canvas></div>
    <div class="rider"><canvas width="480" height="480"></canvas>${petArt(gear.pet)}</div>
    <div class="pathway"></div><section class="spell"></section><div class="ridebar"></div>`
  for(let j=0;j<26;j++)$('.fireflies').insertAdjacentHTML('beforeend',`<i style="left:${(j*73)%99}%;top:${8+(j*47)%86}%;animation-delay:-${j*.73}s"></i>`)
  const rider=$('.rider'),box=$('.spell'),bar=$('.ridebar')
  studio($('.portal canvas'),'wild').set({...gear,board:23})
  function mount(on){
    const c=document.createElement('canvas')
    rider.querySelector('canvas').replaceWith(c)
    who=studio(c,on?'travel':'stand')
    who.set({...gear,board:23})
  }
  function burst(node){
    for(let j=0;j<18;j++){
      const s=document.createElement('i')
      s.className='sparkle';s.textContent='✦'
      node.append(s)
      const a=j*2.4
      s.animate([{opacity:1,transform:'translate(0,0)'},{opacity:0,transform:'translate('+Math.cos(a)*114+'px,'+(Math.sin(a)*93-55)+'px) scale(.25)'}],800+j*14).onfinish=()=>s.remove()
    }
  }
  function start(){
    mode='meet';part=-1;stage=0
    const pick=round<0?Math.floor(Math.random()*choices.length):(round+1)%choices.length
    round=pick;tasks=story(choices[pick])
    main.classList.remove('gallop','reunited','bridgeOn')
    main.classList.add('meet')
    mount(false);bar.innerHTML='';box.hidden=false
    $('.pathway').innerHTML='<i></i><i></i><i></i>'
    rider.style.left='16%'
    box.innerHTML='<h2>עֵמֶק חַדֵּי־הַקֶּרֶן</h2><p>זוֹאִי, חַד־הַקֶּרֶן אָבַד בַּחֹשֶׁךְ. בּוֹאִי נָאִיר לוֹ אֶת הַדֶּרֶךְ הַבַּיְתָה!</p>'
    bar.innerHTML='<div class="call">לַחֲצִי עַל שְׁלוֹשֶׁת הַכּוֹכָבִים כְּדֵי לְהַאִיר אֶת הַשְּׁבִיל.</div>'
    main.querySelectorAll('.pathway i').forEach((n,j)=>{
      n.outerHTML='<button class="stone" style="left:'+(34+16*j)+'%" data-k="stone'+j+'" aria-label="כּוֹכָב '+(j+1)+'">✦</button>'
    })
  }
  function question(){
    input=''
    const [title,text,expression,,steps]=tasks[stage]
    const step=steps[part]
    rider.style.left=(14+stage*22)+'%'
    box.innerHTML=`<h2>${title} <bdi dir="ltr">${stage+1} / 3</bdi></h2>
      <p>${text}</p>
      <div class="guide" role="status">${step?step[0]:' '}</div>
      <div class="formula" dir="ltr">${step?step[1]:expression} = <output>?</output></div>
      <div class="questKeys" dir="ltr">${[1,2,3,4,5,6,7,8,9,0,'del','go'].map(n=>btn('d'+n,n==='del'?'⌫':n==='go'?'✓':n,n==='go'?'gold':'')).join('')}</div>
      <div class="helps">${btn('hint',part<0?'רֶמֶז · פּוֹתְרוֹת יַחַד':'רֶמֶז')}${part>=0?btn('whole','לַשְּׁאֵלָה הַמְּלֵאָה'):''}</div>`
  }
  function assist(){
    if(part<0){part=0;question()}
    else $('.guide').textContent=tasks[stage][4][part][0]+' '+tasks[stage][4][part][3]
  }
  function submit(){
    if(!input){$('.guide').textContent='הַקִּישִׁי מִסְפָּר וְלַחֲצִי עַל ✓.';return}
    const [,,,answer,steps]=tasks[stage]
    if(+input!==(part<0?answer:steps[part][2])){
      input='';$('output').textContent='?'
      if(part<0)assist()
      else $('.guide').textContent=steps[part][0]+' '+steps[part][3]
      $('.guide').animate([{opacity:.4},{opacity:1}],350)
      return
    }
    if(part>=0&&part+1<steps.length){
      part++;question();burst($('.formula'));return
    }
    part=-1
    const node=$('.pathway').children[stage]
    node.classList.add('lit');burst(node)
    rider.style.left=(29+stage*23)+'%'
    mode='pass'
    box.innerHTML=`<h2>${['הָאוֹרוֹת נֶאֶסְפוּ!','הַגֶּשֶׁר מֵאִיר!','הַשַּׁעַר נִפְתַּח!'][stage]}</h2><div class="formula" dir="ltr">${tasks[stage][2]} = ${answer}</div>${btn('continue',['לַגֶּשֶׁר','לַשַּׁעַר','לִרְכֹּב עַל חַד־הַקֶּרֶן'][stage],'gold')}`
    if(stage===1)main.classList.add('bridgeOn')
    if(stage===2){main.classList.add('reunited');access.unlock();mount(true);purchase()}
  }
  function purchase(){
    const cost=access.cost
    if(access.owned())return
    if(access.balance()>=cost)box.insertAdjacentHTML('beforeend',btn('adopt','קְנִי לָאָרוֹן בְּ־'+cost+' מַטְבְּעוֹת','adopt'))
    else box.insertAdjacentHTML('beforeend','<p>הָרְכִיבָה כָּאן חִנָּם. לַקְּנִיָּה חֲסֵרִים '+(cost-access.balance())+' מַטְבְּעוֹת.</p>')
  }
  const stops=[29,60,84,49,15]
  function race(){
    mode='race';box.hidden=true;star=0;x=12
    main.classList.add('gallop','reunited')
    mount(true);rider.style.left=x+'%';rider.classList.remove('reverse')
    bar.innerHTML=`<div class="call"></div><div dir="ltr">${btn('left','←')}${btn('jump','קִפְצִי','gold')}${btn('right','→')}</div>`
    target()
  }
  function target(){
    $('.call').textContent='רִכְבִי בַּחִצִּים אֶל הַכּוֹכָב וְקִפְצִי! · ⁦'+star+' / 5⁩'
    $('.pathway').innerHTML=btn('catch','✦','catch')
    $('.catch').style.left=stops[star]+'%'
  }
  function move(to){
    if(air)return
    if(to!==x){
      who.gallop()
      rider.classList.add('moving')
      rider.classList.toggle('reverse',to<x)
      clearTimeout(move.timer)
      move.timer=setTimeout(()=>rider.classList.remove('moving'),620)
    }
    x=Math.max(12,Math.min(88,to));rider.style.left=x+'%'
  }
  async function jump(){
    if(air)return
    air=true
    const success=Math.abs(x-stops[star])<=7
    const flight=rider.animate([{translate:'0 0'},{translate:'0 -18dvh',offset:.46},{translate:'0 -4dvh',offset:.78},{translate:'0 0'}],{duration:780,easing:'cubic-bezier(.22,.7,.28,1)'})
    await new Promise(r=>setTimeout(r,320))
    if(!rider.isConnected)return
    if(success){burst(rider);$('.catch').hidden=true}
    await flight.finished
    air=false
    if(!rider.isConnected)return
    if(!success){$('.call').textContent='הִתְקָרְבִי לַכּוֹכָב בַּחִצִּים וְקִפְצִי.';return}
    if(++star<5)return target()
    mode='end';box.hidden=false;bar.innerHTML=''
    box.innerHTML='<h2>אָסַפְתְּ אֶת כָּל הַכּוֹכָבִים!</h2>'+btn('ride','עוֹד רְכִיבָה','gold')+btn('new','מַסָּע חָדָשׁ')
    purchase()
  }
  function click(k){
    if(mode==='meet'&&k.startsWith('stone')){
      const node=$('[data-k='+k+']')
      if(!node||node.disabled)return
      node.disabled=true
      node.classList.add('lit');burst(node)
      const count=main.querySelectorAll('.stone.lit').length
      rider.style.left=(16+count*4)+'%'
      if(count===3){
        mode='meetDone'
        setTimeout(()=>{
          if(!rider.isConnected)return
          main.classList.remove('meet')
          $('.pathway').innerHTML=tasks.map((_,j)=>'<i style="left:'+(29+j*23)+'%">✦</i>').join('')
          bar.innerHTML='';mode='work';question()
        },600)
      }
      return
    }
    if(k==='adopt'&&access.buy()){
      $('[data-k=adopt]').outerHTML='<p>חַד־הַקֶּרֶן שֶׁלָּךְ! הוּא יַמְשִׁיךְ אִתָּךְ לַמַּפָּה.</p>'
      burst(rider);return
    }
    if(k==='new')return start()
    if(k==='ride')return race()
    if(mode==='pass'&&k==='continue'){
      if(stage===2)return race()
      mode='work';stage++;question();return
    }
    if(mode==='race'){
      if(air)return
      if(k==='catch'){
        move(stops[star]);air=true
        setTimeout(()=>{if(rider.isConnected){air=false;jump()}},380)
      }
      if(k==='left'||k==='right')move(x+(k==='right'?6:-6))
      if(k==='jump')jump()
      return
    }
    if(mode!=='work')return
    if(k==='hint')return assist()
    if(k==='whole'){part=-1;return question()}
    if(k==='dgo')return submit()
    if(k==='ddel')input=input.slice(0,-1)
    if(/^d[0-9]$/.test(k)&&input.length<4)input=String(Number(input+k[1]))
    $('output').textContent=input||'?'
  }
  function key(k){
    if(mode==='meet'&&['ArrowRight','ArrowLeft','Enter',' '].includes(k)){
      const next=$('.stone:not(:disabled)')
      if(next)click(next.dataset.k)
      return true
    }
    if(k==='Enter'&&document.activeElement.matches('button:focus-visible')&&document.activeElement.dataset.k!=='dgo')return false
    if(mode==='work'&&(/^[0-9]$/.test(k)||k==='Backspace'||k==='Enter')){
      click(k==='Enter'?'dgo':k==='Backspace'?'ddel':'d'+k);return true
    }
    if(mode==='pass'&&k==='Enter'){click('continue');return true}
    if(mode==='race'&&['ArrowLeft','ArrowRight','ArrowUp',' '].includes(k)){
      click(k==='ArrowLeft'?'left':k==='ArrowRight'?'right':'jump');return true
    }
    return false
  }
  if(access.unlocked()){
    main.classList.add('reunited');mode='end';mount(true);rider.style.left='18%'
    box.innerHTML='<h2>עֵמֶק חַדֵּי־הַקֶּרֶן</h2>'+btn('ride','לִרְכֹּב בָּעֵמֶק','gold')+btn('new','אֶתְגָּר חָדָשׁ')
    purchase()
  }else start()
  return {click,key}
}
