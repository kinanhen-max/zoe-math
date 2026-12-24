import {rainbow} from './rainbow.js?v=30'
import {track} from './parents.js?v=30'
import {valley} from './valley.js?v=26'
import {rooms, entrance} from './rooms.js?v=23'
import {storage} from './save.js?v=26'
import {studio} from './studio.js?v=26'
import { items, petArt, actor, defaultLook, thumbnail, palettes, coinArt } from './figure.js?v=22'
import { clef } from '../preview-v2/clef.js'
import {talk} from './teacher.js?v=26'
import {blankTutor,needsRetention,openTutor,today} from './tutor.js?v=28'
const $ = (s) => document.querySelector(s),
  main = $('main')

const worlds = [
  [
    'מֵרוֹץ הַגַּלִּים',
    'world-surf',
    'דִּין סִדֵּר אֶת הַמְּצוֹפִים לְמִקְצֵה הַפְּתִיחָה.',
    'מִקְצֵה הַגְּלִישָׁה מוּכָן!',
  ],
  [
    'פַּארְק הַגְּלִישָׁה',
    'world-skatepark',
    'עִידוֹ בָּנָה רַמְפָּה לְפַעֲלוּל הַבָּא.',
    'הַפַּעֲלוּל שֶׁלָּךְ נִכְנַס לַמּוֹפָע!',
  ],
  [
    'חֲבֵרִים עַל אַרְבַּע',
    'world-petshop',
    'לִפְנֵי הַחֲזָרָה מַאֲכִילִים אֶת הַגּוּרִים שֶׁל שָׁיָה.',
    'הַגּוּרִים שְׂבֵעִים וּמוּכָנִים לַחֲזָרָה!',
  ],
  [
    'מַאֲפִיַּת הַחוֹף',
    'world-bakery',
    'דּוֹדָה חֶדְוָה פָּתְחָה דּוּכַן לַקָּהָל.',
    'הַכִּבּוּד לַקָּהָל מוּכָן!',
  ],
  [
    'בָּמַת הַהִתְעַמְּלוּת',
    'world-ramps',
    'אִמָּא נֶטַע פָּרְשָׂה מִזְרָן. זְמַן לְגַלְגַּלּוֹנִים!',
    'הַמַּסְלוּל שֶׁלָּךְ מוּכָן לַבָּמָה!',
  ],
  [
    'רַחֲבַת הָרִקּוּד',
    'world-dancefloor',
    'טַל מְחַכָּה לָךְ לַחֲזָרָה אַחֲרוֹנָה.',
    'הָרִקּוּד שֶׁלָּכֶן מוּכָן!',
  ],
  [
    'עוֹלַם הַמַּנְגִּינוֹת',
    'world-music',
    'אַבָּא חֵן עַל הַגִּיטָרָה. אַתְּ עַל הַפְּסַנְתֵּר!',
    'מַנְגִּינַת הַסִּיּוּם מוּכָנָה!',
  ],
]
let gear = (window.zoeGear = defaultLook()),
  owned = new Set([0, 4, 8, 11]),
  coins = 0,
  pts = 0,
  stars = 0
let unicorn=false, lap=0, cycle=0, earned=0, clean=0, lastPrize='', celebrate=false
let tutor=blankTutor(), misses=0, smart=false, tutorOpen=false
let completed = new Set(),

  idx = 0,
  screen = '',
  level = 0,
  locked = false,
  epoch = 0,
  handler,
  keys,
  hints,
  h,
  played = [],
  routine = []
const progress = worlds.map(() => ({ stage: 0, count: 0, help: false }))
let cursor = 0,
  queue = [],
  variation = 0
const checkpoint=await storage(items)
const saved=checkpoint.read()
if(saved){
  ;({idx,coins,stars,played,routine,pts}=saved)
  unicorn=saved.unicorn===true
  earned=saved.earned??0
  clean=saved.clean??0
  Object.assign(gear,saved.gear)
  owned=new Set(saved.owned)
  saved.progress.forEach((track,i)=>{
    Object.assign(progress[i],track)
    // Replays from the old, capped course count towards the wallet only.
    if(saved.earned===undefined)progress[i].count=Math.min(track.count,10)
  })
  if(saved.tutor)tutor={...blankTutor(),...saved.tutor}
}
const report=track(saved,save,()=>({earned,clean,counts:progress.map(p=>p.count),tutor}))
function refreshMap(){
  lap=Math.floor(Math.min(...progress.map(p=>p.count))/10)
  completed.clear()
  progress.forEach((p,i)=>{if(p.count>=(lap+1)*10)completed.add(i)})
}
refreshMap()
function save(){
  checkpoint.write({recent:report.rows,unicorn,earned,clean,idx,gear,owned:[...owned],coins,pts,stars,progress,played:played.slice(-10),routine,tutor})
}
function mark(type='error',detail='',speech) {
  report.event(type,detail,speech)
  if(type==='error'){
    misses++
    if(misses===2){const row=report.current;wait(400,()=>{if(row&&report.current===row)guideMisses()})}
  }
  if(progress[idx].help)return save()
  progress[idx].help = true
  save()
}
function guideMisses(){
  talk('react_two_misses')

  const line='בּוֹאִי נִפְתֹּר אֶת זֶה יַחַד, צַעַד אַחֲרֵי צַעַד.'
  if(screen==='waves'){
    $('iframe')?.contentWindow?.zoeGuide?.(line)
    return
  }
  say(line)
  if(hints)say(hints[Math.min(h++,hints.length-1)])
}
function coachWin(assisted){
  if(assisted)talk('react_after_hint_success')
  else if(smart)talk('react_good_strategy')
  smart=false
}
function finish() {
  if(idx===2&&report.current?.w===2){
    progress[2].recentPet=[...petHistory(),report.current.q].slice(-12)
  }
  report.event('done')
  const track=progress[idx]
  const assisted=track.help
  if(idx!==0&&!assisted)track.stage=Math.min(9,track.stage+1)
  track.help=false
  track.count++
  const oldLap=lap
  refreshMap()
  celebrate=lap>oldLap
  earned++;pts++
  if(!assisted)clean++
  coachWin(assisted)
  const gold=earned%3===0, star=!assisted&&clean%5===0
  if(gold)coins++
  if(star)stars++
  lastPrize='נְקֻדָּה אַחַת'+(gold?' · מַטְבֵּעַ':'')+(star?' · ★':'')
  wallet()
  save()
  return lastPrize
}
function wrong(text) {
  mark('error',text)
  say(text)
}


const range = (n) => Array.from({ length: n }, (_, i) => i)
const button = (k, t, c = '') =>
  '<button class="' + c + '" data-k="' + k + '">' + t + '</button>'
const image = (n) => '<img src="pics/' + n + '.webp" alt="">'
const wait = (ms, fn) => {
  const e = epoch
  setTimeout(() => {
    if (epoch === e) fn()
  }, ms)
}
function wallet() {
  $('#wallet').innerHTML =
    petArt(gear.pet)+'<span>★ ' +
    stars +
    '</span><span>' +
    (pts===1?'נְקֻדָּה אַחַת':pts+' נְקֻדּוֹת') +
    '</span><span><img src="../preview-v2/art/obj-coin-hud.webp" alt="מַטְבְּעוֹת">' +
    coins +
    '</span>'
}
function view(name, content) {
  $('#back').textContent='→ לַמַּפָּה'
  main.className = ''
  epoch++
  locked = false
  h = 0
  keys = handler = null
  screen = name
  document.body.className = name
  main.innerHTML = content
  main.querySelectorAll('.host,#skater,.performer').forEach(node=>node.insertAdjacentHTML('beforeend',petArt(gear.pet)))
  main.querySelectorAll('canvas.zoe').forEach(canvas => studio(canvas,canvas.dataset.pose).set(gear))
  $('#back').hidden = name === 'map'
  $('#closet').hidden = name !== 'map'
  wallet()
}
function map() {
  report.leave()
  if(celebrate){celebrate=false;return finale()}
  const coords = [
    [88, 65], [75, 25], [63, 65], [50, 25], [37, 65], [25, 25], [12, 65],
  ]
  let first = worlds.findIndex((_, i) => !completed.has(i))
  view(
    'map',
    '<h1>הַמּוֹפָע שֶׁל זוֹאִי'+(lap?' · סִבּוּב '+(lap+1):'')+'</h1><div id="islands"><svg viewBox="0 0 1000 400" preserveAspectRatio="none" preserveAspectRatio="none"><path d="M880 260 Q815 100 750 100 T630 260 Q565 100 500 100 T370 260 Q310 100 250 100 T120 260" fill="none" stroke="#fff7c7" stroke-width="6" stroke-dasharray="7 14" stroke-linecap="round"/></svg>' +
      worlds
        .map(
          ([title, pic], i) =>
            '<button data-k="w' +
            i +
            '" class="island ' +
            (completed.has(i) ? 'ready' : first === i ? 'selected' : '') +
            '" style="left:' +
            coords[i][0] +
            '%;top:' +
            coords[i][1] +
            '%">' +
            image(pic) +
            '<i>' +
            (completed.has(i) ? '✓' : i + 1) +
            '</i><b>' +
            title +
            '</b><small>' +
            'סִבּוּב '+(1+Math.floor(progress[i].count/10))+' · ' +
            (progress[i].count%10) +
            '/10' +
            '</small></button>',
        )
        .join('') +
      '</div><footer><div class="host">' +
      actor('travel') +
      '</div><p>' +
      (first === -1
        ? 'כֻּלָּם כָּאן. הַמּוֹפָע מַתְחִיל!'
        : completed.size
          ? worlds[first][2]
          : lap?'סִבּוּב חָדָשׁ! בַּחֲרִי עוֹלָם וְנֵצֵא לָאֶתְגָּר הַבָּא.': 'הָעֶרֶב נוֹפִיעַ עַל הַחוֹף! זוֹאִי, בַּחֲרִי אֵיפֹה לְהַתְחִיל.') +
      '</p>' +
      button(
        'next',
        first === -1 ? 'לַמּוֹפָע ✦' : completed.size ? 'הַמְשִׁיכִי ←' : 'לַיָּם ←',
        'gold',
      ) +
      '</footer>',
  )

  cursor =
    first === -1
      ? idx
      : progress[idx].count && !completed.has(idx)
        ? idx
        : first
  $('footer').insertAdjacentHTML('afterbegin',entrance)
  $('#outing').insertAdjacentHTML('afterend','<button id="gateLink" data-k="valley">'+thumbnail(23,gear)+'עֵמֶק חַדֵּי־הַקֶּרֶן</button>')
  $('#gateLink').insertAdjacentHTML('afterend','<button id="learnNow" data-k="learn">'+thumbnail(23,gear)+'רוֹצָה לִלְמֹד אִתִּי?</button>')
  const host = $('.host')
  $('#islands').append(host)
  function select(i, speak = true) {
    cursor = (i + 7) % 7
    const [x, y] = coords[cursor]
    host.style.left = x + '%'
    host.style.setProperty('--col',2-cursor%2)
    host.style.setProperty('--row',1+Math.floor(cursor/2))
    host.style.top = y + '%'
    document
      .querySelectorAll('.island')
      .forEach((el, j) => el.classList.toggle('selected', j === cursor))
    if (speak) {
      $('footer p').textContent = worlds[cursor][2]
      $('footer [data-k=next]').textContent = 'כְּנִיסָה ←'
    }
  }
  select(cursor, false)
  if (progress[cursor].count%10 && first !== -1) {
    select(cursor, true)
    $('footer [data-k=next]').textContent = 'הַמְשִׁיכִי ←'
  }
  let finaleReady = first === -1
  handler = (k) => {
    if(k==='learn')return learnTogether()
    if(k==='valley')return challenge()
    if(k==='rooms'){
      view('rooms','')
      const room=rooms(main,gear,()=>coins,price=>{
        if(coins<price)return false
        coins-=price
        save()
        wallet()
        return true
      })
      handler=room.click
      keys=room.key
      return
    }
    if (k === 'next' && finaleReady) return finale()
    if (k === 'next') return openWorld(cursor)
    const n = +k.slice(1)
    select(n)
    locked = true
    wait(320, () => openWorld(n))
  }
  keys = (k) => {
    if (k === 'Enter' && !document.activeElement.matches('#closet,#outing,#gateLink,#learnNow,#back')) {
      handler('next')
      return true
    }
    const delta = { ArrowLeft: 1, ArrowRight: -1, ArrowUp: 1, ArrowDown: -1 }[k]
    if (!delta) return false
    document.activeElement.blur()
    finaleReady = false
    select(cursor + delta)
    return true
  }
}
function closet(start=0){
  let chosen=null, tab=typeof start==='number'?start:0, wheelChoice=null
  const groups=[['גַּלְגִּלִּיּוֹת',[15,16,17,18,19]],['צִיּוּד',[14,8,9,10,23]],['חַיּוֹת',[20,21,22]],['שֵׂעָר',[11,12,13]],['חֻלְצוֹת',[0,1,2,3]],['אֲבִיזָרִים',[4,5,6,7]]]
  view('closet','<div class="mirror"><canvas width="480" height="480"></canvas><div dir="ltr">'+button('left','↶')+' <small>גִּרְרִי כְּדֵי לְסוֹבֵב</small> '+button('right','↷')+'</div></div><div id="rack"><h2>הָאָרוֹן שֶׁל זוֹאִי</h2><nav></nav><div id="items"></div><div id="swatches"></div><p role="status"></p><div id="buy"></div></div>')

  const model=studio($('.mirror canvas'))
  function show(msg){
    const pick=items[chosen], preview={...gear}
    if(pick)preview[pick[0]]=chosen===7&&gear.face===7?null:chosen
    const vehicle=preview.board
    const wheelTab=tab<2&&vehicle>=14&&vehicle<=19
    if(wheelTab&&wheelChoice!==null)preview.wheels={...gear.wheels,[vehicle]:wheelChoice}
    model.set(preview)
    $('.mirror .petArt')?.remove()
    $('.mirror').insertAdjacentHTML('beforeend',petArt(preview.pet))
    $('#swatches').innerHTML=wheelTab?'<span>צֶבַע הַגַּלְגַּלִּים</span>'+palettes.map(([label,a,b],i)=>
      '<button data-k="w'+i+'" aria-label="'+label+'" title="'+label+'" aria-pressed="'+(preview.wheels[vehicle]===i)+'" style="--a:'+a+';--b:'+b+'"></button>').join(''):''
    $('#rack nav').innerHTML=groups.map(([name],i)=>button('t'+i,name,tab===i?'active':'')).join('')
    $('#items').innerHTML=groups[tab][1].map(i=>{
      const [slot,name,title,c,color]=items[i]
      return button('i'+i,thumbnail(i,preview)+'<span>'+(slot==='board'&&i!==10&&i<=15?title:name)+'</span><small>'+(gear[slot]===i?'✓ עָלַי':owned.has(i)?'שֶׁלִּי':c+' '+coinArt)+'</small>',chosen===i?'picked':'')
    }).join('')
    const cost=pick&&!owned.has(chosen)?pick[3]:0
    $('#rack p').textContent=msg||(cost>coins?'מַטְבְּעוֹת שֶׁחֲסֵרִים לָךְ לַקְּנִיָּה: '+(cost-coins)+'.':pick?pick[2]:'לְמַטְבֵּעַ הַבָּא: '+(3-earned%3)+' מְשִׂימוֹת · לְכוֹכָב: '+(5-clean%5)+' הַצְלָחוֹת לְבַד.')
    $('#buy').innerHTML=pick?button('buy',cost?'קְנִי בְּ־'+cost+' מַטְבְּעוֹת':chosen===7&&gear.face===7?'הָסִירִי':'בַּחֲרִי','gold'):''
    if(pick)$('#buy button').disabled=cost>coins
    if(chosen===23&&!unicorn){
      $('#rack p').textContent='הַשְׁלִימִי אֶת הָאֶתְגָּר כְּדֵי לִפְתֹּחַ אֶת הַקְּנִיָּה בְּ־90 מַטְבְּעוֹת.'
      $('#buy').innerHTML=button('challenge','לְאֶתְגַּר חַד־הַקֶּרֶן','gold')
    }
    if(pick?.[0]==='pet'&&gear.pet===chosen)$('#buy button').textContent='הָסִירִי'
  }
  show()
  keys=k=>{if(!['ArrowLeft','ArrowRight'].includes(k))return false;model.turn(k==='ArrowLeft'?-1:1);return true}
  handler=k=>{
    if(k.startsWith('w')){
      const vehicle=chosen??gear.board
      if(vehicle<14||vehicle>19)return
      wheelChoice=Number(k.slice(1))
      if(gear.board===vehicle){
        gear.wheels[vehicle]=wheelChoice;save()
        return show('צֶבַע הַגַּלְגַּלִּים הִשְׁתַּנָּה!')
      }
      return show()
    }
    if(k==='left'||k==='right')return model.turn(k==='left'?-1:1)
    if(k.startsWith('t')){wheelChoice=null;tab=+k.slice(1);chosen=null;return show()}
    if(k.startsWith('i')){wheelChoice=null;chosen=+k.slice(1);return show()}
    if(k==='challenge'&&chosen===23)return challenge()
    if(k!=='buy'||chosen===null||(chosen===23&&!unicorn))return
    const [slot,,,cost]=items[chosen]
    if(!owned.has(chosen)){
      if(coins<cost)return
      coins-=cost; owned.add(chosen);wallet()
    }
    if(slot==='pet'&&gear.pet===chosen)delete gear.pet
    else if(chosen===7&&gear.face===7)delete gear.face
    else gear[slot]=chosen
    if(slot==='board'&&chosen>=14&&wheelChoice!==null)gear.wheels[chosen]=wheelChoice
    save();wheelChoice=null;chosen=null;model.spin();show('הִנֵּה הַמַּרְאֶה הֶחָדָשׁ שֶׁלָּךְ!')
  }
}
function challenge(){
  view('valley','')
  const cost=items[23][3]
  const game=valley(main,gear,{
    cost,owned:()=>owned.has(23),balance:()=>coins,unlocked:()=>unicorn,
    unlock(){unicorn=true;save()},
    buy(){
      if(!unicorn||owned.has(23)||coins<cost)return false
      owned.add(23);coins-=cost;gear.board=23;save();wallet()
      return true
    }
  })
  handler=game.click
  keys=game.key
}
const leave = map
$('#back').onclick = leave
$('#closet').onclick = closet
main.onclick = (e) => {
  const el = e.target.closest('[data-k]')
  if (!locked && el) handler?.(el.dataset.k)
}
document.onkeydown = (e) => {
  if (e.key === 'Escape' && screen==='rooms' && keys(e.key))return
  if (e.key === 'Escape') return leave()
  if ((e.repeat && !(['rooms','valley'].includes(screen) && e.key.startsWith('Arrow'))) || locked) return
  if (screen === 'waves' && (e.key.startsWith('Arrow') || e.key === 'Enter' || e.key==='Backspace' || /^[0-9]$/.test(e.key))) {
    e.preventDefault()
    const child = $('iframe').contentWindow
    if (child.steer) child.steer(e.key)
    else queue.push(e.key)
    return
  }
  if (keys && keys(e.key)) {
    e.preventDefault()
    return
  }
  if (e.key === 'Enter' && $('#foot [data-k=next]')) {
    e.preventDefault()
    handler('next')
    return
  }
  if (!e.key.startsWith('Arrow')) return
  const choices = [
    ...main.querySelectorAll(
      '#spares button,#till button,#animals button,.actions button,#keys button,#items button,#buy button,#foot [data-k=next],.finale button',
    ),
  ].sort(
    (a, b) =>
      Math.round((a.offsetTop - b.offsetTop) / 80) ||
      a.getBoundingClientRect().left - b.getBoundingClientRect().left,
  )
  if (!choices.length) return
  const i = choices.indexOf(document.activeElement),
    dir = ['ArrowLeft', 'ArrowUp'].includes(e.key) ? -1 : 1
  choices[i < 0 ? 0 : (i + dir + choices.length) % choices.length].focus()
  e.preventDefault()
}
function learnTogether(){
  report.leave()
  view('rainbow','')
  tutor.rainbow??={n:0,level:2,miss:0,wins:0,solo:0,set:0,guide:true}
  const game=rainbow(main,gear,tutor.rainbow,prize=>{
    if(prize){stars++;wallet()}
    save()
  })
  handler=game.click
  keys=game.key
}
function startTutor(){
  tutorOpen=true
  view('tutor','')
  const session=openTutor(main,tutor,save,()=>{
    tutorOpen=false
    map()
  })
  if(!session)return
  handler=session.click
  keys=session.key.bind(session)
}
function maybeTutor(){
  const params=new URLSearchParams(location.search)
  if(params.get('retention')==='1'){
    tutor.step=Math.max(tutor.step,3)
    tutor.learnedOn=tutor.learnedOn&&tutor.learnedOn<today()?tutor.learnedOn:'2000-01-01'
    tutor.retention=null
  }
  if(params.get('tutor')==='1'||params.get('retention')==='1')return startTutor()
}
function openWorld(i) {
  idx = i
  misses=0
  smart=false
  // Mastery stays on stage. Lap position only changes the story count.
  level = progress[i].stage
  cycle=Math.floor(progress[i].count/10)
  // Difficulty can stay fixed, but the exercise cursor advances on every win.
  variation = cycle ? progress[i].count : (progress[i].count - level) % 10
  if (!i) {

    view('waves', '<iframe title="מֵרוֹץ הַגַּלִּים" src="waves.html?v=29"></iframe>')
    queue = []
    $('iframe').focus()
    return
  }
  game()
}
window.zoeWave = (n, a) => {
  if (screen === 'waves') {
    if (a&&!progress[idx].help) progress[idx].help=true
    const lesson=report.current?.practice
    if(lesson){
      if(!lesson.solo)progress[0].help=true
      const passed=lesson.hit&&!a&&!progress[0].help
      const hits=lesson.hits+Number(passed)
      const up=hits>=2
      progress[0].basics={
        skill:Math.min(7,lesson.skill+Number(up)),
        hits:up?0:hits,
        guided:up||(!passed&&lesson.solo),
        turn:lesson.turn+1
      }
    }
    return finish()
  }
}
window.zoePractice=()=>progress[0].basics
window.zoeLessonVoice=k=>{if(screen==='waves')talk(k)}
window.zoeStart=(a,b,practice)=>{
 if(screen!=='waves')return
 misses=0
 report.begin(0,progress[0].count,a+' − '+b,progress[0].help)
 if(practice)report.current.practice=practice
}
window.zoeAim=(result)=>{
 if(screen==='waves'&&report.current)report.current.aim ||= result
}
window.zoeAssist = (type,speech,detail) => {if(screen==='waves') mark(type,detail,speech)}
window.zoeCoach = (kind) => {
  if(screen!=='waves'&&screen!=='activity')return
  if(kind==='count_ones')talk('react_count_ones')
  if(kind==='overshoot')talk('react_overshoot')
  if(kind==='strategy')smart=true
}
window.zoeTrail=(path,long)=>{
 if(screen!=='waves'||!report.current)return
 report.current.long=long
 if(report.current.aim==='hit')return
 report.current.log.push('⁦'+path.slice(0,30).join(' → ')+(path.length>30?' …':'')+'⁩')
}
window.zoeStage = () => progress[0].stage
window.zoeCount = () => progress[0].count
window.zoeIndex = () => progress[0].count % 10
window.zoeCycle = () => Math.floor(progress[0].count/10)
window.zoeDone = leave
window.zoeReady = (child) => {
  if (screen!=='waves' || $('iframe').contentWindow !== child) return
  child.focus()
  if (queue.length) child.steer(queue[0])
  queue = []
}
function say(t) {
  const el = $('#prompt')
  if (el) el.textContent = t
}
function scene(q, content, guide) {
  view(
    'activity',
    '<h2 id="prompt" role="status"></h2><div id="game">' +
      content +
      '</div><div id="foot">' +
      button('hint', '✦ רֶמֶז') +
      '<span dir="rtl">רָמָה ' +
      (cycle*10+level + 1) +
      '　<bdi dir="ltr">' +
      (progress[idx].count % 10) +
      '/10</bdi></span>' +
      button('reset', '↶ הַתְחִילִי שׁוּב') +
      '</div>',
  )
  main.style.setProperty('--bg', 'url(pics/' + worlds[idx][1] + '.webp)')
  say(q)
  hints = guide
}
function game() {
  ;[null, skate, pets, market, gym, dance, piano][idx]()
  if($('.digits'))return
  const act = handler
  handler = (k) => {
    if (k === 'hint') {
      mark('hint')
      return say(hints[Math.min(h++, 1)])
    }
    if (k === 'reset') {
      let keep = h
      game()
      h = keep
      return
    }
    act(k)
  }
}
function win(text) {
  if (locked) return
  locked = true
  let fresh = finish()
  const done = progress[idx].count % 10 === 0
  say(text)
  $('#foot').innerHTML =
    '<span class="winnings">' +
    fresh +
    '</span>'
  main.classList.add('won')
  wait(800, () => {
    locked = false
    keys = null
    $('#foot').innerHTML = button('next', done ? 'לַמַּפָּה ←' : 'הַמְשִׁיכִי ←', 'gold')
    if (done) say(worlds[idx][3]+' סִבּוּב '+(cycle+2)+' נִפְתַּח!')
    handler = (k) => {
      if (k === 'next') {
        main.classList.remove('won')
        if (done) map()
        else openWorld(idx)
      }
    }
  })
}
// Keep the model on screen. A prediction becomes the next move.
function predict(container,question,answer,steps,onSuccess){
  const el=$(container),previous=handler,oldKeys=keys,oldHints=hints
  if(screen!=='quest')report.event('step',question)
  let input='',tries=0
  const coach=()=>{const tip=steps[tries++%steps.length];say(tip);wait(6000,()=>{if(el.querySelector('.digits')&&$('#prompt')?.textContent===tip)say(question)})}
  h=0;hints=steps
  say(question)
  el.innerHTML='<div class="digits" dir="ltr"><output>?</output>'+[1,2,3,4,5,6,7,8,9,0,'del','go'].map(k=>button('d'+k,k==='go'?'✓':k==='del'?'⌫':k,k==='go'?'gold':'')).join('')+'</div>'
  const draw=()=>{el.querySelector('output').textContent=input||'?'}
  handler=k=>{
    if(k==='reset'&&screen!=='quest')return game()
    if(k==='hint'){if(screen!=='quest')mark('hint');return coach()}
    if(typeof k!=='string'||!k.startsWith('d'))return
    const v=k.slice(1)
    if(v==='del')input=input.slice(0,-1)
    if(/^\d$/.test(v)&&input.length<4)input=String(Number(input+v))
    if(v==='go'&&input){
      if(+input===answer){
        if(screen!=='quest')report.event('ok','פתרה '+input)
        el.replaceChildren()
        handler=previous;keys=oldKeys;hints=oldHints;h=0
        return onSuccess()
      }
      if(screen!=='quest')mark('error','ניסתה '+input);input='';coach()
    }
    draw()
  }
  keys=k=>{
    if(!/^\d$/.test(k)&&k!=='Backspace'&&k!=='Enter')return false
    handler('d'+(k==='Backspace'?'del':k==='Enter'?'go':k))
    return true
  }
}
function skate() {
  const base = cycle?430+Math.min(5,cycle)*150+level*31+(variation*17)%97:[12, 15, 23, 50, 53, 96, 105, 195, 275, 365][level] + variation,
    step = cycle
      ? (variation%2?1:-1)*(24+level*5+Math.min(60,(cycle-1)*10)+[0,7,-5,4,-7,9,-3,5,-9,2,8,-6,3][variation%13])
      : [2, 5, 10, -5, 10, -10, 20, 10, 25, -15][level] + (variation%2 ? (level%2?-1:1) : 0)
  let p = 0
  const nums = range(6).map((i) => base + i * step)
  const choices = range(3).map(
    (i) => nums[3] + (((i + level) % 3) - 1) * (level < 2 ? 5 : 10),
  )
  report.begin(idx,progress[idx].count,nums.slice(0,3).join(", ") + ", …",progress[idx].help)
  scene(
    'גַּלִּי אֶת גֹּדֶל הַקְּפִיצָה. לַחֲצִי עַל הָרַמְפָּה הַבָּאָה.',
    '<div id="park" dir="ltr"><div id="skater">' +
      actor('travel') +
      '</div>' +
      range(5)
        .map((i) => button('r' + i, i < 3 ? nums[i] : '?', 'ramp'))
        .join('') +
      '</div><div id="spares" dir="ltr"></div>',
    ['הַשְׁוִי בֵּין שְׁתֵּי הָרַמְפּוֹת הָרִאשׁוֹנוֹת.', 'כָּל קְפִיצָה מְשַׁנָּה אֶת הַמִּסְפָּר בְּאוֹתָהּ כַּמּוּת.'],
  )
  function roll() {
    p++
    locked = true
    const el = $('#skater')
    el.classList.add('rolling')
    el.style.left = 10 + 20 * p + '%'
    el.querySelector('canvas').animate(
      [
        { transform: 'translateY(0) rotate(0deg)' },
        { transform: 'translateY(-11vh) rotate(-12deg)', offset: 0.42 },
        { transform: 'translateY(-2vh) rotate(4deg)', offset: 0.78 },
        { transform: 'translateY(0) rotate(0deg)' },
      ],
      { duration: 680, easing: 'cubic-bezier(.22,.7,.28,1)' },
    )
    wait(700, () => {
      el.classList.remove('rolling')
      locked = false
      if (p === 4) return win(nums.slice(0, 5).join(' · '))
      if (p >= 2) {
        if(cycle){
          const diff=Math.abs(step),tens=Math.floor(diff/10)*10,op=step>0?'+':'−'
          return predict('#spares','אֵיזֶה מִסְפָּר יָבוֹא אַחֲרֵי '+nums[p]+'?',nums[p+1],
            ['מַה הַהֶפְרֵשׁ בֵּין '+nums[p-1]+' לְ־'+nums[p]+'? חַזְרִי עַל אוֹתָהּ קְפִיצָה.',
             'עֲשָׂרוֹת וְאָז יְחִידוֹת: ⁦'+nums[p]+' '+op+' '+tens+(diff%10?' '+op+' '+diff%10:'')+'⁩'],
             ()=>{ $('[data-k=r'+(p+1)+']').textContent=nums[p+1];roll() })
        }
        say('הַחְלִיקִי לָרַמְפָּה הַמַּתְאִימָה.')
        $('#spares').innerHTML = choices
          .map((n) => button(n + (p - 2) * step, n + (p - 2) * step, 'gold'))
          .join('')
      } else say('הַמְשִׁיכִי לָרַמְפָּה הַבָּאָה.')
    })
  }
  handler = (k) => {
    if (k.startsWith('r')) {
      if (+k.slice(1) === p + 1 && p < 2) roll()
      else say(p >= 2 ? 'בַּחֲרִי מִסְפָּר מִלְּמַטָּה.' : 'לַחֲצִי עַל ' + nums[p + 1] + '.')
      return
    }
    if (+k !== nums[p + 1]) {
      mark('error','ניסיון '+k)
      h++
      say('בִּדְקִי אֶת הַמֶּרְחָק בֵּין ' + nums[p - 1] + ' לְ־' + nums[p] + '.')
      return
    }
    $('#spares').innerHTML = ''
    $('[data-k=r' + (p + 1) + ']').textContent = k
    roll()
  }
  keys = (k) => {
    if (k.startsWith('Arrow') && p < 2) {
      roll()
      return true
    }
  }
}
function petHistory(){
  // Include pre-upgrade wins. Never move the cursor for an unfinished attempt.
  return progress[2].recentPet ?? report.rows.filter(r=>r.w===2&&r.done).slice(-12).map(r=>r.q)
}
function sharingTask(turn,stage,recent){
  const lap=Math.floor(turn/10)
  const base=lap?16+stage+Math.min(20,lap*2):[2,3,3,4,4,4,6,6,7,8][stage]
  const first=lap?4+(turn+Math.floor(turn/3))%3:[2,2,3,3,4,5,4,5,6,6][stage]
  const sizes=lap?[4,5,6]:[2,3,4,5,6]
  const choices=[]
  for(let i=0;i<sizes.length;i++){
    const count=sizes[(sizes.indexOf(first)+i)%sizes.length]
    const spread=lap?11:4
    for(let j=0;j<spread;j++){
      const each=lap?base-5+(turn*7+lap*3+j)%spread:base+((turn-stage+j)%spread)
      const total=each*count
      if(recent.includes(total+' ÷ '+count))continue
      choices.push({count,each,total})
    }
  }
  const prior=recent.map(q=>q.split(' ÷ ').map(Number))
  // Change both the share and the number of bowls, even after a hint.
  return choices.find(c=>c.count!==prior.at(-1)?.[1]&&
    !prior.slice(-3).some(([n,d])=>n===c.total||n/d===c.each)) ??
    choices.find(c=>c.each!==prior.at(-1)?.[0]/prior.at(-1)?.[1]) ?? choices[0]
}
function pets() {
  const {count,each,total}=sharingTask(progress[2].count,level,petHistory())
  let portions = range(count).map(() => 0),
    remaining = total
  report.begin(idx,progress[idx].count,total+' ÷ '+count,progress[idx].help)
  scene(
    'חַלְּקִי אֶת כָּל הַחֲטִיפִים שָׁוֶה בְּשָׁוֶה. לַחֲצִי עַל קְעָרָה.',
    '<div id="treats"></div><div id="animals">' +
      portions
        .map(
          (_, i) =>
            '<div>' +
            image(i % 2 ? 'obj-kitten' : 'obj-puppy') +
            button(i, '', 'bowl') +
            '</div>',
        )
        .join('') +
      '</div><div class="actions">' +
      button('all', 'אֶחָד לְכָל גּוּר', 'gold') +
      button('double', 'שְׁנַיִם לְכָל גּוּר') +
      '</div>',
    ['הַתְחִילִי בְּסִבּוּב אֶחָד לְכֻלָּם.', 'בְּכָל סִבּוּב מָלֵא יוֹרְדִים ' + count + ' חֲטִיפִים.'],
  )
  function draw() {
    $('#treats').innerHTML = image('obj-cookie') + ' × ' + remaining
    portions.forEach((n, i) => ($('[data-k="' + i + '"]').textContent = n))
  }
  draw()
  if(cycle){
    const group=Math.floor((each-1)/10)*10
    report.topic='large'
    $('#treats').insertAdjacentHTML('beforeend','<span dir="ltr" style="margin-inline-start:0.65em;border-inline-start:1px solid #fff5;padding-inline-start:.65em">'+total+' ÷ '+count+'</span>')
    return predict('#game .actions','חַלְּקִי '+total+' חֲטִיפִים בֵּין '+count+' גּוּרִים. כַּמָּה לְכָל גּוּר?',each,
      ['חִשְׁבִי כַּמָּה יִשָּׁאֲרוּ אִם תִּתְּנִי '+group+' לְכָל גּוּר.',
      'חַלְּקִי אֶת הַשְּׁאָר: ⁦'+group+' + ('+(total-count*group)+' ÷ '+count+')⁩'],()=>{
        smart=true;portions.fill(each);remaining=0;draw();win(total+' ÷ '+count+' = '+each)
      })
  }
  handler = (k) => {
    let size = k === 'double' ? 2 : 1,
      group = k === 'double' || k === 'all'
    if (remaining < (group ? count : 1) * size) {
      say('נִשְׁאֲרוּ פָּחוֹת. נַסִּי סִבּוּב קָטָן יוֹתֵר.')
      return
    }
    portions.forEach((n, i) => {
      if (group || +k === i) {
        portions[i] += size
        remaining -= size
        $('.bowl[data-k="' + i + '"]').previousElementSibling.animate(
          [
            { transform: 'translateY(0)' },
            { transform: 'translateY(-20%)' },
            { transform: 'translateY(0)' },
          ],
          330,
        )
      }
    })
    draw()
    if (remaining === 0) {
      if (portions.every((n) => n === each)){
        if(k==='all'||k==='double')smart=true
        return win(total + ' ÷ ' + count + ' = ' + each)
      }
      mark('error',portions.join(', '))
      h++
      remaining = portions.reduce((a, n) => a + Math.max(0, n - each), 0)
      portions = portions.map((n) => Math.min(n, each))
      draw()
      say('הֶחְזַרְתִּי אֶת הַתּוֹסֶפֶת. הַשְׁלִימִי אֶת הַקְּעָרוֹת הָרֵיקוֹת יוֹתֵר.')
    }
  }
}
function market() {
  const trays = cycle?4+Math.floor(variation/4)%2:[2, 2, 3, 3, 4, 3, 4, 4, 5, 5][level],
    qty = cycle?6+variation%4:[2, 3, 3, 4, 4, 5, 6, 7, 7, 9][level]+variation%2,
    price = cycle?100*Math.min(8,cycle+2)+level*10+1+variation%8:[7, 12, 14, 23, 26, 34, 42, 57, 67, 78][level] - (variation % 5),
    cash = cycle?price+32+level*3+variation%9:[10, 20, 20, 30, 30, 50, 50, 80, 100, 100][level]
  let packs = 0,
    paid = false,
    change = 0
  report.begin(idx,progress[idx].count,trays+' × '+qty+' · '+cash+' − '+price,progress[idx].help)
  scene(
    'הַזְמָנָה לְדִין: ' + trays + ' מַגָּשִׁים, ' + qty + ' עוּגִיּוֹת בְּכָל מַגָּשׁ. הַכֹּל בְּ־' + price + ' ₪.',
    '<div class="counter"><div id="order"></div><div id="till"></div></div>',
    ['בְּכָל מַגָּשׁ אוֹתוֹ מִסְפַּר עוּגִיּוֹת.', 'כְּדֵי לָתֵת עֹדֶף, הַשְׁלִימִי מֵהַמְּחִיר לַסְּכוּם שֶׁדִּין שִׁלֵּם.'],
  )
  function fill() {
    $('#order').innerHTML = range(trays)
      .map(
        (_, i) =>
          '<div class="tray">' +
          range(qty)
            .map((_, j) =>
              i * qty + j < packs ? image('obj-cookie') : '<i></i>',
            )
            .join('') +
          '</div>',
      )
      .join('')
    $('#till').innerHTML =
      button('one', '+1') +
      (qty === 3 ? '' : button('three', '+3')) +
      button('batch', '+' + qty, 'gold') +
      '<b>' +
      packs +
      '</b>'
  }
  fill()
  function pay() {
    $('#order').innerHTML =
      '<div class="receipt" dir="rtl"><div>מְחִיר הַהַזְמָנָה<b>' + price + ' ₪</b></div><div>דִּין שִׁלֵּם<b>' + cash + ' ₪</b></div><div>עֹדֶף שֶׁנָּתַתְּ<b>' + change + ' ₪</b></div></div>'
    $('#till').innerHTML =
      (cycle?[20,10,5,2,1]:[10,5,2,1]).map((n) => button(n, n, 'cash')).join('') +
      '<b dir="ltr">' + price + ' + ' + change + ' = ' + (price+change) + '</b>'
  }
  handler = (k) => {
    if (!paid) {
      let n = k === 'one' ? 1 : k === 'three' ? 3 : qty
      if (packs + n > trays * qty) return wrong('אֵין מָקוֹם לְכוּלָּן. הוֹסִיפִי פָּחוֹת.')
      packs += n
      fill()
      if (packs === trays * qty) {
        if(k==='batch')smart=true
        report.topic='change'
        paid = true
        locked = true
        say(trays + ' × ' + qty + ' = ' + packs)
        wait(850, () => {
          locked = false
          pay()
          if(cycle){
            const next=Math.ceil(price/10)*10
            report.topic='change'
            return predict('#till','כַּמָּה עֹדֶף צָרִיךְ לָתֵת לְדִין?',cash-price,
              ['הַשְׁלִימִי מִן הַמְּחִיר לְ־'+next+', וְאָז לַסְּכוּם שֶׁדִּין שִׁלֵּם.',
               'חַבְּרִי שְׁתֵּי קְפִיצוֹת: ⁦('+next+' − '+price+') + ('+cash+' − '+next+')⁩'],
              ()=>{pay();say('נָכוֹן! תְּנִי לְדִין אֶת הָעֹדֶף בְּמַטְבְּעוֹת.')})
          }
          say('מְחִיר הַהַזְמָנָה ' + price + ' ₪. דִּין שִׁלֵּם ' + cash + ' ₪. תְּנִי לוֹ עֹדֶף.')
          hints = [
            'הַתְחִילִי בַּמְּחִיר וְהוֹסִיפִי עוֹד עַד שֶׁתַּגִּיעִי לַתַּשְׁלוּם.',
            price + ' + ? = ' + cash,
          ]
        })
      }
      return
    }
    if (price + change + Number(k) > cash) {
      mark('error','ניסיון '+k)
      h++
      return say('זֶה יוֹתֵר מִדַּי. נַסִּי מַטְבֵּעַ קָטָן יוֹתֵר.')
    }
    change += Number(k)
    pay()
    if (price + change === cash) win(cash + ' − ' + price + ' = ' + change)
    else say('יַחַד עִם הָעֹדֶף הִגַּעְתְּ לְ־' + (price + change) + '. הַמְשִׁיכִי.')
  }
}
function gym() {
  const width=cycle?3+variation%4:0, height=2+Math.floor(cycle?variation/4:level/2)%2
  const length = cycle?2*(width+height):4+4*Math.floor(level/3)+2*((level+variation)%2),
    origin = [0, 6, 21, 27][
      (variation + level) % 4
    ]
  let path = [origin]
  report.begin(idx,progress[idx].count,cycle?width+' × '+height:'מסלול של '+length+' צעדים',progress[idx].help)
  scene(
    cycle?'צַיְּרִי מַלְבֵּן: '+width+' צְעָדִים לָרֹחַב וְ־'+height+' לַגֹּבַהּ.':'צַיְּרִי מַסְלוּל סָגוּר שֶׁל ' + length + ' צְעָדִים בַּחִצִּים אוֹ בִּלְחִיצָה.',
    '<div id="mat" dir="ltr"><svg viewBox="0 0 600 300" preserveAspectRatio="none"><polyline id="cord" fill="none" stroke="#ff557d" stroke-linejoin="round" stroke-width="9"/></svg>' +
      range(28)
        .map(
          (i) =>
            '<button data-k="' +
            i +
            '" style="left:' +
            ((i % 7) / 6) * 100 +
            '%;top:' +
            (Math.floor(i / 7) / 3) * 100 +
            '%">' +
            (i === origin ? '★' : '') +
            '</button>',
        )
        .join('') +
      '<div id="acro">' +
      actor() +
      '</div></div><div class="actions">' +
      button('undo', '↶ צַעַד אֶחָד אָחוֹרָה') +
      '<b id="meters"></b></div>',
    ['חַזְרִי אֶל הַכּוֹכָב בַּצַּעַד הָאַחֲרוֹן.', 'נַסִּי מַלְבֵּן. כָּל שְׁתֵּי צְלָעוֹת נֶגְדִּיּוֹת שָׁווֹת.'],
  )
  const dist = (i, j) =>
    Math.abs((i % 7) - (j % 7)) +
    Math.abs(Math.floor(i / 7) - Math.floor(j / 7))
  function paint() {
    const n = path.at(-1)
    $('#cord').setAttribute(
      'points',
      path.map((i) => (i % 7) * 100 + ',' + Math.floor(i / 7) * 100).join(' '),
    )
    $('#acro').style.left = ((n % 7) / 6) * 100 + '%'
    $('#acro').style.top = (Math.floor(n / 7) / 3) * 100 + '%'
    main.querySelector('[data-k=undo]').disabled = path.length === 1
    $('#meters').textContent = length === path.length ? 'נִשְׁאַר צַעַד אֶחָד' : 'נִשְׁאֲרוּ ' + (length - path.length + 1) + ' צְעָדִים'
    document
      .querySelectorAll('#mat button')
      .forEach((el, i) =>
        el.classList.toggle(
          'possible',
          dist(i, n) === 1 &&
            (!path.includes(i) || (i === origin && path.length === length)),
        ),
      )
  }
  if(cycle)report.topic='rect'
  paint()
  handler = (k) => {
    if (k === 'undo') {
      if (path.length > 1) path.pop()
      paint()
      return
    }
    let i = +k,
      p = path.at(-1)
    if (i < 0 || i >= 28 || dist(i, p) !== 1)
      return wrong('לַחֲצִי עַל נְקֻדָּה סְמוּכָה.')
    if(cycle){
      const a=Math.abs(i%7-origin%7),b=Math.abs(Math.floor(i/7)-Math.floor(origin/7))
      if(a>width||b>height||(a&&b&&a<width&&b<height))return wrong('הִשָּׁאֲרִי עַל שְׂפַת הַמַּלְבֵּן: ⁦'+width+' × '+height+'⁩.')
    }
    if (i === origin && path.length !== length)
      return wrong('נִשְׁאֲרוּ עוֹד צְעָדִים לִפְנֵי הַסִּיּוּם.')
    if (i !== origin && path.includes(i))
      return wrong('כָּאן כְּבָר עָבַרְתְּ. נַסִּי כִּוּוּן אַחֵר.')
    if (dist(i, origin) > length - path.length)
      return wrong('לֹא יִשָּׁאֲרוּ מַסְפִּיק צְעָדִים לַחֲזָרָה. נַסִּי לָשׁוּב צַעַד אֶחָד.')
    path.push(i)
    paint()
    $('#acro canvas').animate(
      [
        { transform: 'rotate(0)' },
        { transform: 'rotate(' + (p > i ? '-' : '') + '360deg)' },
      ],
      360,
    )
    if(i===origin&&cycle){
      const unit=7+variation%7
      report.topic='perimeter'
      return predict('#game .actions','כָּל צַעַד הוּא '+unit+' מֶטְרִים. מָה הֶקֵּף הַמַּלְבֵּן בִּמְטָרִים?',length*unit,
        ['חַבְּרִי אֹרֶךְ וָרֹחַב וְהַכְפִּילִי בִּשְׁתַּיִם.',
         'כִּפְלִי אֶת מִסְפַּר הַצְּעָדִים בְּאֹרֶךְ כָּל צַעַד: ⁦'+length+' × '+unit+'⁩'],
        ()=>win(length+' × '+unit+' = '+length*unit))
    }
    if (i === origin) win('סָגַרְתְּ מַסְלוּל בְּהֶקֵּף שֶׁל ' + length + ' צְעָדִים!')
  }
  keys = (k) => {
    const m = { ArrowUp: -7, ArrowDown: 7, ArrowLeft: -1, ArrowRight: 1 }
    if (k === 'Backspace') { handler('undo'); return true }
    if (k in m) {
      handler(path.at(-1) + m[k])
      return true
    }
  }
}
function perform(n) {
  const el = $('.performer')
  if (!el) return
  const poses = [
    'translate(-24%,0) rotate(-22deg)',
    'translateY(-30%) rotate(15deg)',
    'rotate(360deg)',
    'translate(24%,0) rotate(22deg)',
  ]
  el.animate(
    [
      { transform: 'none' },
      { transform: poses[n], offset: 0.6 },
      { transform: n === 2 ? 'rotate(360deg)' : 'none' },
    ],
    460,
  )
}
const arrows = ['←', '↑', '↓', '→']
function dance() {
  const pattern = cycle?range(4+level%5).map(j=>(variation+(j===1?Math.floor(variation/4):0)+3*j+Math.floor(j/3))%4):[
    [0, 3],
    [1, 2],
    [0, 1, 3],
    [1, 1, 2],
    [0, 2, 1, 3],
    [3, 2, 0, 1, 1],
    [0, 0, 3, 1, 2],
    [1, 0, 3, 2, 0, 1],
    [3, 1, 2, 3, 2, 0, 1],
    [3, 2, 1, 0, 1, 1, 3, 0],
  ][level].map((n) => (n + variation) % 4)
  let moves = []
  report.begin(idx,progress[idx].count,pattern.map(n=>arrows[n]).join(' '),progress[idx].help)
  scene(
    'חִזְרִי עַל הָרִקּוּד פַּעֲמַיִם לְפִי הַחִצִּים.',
    '<div id="pattern" dir="ltr"></div><div class="performer">' +
      actor() +
      '</div><div class="actions" dir="ltr">' +
      arrows.map((a, i) => button(i, a, 'gold')).join('') +
      '</div>',
    ['זַהִי אֶת הַקְּבוּצָה שֶׁחוֹזֶרֶת.', 'אַחֲרֵי הַצַּעַד הָאַחֲרוֹן חִזְרִי לָרִאשׁוֹן.'],
  )
  function paint() {
    $('#pattern').innerHTML = pattern
      .map(
        (n, i) =>
          '<b class="' +
          (moves.length % pattern.length === i ? 'beat' : '') +
          '">' +
          (moves.length >= pattern.length && moves.length < pattern.length * 2 &&
          level > 0 &&
          i >= moves.length % pattern.length
            ? '?'
            : arrows[n]) +
          '</b>',
      )
      .join('')
  }
  paint()
  handler = (k) => {
    let n = +k
    if (pattern[moves.length % pattern.length] !== n) {
      mark('error','ניסיון '+k)
      h++
      say('נַסִּי שׁוּב מֵהַצַּעַד הַמֻּדְגָּשׁ.')
      $('.beat').textContent = arrows[pattern[moves.length % pattern.length]]
      return
    }
    moves.push(n)
    perform(n)
    paint()
    if (moves.length === pattern.length) say('וְעַכְשָׁיו עוֹד פַּעַם מֵהַהַתְחָלָה!')
    if (moves.length === pattern.length * 2) {
      routine = moves.slice()
      if(cycle){
        const repeats=12+level+Math.min(8,cycle)+variation%10,n=pattern.length
        report.topic='repeats'
        return predict('#game .actions','בְּכָל סִבּוּב '+n+' צְעָדִים. כַּמָּה צְעָדִים בְּ־'+repeats+' סִבּוּבִים?',n*repeats,
          ['חַשְּׁבִי קֹדֶם כַּמָּה צְעָדִים יֵשׁ בְּ־10 סִבּוּבִים.',
          'חַבְּרִי: ⁦'+n+' × 10 + '+n+' × '+(repeats-10)+'⁩'],
          ()=>win(n+' × '+repeats+' = '+n*repeats))
      }
      win('רָקַדְתְּ ' + moves.length + ' צְעָדִים בִּשְׁתֵּי חֲזָרוֹת!')
    }
  }
  keys = (k) => {
    let i = ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight'].indexOf(k)
    if (i >= 0) {
      handler(i)
      return true
    }
  }
}
const samples = {}
function tone(n) {
  const a = (samples[n] ??= new Audio(
    '../preview-v2/piano/' + (60 + n) + '.mp3',
  ))
  a.currentTime = 0
  a.play().catch(() => {})
}
function piano() {
  const pairs = [
    [0, 2],
    [4, 5],
    [7, 9],
    [2, 4],
    [11, 12],
    [5, 7],
    [9, 12],
    [4, 7],
    [5, 9],
    [0, 4],
  ]
  const delta = cycle?5+variation%6:pairs[level][1] - pairs[level][0],
    available = [0, 2, 4, 5, 7, 9, 11].filter((n) => n + delta <= 12)
  const from =
      available[
        (cycle?Math.floor(variation/6)+variation:level + variation) % available.length
      ],
    to = from + delta
  let first = false
  const white = [0, 2, 4, 5, 7, 9, 11, 12],
    labels = ['דּוֹ', 'רֶה', 'מִי', 'פָה', 'סוֹל', 'לָה', 'סִי', 'דּוֹ'],
    y = 96 - white.indexOf(from) * 6
  report.begin(idx,progress[idx].count,labels[white.indexOf(from)]+' · '+delta+' חצאי טון',progress[idx].help)
  scene(
    'נַגְּנִי אֶת הַתָּו שֶׁעַל הַחַמְשָׁה.',
    '<svg id="staff" viewBox="0 0 400 120">' +
      range(5)
        .map(
          (i) => '<path stroke="#142344" d="M12 ' + (36 + i * 12) + 'h376"/>',
        )
        .join('') +
      '<path transform="translate(24 80) scale(.055 -.055)" d="' +
      clef +
      '"/>' +
      (from === 0 ? '<path stroke="black" d="M184 96H216"/>' : '') +
      '<ellipse cx="200" cy="' +
      y +
      '" rx="9" ry="6"/><path stroke="black" stroke-width="3" d="M208 ' +
      y +
      'v-38"/></svg><div id="keys" dir="ltr">' +
      white.map((n, i) => button(n, labels[i])).join('') +
      [1, 3, 6, 8, 10]
        .map(
          (n) =>
            '<button class="black" data-k="' +
            n +
            '" style="left:' +
            (white.indexOf(n - 1) + 1) * 12.5 +
            '%"></button>',
        )
        .join('') +
      '</div>' +
      button('hear', '♫ הַקְשִׁיבִי לַתָּו'),
    ['בִּדְקִי אִם הַתָּו עַל קַו אוֹ בֵּין שְׁנֵי קַוִּים.', 'מִקַּו לְרֶוַח אוֹ מֵרֶוַח לְקַו עוֹבְרִים קְלִיד לָבָן אֶחָד.'],
  )
  const hear = $('[data-k="hear"]')
  const staff = $('#staff')
  const interval = ['', 'חֲצִי טוֹן', 'טוֹן שָׁלֵם', 'טוֹן וָחֵצִי', 'שְׁנֵי טוֹנִים','שְׁנֵי טוֹנִים וָחֵצִי','שְׁלוֹשָׁה טוֹנִים','שְׁלוֹשָׁה טוֹנִים וָחֵצִי','אַרְבָּעָה טוֹנִים','אַרְבָּעָה טוֹנִים וָחֵצִי','חֲמִשָּׁה טוֹנִים'][delta]
  const goal = 'מֵהַקְּלִיד הַצָּהֹב, עֲלִי ' + interval + ' יָמִינָה.'
  const label = () => first ? '♫ הַקְשִׁיבִי לַמֶּרְוָח' : '♫ הַקְשִׁיבִי לַתָּו'
  hear.style.minWidth = '14em'
  // Resume directly in the key or listen gesture. Keep one context across rounds.
  const audio = (piano.audio ??= { buffers: new Map(), sources: [] })
  const load = (n) => {
    if (!audio.buffers.has(n)) {
      const pending = fetch('../preview-v2/piano/' + (60+n) + '.mp3')
        .then(r => r.ok ? r.arrayBuffer() : Promise.reject())
        .then(bytes => audio.ctx.decodeAudioData(bytes))
        .catch(() => { audio.buffers.delete(n); return null })
      audio.buffers.set(n, pending)
    }
    return audio.buffers.get(n)
  }
  function stop() {
    for (const source of audio.sources) source.stop()
    audio.sources = []
  }
  const watcher = new MutationObserver(() => {
    if (!staff.isConnected) {
      watcher.disconnect()
      if (audio.owner === staff) stop()
    }
  })
  watcher.observe(main, {childList:true})
  async function sound(notes, listening = false) {
    const token = audio.token = Symbol()
    audio.owner = staff
    const active = () => token === audio.token && staff.isConnected
    const fail = () => {
      if (!active()) return
      hear.textContent = '♫ נַסִּי שׁוּב'
      if (!locked) say('בִּדְקִי אֶת עָצְמַת הַקּוֹל וְנַסִּי שׁוּב.')
    }
    try {
      stop()
      const ctx = audio.ctx ??= new (window.AudioContext || window.webkitAudioContext)()
      hear.textContent = listening ? '♫ רֶגַע…' : label()
      const resume = ctx.resume()
      wait(1800, () => { if (ctx.state !== 'running') fail() })
      const buffers = await Promise.all(notes.map(load))
      await resume
      if (!active()) return
      const start = ctx.currentTime + .012
      notes.forEach((n,i) => {
        const buffer = buffers[i]
        const source = buffer ? ctx.createBufferSource() : ctx.createOscillator()
        if (buffer) source.buffer = buffer
        else source.frequency.value = 440 * 2 ** ((n - 9) / 12)
        const gain = ctx.createGain()
        const at = start + i * .64
        gain.gain.setValueAtTime(.0001, at)
        gain.gain.linearRampToValueAtTime(buffer ? 1 : .16, at + .008)
        gain.gain.setTargetAtTime(.0001, at + .44, .04)
        source.connect(gain).connect(ctx.destination)
        source.start(at)
        source.stop(at + .63)
        audio.sources.push(source)
      })
      if (listening) {
        hear.textContent = '♫ מַשְׁמִיעָה…'
        staff.animate([{ backgroundColor:'#ffe384' }, { backgroundColor:'#fffdf2' }], {duration:640,iterations:notes.length})
        wait(640 * notes.length, () => { if (active()) hear.textContent = label() })
      }
    } catch { fail() }
  }
  handler = (k) => {
    if (k === 'hear') return sound(first ? [from,to] : [from], true)
    const n = +k
    sound([n])
    if (!first && n === from) {
      report.topic='interval'
      first = true
      $('[data-k="' + n + '"]').classList.add('pressed')
      hear.textContent = label()
      h = 0
      hints = [
        'כָּל מַעֲבָר לַקְּלִיד הַבָּא הוּא חֲצִי טוֹן. סִפְרִי גַּם קְלִידִים שְׁחֹרִים.',
        cycle?'כָּל טוֹן הוּא שְׁנֵי צְעָדִים. הַכְפִּילִי בִּשְׁתַּיִם וְהוֹסִיפִי צַעַד אִם יֵשׁ חֲצִי טוֹן.':interval + (delta === 1 ? ' = צַעַד אֶחָד יָמִינָה.' : ' = ' + delta + ' צְעָדִים יָמִינָה.'),
      ]
      say(goal)
      return
    }
    if (first && n === to) {
      $('[data-k="' + n + '"]').classList.add('pressed')
      hear.hidden = true
      played.push(from, to)
      win('הַמֶּרְחָק בַּחֲצָאֵי טוֹן: ' + (to - from))
      return
    }
    mark('error','קליד '+(n+1))
    say(
      first
        ? n < to
          ? 'עוֹד יָמִינָה. ' + goal
          : 'עָבַרְתְּ אֶת הַיַּעַד. ' + goal
        : 'הַקְשִׁיבִי לַצְּלִיל וְנַסִּי שׁוּב.',
    )
  }
}
function finale() {
  view(
    'finale',
    '<h1>הַמּוֹפָע שֶׁל זוֹאִי</h1><div class="performer">' +
      actor() +
      '</div><div class="audience">' +
      image('obj-kitten') +
      image('obj-puppy') +
      '</div>' +
      button('again', 'לְסִבּוּב '+(lap+1)+' ←', 'gold'),
  )
  played.slice(-10).forEach((n, i) =>
    wait(i * 520, () => {
      tone(n)
      perform(routine[i % routine.length])
    }),
  )
  handler = map
}
if (document.body.dataset.start === "closet") closet()
else {
  const params=new URLSearchParams(location.search)
  const trial=params.get('test')==='1'&&params.get('rooms')==='1'
  if(trial)coins=20
  if(params.get('test')==='1'&&params.get('advanced')==='1'){
    coins=300
    progress.forEach(p=>{p.count=10;p.stage=9})
    tutor.step=3
    tutor.learnedOn=today()
    refreshMap()
  }
  map()
  maybeTutor()
  if(params.get('parents')==='1'&&checkpoint.allowReport)window.dispatchEvent(new Event('parents'))
  if(params.get('test')==='1'&&params.get('lesson')==='1')learnTogether()
  if(trial)handler('rooms')
  if(params.get('valley')==='1')challenge()
}
