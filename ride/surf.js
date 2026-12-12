// The water is a number line. The board moves in whole tens or single units.
// A safe landing is determined by the arithmetic, independent of the route.
function ocean({ play, water }) {
  const field = document.querySelector('#ocean')
  const $ = (s) => field.querySelector(s)
  let notes = [0, 2, 4, 7, 9]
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
    turn = 0
  const body = document.body
  const pct = (x) => 12 + (76 * (x - left)) / (right - left)
  const moveTo = (x) => ($('#boat').style.left = pct(x) + '%')
  const label = (s) => ($('#guide').textContent = s)
  const batches = [
    [
      [622, 19],
      [134, 28],
      [151, 13],
      [123, 38],
      [143, 27],
    ],
    [
      [82, 19],
      [103, 27],
      [162, 34],
      [132, 48],
      [204, 39],
    ],
    [
      [322, 29],
      [401, 18],
      [201, 23],
      [502, 37],
      [604, 49],
    ],
  ]
  function setup(i = 0) {
    notes = [
      [0, 4, 7, 9, 7],
      [4, 5, 7, 2, 0],
      [7, 9, 12, 11, 7],
    ][run % 3]
    round = i
    turn++
    locked = false
    landed = false
    hint = 0
    assisted = false
    active = true
    body.classList.add('surf')
    ;[start, distance] = batches[run % 3][round]
    if (run >= 3) {
      const k = run * 17 + i * 37
      start = 100 * (1 + (k % 8)) + (Math.floor(k / 7) % 10) * 10 + (k % 5)
      distance =
        10 * (1 + (Math.floor(k / 4) % 4)) + (i === 0 ? 9 : [8, 3, 7, 9][i - 1])
    }
    goal = start - distance
    pos = start
    trail = [pos]
    left = start - Math.ceil(distance / 10) * 10
    right = start
    field.dataset.win = 'no'
    $('#task').textContent = start + ' − ' + distance
    $('#shell').style.left = pct(goal) + '%'
    $('#shell').hidden = i >= 3
    $('#spark').replaceChildren()
    $('#score').innerHTML = notes
      .map(
        (_, k) =>
          '<span class="' +
          (k < i ? 'earned' : k === i ? 'current' : '') +
          '">♪</span>',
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
    label(
      [
        'אִסְפִי תָּוִים לַמּוֹפָע! לַחֲצִי עַל הַחֵץ שְׂמֹאלָה.',
        'גַּל גָּדוֹל מַזִּיז אוֹתָךְ עֲשָׂרָה צְעָדִים.',
        'הַפַּעַם אֶפְשָׁר לַעֲצֹר לִפְנֵי הַתָּו.',
        'הַתָּו נִסְתָּר. גִּלְשִׁי לַתּוֹצָאָה כְּדֵי לְגַלּוֹת אוֹתוֹ.',
        'תָּו אַחֲרוֹן! מִצְאִי אוֹתוֹ בִּכְמָה שֶׁפָּחוֹת קְפִיצוֹת.',
      ][i],
    )
  }
  function buttons() {
    const moves = round === 0 ? (pos < goal ? [1] : [-10]) : [-10, -1, 1]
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
    if (round === 0 && gap === 9)
      return distance + ' קָרוֹב לְ־' + (distance + 1) + '. נִקְפֹּץ עוֹד 10 וְאָז נְתַקֵּן.'
    if (pos < goal) return 'עָבַרְתְּ אֶת הַתָּו! חִזְרִי יָמִינָה בִּצְעָדִים קְטַנִּים.'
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
    field.dataset.win = 'yes'
    water.celebrate()
    $('#shell').hidden = true
    $('#moves').replaceChildren()
    $('#score').children[round].className = 'earned'
    $('#task').textContent = start + ' − ' + distance + ' = ' + goal
    const nearest = Math.min(...trail)
    const back = goal - nearest
    label(
      back
        ? 'הוֹרַדְתְּ ' + (start - nearest) + ' וְהֶחְזַרְתְּ ' + back + '. תָּפַסְתְּ תָּו!'
        : 'תָּפַסְתְּ תָּו בִּקְפִיצוֹת שֶׁל עֲשָׂרוֹת וִיחִידוֹת!',
    )
    $('#waterHint').hidden = true
    $('#launch').hidden = false
    $('#launch').focus({ preventScroll: true })
    $('#launch').textContent = round === 4 ? 'עוֹד סִבּוּב ↻' : 'לַגַּל הַבָּא ←'
    if (round === 4) label('הַמַּנְגִּינָה שֶׁלָּךְ מוּכָנָה לַמּוֹפָע!')
    const efficient =
      trail.length - 1 ===
      Math.floor(distance / 10) + Math.min(distance % 10, 11 - (distance % 10))
    if (efficient && !assisted && round > 0) water.celebrate(7)
    if (!efficient && round > 0 && distance % 10 > 5 && back === 0)
      label(
        'תָּפַסְתְּ תָּו! בַּפַּעַם הַבָּאָה נַסִּי לְהוֹרִיד ' +
          (distance + 10 - (distance % 10)) +
          ' וּלְתַקֵּן.',
      )
    const token = turn
    notes.slice(0, round + 1).forEach((n, i) =>
      setTimeout(() => {
        if (token === turn && active) {
          play(n)
          const a = $('#score').children[i]
          a.className = 'earned sounding'
          setTimeout(() => (a.className = 'earned'), 220)
        }
      }, i * 280),
    )
  }
  function ride(n) {
    if (!active || landed || locked || !$('#moves [data-hop="' + n + '"]'))
      return
    if (pos + n < left || pos + n > right) {
      label('הִגַּעְתְּ לִקְצֵה הַגַּל. שַׁנִּי כִּוּוּן.')
      return
    }
    locked = true
    const from = pos,
      token = turn
    pos += n
    trail.push(pos)

    $('#boat').className = n < 0 ? 'facingLeft' : ''
    const big = Math.abs(n) === 10,
      time = big ? 510 : 280
    $('#boat').style.setProperty('--ride', time + 'ms')
    $('#boat').classList.add(big ? 'big' : 'little')
    $('#now').textContent = ''
    play(big ? 2 : 7)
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
        if (round < 3 || hint) label(guide())
        else if (Math.abs(goal - pos) <= 3)
          label(pos < goal ? 'קְצָת יָמִינָה…' : 'קְצָת שְׂמֹאלָה…')
        else label('גָּלַשְׁתְּ ' + (start - pos) + ' צְעָדִים שְׂמֹאלָה. הַמְשִׁיכִי לַתָּו.')
      }
      splash()
    }, time)
  }
  $('#moves').onclick = (e) =>
    ride(Number(e.target.closest('[data-hop]')?.dataset.hop))
  $('#waterHint').onclick = () => {
    if (locked || landed) return
    assisted = true
    const n = goal - pos
    if (hint++ === 0)
      label(
        n > 0
          ? 'הוֹרַדְתְּ יוֹתֵר מִדַּי. אֵיךְ תַּחְזִירִי אֶת מַה שֶּׁחָסֵר?'
          : 'בִּמְקוֹם לִסְפֹּר אֶחָד אֶחָד, חַפְּשִׂי עֲשָׂרָה קְרוֹבָה.',
      )
    else {
      label(guide())
      $('#shell').hidden = false
      $(
        '#moves [data-hop="' +
          (n > 0 ? 1 : n <= -6 && pos - 10 >= left ? -10 : -1) +
          '"]',
      )?.classList.add('pulse')
    }
  }
  $('#launch').onclick = () => {
    if (round === 4) {
      run++
      setup()
    } else setup(round + 1)
  }
  function key(e) {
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
    if (round === 0 && !$('#moves [data-hop="' + n + '"]')) {
      label(guide())
      return
    }
    ride(n)
  }
  return { setup, key }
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
const samples = {}
function play(n) {
  if (muted) return
  const a = (samples[n] ??= new Audio(
    '../preview-v2/piano/' + (60 + n) + '.mp3',
  ))
  a.currentTime = 0
  a.play().catch(() => {})
}
sound.onclick = () => {
  muted = !muted
  speaker()
  play(7)
}
const game = ocean({ play, water: makeWater(document.querySelector('#tide')) })
document.onkeydown = (e) => {
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
  if (e.key === 'Enter' && document.activeElement.tagName === 'BUTTON') return
  game.key(e)
}
fetch('rider.svg')
  .then((r) => r.text())
  .then((s) => {
    document.querySelector('#surfer').innerHTML = s.replace(
      /id="(arm|hair|board|eyes|foam)"/g,
      'class="$1"',
    )
  })
game.setup()
