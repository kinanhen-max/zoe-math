import { fox } from './fox.js'
import { chapters, rows, bonus, trail } from './stories.js'
const $ = (s) => document.querySelector(s),
  app = $('main'),
  world = $('#world'),
  key = 'zoe-wave-1'
const state = {
  level: 0,
  steps: [0, 0, 0, 0, 0, 0],
  done: [],
  coins: 0,
  bonus: 0,
  board: 0,
  stars: {},
  mute: false,
}
try {
  Object.assign(state, JSON.parse(localStorage.getItem(key)))
} catch {}
const save = () => {
  try {
    localStorage.setItem(key, JSON.stringify(state))
  } catch {
    document.body.classList.add('offline')
  }
}
const each = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
const img = (id, cls = '') =>
  '<img draggable="false" alt="" class="' + cls + '" src="art/' + id + '.webp">'
const btn = (k, label, c = '', alt = '') =>
  '<button data-k="' +
  k +
  '" class="' +
  c +
  '" ' +
  (alt ? 'aria-label="' + alt + '"' : '') +
  '>' +
  label +
  '</button>'
const colors = [
  '#26ebc4',
  '#ff5377',
  '#fec931',
  '#89ed59',
  '#b387fc',
  '#ff8f32',
  '#39cfff',
]
let l = state.level,
  scene,
  audio,
  ticket = 0,
  held = 0,
  auto = false,
  vertical = 0,
  busy = false,
  extra = false
const s = () => state.steps[l],
  chapter = () => chapters[l],
  coin = () => img('obj-coin-hud') + state.coins
function sound(...notes) {
  if (state.mute) return
  try {
    audio ??= new AudioContext()
    audio.resume()
    notes.forEach((n, i) => {
      let o = audio.createOscillator(),
        g = audio.createGain(),
        t = audio.currentTime + i * 0.09
      o.type = 'sine'
      o.frequency.value = n
      g.gain.setValueAtTime(0.001, t)
      g.gain.exponentialRampToValueAtTime(0.085, t + 0.015)
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.29)
      o.connect(g).connect(audio.destination)
      o.start(t)
      o.stop(t + 0.3)
    })
  } catch {}
}
function view(name, content) {
  scene = name
  ticket++
  held = 0
  auto = false
  vertical = 0
  document.body.className = name
  document.body.style.setProperty('--board', colors[state.board])
  world.style.backgroundImage = 'url(art/' + (l === 5 ? 0 : l) + '.webp)'
  world.style.backgroundPosition = l === 5 ? '10% center' : '50% center'
  app.innerHTML = content
}
function top(mid, home = false) {
  return (
    '<header>' +
    btn(
      home ? 'mute' : 'home',
      home ? (state.mute ? '♫ ×' : '♫') : '⌂',
      'nav',
      home ? 'צְלִילִים' : 'הַבַּיְתָה',
    ) +
    '<strong>' +
    mid +
    '</strong><span class="coins">' +
    coin() +
    '</span></header>'
  )
}
const progress = () =>
  '<div class="pips">' +
  each(
    5,
    (i) =>
      '<i class="' +
      (i < s() ? 'golden' : i === s() ? 'current' : '') +
      '">★</i>',
  ) +
  '</div>'
function home() {
  extra = false
  l = state.level
  view(
    'home',
    top('הַמַּסָּע שֶׁל זוֹאִי', true) +
      '<section class="poster"><h1>הַגַּל <em>הַסּוֹדִי</em></h1><div class="intro">' +
      (state.done[5] ? 'מָצָאת אֶת הַגַּל! לְאָן נִגְלֹשׁ הַיּוֹם?' : chapter()[1]) +
      '</div></section>' +
      '<div class="hero hello">' +
      fox() +
      '</div><footer>' +
      btn(
        'ride',
        state.done[5]
          ? 'גְּלִישָׁה חָפְשִׁית'
          : s() || l
            ? 'נַמְשִׁיךְ בַּמַּסָּע'
            : 'יָאלְלָה, גּוֹלְשִׁים!',
        'primary',
      ) +
      btn('map', 'מַפַּת הָאִי', 'secondary') +
      btn('music', '♫', 'musicBtn', 'מַנְגִּינַת הַגַּלִּים') +
      '</footer>',
  )
}
function map() {
  extra = false
  view(
    'map',
    top('מַפַּת הָאִי') +
      '<div class="atlas">' +
      chapters
        .map(([name, , , icon], i) =>
          btn(
            'go' + i,
            img(icon) +
              '<span>' +
              name +
              '</span><small dir="ltr">' +
              (state.done[i]
                ? '★ ★ ★'
                : i <= state.level
                  ? state.steps[i] + ' / 5'
                  : '<svg width="17" height="19" viewBox="0 0 18 20"><path d="M4 9V6a5 5 0 0 1 10 0v3" stroke="currentColor" stroke-width="2" fill="none"/><rect x="1" y="8" width="16" height="12" rx="3" fill="currentColor"/></svg>') +
              '</small>',
            i > state.level ? 'lock' : '',
          ),
        )
        .join('') +
      '</div><footer>' +
      btn('gear', 'הַגַּלְשָׁן שֶׁלִּי', 'secondary') +
      btn('music', '♫', 'musicBtn', 'מַנְגִּינַת הַגַּלִּים') +
      (state.done[5] ? btn('extra', 'חִידוֹת בּוֹנוּס', 'primary') : '') +
      '</footer>',
  )
  document.querySelectorAll('.lock').forEach((b) => (b.disabled = true))
}
function gear() {
  view(
    'gear',
    top('הַגַּלְשָׁן שֶׁלִּי') +
      '<div class="closet"><div class="happy">' +
      fox() +
      '</div><div class="palette">' +
      each(state.done.filter(Boolean).length + 1, (i) =>
        btn(
          'paint' + i,
          '<i style="background:' + colors[i] + '"></i>',
          '',
          'צֶבַע ' + (i + 1),
        ),
      ) +
      '</div>' +
      btn('map', 'חֲזָרָה לַמַּפָּה', 'primary') +
      '</div>',
  )
}
const arrows = () =>
  '<div class="controls" dir="ltr">' +
  btn('left', '◀', '', 'שְׂמֹאלָה') +
  btn('right', '▶', '', 'יָמִינָה') +
  btn('up', '↟', 'jump', 'קְפִיצָה') +
  '</div>'
let launch = () => {}
function ride(free = false) {
  const landmark = chapter()[3],
    id = l + '-' + s()
  const pick = state.stars[id] ?? 0
  let x = 13,
    y = 0,
    v = 0,
    dir = 1,
    last = 0,
    score = 0,
    dist = 0
  const pattern = ['010', '100', '001', '011', '110'][(s() + l) % 5]
  const tracks = [...pattern].map((b, i) => [32 + i * 17, +b])
  const field = free
    ? 'surf'
    : l === 1
      ? 'ramp'
      : l === 2 || l === 3
        ? 'grass'
        : l === 4
          ? 'street'
          : 'pier'
  const drops = () =>
    tracks
      .map(
        ([a, b], i) =>
          '<div data-star="' +
          i +
          '" class="drop" style="left:' +
          a +
          '%;bottom:calc(var(--floor) + ' +
          (b ? 23 : 5) +
          'dvh);visibility:' +
          (!free && pick & (1 << i) ? 'hidden' : 'visible') +
          '">' +
          img('obj-star-hud') +
          '</div>',
      )
      .join('')
  view(
    'ride',
    top(free ? 'הַגַּל הַסּוֹדִי' : chapter()[0]) +
      (free ? '' : progress()) +
      '<div class="tip">' +
      (free ? 'קִפְצִי וְאִסְפִי כּוֹכָבִים!' : trail[l][s()]) +
      '</div><div class="ground ' +
      field +
      '"></div><div class="drops">' +
      drops() +
      '</div>' +
      '<div class="rider">' +
      fox() +
      '</div>' +
      (!free
        ? btn('target', img(landmark), 'target', 'אֶל הָרֶמֶז')
        : '<div class="score">0 ★</div>') +
      arrows() +
      (free ? btn('end', 'סִיּוּם', 'end') : ''),
  )
  if (free) app.classList.add('surfing')
  const t = ticket,
    r = $('.rider'),
    ground = $('.ground'),
    stars = [...document.querySelectorAll('.drop')]
  launch = () => {
    if (y <= 0) {
      v = 1.26
      r.classList.add('flying')
      sound(494, 659)
    }
  }
  function tick(now) {
    if (t !== ticket) return
    const dt = last ? Math.min(0.04, (now - last) / 1000) : 0
    last = now
    const axis = held || (auto ? 1 : 0)
    if (axis) dir = axis
    x = Math.max(9, Math.min(free ? 91 : 85, x + axis * dt * 46))
    dist += dt * 28
    v -= 3.6 * dt
    y = Math.max(0, y + v * dt)
    if (!y) {
      v = 0
      r.classList.remove('flying')
    }
    r.classList.toggle('moving', !!axis || free)
    r.style.left = x + '%'
    r.style.bottom = 'calc(var(--floor) + ' + y * 100 + 'dvh)'
    r.style.transform = 'translateX(-50%) scaleX(' + dir + ')'
    world.style.backgroundPosition =
      (l === 5 ? 5 + x * 0.24 : 30 + x * 0.45) + '% center'
    ground.style.backgroundPositionX = -(free ? dist : x) * 6 + 'px'
    stars.forEach((el, i) => {
      let a = tracks[i][0],
        b = tracks[i][1]
      if (free) {
        a = ((160 + a * 2.1 - (dist % 160)) % 160) - 15
        el.style.left = a + '%'
        if (a > 105) el.style.visibility = 'visible'
      }
      if (
        el.style.visibility === 'hidden' ||
        Math.abs(x - a) > 6 ||
        Math.abs(y - (b ? 0.19 : 0)) > 0.092
      )
        return
      el.style.visibility = 'hidden'
      score++
      sound(659 + score * 35, 880)
      if (free) {
        $('.score').textContent = score + ' ★'
        return
      }
      state.stars[id] = (state.stars[id] || 0) | (1 << i)
      state.coins++
      save()
      $('.coins').innerHTML = coin()
    })
    if (!free && x >= 78) {
      sound(659, 988)
      puzzle()
      return
    }
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}
function end() {
  state.record = Math.max(state.record || 0, parseInt($('.score').textContent))
  save()
  view(
    'reward',
    top('הַגַּל הַסּוֹדִי') +
      '<div class="card happy">' +
      fox() +
      '<h2>הַשִּׂיא שֶׁלָּךְ · ' +
      state.record +
      ' ★</h2>' +
      btn('surf', 'שׁוּב לַגַּל!', 'primary') +
      btn('map', 'מַפַּת הָאִי', 'secondary') +
      '</div>',
  )
}
function reward() {
  const earned = !state.done[l]
  state.done[l] = true
  state.steps[l] = 0
  state.level = Math.max(state.level, Math.min(l + 1, 5))
  if (earned) {
    state.coins += 10
    state.board = l + 1
  }
  save()
  view(
    'reward',
    top(chapter()[0]) +
      '<div class="card happy">' +
      fox() +
      '<h2>' +
      (earned ? 'צֶבַע חָדָשׁ לַגַּלְשָׁן!' : 'כָּל הַכָּבוֹד!') +
      '</h2><p>' +
      chapter()[2] +
      '</p>' +
      btn(
        l === 5 ? 'surf' : 'next',
        l === 5 ? 'לַגַּל!' : 'אֶל ' + chapters[l + 1][0],
        'primary',
      ) +
      btn('map', 'מַפַּת הָאִי', 'secondary') +
      '</div>',
  )
  sound(523, 659, 784, 1047, 1319)
}
let row,
  part,
  a,
  b,
  phrase,
  expected,
  typed,
  hints,
  marked,
  guide,
  delta,
  selected,
  miss,
  split
function puzzle(second = false) {
  row = extra ? bonus[state.bonus % 2] : rows[l][s()]
  part = second ? 1 : 0
  a = part ? row[1] + row[2] : row[1]
  b = part ? row[4] : row[2]
  phrase = part ? row[5] : row[3]
  expected = a + b
  typed = ''
  hints = 0
  marked = new Set()
  delta = 0
  miss = 0
  guide = false
  split = false
  selected = false
  const small = Math.max(a, expected) <= 20
  view(
    'puzzle',
    top(extra ? 'בּוֹנוּס' : chapter()[0]) +
      '<section class="quiz"><article><div class="bar">' +
      (extra ? '★' : progress()) +
      btn('hint', '✦ רֶמֶז', 'hint') +
      '</div><h2>' +
      phrase +
      '</h2><div class="eq" dir="ltr"></div><div class="model" dir="ltr"></div><div class="coach">' +
      fox() +
      '<p role="status"></p></div></article><aside dir="ltr">' +
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 'del', 'ok']
        .map((k) =>
          btn(
            k,
            k === 'del' ? '⌫' : k === 'ok' ? '✓' : k,
            k === 'ok' ? 'check' : k === 'del' ? 'erase' : '',
            k === 'del' ? 'מִחֲקִי' : k === 'ok' ? 'בִּדְקִי' : '',
          ),
        )
        .join('') +
      '</aside></section>',
  )
  guide = small
  render()
}
const say = (msg) => ($('.coach p').textContent = msg)
const sign = (n) => (n > 0 ? '+' : '−')
const tens = () => Math.trunc(b / 10) * 10
const backwards = () => row[4] === 'before'
function nudge() {
  if (backwards())
    return b > 0
      ? 'אֵיךְ נַחֲזִיר אֶת מַה שֶּׁיָּצָא?'
      : 'כְּדֵי לַחֲזֹר לַהַתְחָלָה, הוֹצִיאִי אֶת מַה שֶּׁנּוֹסַף.'
  if (row[4] === 'change') return 'מָה הַהֶפְרֵשׁ בֵּין שְׁתֵּי הַכַּמֻּיּוֹת?'
  if (guide)
    return b > 0
      ? 'סִפְרִי כַּמָּה מְקוֹמוֹת חֲסֵרִים עַד 10.'
      : 'הוֹרִידִי קֹדֶם אֶת הַקֻּבִּיּוֹת שֶׁמֵּעַל 10.'
  return b > 0 ? 'מִישֶׁהוּ הוֹסִיף אוֹ לָקַח?' : 'הַכַּמּוּת גָּדְלָה אוֹ קָטְנָה?'
}
function render() {
  const small = guide,
    base = split === 2 ? a + tens() : a,
    num = split === 1 ? tens() : split === 2 ? b - tens() : b
  const symbol = selected || hints === 2 || split ? sign(num) : '□'
  $('.eq').innerHTML =
    base +
    ' ' +
    symbol +
    ' ' +
    Math.abs(num) +
    ' = <output>' +
    (typed || '?') +
    '</output>'
  const model = $('.model')
  if (small) {
    model.innerHTML =
      '<div class="blocks">' +
      each(20, (i) => {
        const had = i < a,
          changed = marked.has(i)
        return btn(
          'cube' + i,
          had !== changed ? '<i></i>' : changed ? '×' : '+',
          'cube ' + (changed ? (had ? 'gone' : 'new') : had ? 'base' : 'empty'),
          (had !== changed ? 'הוֹרִידִי' : 'הוֹסִיפִי') + ' קֻבִּיָּה',
        )
      }) +
      '</div>' +
      btn('reset', '↻', 'reset', 'מֵהַתְחָלָה')
  } else {
    model.innerHTML =
      split || hints === 2
        ? '<div class="breakdown"><div>' +
          Math.abs(b) +
          ' = <b class="' +
          (split === 1 ? 'accent' : '') +
          '">' +
          Math.abs(tens()) +
          '</b> + <b class="' +
          (split === 2 ? 'accent' : '') +
          '">' +
          Math.abs(b % 10) +
          '</b></div><div class="bars">' +
          each(Math.abs(num) / (split === 2 ? 1 : 10), (i) =>
            btn(
              'bar' + i,
              sign(num) + (split === 2 ? 1 : 10),
              i < delta ? 'lit' : '',
            ),
          ) +
          '</div></div>'
        : '<div class="ops">' +
          btn('plus', '+', '', 'חִבּוּר') +
          btn('minus', '−', '', 'חִסּוּר') +
          '</div>'
  }
  $('.coach').classList.toggle('think', !!hints)
  say(
    split === 1
      ? 'נַתְחִיל רַק בָּעֲשָׂרוֹת.'
      : split === 2
        ? 'נִשְׁאֲרוּ הַיְחִידוֹת. מַה הַתּוֹצָאָה?'
        : hints === 1
          ? nudge()
          : hints === 2
            ? small
              ? 'הַקִּישִׁי עַל קֻבִּיָּה לְהַסָּרָה אוֹ עַל מָקוֹם רֵיק לְהוֹסָפָה.'
              : 'לַחֲצִי עַל כָּל עֲשָׂרָה וְסִפְרִי בְּקוֹל.'
            : small
              ? 'גְּעִי בַּקֻּבִּיּוֹת אוֹ בַּמְּקוֹמוֹת הָרֵיקִים.'
              : 'אֵיזוֹ פְּעֻלָּה תַּעֲזֹר לָךְ?',
  )
  if (guide && hints === 2) model.classList.add('teaching')
  else model.classList.remove('teaching')
  if (!guide && selected && !split && hints !== 2)
    say('עַכְשָׁו חַשְּׁבִי וְהַקִּישִׁי אֶת הַתּוֹצָאָה.')
}
function touchBlock(i) {
  if (marked.has(i)) marked.delete(i)
  else marked.add(i)
  delta = [...marked].reduce((d, j) => d + (j < a ? -1 : 1), 0)
  selected = delta * b > 0
  render()
  const block = $('[data-k=cube' + i + ']')
  if (!reduced)
    block.animate([{ scale: '.77' }, { scale: '1.06' }, { scale: '1' }], {
      duration: 230,
    })
  sound(360 + Math.max(0, a + delta) * 23)
  if (delta * b < 0)
    say(b > 0 ? 'הַכַּמּוּת קָטְנָה. הַאִם מִישֶׁהוּ לָקַח?' : 'הַכַּמּוּת גָּדְלָה. הַאִם מִישֶׁהוּ הוֹסִיף?')
  else if (delta === b) say('הִצְלַחְתְּ לִבְנוֹת! כַּמָּה יֵשׁ עַכְשָׁו?')
  else if (delta)
    say(
      (delta > 0 ? 'הוֹסַפְתְּ ' : 'הוֹרַדְתְּ ') +
        Math.abs(delta) +
        '. בִּדְקִי מָה כָּתוּב בַּסִּפּוּר.',
    )
}
function help() {
  hints = hints === 2 ? 1 : hints + 1
  if (hints === 2 && !guide && !split && b % 10) {
    split = 1
    typed = ''
  }
  render()
  sound(523, 659)
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
function win() {
  busy = true
  $('.coach').classList.add('happy')
  $('output').classList.add('good')
  sound(523, 659, 784, 1047)
  if (!reduced)
    for (let i = 0; i < 17; i++) {
      const p = document.createElement('b')
      p.className = 'spark'
      p.textContent = '★'
      app.append(p)
      const angle = i * 2.4
      p.animate(
        [
          { transform: 'scale(.5)' },
          {
            transform:
              'translate(' +
              Math.cos(angle) * 32 +
              'vw,' +
              Math.sin(angle) * 32 +
              'vh) rotate(210deg)',
            opacity: 0,
          },
        ],
        { duration: 790 },
      ).onfinish = () => p.remove()
    }
  const again = part === 0 && typeof row[4] === 'number'
  say(
    again
      ? 'בְּדִיּוּק! וְאָז קָרָה מַשֶּׁהוּ…'
      : extra
        ? 'פִּצַּחְתְּ אֶת הַחִידָה!'
        : [
            'יֵשׁ! הַמַּפָּה מַתְחִילָה לְהִתְגַּלּוֹת.',
            'עָלִית עַל הַשְּׁבִיל!',
            'עָבַרְנוּ אֶת אֶמְצַע הַדֶּרֶךְ!',
            'נִשְׁאַר רֶמֶז אַחֲרוֹן!',
            'מָצָאת אֶת הָרֶמֶז!',
          ][s()],
  )
  if (!again && !extra) {
    $('.current').classList.add('golden')
    state.steps[l]++
    if (s() < 5) save()
  }
  setTimeout(() => {
    busy = false
    if (again) return puzzle(true)
    if (extra) {
      state.bonus++
      save()
      return state.bonus % 2 ? puzzle() : map()
    }
    if (s() === 5) return reward()
    ride()
  }, 960)
}
function solve(k) {
  if (k === 'hint') return help()
  if (k.startsWith('cube')) return touchBlock(+k.slice(4))
  if (k === 'reset') {
    marked.clear()
    delta = 0
    selected = false
    return render()
  }
  if (k.startsWith('bar')) {
    const i = +k.slice(3)
    if (i > delta) return say('הַקִּישִׁי לְפִי הַסֵּדֶר מִשְּׂמֹאל לְיָמִין.')
    delta = i === delta ? i + 1 : i
    render()
    sound(390 + delta * 44)
    const unit = split === 2 ? 1 : 10,
      from = split === 2 ? a + tens() : a,
      count = Math.abs(split === 2 ? b % 10 : tens()) / unit
    return say(
      delta === count
        ? 'לְאֵיזֶה מִסְפָּר הִגַּעְתְּ?'
        : 'עַכְשָׁו אַתְּ בְּ־' + (from + Math.sign(b) * delta * unit) + '. הַמְשִׁיכִי.',
    )
  }
  if (k === 'plus' || k === 'minus') {
    if ((k === 'plus') !== b > 0) {
      sound(330)
      hints = 1
      render()
      return say(nudge())
    }
    selected = true
    render()
    sound(523, 784)
    return
  }
  if (k === 'ok') {
    if (!typed) return say('הַקִּישִׁי אֶת הַמִּסְפָּר שֶׁמָּצָאת.')
    const result = +typed
    typed = ''
    if (split === 1 && result === a + tens()) {
      split = 2
      delta = 0
      render()
      sound(523, 784)
      return
    }
    if (result === expected && split !== 1) return win()
    miss++
    hints = 2
    if (!guide && !split && b % 10) {
      split = 1
      delta = 0
    }
    render()
    sound(392, 349)
    if (guide)
      say(
        result === a - b
          ? 'נִרְאֶה שֶׁהָפַכְתְּ אֶת הַפְּעֻלָּה. ' + nudge()
          : delta === b
            ? 'סִפְרִי בְּקְבוּצוֹת שֶׁל חָמֵשׁ.'
            : 'בּוֹאִי נִבְנֶה אֶת הַסִּפּוּר בַּקֻּבִּיּוֹת.',
      )
    return
  }
  if (k === 'del') typed = typed.slice(0, -1)
  else if (/^\d$/.test(k) && typed.length < 2) typed += k
  else return
  $('output').textContent = typed || '?'
  sound(390)
}
import { clef } from './clef.js'
const notes = [0, 2, 4, 5, 7, 9, 11, 12],
  names = ['דּוֹ', 'רֶה', 'מִי', 'פָה', 'סוֹל', 'לָה', 'סִי', 'דּוֹ']
const pairs = [
  [0, 1],
  [2, 3],
  [1, 3],
  [4, 6],
  [6, 7],
  [0, 4],
  [3, 7],
  [7, 2],
  [5, 1],
  [0, 7],
]
let pair,
  guess = '',
  keyAudio = [],
  phraseID = 0
function staff() {
  return (
    '<svg viewBox="0 0 270 115" class="staff" aria-label="תָּוִים">' +
    each(
      5,
      (i) =>
        '<path stroke="currentColor" stroke-width="1.4" d="M10 ' +
        (36 + 12 * i) +
        'h250"/>',
    ) +
    '<path fill="currentColor" transform="translate(12 80) scale(.055 -.055)" d="' +
    clef +
    '"/>' +
    pair
      .map((n, i) => {
        const y = 96 - n * 6,
          x = 99 + 90 * i
        return (
          '<g fill="' +
          (i ? '#d43c77' : '#067c96') +
          '">' +
          (!n
            ? '<path stroke="currentColor" d="M' + (x - 13) + ' 96h26"/>'
            : '') +
          '<ellipse cx="' +
          x +
          '" cy="' +
          y +
          '" rx="8" ry="5.9" transform="rotate(-20 ' +
          x +
          ' ' +
          y +
          ')"/><rect x="' +
          (n < 6 ? x + 6 : x - 8) +
          '" y="' +
          (n < 6 ? y - 36 : y) +
          '" width="2" height="36"/></g>'
        )
      })
      .join('') +
    '</svg>'
  )
}
function piano(n) {
  const k = $('[data-k=note' + n + ']')
  if (!k) return
  k.classList.add('pressed')
  setTimeout(() => k.classList.remove('pressed'), 350)
  if (!state.mute) {
    let sample = (keyAudio[n] ??= new Audio('piano/' + (60 + n) + '.mp3'))
    sample.currentTime = 0
    sample.play().catch(() => sound(261.63 * 2 ** (n / 12)))
  }
}
function music() {
  phraseID++
  guess = ''
  hints = 0
  pair = pairs[(state.music || 0) % pairs.length]
  view(
    'music',
    top('מַנְגִּינַת הַגַּלִּים') +
      '<section class="song"><div class="bar">' +
      btn('listen', '♫ נַגְּנִי', 'listen') +
      '<b dir="ltr">' +
      (((state.music || 0) % 10) + 1) +
      ' / 10</b>' +
      btn('hint', '✦ רֶמֶז', 'hint') +
      '</div>' +
      staff() +
      '<div class="piano" dir="ltr">' +
      each(13, (i) =>
        btn(
          'note' + i,
          notes.includes(i) ? names[notes.indexOf(i)] : '',
          notes.includes(i) ? 'white' : 'black',
          'קְלִיד ' + (i + 1),
        ),
      ) +
      '</div><h2>כַּמָּה חֲצָאֵי טוֹן בֵּין הַתָּוִים?</h2><p role="status">נַגְּנִי אֶת שְׁנֵי הַתָּוִים עַל הַפְּסַנְתֵּר.</p><div class="entry" dir="ltr"><output>?</output>' +
      btn('ok', '✓', 'check', 'בִּדְקִי') +
      '</div><div class="nums" dir="ltr">' +
      each(10, (i) => btn(i, i)) +
      btn('del', '⌫', '', 'מִחֲקִי') +
      '</div></section>',
  )
  document
    .querySelectorAll('.black')
    .forEach(
      (k) =>
        (k.style.left =
          notes.findIndex((v) => v > +k.dataset.k.slice(4)) * 12.5 + '%'),
    )
}
function play(k) {
  const [m, n] = pair.map((v) => notes[v]),
    msg = $('.song p')
  if (k.startsWith('note')) {
    phraseID++
    const pressed = +k.slice(4)
    piano(pressed)
    msg.textContent =
      pressed === m
        ? 'זֶה הַתָּו הָרִאשׁוֹן!'
        : pressed === n
          ? 'זֶה הַתָּו הַשֵּׁנִי!'
          : pressed > Math.min(m, n) && pressed < Math.max(m, n)
            ? 'אַתְּ בֵּין שְׁנֵי הַתָּוִים.'
            : 'נַסִּי לְנַגֵּן אֶת הַתָּו הַכָּחֹל.'
    return
  }
  if (k === 'listen') {
    const id = ++phraseID
    piano(m)
    setTimeout(() => {
      if (id === phraseID && scene === 'music') piano(n)
    }, 630)
    return
  }
  if (k === 'hint') {
    hints++
    msg.textContent = 'כָּל מַעֲבָר לַקְּלִיד הַסָּמוּךְ הוּא חֲצִי טוֹן. גַּם הַשְּׁחוֹרִים נֶחְשָׁבִים!'
    if (hints >= 2)
      for (let i = Math.min(m, n); i <= Math.max(m, n); i++)
        $('[data-k=note' + i + ']').classList.add('marked')
    return
  }
  if (k === 'del') guess = guess.slice(0, -1)
  else if (/^\d$/.test(k) && guess.length < 2) guess += k
  else if (k === 'ok') {
    if (guess && +guess === Math.abs(m - n)) {
      busy = true
      state.music = (state.music || 0) + 1
      save()
      msg.textContent =
        'בְּדִיּוּק! ' + guess + ' חֲצָאֵי טוֹן = ' + +guess / 2 + ' טוֹנִים.'
      if (+guess === 1) msg.textContent = 'בְּדִיּוּק! זֶה חֲצִי טוֹן.'
      if (+guess === 2) msg.textContent = 'בְּדִיּוּק! שְׁנֵי חֲצָאֵי טוֹן הֵם טוֹן אֶחָד.'
      play('listen')
      setTimeout(() => {
        busy = false
        if (state.music % 10 === 0) {
          state.coins += 10
          save()
          map()
        } else music()
      }, 1700)
      return
    }
    guess = ''
    hints = 1
    play('hint')
  }
  $('output').textContent = guess || '?'
}
function act(k) {
  if (busy) return
  if (k === 'home') {
    phraseID++
    return home()
  }
  if (k === 'mute') {
    state.mute = !state.mute
    save()
    home()
    sound(660)
    return
  }
  if (k === 'map') return map()
  if (k === 'gear') return gear()
  if (k === 'music') return music()
  if (k === 'extra') {
    extra = true
    return puzzle()
  }
  if (k.startsWith('paint')) {
    state.board = +k.slice(5)
    save()
    sound(659, 880)
    return gear()
  }
  if (k === 'surf' || k === 'ride') {
    sound(523, 659, 784)
    return ride(k === 'surf' || !!state.done[5])
  }
  if (k === 'end') return end()
  if (k === 'next' || k.startsWith('go')) {
    l = k === 'next' ? l + 1 : +k.slice(2)
    view(
      'chapter',
      top(chapter()[0]) +
        '<div class="card hello">' +
        fox() +
        '<p>' +
        chapter()[1] +
        '</p>' +
        btn('enter', 'קָדִימָה!', 'primary') +
        '</div>',
    )
    return
  }
  if (k === 'enter') return ride()
  if (scene === 'ride') {
    if (k === 'target') {
      auto = true
      sound(392)
    }
    if (k === 'up') launch()
    return
  }
  if (scene === 'music') return play(k)
  if (scene === 'puzzle') solve(k)
}
app.onclick = (e) => {
  const b = e.target.closest('button')
  if (b) act(b.dataset.k)
  else if (e.target.closest('.fox')) {
    const f = e.target.closest('.fox')
    f.classList.add('happy')
    sound(740, 988)
    setTimeout(() => f.classList.remove('happy'), 950)
  }
}
app.onpointerdown = (e) => {
  const b = e.target.closest('button')
  if (!b) return
  if (['left', 'right'].includes(b.dataset.k)) {
    b.setPointerCapture(e.pointerId)
    held = b.dataset.k === 'left' ? -1 : 1
    auto = false
  }
}
app.onpointerup = app.onpointercancel = () => {
  held = 0
}
window.onblur = () => {
  held = 0
  auto = false
}
app.onpointermove = (e) =>
  app.style.setProperty('--turn', (e.clientX / innerWidth - 0.5) * 14 + 'deg')
window.onkeydown = (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || busy) return
  if (
    scene === 'ride' &&
    ['ArrowRight', 'ArrowLeft', 'ArrowUp', ' '].includes(e.key)
  ) {
    e.preventDefault()
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      held = e.key === 'ArrowLeft' ? -1 : 1
      auto = false
    } else if (!e.repeat) launch()
    return
  }
  if (e.repeat) return
  if (e.key === 'Escape') return home()
  if (e.key === 'Enter' && scene === 'home') return act('ride')
  if (scene === 'music' || scene === 'puzzle') {
    const k =
      { Enter: 'ok', Backspace: 'del', '+': 'plus', '-': 'minus' }[e.key] ||
      e.key
    if (/^(ok|del|plus|minus|\d)$/.test(k)) {
      e.preventDefault()
      act(k)
    }
  }
}
window.onkeyup = (e) => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') held = 0
}
home()
