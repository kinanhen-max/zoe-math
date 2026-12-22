import {classroom} from './mentor.js?v=29'
import {actor,defaultLook,petArt} from './figure.js?v=22'
import {studio} from './studio.js?v=26'
// The water is a number line. The board moves in whole tens or single units.
// A safe landing is determined by the arithmetic, independent of the route.
function ocean({ play, water }) {
  const field = document.querySelector('#ocean')
  const $ = (s) => field.querySelector(s)

  let run = 0,
    round = 0,
    start,
    distance,
    goal,
    left,
    right,
    pos,
    locked,
    landed,
    assisted,
    hint,
    trail,
    active = false,
    turn = 0,
    ones = 0,
    nudged = false
  const body = document.body
  const pct = (x) => 12 + (76 * (x - left)) / (right - left)
  const moveTo = (x) => ($('#boat').style.left = pct(x) + '%')
  const label = (s) => ($('#guide').textContent = s)
  const room=classroom(field,play)
  const route=Array.from({length:10})
  let difficulty=9, aiming=false, glide=false, digits='', practice=null
  function nextWave() {
    const {skill=0,hits=0,guided=true,turn=0}=window.parent.zoePractice?.()||{}
    const ones=[4,7,3,6,8,5,9,2][turn%8]
    const extra=turn%2
    ;[start,distance]=[
      [10+ones,10],
      [20+ones,11+extra],
      [30+ones,21+extra],
      [40+ones,19],
      [50+ones,extra?28:18],
      [70+ones,extra?32:41],
      [110+ones,extra?29:19],
      [120+((turn*7)%37)*10+ones,[39,48,32,29,41][turn%5]]
    ][skill]
    aiming=!guided
    practice={skill,hits,turn,solo:aiming,hit:false}
  }
  function sail(){
    glide=true
    $('#waterHint').hidden=true
    $('#moves').style.visibility='hidden'
    label(practice.hit?'דִּיַּקְתְּ! בּוֹאִי נִרְאֶה אֶת הַקְּפִיצוֹת.':'נִגְלֹשׁ בַּדֶּרֶךְ שֶׁבָּנִית!')
    ride(nextJump())
  }
  function teach(){
    room.start(start,distance,practice.turn,sail,()=>{
      assisted=true
      window.parent.zoeAssist?.('hint',distance===19?'round':'ten')
    })
  }
  function explain(){
    const tens=Math.round(distance/10)*10
    return distance>tens
      ? 'נְפָרֵק אֶת '+distance+' לְ־'+tens+' וְעוֹד '+(distance-tens)+'. הַתְחִילִי בְּקְפִיצוֹת שֶׁל 10.'
      : 'בִּמְקוֹם '+distance+' נוֹרִיד '+tens+'. אַחַר כָּךְ נַחְזִיר '+(tens-distance)+'.'
  }
  function showAim(){
    $('#gate').hidden=false
    $('#rail').classList.add('predict')
    $('#task').textContent=start+' − '+distance+' = '+(digits||'?')
    label('אֵיפֹה תִּנְחֲתִי? הַקִּישִׁי מִסְפָּר וְלַחֲצִי עַל ✓.')
    $('#moves').classList.add('aim')
    $('#moves').innerHTML=[1,2,3,4,5,6,7,8,9,0,'Backspace','Enter'].map(k=>
      '<button data-aim="'+k+'">'+(k==='Enter'?'✓':k==='Backspace'?'⌫':k)+'</button>').join('')
  }
  function steerMode(){
    aiming=false
    $('#rail').classList.remove('predict')
    $('#moves').classList.remove('aim')
    $('#gate').hidden=false
    $('#task').textContent=start+' − '+distance
    buttons()
  }
  function nextJump(){
    const gap=pos-goal
    return gap<0?1:gap>5&&pos-10>=left?-10:-1
  }
  function aim(k){
    if(k==='Backspace')digits=digits.slice(0,-1)
    if(/^[0-9]$/.test(k)&&digits.length<3)digits+=k
    $('#task').textContent=start+' − '+distance+' = '+(digits||'?')
    if(k!=='Enter'||!digits)return
    steerMode()
    if(Number(digits)===goal){
      practice.hit=true
      window.parent.zoeAim?.('hit')
      sail()
    }else{
      assisted=true
      window.parent.zoeAim?.('retry')
      window.parent.zoeAssist?.('error','ten',digits)
      teach()
    }
  }
  function setup(i = 0) {
    round = i
    turn++
    locked = false
    landed = false
    hint = 0
    assisted = false
    ones = 0
    nudged = false
    active = true
    body.classList.add('surf')
    practice=null
    glide=aiming=false
    digits=''
    $('#moves').style.visibility=''
    $('#rail').classList.remove('predict')
    $('#moves').classList.remove('aim')
    nextWave()
    goal = start - distance
    window.parent.zoeStart?.(start,distance,practice)
    pos = start
    trail = [pos]
    left = start - Math.ceil(distance / 10) * 10
    right = start
    field.dataset.win = 'no'
    $('#task').title=''
    $('#task').textContent = start + ' − ' + distance
    $('#gate').style.left = pct(goal) + '%'
    $('#gate').hidden = false
    $('#spark').replaceChildren()
    $('#score').innerHTML = route
      .map(
        (_, k) =>
          '<span class="' +
          (k < i ? 'earned' : k === i ? 'current' : '') +
          '"></span>',
      )
      .join('')
    $('#rail').innerHTML = Array.from({ length: right - left + 1 }, (_, k) => {
      let n = left + k,
        major = (right - n) % 10 === 0
      return (
        '<i class="' +
        (major ? 'major' : '') +
        '" style="left:' +
        pct(n) +
        '%">' +
        (major ? '<b>' + n + '</b>' : '') +
        '</i>'
      )
    }).join('')
    water.reset()
    $('#boat').className = 'facingLeft'
    $('#boat').style.transition = 'none'
    moveTo(start)
    $('#boat').getBoundingClientRect()
    $('#boat').style.transition = ''
    $('#now').textContent = pos
    $('#waterHint').hidden = false
    $('#launch').hidden = true
    $('#trail').replaceChildren()
    buttons()
    if(aiming)return showAim()
    teach()
  }
  function buttons() {
    const moves =
      difficulty === 0
        ? pos === start
          ? [-10]
          : [-1]
        : difficulty <= 2 && pos >= goal
          ? [-10, -1]
          : [-10, -1, 1]
    $('#moves').innerHTML = moves
      .map((n) => {
        const out = pos + n < left || pos + n > right
        return (
          '<button ' +
          (out ? 'disabled ' : '') +
          'data-hop="' +
          n +
          '"><kbd>' +
          (n === -10 ? '←' : n === -1 ? '↓' : '→') +
          '</kbd>' +
          (n < 0 ? '−' + -n : '+' + n) +
          '</button>'
        )
      })
      .join('')
  }
  function guide() {
    const gap = Math.abs(goal - pos)
    if(pos<goal)return 'הוֹרַדְתְּ '+(start-pos)+' בִּמְקוֹם '+distance+'. הַחֲזִירִי '+gap+' יָמִינָה.'
    if(practice&&gap<10&&gap>5&&pos-10>=left)return 'נִשְׁאֲרוּ '+gap+'. נוֹרִיד 10 וְנַחֲזִיר '+(10-gap)+'.'
    if(practice&&gap===1)return 'נִשְׁאַר עוֹד צַעַד אֶחָד שְׂמֹאלָה.'
    if(practice&&gap<6)return 'הוֹרַדְתְּ '+(start-pos)+'. נִשְׁאֲרוּ עוֹד '+gap+' שְׂמֹאלָה.'
    if (difficulty === 0 && gap === 1)
      return 'הוֹרַדְתְּ 10. עַכְשָׁיו הוֹרִידִי עוֹד 1 בַּחֵץ לְמַטָּה.'
    if (difficulty === 1 && pos === start - 10)
      return 'הוֹרַדְתְּ 10. נִשְׁאֲרוּ עוֹד שְׁנֵי צְעָדִים שְׂמֹאלָה.'
    if (difficulty === 3 && gap === 9)
      return distance + ' קָרוֹב לְ־' + (distance + 1) + '. נִקְפֹּץ עוֹד 10 וְאָז נְתַקֵּן.'
    if (gap >= 10) return 'הַמְשִׁיכִי עַל גַּל שֶׁל 10.'
    if (pos - 10 >= left && gap > 5) return 'גַּל גָּדוֹל וְתִקּוּן, אוֹ צְעָדִים קְטַנִּים?'
    return 'כִּמְעַט שָׁם! גִּלְשִׁי בִּצְעָדִים קְטַנִּים.'
  }
  function splash() {
    $('#spark').style.left = pct(pos) + '%'
    $('#spark').innerHTML = Array.from(
      { length: landed ? 26 : 10 },
      (_, i) =>
        '<i style="--dx:' +
        Math.round(Math.cos(i * 2.4) * (45 + i * 4)) +
        'px;--dy:-' +
        (15 + i * 6) +
        'px">' +
        (landed ? '✦' : '•') +
        '</i>',
    ).join('')
  }
  function victory() {
    landed = true
    $('#moves').style.visibility=''
    const detour =
      trail.length - 1 >
      Math.floor(distance / 10) + Math.min(distance % 10, 11 - (distance % 10))
    window.parent.zoeTrail?.(trail,detour)
    const efficient =
      trail.length - 1 ===
      Math.floor(distance / 10) + Math.min(distance % 10, 11 - (distance % 10))
    if (efficient && !assisted && practice.hit) window.parent.zoeCoach?.('strategy')
    const reward=window.parent.zoeWave?.(round, assisted || detour)
    field.dataset.win = 'yes'
    water.celebrate()
    $('#gate').hidden = false
    $('#moves').replaceChildren()
    $('#score').children[round].className = 'earned'
    $('#task').textContent = start + ' − ' + distance + ' = ' + goal
    const nearest = Math.min(...trail)
    const back = goal - nearest
    label(
      back
        ? 'הוֹרַדְתְּ ' + (start - nearest) + ' וְהֶחְזַרְתְּ ' + back + '. נְחִיתָה מְדֻיֶּקֶת!'
        : 'הוֹרַדְתְּ ' +
            (distance - (distance % 10)) +
            ' וְאָז עוֹד ' +
            (distance % 10) +
            '. נְחִיתָה מְדֻיֶּקֶת!',
    )
    $('#waterHint').hidden = true
    $('#launch').hidden = false
    $('#launch').focus({ preventScroll: true })
    $('#launch').textContent =
      round === 9
        ? window.parent.zoeDone
          ? 'לַמַּפָּה ←'
          : 'עוֹד סִבּוּב ↻'
        : 'לַגַּל הַבָּא ←'
    if (round === 9) label('סִיַּמְתְּ אֶת הַמֵּרוֹץ! עָבַרְתְּ בְּכָל עֲשֶׂרֶת הַשְּׁעָרִים!')
    if (efficient && !assisted && round > 0) water.celebrate(7)
    if (!efficient && round > 0 && distance % 10 > 5 && back === 0)
      label(
        'נְחִיתָה מְדֻיֶּקֶת! בַּפַּעַם הַבָּאָה נַסִּי לְהוֹרִיד ' +
          (distance + 10 - (distance % 10)) +
          ' וּלְתַקֵּן.',
      )
    if(glide&&practice.hit)label('חִשַּׁבְתְּ אֶת הַנְּחִיתָה מֵרֹאשׁ! '+(back?'הוֹרַדְנוּ '+(distance+back)+' וְהֶחְזַרְנוּ '+back+'.':'הוֹרַדְנוּ '+(distance-distance%10)+' וְאָז עוֹד '+distance%10+'.'))
    if(distance===10)label(practice.hit?'מָצָאת לְבַד! הָעֲשָׂרָה יָרְדָה וְהַיְּחִידוֹת נִשְׁאֲרוּ.':'יָצַרְתְּ עֲשָׂרָה וְהוֹרַדְתְּ אוֹתָהּ בִּקְפִיצָה אַחַת!')
    if(reward)$('#task').title=reward
    play('landing')
  }
  function ride(n) {
    if (!active || landed || locked || !$('#moves [data-hop="' + n + '"]'))
      return
    if (pos + n < left || pos + n > right) {
      assisted = true
      window.parent.zoeAssist?.('error',pos<goal?'back':pos-goal>=10?'ten':'small')
      label('הִגַּעְתְּ לִקְצֵה הַגַּל. שַׁנִּי כִּוּוּן.')
      return
    }
    locked = true
    const from = pos,
      token = turn
    pos += n
    trail.push(pos)
    if (Math.abs(n)===1) ones++
    else ones=0

    $('#boat').className = n < 0 ? 'facingLeft' : ''
    const big = Math.abs(n) === 10,
      time = big ? 510 : 280
    $('#boat').style.setProperty('--ride', time + 'ms')
    $('#boat').classList.add(big ? 'big' : 'little')
    $('#now').textContent = ''
    play(big ? 'wave' : 'spray')
    $('#trail').insertAdjacentHTML(
      'beforeend',
      '<i style="left:' +
        pct(Math.min(pos, from)) +
        '%;width:' +
        Math.abs(pct(pos) - pct(from)) +
        '%;background:' +
        (n > 0 ? '#ffe566' : '#8dfded') +
        '"></i>',
    )
    water.jump(pct(from), pct(pos), time)
    moveTo(pos)
    setTimeout(() => {
      if (token !== turn) return
      locked = false
      $('#now').textContent = pos
      $('#boat').classList.remove('big', 'little')
      if (pos === goal) victory()
      else {
        buttons()
        if(glide){
          label(guide())
          splash()
          ride(nextJump())
          return
        }
        if (!nudged && ones>=3 && pos-goal>=10) {
          nudged = true
          window.parent.zoeCoach?.('count_ones')
        }
        if (practice || pos<goal || difficulty < 5 || hint) label(guide())
        else if (Math.abs(goal - pos) <= 3)
          label(pos < goal ? 'קְצָת יָמִינָה…' : 'קְצָת שְׂמֹאלָה…')
        else label('גָּלַשְׁתְּ ' + (start - pos) + ' צְעָדִים שְׂמֹאלָה. הַמְשִׁיכִי לַשַּׁעַר.')
      }
      splash()
    }, time)
  }
  $('#moves').onclick = (e) => {
    const button=e.target.closest('button')
    if(!button||locked||landed||glide)return
    if(aiming)aim(button.dataset.aim)
    else ride(Number(button.dataset.hop))
  }
  $('#waterHint').onclick = () => {
    if (locked || landed || glide) return
    if(aiming){window.parent.zoeAim?.('help');steerMode();assisted=true;window.parent.zoeAssist?.('hint','ten');return teach()}
    assisted = true
    const gap=pos-goal
    const jump=gap<0?1:gap>=10||gap>5&&pos-10>=left&&difficulty>2?-10:-1
    const near=pos===start&&distance===39
    window.parent.zoeAssist?.('hint',near?'near':gap<0?'back':jump===-1?'small':gap<10?'round':'ten')
    label(practice&&pos===start?explain():near?'⁦39 = 40 − 1⁩ · הוֹרִידִי 40 וְהַחֲזִירִי 1.':guide())
    hint++
    $('#gate').hidden=false
    $('#moves [data-hop="'+jump+'"]')?.classList.add('pulse')
  }
  $('#launch').onclick = () => {
    if (round === 9) {
      if (window.parent.zoeDone) {
        window.parent.zoeDone()
        return
      }
      run++
      setup()
    } else setup(round + 1)
  }
  function key(e) {
    if(room.key(e.key)){e.preventDefault();return}
    if(glide&&!landed)return
    if(aiming&&e.key!=='ArrowUp'){
      e.preventDefault()
      if(e.key.startsWith('Arrow'))$('#waterHint').click()
      else aim(e.key)
      return
    }
    if (e.key === 'ArrowUp' && !landed) {
      e.preventDefault()
      $('#waterHint').click()
      return
    }
    if (e.key === 'Enter' && landed) {
      $('#launch').click()
      return
    }
    if (
      !['ArrowRight', 'ArrowLeft', 'ArrowDown'].includes(e.key) ||
      locked ||
      landed
    )
      return
    e.preventDefault()
    const n = { ArrowLeft: -10, ArrowDown: -1, ArrowRight: 1 }[e.key]
    if (!$('#moves [data-hop="' + n + '"]')) {
      if (difficulty === 0 && pos !== start) {
        label(guide())
        return
      }
      label(pos < goal ? 'לַחֲצִי עַל הַחֵץ יָמִינָה.' : 'לַחֲצִי עַל הַחֵץ שְׂמֹאלָה.')
      $('#moves button')?.classList.add('pulse')
      return
    }
    ride(n)
  }
  function coach(text) {
    if (!active || landed) return
    assisted = true
    hint++
    const gap = pos - goal
    const jump = gap < 0 ? 1 : gap >= 10 || gap > 5 && pos - 10 >= left && difficulty > 2 ? -10 : -1
    label(text ? text + ' ' + guide() : guide())
    $('#gate').hidden = false
    $('#moves [data-hop="' + jump + '"]')?.classList.add('pulse')
  }
  return { setup, key, coach }
}

// Small procedural waves live behind the board. A jump leaves its own wake.
function makeWater(c) {
  const ctx = c.getContext('2d')
  let w,
    h,
    flight,
    particles = [],
    fireworks = 0,
    nextFire = 0
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const resize = () => {
    w = innerWidth
    h = innerHeight
    const ratio = Math.min(devicePixelRatio || 1, 2)
    c.width = w * ratio
    c.height = h * ratio
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  }
  resize()
  addEventListener('resize', resize)
  function burst(x, y, amount, fire = false) {
    const color = ['#ffda69', '#ff869d', '#5fffee', '#fff8e8'][
      Math.floor(Math.random() * 4)
    ]
    for (let i = 0; i < amount; i++) {
      const a = (i / amount) * Math.PI * 2,
        v = (0.6 + Math.random() * 0.5) * (fire ? 3.2 : 2.2)
      particles.push({
        x,
        y,
        vx: v * Math.cos(a),
        vy: v * Math.sin(a) - (fire ? 0 : 2),
        life: 1,
        color: fire ? color : '#d2ffff',
        fire,
      })
    }
  }
  let last = 0
  function frame(time) {
    requestAnimationFrame(frame)
    if (time - last < 22 || reduced.matches) return
    const dt = Math.min(2.5, (time - last) / 16.67)
    last = time
    ctx.clearRect(0, 0, w, h)
    for (let i = 0; i < 60; i++) {
      const phase = time * 0.001 + i * 3.3
      const x = w * ((0.93 * i + time * 0.000012) % 1),
        y = h * (0.48 + ((i * 31) % 25) * 0.009) + Math.cos(phase * 2) * 3
      ctx.globalAlpha = 0.22 + 0.19 * Math.sin(phase)
      ctx.fillStyle = i % 3 ? '#afffff' : '#fff2bb'
      ctx.beginPath()
      ctx.ellipse(x, y, 5 + 4 * Math.cos(phase), 0.9, 0, 0, 7)
      ctx.fill()
    }
    if (flight) {
      let t = Math.min(1, (time - flight.t) / flight.duration)
      const x = flight.x + (flight.end - flight.x) * (1 - (1 - t) ** 2)
      const y = h * 0.62
      if (t === 1) {
        burst(flight.end, y, 23)
        flight = null
      } else {
        const amp = Math.sin(t * Math.PI)
        const dir = Math.sign(flight.end - flight.x)
        ctx.save()
        ctx.translate(x, y)
        ctx.scale(dir, 1)
        ctx.globalAlpha = 0.83
        let grad = ctx.createLinearGradient(0, -48 * amp, 0, 36)
        grad.addColorStop(0, '#c6ffff')
        grad.addColorStop(0.2, '#3de6dd')
        grad.addColorStop(1, '#0385c500')
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.moveTo(-w * 0.26, 32)
        ctx.quadraticCurveTo(-62, 30, -7, -56 * amp)
        ctx.quadraticCurveTo(36, -48 * amp, 59, 31)
        ctx.closePath()
        ctx.fill()
        ctx.restore()
      }
    }
    if (fireworks && time > nextFire) {
      burst(
        w * (0.13 + Math.random() * 0.74),
        h * (0.25 + Math.random() * 0.19),
        42,
        true,
      )
      fireworks--
      nextFire = time + 210
    }
    for (const p of particles) {
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.vy += (p.fire ? 0.032 : 0.11) * dt
      p.life -= dt * (p.fire ? 0.015 : 0.025)
      ctx.globalAlpha = Math.max(0, p.life)
      ctx.fillStyle = p.color
      ctx.beginPath()
      ctx.arc(p.x, p.y, 2.4, 0, 7)
      ctx.fill()
    }
    particles = particles.filter((p) => p.life > 0)
    ctx.globalAlpha = 1
  }
  requestAnimationFrame(frame)
  return {
    jump(a, b, duration) {
      flight = {
        x: (a * w) / 100,
        end: (b * w) / 100,
        t: performance.now(),
        duration,
      }
    },
    celebrate(count = 4) {
      fireworks = count
      nextFire = 0
    },
    reset() {
      flight = null
      particles = []
      fireworks = 0
    },
  }
}
const sound = document.querySelector('#sound')
let muted = false
function speaker() {
  sound.setAttribute('aria-pressed', String(!muted))
  sound.innerHTML =
    '<svg viewBox="0 0 32 32" fill="none" stroke="white" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"><path d="M4 12H9L16 6V26L9 20H4Z" fill="white"/><path d="' +
    (muted
      ? 'M21 12L29 20M29 12L21 20'
      : 'M21 12Q25 16 21 20 M25 7Q34 16 25 25') +
    '"/></svg>'
}
speaker()
// Filtered noise creates a short wash of water with each jump.
let context
function play(kind) {
  if (muted || !window.AudioContext) return
  context ??= new AudioContext()
  if (context.state === 'suspended') context.resume().catch(() => {})
  const duration = kind === 'landing' ? 0.68 : kind === 'wave' ? 0.44 : 0.19
  const audio = context.createBuffer(
    1,
    Math.floor(context.sampleRate * duration),
    context.sampleRate,
  )
  const channel = audio.getChannelData(0)
  for (let i = 0; i < channel.length; i++) channel[i] = Math.random() * 2 - 1
  const wash = context.createBufferSource(),
    filter = context.createBiquadFilter(),
    vol = context.createGain(),
    now = context.currentTime
  wash.buffer = audio
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(2800, now)
  filter.frequency.exponentialRampToValueAtTime(280, now + duration)
  vol.gain.setValueAtTime(0, now)
  vol.gain.linearRampToValueAtTime(0.16, now + 0.04)
  vol.gain.exponentialRampToValueAtTime(0.001, now + duration)
  wash.connect(filter).connect(vol).connect(context.destination)
  wash.start()
}
sound.onclick = () => {
  muted = !muted
  speaker()
  play('spray')
}
const game = ocean({ play, water: makeWater(document.querySelector('#tide')) })
document.onkeydown = (e) => {
  if (e.key === 'Escape' && window.parent.zoeDone) {
    window.parent.zoeDone()
    return
  }
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
  if (e.key === 'Enter' && document.activeElement.tagName === 'BUTTON' && !document.activeElement.hasAttribute('data-aim')) return
  game.key(e)
}
const surfer=document.querySelector('#surfer')
surfer.innerHTML=actor('travel')
studio(surfer.querySelector('canvas'),'travel').set(window.parent.zoeGear || defaultLook())
surfer.insertAdjacentHTML('beforeend',petArt(window.parent.zoeGear?.pet))
game.setup(window.parent.zoeIndex?.() || 0)
window.steer = (k) => game.key({ key: k, preventDefault() {} })
window.zoeGuide = (text) => game.coach(text)
window.parent.zoeReady?.(window)
