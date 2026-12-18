import {studio} from './studio.js?v=22'
import {actor,petArt} from './figure.js?v=22'

const shops=[
  ['הַגְּלִידֶרִיָּה','גְּלִידָה',['תּוּת','שׁוֹקוֹלָד','שְׁלוֹשָׁה כַּדּוּרִים'],'world-surf'],
  ['דּוּכַן הַמַּלַאוַח','מַלַאוַח',['מַלַאוַח','עִם עַגְבָנִיָּה','עִם בֵּיצָה'],'world-bakery'],
  ['הַפִּיצֶרִיָּה','פִּיצָה',['מְשֻׁלָּשׁ','עִם זֵיתִים','פִּיצָה שְׁלֵמָה'],'world-skatepark']
]
const price=[2,5,9]
const svg=art=>'<svg viewBox="0 0 100 100" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">'+art+'</svg>'
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const path=(d,c,s='none',w=3)=>`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`
const scoop=(x,y,c)=>dot(x,y,19,c)+dot(x-12,y+9,8,c)+dot(x+13,y+9,7,c)+dot(x-6,y-8,5,'#ffffff99')+path(`M${x+6} ${y-5}l4 2m-19 8l3 -2`,'none','#fff5ad')
function food(i,n){
  let art=''
  if(i===0){
    art=path('M28 46H72L52 95Q50 99 48 95Z','#ffc468','#b35827')+path('M34 59l25 13M40 73l23-14M45 81l14-9','none','#d88436')
    art+=n===2?scoop(35,40,'#ef749c')+scoop(65,40,'#69d9b9')+scoop(50,21,'#ffe8a8'):scoop(50,36,n?'#915034':'#ff709a')
    art+=dot(51,n===2?6:16,6,'#e42f51')
  }else if(i===1){
    art=dot(50,51,47,'#5396ae')+dot(50,48,46,'#fffbed')+dot(50,48,39,'#bd5d22')+dot(50,46,37,'#ffca60')+path('M21 42C26 8 84 11 80 52S12 82 31 42Q50 16 66 42T44 59Q32 51 51 44','none','#e99232',6)
    if(n===1)art+=dot(70,65,23,'white')+dot(70,65,19,'#f14f32')+dot(62,64,4,'#ff9d42')+dot(76,72,3,'#ffac56')+dot(73,57,3,'#ffc058')
    if(n===2)art+=path('M37 46Q40 20 62 29T85 58Q88 84 56 79T37 46','#fffef1')+dot(61,54,15,'#ffb606')+dot(56,49,4,'#fff49a')
  }else{
    art=n===2?dot(50,50,46,'#b5532b')+dot(50,48,45,'#f29a35')+dot(50,48,37,'#e94b27')+dot(50,48,33,'#ffda59')+path('M50 5V93M7 49H93M19 18L81 81M19 81L81 18','none','#c46824',2):path('M9 26Q50 2 91 26L50 94Z','#ffd454','#be5522',5)+path('M12 24Q48 5 88 24','none','#ed9332',13)
    for(const [x,y] of [[37,39],[63,36],[50,66],...(n===2?[[73,59],[30,63],[52,22]]:[])])art+=dot(x,y,8,n===1?'#402746':'#e94f26')+dot(x,y,4,n===1?'#ffda64':'#ff8c42')
    art+=path('M45 53q3-12 13-7q-6 11-13 7M53 28q-8 5-11-4q8-4 11 4','#52944c')
  }
  return svg(art)
}
const coin='<img class="money" src="../preview-v2/art/obj-coin-hud.webp" alt="מַטְבְּעוֹת">'
const btn=(key,label,cls='')=>`<button class="${cls}" data-k="${key}">${label}</button>`
export const entrance=btn('rooms',food(0,2)+'לַטַּיֶּלֶת','outing').replace('<button','<button id="outing"')
const drawings=[]
const palette=['#352855','#e63b63','#ff8a26','#ffcf2e','#14b98a','#3765ea','#923ccd','#ffffff']
const pencil=svg(path('M12 90l8-32L67 9q6-7 15 0l10 10q6 6-1 14L42 81Z','#ffca45','#56294e',5)+path('M19 59l24 22-31 9Z','#fff0bd','#56294e',4)+path('M63 16l22 23','none','#f66488',15))
const piece=svg(path('M11 34h23Q18 7 46 7t12 27h24v20q-26-12-26 9t26 9v19H11V70q26 13 26-9T11 53Z','#5ee4bf','#124463',5))

export function rooms(main,gear,balance,buy){
  const $=s=>main.querySelector(s)
  let i=0,x=50,y=78,destination,step,walker,mode='',action,avatar,order,paid,change,held=''
  function door(d){
    const j=(i+d+3)%3
    return btn('door'+d,food(j,0)+'<b>'+shops[j][1]+'</b><span>'+(d<0?'←':'→')+'</span>',d<0?'west':'east')
  }
  function enter(room,start){
    i=room;x=start;y=78;mode='';destination=null
    main.dataset.room=i
    main.innerHTML=`<div class="cafe">
      <div class="window"></div><div class="canopy"></div>
      <h2>${shops[i][0]}</h2>
      <div class="boards"></div>
      ${door(-1)}${door(1)}
      <section class="foodbar">${shops[i][2].map((name,n)=>btn('food'+n,food(i,n)+'<b>'+name+'</b><span>'+price[n]+coin+'</span>')).join('')}</section>
      <button class="pal" data-k="cat" aria-label="לַטְּפִי אֶת הֶחָתוּל"><img src="pics/obj-kitten.webp" alt=""></button>
      <button class="beachball" data-k="ball" aria-label="בִּעֲטִי בַּכַּדּוּר"><i></i></button>
      <div class="walker">${actor('walk')}${petArt(gear.pet)}<aside>${held}</aside></div>
      <div class="leisure">${btn('draw',pencil+'צִיּוּר')}${btn('puzzle',piece+'פָּאזֶל')}</div>
      <div class="tip" role="status">לְטִיּוּל, לַחֲצִי עַל הָרִצְפָּה אוֹ עַל הַחִצִּים.</div>
      <dialog></dialog></div>`
    hang()
    if(walker){
      $('.walker').replaceWith(walker)
    }else{
      walker=$('.walker')
      avatar=studio($('.zoe'),'walk')
      avatar.set(gear)
    }
    position()
    $('.boards').onclick=e=>{
      const r=main.getBoundingClientRect()
      move(Math.min(92,Math.max(8,(e.clientX-r.left)*100/r.width)),Math.max(75,Math.min(82,(e.clientY-r.top)*100/r.height)))
    }
    $('dialog').oncancel=e=>{e.preventDefault();close()}
  }
  function position(){
    $('.walker').style.cssText=`left:${x}%;top:${y}%;--size:${.86+(y-67)/80}`
  }
  function move(tx,ty,after){
    destination={tx,ty,after}
    avatar.walk(Math.sign(tx-x)||1)
    if(!step)step=requestAnimationFrame(tick)
  }
  let last=0
  function tick(now){
    step=null
    if(!walker?.isConnected||!destination)return
    const {tx,ty,after}=destination, dx=tx-x,dy=ty-y
    const t=Math.min(1,Math.min(40,now-last)*.092/(Math.hypot(dx,dy)||.001))
    last=now;x+=dx*t;y+=dy*t;position()
    if(t<1){step=requestAnimationFrame(tick);return}
    destination=null;avatar.walk(0);after?.()
  }
  function close(){
    if(mode==='draw')hang()
    walker.hidden=false
    $("dialog").close();$('dialog').innerHTML='';mode='';action=null
    document.activeElement?.blur()
  }
  function panel(type,html,fn){
    walker.hidden=true
    mode=type;action=fn
    const box=$('dialog')
    box.className=mode
    box.innerHTML=btn('close','חֲזָרָה לַטַּיֶּלֶת','exit')+html
    if(!box.open)box.showModal()
  }
  function click(k){
    if(k==='close')return close()
    if(mode)return action(k)
    if(k==='cat'){
      move(24,80,()=>{
        const pet=$('.pal')
        pet.animate([{rotate:'0deg'},{rotate:'-12deg',scale:1.16},{rotate:'10deg'},{rotate:'0deg'}],600)
        const heart=document.createElement('span')
        heart.textContent='♥'
        pet.append(heart)
        heart.animate([{transform:'translateY(0)'},{transform:'translateY(-60px)',opacity:0}],1150).onfinish=()=>heart.remove()
      })
    }else if(k==='ball'){
      const ball=$('.beachball'),right=!ball.classList.contains('near')
      move(right?77:46,81,()=>{
        ball.classList.toggle('near')
        ball.querySelector('i').animate([{transform:'none'},{transform:'translateY(-14dvh) rotate(180deg)',offset:.28},{transform:'rotate(310deg)',offset:.58},{transform:'translateY(-5dvh) rotate(380deg)',offset:.8},{transform:'rotate(450deg)'}],780)
      })
    }else if(k.startsWith('door')){
      const dir=Number(k.slice(4))
      move(dir<0?7:93,75,()=>enter((i+dir+3)%3,dir<0?68:29))
    }else if(k.startsWith('food')){
      order=Number(k.slice(4))
      move(50+(1-order)*18,78,cashier)
    }else if(k==='draw'||k==='puzzle'){
      destination=null;avatar.walk(0)
      if(k==='draw')paint()
      else puzzle()
    }
  }
  function key(k){
    if(mode){
      if(k==='Escape'){close();return true}
      if(mode==='checkout'&&/^\d$/.test(k)){document.activeElement.blur();action('num'+k);return true}
      if(mode==='checkout'&&k==='Backspace'){action('erase');return true}
      if(mode==='checkout'&&k==='Enter'&&!document.activeElement.matches('button:focus-visible:not(.exit)')){action('check');return true}
      return false
    }
    if(!k.startsWith('Arrow'))return false
    document.activeElement.blur()
    const dx=k==='ArrowLeft'?-1:k==='ArrowRight'?1:0
    const target=(destination?.tx??x)+dx*12
    if(target<6||target>94)click('door'+dx)
    else move(target,Math.min(82,Math.max(75,(destination?.ty??y)+(k==='ArrowUp'?-7:k==='ArrowDown'?7:0))))
    return true
  }
  function cashier(){
    const cost=price[order],cash=balance()
    const summary=`<div class="shopBill">${food(i,order)}<b>${shops[i][2][order]}<br>הַמְּחִיר: ${cost} ${coin}</b></div>`
    if(cash<=cost){
      panel('poor',summary+`<p>יֵשׁ לָךְ ${cash} ${coin}. כְּדֵי לְשַׁלֵּם וּלְקַבֵּל עֹדֶף צָרִיךְ לְפָחוֹת ${cost+1} ${coin}.</p><p>עַל כָּל שָׁלוֹשׁ מְשִׂימוֹת שֶׁתַּשְׁלִימִי בַּמַּפָּה תְּקַבְּלִי מַטְבֵּעַ.</p>`,()=>{})
      return
    }
    const amounts=[2,5,10,20].filter(a=>a>cost&&a<=cash)
    if(cash<20&&!amounts.includes(cash))amounts.push(cash)
    panel('pay',summary+'<p>בְּכַמָּה תְּשַׁלְּמִי?</p><div class="offers">'+amounts.map(n=>btn('pay'+n,n+coin,'gold')).join('')+'</div>',k=>{
      paid=Number(k.slice(3))
      if(!amounts.includes(paid))return
      change=''
      panel('checkout',summary+`<p>שִׁלַּמְתְּ ${paid} ${coin}. כַּמָּה עֹדֶף תְּקַבְּלִי?</p>
      <div class="sum" dir="ltr">${paid} − ${cost} = <output>?</output></div>
      <div class="pad">${[1,2,3,4,5,6,7,8,9].map(n=>btn('num'+n,n)).join('')}${btn('erase','⌫')}${btn('num0',0)}${btn('check','✓','gold')}</div>
      <div class="nudge" role="status">סִפְרִי מֵהַמְּחִיר עַד הַסְּכוּם שֶׁשִּׁלַּמְתְּ.</div>`,attempt)
    })
  }
  function attempt(k){
    const cost=price[order]
    if(k==='erase')change=change.slice(0,-1)
    if(k.startsWith('num')&&change.length<2)change=String(Number(change+k.slice(3)))
    if(k==='check'&&!change)$('.nudge').textContent='הַקִּישִׁי אֶת סְכוּם הָעֹדֶף.'
    if(k==='check'&&change){
      if(+change===paid-cost){
        // Settle once, including change. Leaving an unfinished sale costs nothing.
        if(!buy(cost))return close()
        held=food(i,order)
        $('.walker aside').innerHTML=held
        close()
        $('.tip').innerHTML=`קִבַּלְתְּ ${paid-cost} ${coin} עֹדֶף. בְּתֵאָבוֹן!`
        $('.walker aside').animate([{transform:'translateY(-80px) scale(1.8)'},{transform:'none'}],600)
        return
      }
      change=''
      $('.nudge').textContent=paid>10?'קֹדֶם הַשְׁלִימִי לְ־10, וְאָז הַמְשִׁיכִי עַד '+paid+'.':`הַתְחִילִי בְּ־${cost} וְסִפְרִי קְפִיצוֹת עַד ${paid}.`
    }
    $('output').textContent=change||'?'
  }
  function paint(){
    const page=drawings[i]??={strokes:[],color:0}
    panel('draw','<canvas id="paper" width="720" height="560"></canvas><div class="inks">'+palette.map((c,n)=>btn('ink'+n,`<i style="background:${c}"></i>`)).join('')+'</div>'+btn('undo','בַּטְּלִי קַו')+btn('hang','תְּלִי עַל הַקִּיר','gold'),k=>{
      if(k==='hang'){close();return}
      if(k==='undo'){page.strokes.pop();redraw()}
      if(k.startsWith('ink'))select(+k.slice(3))
    })
    function select(n){
      page.color=n
      main.querySelectorAll('.inks button').forEach((b,j)=>{
        b.setAttribute('aria-label',['סָגֹל כֵּהֶה','וָרֹד','כָּתֹם','צָהֹב','יָרֹק','כָּחֹל','סָגֹל','מַחַק'][j])
        b.setAttribute('aria-pressed',n===j)
      })
    }
    const paper=$('#paper'),ctx=paper.getContext('2d')
    page.canvas=paper
    function redraw(){
      ctx.fillStyle='#fff';ctx.fillRect(0,0,720,560)
      ctx.lineCap=ctx.lineJoin='round'
      for(const line of page.strokes){
        ctx.strokeStyle=palette[line.color]
        ctx.lineWidth=line.color===7?38:10
        ctx.beginPath();ctx.moveTo(...line.points[0])
        for(const p of line.points)ctx.lineTo(...p)
        ctx.stroke()
      }
    }
    select(page.color);redraw()
    function point(e){
      const r=paper.getBoundingClientRect()
      return [(e.clientX-r.left)*720/r.width,(e.clientY-r.top)*560/r.height]
    }
    paper.onpointerdown=e=>{
      if(!e.isPrimary)return
      paper.setPointerCapture(e.pointerId)
      const [x,y]=point(e)
      page.strokes.push({color:page.color,points:[[x,y],[x+.1,y]]})
      redraw()
    }
    paper.onpointermove=e=>{
      if(!paper.hasPointerCapture(e.pointerId)||!e.isPrimary)return
      page.strokes.at(-1).points.push(point(e));redraw()
    }
  }
  function hang(){
    const wall=$('.window')
    wall.innerHTML=''
    if(!drawings[i]?.strokes.length)return
    const c=document.createElement('canvas')
    c.width=720;c.height=560
    c.getContext('2d').drawImage(drawings[i].canvas,0,0)
    wall.append(c)
  }
  function puzzle(){
    const tiles=[0,1,2,3,4,5,6,7,8]
    for(let n=8;n>0;n--){
      const j=Math.floor(Math.random()*(n+1))
      ;[tiles[n],tiles[j]]=[tiles[j],tiles[n]]
    }
    if(tiles.every((v,n)=>v===n))tiles.reverse()
    let selected=-1
    panel('puzzle','<p role="status">בַּחֲרִי שְׁנֵי חֲלָקִים כְּדֵי לְהַחְלִיף בֵּינֵיהֶם.</p><div class="tiles">'+tiles.map((_,n)=>btn('tile'+n,'')).join('')+'</div>'+btn('peek','הַצִּיצִי בַּתְּמוּנָה'),k=>{
      if(k==='peek'){
        $('.tiles').classList.toggle('peek')
        $('[data-k=peek]').textContent=$('.tiles').matches('.peek')?'חֲזָרָה לַפָּאזֶל':'הַצִּיצִי בַּתְּמוּנָה'
        return
      }
      if($('.tiles').matches('.peek'))return
      const n=+k.slice(4)
      if(selected===-1)selected=n
      else{
        ;[tiles[selected],tiles[n]]=[tiles[n],tiles[selected]]
        selected=-1
      }
      render()
      if(tiles.every((v,j)=>v===j)){
        $('.puzzle p').textContent='כָּל הַכָּבוֹד, זוֹאִי! הִשְׁלַמְתְּ אֶת הַתְּמוּנָה!'
        $('.tiles').classList.add('peek')
        $('[data-k=peek]').replaceWith()
        $('.tiles').animate([{scale:'.9'},{scale:'1'}],500)
      }
    })
    $('.tiles').style.backgroundImage='url(pics/'+shops[i][3]+'.webp)'
    function render(){
      main.querySelectorAll('.tiles button').forEach((b,n)=>{
        b.style.backgroundPosition=(tiles[n]%3)*50+'% '+Math.floor(tiles[n]/3)*50+'%'
        b.setAttribute('aria-label','חֵלֶק '+(n+1))
        b.setAttribute('aria-pressed',n===selected)
      })
    }
    render()
  }
  enter(0,50)
  return {click,key}
}
