import {
  stages,
  lesson,
  focus,
  path,
  outline,
  svg,
  txt,
  line,
  dot,
  range,
  balls,
} from './lessons.js'
import { clef } from '../preview-v2/clef.js'
const $ = (s) => document.querySelector(s),
  html = (s, t) => ($(s).innerHTML = t),
  say = (t) => ($('#coach').textContent = t)
const btn = (i, t, c = '') =>
  '<button data-i="' + i + '" class="' + c + '">' + t + '</button>'
const order = [6, 0, 1, 2, 3, 4, 5],
  stage = () => Math.floor(id / 5),
  info = () => stages[stage()]
let continueId = null,
  id = 30,
  H = 0,
  seq,
  j,
  t,
  z,
  data,
  hints,
  won,
  helped,
  variant,
  muted = false,
  visits = {},
  results = {},
  review = [],
  revisiting = false
const key = () => H + '-' + id
const audio = range(13).map(
  (n) => new Audio('../preview-v2/piano/' + (60 + n) + '.mp3'),
)
function play(n) {
  if (!muted) {
    let a = audio[n]
    a.currentTime = 0
    a.play().catch(() => {})
  }
}
fetch('rider.svg')
  .then((r) => r.text())
  .then((s) => html('#rider', s))
$('#sound').onclick = () => {
  muted = !muted
  html('#sound', muted ? '×' : '♫')
  play(7)
}
const complete = (s) => range(5).every((i) => results[H + '-' + (5 * s + i)])
function start(n, hard = H, retry = false) {
  if (!retry) continueId = null
  id = n
  H = hard
  revisiting = retry
  variant = visits[key()] || 0
  visits[key()] = variant + 1
  seq = id >= 30 ? focus(id, H, variant) : lesson(id, H, variant)
  helped = false
  data = {}
  j = 0
  step()
}
function step() {
  won = false
  hints = 0
  t = seq[j]
  z = []
  if (t.type === 'rows') z = [1, 1]
  if (t.type === 'chart') z = [0, 0, 0, 0]
  if (t.type === 'place') z = [0, 0, 0]
  if (t.type === 'trade') z = String(t.x).split('').map(Number)
  $('section').classList.remove('win')
  html(
    'nav',
    order
      .map((s, i) =>
        btn(s, i + 1, s === stage() ? 'on' : complete(s) ? 'done' : ''),
      )
      .join(''),
  )
  html('#level', (H ? 'אֶתְגָּר' : 'מַסָּע') + ' · ' + (order.indexOf(stage()) + 1))
  html(
    '#dots',
    range(5)
      .map((i) =>
        results[H + '-' + (stage() * 5 + i)] ? '★' : i === id % 5 ? '◆' : '☆',
      )
      .join(' '),
  )
  html(
    '#scene',
    '<small dir="ltr">✦　' +
      (order.indexOf(stage()) + 1) +
      ' / 7　✦</small>' +
      info()[0],
  )
  html(
    '#story',
    id === 32 ? 'הָרַקְדָנִיּוֹת הִגִּיעוּ! חַלְּקִי לָהֶן צְמִידִים זוֹהֲרִים לַמּוֹפָע.' : info()[1],
  )
  document.body.dataset.stage = stage()
  $('#rider').style.left = -3 + (id % 5) * 3 + j * 1.5 + '%'
  html('h1', t.q)
  $('#hint').hidden = false
  $('#go').hidden = t.type === 'plan'
  html('#go', t.launch ? 'גַּלְשִׁי ←' : 'בִּדְקִי ✦')
  say(
    t.type === 'plan'
      ? 'כָּל דֶּרֶךְ אֶפְשָׁרִית. בַּחֲרִי מַה שֶּׁנּוֹחַ לָךְ.'
      : t.type === 'fix'
        ? 'בַּחֲרִי סִימָן וְהַקְלִידִי כַּמָּה.'
        : t.type === 'place'
          ? 'לַחֲצִי עַל הַכַּפְתּוֹרִים כְּדֵי לִבְנוֹת מִסְפָּר.'
          : t.type
            ? ''
            : 'הַקְלִידִי מִסְפָּר וְלַחֲצִי עַל Enter.',
  )
  draw()
}
function blocks(v, sub) {
  return (
    '<div class="line">' +
    v
      .map(
        (n, i) =>
          '<div class="col"><small>' +
          ['מֵאוֹת', 'עֲשָׂרוֹת', 'יְחִידוֹת'][i] +
          '</small><div class="pile">' +
          range(n)
            .map(() => '<i class="b' + i + '"></i>')
            .join('') +
          '</div>' +
          n +
          (sub ? ' − ' + String(sub).padStart(3, '0')[i] : '') +
          '</div>',
      )
      .join('') +
    '</div>'
  )
}
const input = (i) =>
  '<input inputmode="numeric" autocomplete="off" aria-label="' +
  (i + 1) +
  '" maxlength="4" value="' +
  (z[i] ?? '') +
  '">'
const sum = () => z.reduce((a, b) => a + b, 0)
function bridge() {
  let { x, y } = seq[0],
    n = Math.ceil(y / 10) * 10
  const correction = j > 1
  return svg(
    line(40, 88, 460, 88) +
      [55, 167, 445]
        .map(
          (u, i) =>
            dot(u, 88, 7, i === 1 ? '#ffce5a' : '#4df7e2') +
            txt(u, 124, [correction ? x - n : '?', '?', x][i]),
        )
        .join('') +
      '<path class="arc" d="M445 75 Q250 -44 55 75 l14 -2 m-14 2 l5 -14" fill="none" stroke="#7efbea" stroke-width="4"/>' +
      txt(250, 14, '− ' + n) +
      (correction
        ? '<path class="arc" d="M55 79 Q104 23 167 79 l-10 -1 m10 1 l-5 -10" fill="none" stroke="#ffce5a" stroke-width="4"/>' +
          txt(108, 40, j === 2 ? '?' : '+' + (n - y), '#ffce5a')
        : ''),
  )
}
function draw() {
  let m = typeof t.m === 'function' ? t.m(hints === 2) : t.m,
    c = '',
    reset = btn(-1, '↶'),
    kind = t.type
  if (data.route === 'round') m += bridge()
  if (t.model) m += blocks(data.blocks, t.y ?? seq[0].y)
  switch (kind) {
    case 'plan': {
      let n = Math.ceil(t.y / 10) * 10
      let card = (k, l, eq) =>
        btn(k, l + '<bdi dir="ltr">' + eq + '</bdi>', 'plan')
      m +=
        '<div class="line">' +
        card('round', 'אֲעַגֵּל', t.x + ' − ' + n) +
        card('trade', 'אֶפְרֹט', '1 × 10 → 10 × 1') +
        card('split', 'אֲפָרֵק', t.y + ' = ' + (n - 10) + ' + ' + (t.y % 10)) +
        '</div>'
      break
    }
    case 'place':
    case 'trade':
      m += blocks(z)
      c =
        (kind === 'trade'
          ? btn(0, 'פִּרְטִי מֵאָה') + btn(1, 'פִּרְטִי עֲשָׂרָה')
          : [100, 10, 1].map((n, i) => btn(i, '+' + n)).join('')) + reset
      break
    case 'share':
      m +=
        '<small dir="rtl">נִשְׁאֲרוּ ' +
        (t.a - sum() * t.k) +
        '</small>' +
        balls(t.k, sum())
      c = [1, 2, 5].map((i) => btn(i, '+' + i + ' לְכָל אַחַת')).join('') + reset
      break
    case 'rows':
      m = balls(...z)
      c = btn(0, '+ שׁוּרָה') + btn(1, '+ עַמּוּדָה') + reset
      break
    case 'words':
    case 'pair':
    case 'digits':
      m +=
        '<div class="line" dir="' +
        (kind === 'words' ? 'rtl' : 'ltr') +
        '">' +
        t.values
          .map((n, i) => btn(i, n, z.includes(n) ? 'on' : ''))
          .join(kind === 'pair' ? ' + ' : '') +
        '</div>'
      if (kind === 'digits')
        m +=
          '<small>' +
          z.join('') +
          '　' +
          (data.ns || []).join(' · ') +
          '</small>'
      if (kind === 'words') m += '<small dir="rtl">' + z.join(' ') + '</small>'
      c = reset
      break
    case 'axis':
      m =
        data.ns[Math.min(z.length, 2)] * t.scale +
        svg(
          line(30, 72, 470, 72) +
            range(11)
              .map(
                (i) =>
                  line(30 + i * 44, 58, 30 + i * 44, 86) +
                  txt(30 + i * 44, 113, i * 10 * t.scale, 'white', 16),
              )
              .join('') +
            z.map((n) => dot(30 + 4.4 * n, 72, 10)).join('') +
            '<rect width="500" height="150" fill="transparent" class="tap" data-i="axis"/>',
        )
      c = reset
      break
    case 'coins':
      m +=
        '<small>' +
        ([10, 5, 2, 1]
          .filter((n) => z.includes(n))
          .map((n) => z.filter((i) => i === n).length + ' × ' + n)
          .join(' + ') || '…') +
        '</small>'
      c = [10, 5, 2, 1].map((n) => btn(n, n, 'coin')).join('') + reset
      break
    case 'chart':
      m =
        '<div class="chart">' +
        t.a
          .map(
            (n, i) =>
              '<button data-i="' +
              i +
              '">' +
              ['גְּלִישָׁה', 'רִקּוּד', 'פְּסַנְתֵּר', 'שִׁירָה'][i] +
              ' ' +
              n +
              '<span class="graph"><i class="bar" style="height:' +
              (12 * z[i]) / t.scale +
              'px"></i></span>' +
              z[i] +
              '</button>',
          )
          .join('') +
        '</div><small dir="rtl">כָּל מִשְׁבֶּצֶת = ' +
        t.scale +
        '</small>'
      c = reset
      break
    case 'edge':
      m = outline(t.cells, t.edges, z)
      c = reset
      break
    case 'poly':
      m = svg(
        '<polyline points="' +
          z.map(pt).join(' ') +
          '" stroke="#ffd45d" stroke-width="4" fill="none"/>' +
          range(28)
            .map(
              (i) =>
                '<g class="tap" data-i="' +
                i +
                '">' +
                dot(...pt(i), 17, 'transparent') +
                dot(
                  ...pt(i),
                  z.includes(i) ? 9 : 5,
                  z.includes(i) ? 'gold' : '#76f6ec',
                ) +
                '</g>',
            )
            .join(''),
        180,
      )
      c = reset
      break
    case 'piano': {
      const labels = [
        'דּוֹ',
        '',
        'רֶה',
        '',
        'מִי',
        'פָה',
        '',
        'סוֹל',
        '',
        'לָה',
        '',
        'סִי',
        'דּוֹ',
      ]
      let y = 96 - [0, 2, 4, 5, 7, 9, 11, 12].indexOf(t.a0) * 6
      m =
        svg(
          range(5)
            .map((i) => line(85, 36 + i * 12, 415, 36 + i * 12, 'white', 1.4))
            .join('') +
            '<path fill="white" transform="translate(96 80) scale(.055 -.055)" d="' +
            clef +
            '"/>' +
            (y === 96 ? line(225, 96, 275, 96, 'white', 2) : '') +
            line(258, y, 258, y - 39, 'gold') +
            '<ellipse cx="250" cy="' +
            y +
            '" rx="9" ry="6" fill="gold"/>',
          115,
        ) +
        '<div class="notes">' +
        labels
          .map((n, i) =>
            btn(
              i,
              n || '♯',
              (n ? '' : 'black ') + (z.includes(i) ? 'hit' : ''),
            ),
          )
          .join('') +
        '</div>'
      c = btn(13, '♫') + reset
      break
    }
    case 'time':
    case 'factors':
    case 'ineq':
      c =
        input(0) +
        (kind === 'time' ? ':' : kind === 'factors' ? '×' : ' , ') +
        input(1)
      break
    case 'fix':
      c =
        btn(1, '+', data.sign === 1 ? 'on' : '') +
        btn(2, '−', data.sign === 2 ? 'on' : '') +
        input(0)
      break
    default:
      c = input(0)
  }
  html('#model', m)
  html('#controls', c)
  $('input')?.focus({ preventScroll: true })
}
function pt(i) {
  return [70 + (i % 7) * 60, 19 + Math.floor(i / 7) * 47]
}
function validPoly() {
  if (z.length !== t.a + 1 || z.at(-1) !== z[0] || new Set(z).size !== t.a)
    return false
  const cross = ([x, y], [a, b], [u, v]) =>
    (a - x) * (v - y) - (b - y) * (u - x)
  let p = z.map(pt)
  for (let i = 0; i < t.a; i++) {
    let a = p[i],
      b = p[i + 1]
    if (!cross(a, b, p[(i + 2) % t.a])) return false
    for (let k = i + 2; k < t.a; k++) {
      if (!i && k === t.a - 1) continue
      let c = p[k],
        d = p[k + 1]
      if (
        Math.max(a[0], b[0]) < Math.min(c[0], d[0]) ||
        Math.max(c[0], d[0]) < Math.min(a[0], b[0]) ||
        Math.max(a[1], b[1]) < Math.min(c[1], d[1]) ||
        Math.max(c[1], d[1]) < Math.min(a[1], b[1])
      )
        continue
      if (
        cross(a, b, c) * cross(a, b, d) <= 0 &&
        cross(c, d, a) * cross(c, d, b) <= 0
      )
        return false
    }
  }
  return true
}
function help(msg) {
  helped = true
  hints = Math.min(2, hints + 1)
  if (t.transfer && hints === 2) {
    seq = [{ ...t, type: 'plan', transfer: false, q: 'בַּחֲרִי דֶּרֶךְ וְנַחֲשֹׁב יַחַד.' }]
    j = 0
    step()
    return
  }
  draw()
  say(msg || (hints === 1 ? t.h : t.g))
}
function action(e) {
  let el = e.target.closest('[data-i]')
  if (!el || won) return
  let k = el.dataset.i,
    i = +k
  if (i === -1) {
    let keep = helped
    let h = hints
    if (t.type === 'digits') data.ns = []
    step()
    helped = keep
    hints = h
    return
  }
  if (t.type !== 'piano') play([0, 2, 4, 7, 9][Math.min(4, z.length)])
  switch (t.type) {
    case 'plan':
      data.route = k
      seq.push(...path(t, k))
      j++
      step()
      return
    case 'trade':
      if (!i && !z[0]) return say('לֹא נִשְׁאֲרוּ מֵאוֹת.')
      if (!z[i]) return help('אֵין עֲשָׂרוֹת. פִּרְטִי מֵאָה וְאָז עֲשָׂרָה.')
      if (z[i + 1] >= 10) return say('כְּבָר פָּרַטְתְּ.')
      z[i]--
      z[i + 1] += 10
      break
    case 'place':
      z[i] = (z[i] + 1) % 10
      break
    case 'share':
      if ((sum() + i) * t.k > t.a)
        return help('אֵין מַסְפִּיק לְכֻלָּן. נַסִּי סְבָב קָטָן יוֹתֵר.')
      z.push(i)
      break
    case 'rows':
      if (z[i] < (i ? 11 : 6)) z[i]++
      break
    case 'pair':
    case 'words':
      if (z.includes(t.values[i])) z.splice(z.indexOf(t.values[i]), 1)
      else if (z.length < 2) z.push(t.values[i])
      break
    case 'digits':
      data.ns ??= []
      if (data.ns.length === 3) return
      if (z.includes(t.values[i])) return say('בַּחֲרִי סִפְרָה שׁוֹנָה.')
      z.push(t.values[i])
      if (z.length === 2) {
        let n = z[0] * 10 + z[1]
        if (data.ns.includes(n)) say('אֶת הַמִּסְפָּר הַזֶּה כְּבָר יָצַרְתְּ.')
        else data.ns.push(n)
        z = []
      }
      break
    case 'axis': {
      let p = el.getBoundingClientRect(),
        n = (((e.clientX - p.left) / p.width) * 500 - 30) / 4.4
      if (z.length < 3) {
        if (Math.abs(n - data.ns[z.length]) > 4)
          return help('חַפְּשִׂי אֶת הָעֲשָׂרָה הַקְּרוֹבָה בַּיָּשָׁר.')
        z.push(data.ns[z.length])
      }
      break
    }
    case 'coins':
      if (sum() + i > t.a) return help('הַמַּטְבֵּעַ הַזֶּה גָּדוֹל מִדַּי.')
      z.push(i)
      break
    case 'chart': {
      let p = el.querySelector('.graph').getBoundingClientRect()
      z[i] =
        Math.max(0, Math.min(10, Math.round((p.bottom - e.clientY) / 12))) *
        t.scale
      break
    }
    case 'poly':
      if (z.length <= t.a) z.push(i)
      break
    case 'edge':
      if (z.includes(i)) z.splice(z.indexOf(i), 1)
      else z.push(i)
      break
    case 'piano':
      if (i === 13) {
        play(t.a0)
        return
      }
      play(i)
      if (z.length === 2) z = []
      z.push(i)
      break
    case 'fix':
      data.sign = i
      break
  }
  draw()
}
function correct() {
  let a = t.a,
    eq = (b) => JSON.stringify(b) === JSON.stringify(a)
  switch (t.type) {
    case 'trade':
      return z.every((n, i) => n >= Number(String(t.y).padStart(3, '0')[i]))
    case 'place':
      return Number(z.join('')) === a
    case 'share':
      return sum() * t.k === a
    case 'pair':
      return z.length === 2 && sum() === a
    case 'rows':
    case 'piano':
    case 'words':
    case 'chart':
      return eq(z)
    case 'time':
      return eq(z.map(Number))
    case 'factors':
      return eq(z.map(Number)) || eq(z.map(Number).reverse())
    case 'axis':
    case 'edge':
      return z.length === a
    case 'digits':
      return data.ns?.length === a
    case 'poly':
      return validPoly()
    case 'fix':
      return data.sign === 1 && +z[0] === a
    case 'coins':
      return (
        sum() === a &&
        (!H ||
          z.length ===
            Math.floor(a / 10) +
              Math.floor((a % 10) / 5) +
              Math.floor((a % 5) / 2) +
              ((a % 5) % 2))
      )
    case 'ineq':
      return (
        +z[0] !== +z[1] && z.every((n) => +n <= t.max && (H ? +n > a : +n < a))
      )
    default:
      return +z[0] === a
  }
}
function check() {
  if (won) return next()
  if (t.type === 'plan') return
  if ([...document.querySelectorAll('input')].some((el) => el.value === ''))
    return say('הַשְׁלִימִי אֶת הַמִּסְפָּרִים.')
  if (!correct()) {
    let msg
    if (t.type === 'trade')
      msg =
        z[1] === 0
          ? 'פִּרְטִי מֵאָה כְּדֵי לְקַבֵּל עֲשָׂרוֹת.'
          : z[2] < t.y % 10
            ? 'חֲסֵרוֹת יְחִידוֹת. פִּרְטִי עֲשָׂרָה.'
            : 'חֲסֵרוֹת עֲשָׂרוֹת. פִּרְטִי מֵאָה.'
    if (t.model) {
      let a = String(t.a).padStart(3, '0'),
        b = String(z[0]).padStart(3, '0'),
        k = [2, 1, 0].find((i) => a[i] !== b[i])
      if (k != null)
        msg =
          'בִּדְקִי אֶת הַ' + ['מֵּאוֹת', 'עֲשָׂרוֹת', 'יְחִידוֹת'][k] + '. עִבְדִי מִיָּמִין לִשְׂמֹאל.'
    }
    if (t.type === 'place')
      msg =
        ['מֵאוֹת', 'עֲשָׂרוֹת', 'יְחִידוֹת'][
          z.findIndex((n, i) => n !== +String(t.a)[i])
        ] + ' — בִּדְקִי שׁוּב אֶת הָעַמּוּדָה.'
    if (t.type === 'coins')
      msg =
        sum() > t.a
          ? 'נָתַתְּ יוֹתֵר מִדַּי. נַסִּי שׁוּב.'
          : sum() === t.a
            ? 'הַסְּכוּם נָכוֹן! נַסִּי פָּחוֹת מַטְבְּעוֹת.'
            : t.h
    if (t.launch && +z[0] === t.a + 1)
      msg = 'נְקֻדַּת הַהַתְחָלָה אֵינָהּ קְפִיצָה. סִפְרִי רַק מִרְוָחִים.'
    if (t.type === 'piano')
      msg = z[0] !== t.a0 ? 'הַקְשִׁיבִי לַתָּו הָרִאשׁוֹן וּמִצְאִי אוֹתוֹ.' : t.g
    if (t.type === 'poly' && z.length > t.a) z = []
    if (t.type === 'fix' && data.sign === 2)
      msg = 'כְּבָר הוֹרַדְתְּ יוֹתֵר מִדַּי. חִשְׁבִי עַל הַכִּוּוּן.'
    if ($('input')) z = []
    hints = 1
    help(msg)
    return
  }
  play([0, 2, 4, 7, 9][id % 5])
  if (t.type === 'trade') data.blocks = z.slice()
  if (j + 1 < seq.length) {
    j++
    step()
    return
  }
  results[key()] = helped ? 1 : 2
  if (helped && !review.includes(id)) review.push(id)
  if (!helped) review = review.filter((n) => n !== id)
  won = true
  $('#hint').hidden = true
  $('section').classList.add('win')
  html(
    '#dots',
    range(5)
      .map((i) => (results[H + '-' + (stage() * 5 + i)] ? '★' : '☆'))
      .join(' '),
  )
  html('h1', complete(stage()) ? 'הִשַּׂגְתְּ ' + info()[2] + '!' : 'יָפֶה, זוֹאִי!')
  if (t.proof) {
    html('#model', t.proof)
    html('#controls', '')
  }
  document.querySelectorAll('article input').forEach((x) => (x.disabled = true))
  say(
    complete(stage())
      ? 'עוֹד חֵלֶק בַּמּוֹפָע שֶׁלָּךְ מוּכָן!'
      : helped
        ? 'מָצָאת דֶּרֶךְ! נְנַסֶּה אוֹתָהּ שׁוּב בַּהֶמְשֵׁךְ.'
        : 'פָּתַרְתְּ בְּעַצְמֵךְ!',
  )
  if (complete(stage()))
    [0, 4, 7, 12].forEach((n, i) => setTimeout(() => play(n), 180 + i * 155))
  html('#go', 'הַמְשִׁיכִי ←')
  $('#go').focus({ preventScroll: true })
}
function next() {
  if (revisiting) {
    if (continueId != null) {
      let dest = continueId
      continueId = null
      return start(dest)
    }
    return map()
  }
  if (id % 5 < 4) return start(id + 1)
  if (review.length) {
    continueId = id === 29 ? null : id === 34 ? 0 : id + 1
    return start(review.shift(), H, true)
  }
  if (id === 29) return map()
  start(id === 34 ? 0 : id + 1)
}
function map() {
  if (!$('dialog').open) browse = H
  let dlg = $('dialog')
  dlg.innerHTML =
    '<h2>הַמַּסְלוּל שֶׁל זוֹאִי</h2>' +
    [0, 1]
      .map((i) => btn('h' + i, i ? 'אֶתְגָּר' : 'מַסָּע', H === i ? 'on' : ''))
      .join('') +
    order
      .map(
        (s) =>
          '<div>' +
          stages[s][0] +
          '<span dir="ltr">' +
          range(5)
            .map((i) => {
              let n = s * 5 + i,
                r = results[H + '-' + n]
              return btn(
                n,
                r === 2 ? '★' : r ? '✦' : i + 1,
                r ? 'done' : n === id ? 'on' : '',
              )
            })
            .join('') +
          '</span></div>',
      )
      .join('') +
    '<small>★ בְּעַצְמִי　✦ עִם עֶזְרָה</small><br>' +
    btn('close', 'חֲזָרָה') +
    btn('again', 'שׁוּב')
  if (!dlg.open) dlg.showModal()
}
let browse = 0
$('#map').onclick = () => {
  browse = H
  map()
}
$('dialog').onclick = (e) => {
  let k = e.target.dataset.i
  if (!k) return
  if (k.startsWith('h')) {
    H = +k[1]
    map()
    return
  }
  $('dialog').close()
  if (k === 'close') {
    H = browse
    return
  }
  if (H !== browse) review = []
  start(k === 'again' ? id : +k)
}
$('dialog').oncancel = () => (H = browse)
$('nav').onclick = (e) => {
  let k = e.target.dataset.i
  if (k !== undefined) start(+k * 5)
}
$('#hint').onclick = () => help()
$('#go').onclick = check
$('article').addEventListener('click', action)
$('article').oninput = (e) => {
  let i = [...document.querySelectorAll('input')].indexOf(e.target)
  if (i >= 0) {
    e.target.value = e.target.value.replace(/\D/g, '')
    z[i] = e.target.value
  }
}
document.onkeydown = (e) => {
  if ($('dialog').open || e.repeat) return
  if (e.key === 'Enter' && !e.target.closest('button:not(#go)')) {
    e.preventDefault()
    check()
  }
  if (e.key === 'ArrowRight' && won) next()
}
start(30)
