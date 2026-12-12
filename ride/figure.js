export const items = [
  ['top', 'יַם', 'חֻלְצַת יָם', 0, '#13d5cd'],
  ['top', 'וֶרֶד', 'חֻלְצַת וֶרֶד', 5, '#ff528e'],
  ['top', 'לִילָךְ', 'חֻלְצַת לִילָךְ', 10, '#b994ff'],
  ['top', 'שֶׁמֶשׁ', 'חֻלְצַת שֶׁמֶשׁ', 15, '#ffd040'],
  ['head', 'פֶּרַח', 'פֶּרַח', 0],
  ['head', 'סֶרֶט', 'סֶרֶט', 5],
  ['head', 'כֶּתֶר', 'כֶּתֶר', 20],
  ['face', 'מִשְׁקָפַיִם', 'מִשְׁקְפֵי שֶׁמֶשׁ', 10],
  ['board', 'אֲלֻמָּה', 'גַּלְשַׁן שֶׁמֶשׁ', 0, '#fff3ba'],
  ['board', 'מֶנְטָה', 'גַּלְשַׁן מֶנְטָה', 10, '#62ffc3'],
  ['board', 'גָּלַקְסְיָה', 'גַּלְשַׁן גָּלַקְסְיָה', 20, '#9684ff'],
]
export function dress(svg, outfit) {
  let s = svg
    .replace('#13d5cd', items[outfit.top][4])
    .replace('#fff3ba', items[outfit.board][4])
  if (outfit.head !== 4) s = s.replace(/<g fill="#fff3b2".*?<\/g>/, '')
  let accessories = ''
  if (outfit.head === 5)
    accessories +=
      '<g fill="#ff437b"><path d="M172 65Q130 14 139 78L170 71Q206 113 211 48Z"/><circle cx="172" cy="67" r="10" fill="#ffe475"/></g>'
  if (outfit.head === 6)
    accessories +=
      '<g transform="rotate(-12 220 25)"><path fill="#ffcf31" d="M176 36L163 -6L196 10L217 -19L236 10L267 -6L259 36Z"/><path stroke="#fff999" d="M182 27H253"/><path fill="#e83170" d="M208 14L217 1L226 14L217 23Z"/></g>'
  if (outfit.face === 7)
    accessories +=
      '<g transform="rotate(-5 242 100)" fill="#291237" fill-opacity=".82" stroke="#ffca44"><path d="M202 89H245Q248 126 220 118Q204 114 202 89M260 89H297Q294 122 274 117Q257 115 260 89M245 95L260 95"/><path d="M210 103L220 94M267 101L274 94" stroke="white" stroke-width="3"/></g>'
  return s.replace('</g></svg>', accessories + '</g></svg>')
}
export function figure(raw, outfit, kind = 'stand') {
  let s = dress(raw, outfit)
  if (kind !== 'surf') {
    s =
      s.slice(0, s.indexOf('<path fill="url(#sea)')) +
      s.slice(s.indexOf('<g id="board"'))
    s =
      s.slice(0, s.indexOf('<path fill="#eb3760"')) +
      s.slice(s.indexOf('<path fill="url(#tan)"'))
    if (kind === 'skate')
      s = s.replace(
        '</g></svg>',
        '<g fill="#ffba26"><circle cx="137" cy="291" r="13"/><circle cx="309" cy="291" r="13"/><path fill="' +
          items[outfit.board][4] +
          '" d="M85 257Q110 274 133 270L322 261Q345 260 363 246Q371 273 328 276L140 287Q90 289 85 257Z"/></g></g></svg>',
      )
    s = s.replace('0 0 440 360', '10 -25 385 344')
  }
  return s
}
