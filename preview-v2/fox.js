// Articulated guide. All motion is local to the pose, independent of game collisions.
export function fox() {
  return `<svg class="fox" viewBox="0 0 200 205" aria-hidden="true">
<defs>
<linearGradient id="fur" x2=".3" y2="1"><stop stop-color="#ffb436"/><stop offset="1" stop-color="#f05822"/></linearGradient>
<linearGradient id="mint" x2=".2" y2="1"><stop stop-color="#64ffdf"/><stop offset="1" stop-color="#00adba"/></linearGradient>
</defs>
<ellipse cx="101" cy="191" rx="83" ry="10" fill="#482747" opacity=".24"/>
<g stroke="#502340" stroke-linejoin="round" stroke-linecap="round" stroke-width="4">
<g class="tail"><path fill="url(#fur)" d="M95 162Q28 186 14 88Q59 89 95 162"/><path fill="#fff6d7" d="M14 88Q40 87 60 110L43 109L47 121L29 117L25 129Q15 111 14 88"/></g>
<g class="deck"><circle cx="56" cy="184" r="9" fill="#f35072"/><circle cx="153" cy="184" r="9" fill="#f35072"/><path fill="var(--board,#16dfc8)" d="M14 162Q23 170 41 170H170L192 160Q190 180 158 180H45Q18 180 14 162Z"/></g>
<path d="M88 140L76 160M115 141L136 159" stroke-width="15"/>
<path fill="white" d="M64 156q24-6 27 12H57q-2-11 7-12M123 167q1-19 23-10l9 10Z"/>
<g class="torso">
<path fill="url(#mint)" d="M86 93L70 141Q103 153 133 141L119 87Z"/>
<path d="M98 116l4 14 11-16" fill="#ffcd37" stroke-width="3"/>
<path d="M79 110Q64 140 49 131Q40 123 54 121L70 105" fill="#e76527"/>
<g class="paw"><path d="M124 107Q150 138 157 114Q154 106 143 111L133 99" fill="#ff852b"/></g>
<g class="head">
<path fill="#ee6727" d="M57 62Q37 -3 56 9L97 38M131 31L158 7Q175 -4 161 62"/>
<path fill="#763254" stroke="none" d="M60 45L55 21L82 40M143 36L158 19L155 46"/>
<path fill="url(#fur)" d="M52 63Q63 24 112 24Q154 20 167 67L180 79L169 80L178 89Q153 116 108 113Q61 114 37 89L49 82L37 79Z"/>
<path fill="#fff6dd" stroke="none" d="M47 89Q68 61 109 89Q148 62 172 87Q151 111 107 111Q67 110 47 89"/>
<g class="eyes" fill="#281933" stroke="none">
${[84, 140].map((x) => `<g transform="translate(${x} 73)"><ellipse rx="10" ry="14"/><circle r="4" fill="white" cx="2" cy="-6"/><circle r="2" fill="#89e8ff" cx="-3" cy="6"/></g>`).join('')}
</g><path class="smile" d="M74 75q9-14 19 0M131 75q9-14 19 0" fill="none"/>
<path fill="#42213a" d="M105 85Q113 82 119 85Q112 95 105 85"/>
<path fill="#ff7090" d="M101 93Q112 100 123 93Q115 114 101 93" stroke-width="2.5"/>
<path d="M64 87h9M150 87h9" stroke="#ff9572" stroke-width="6"/>
<g class="hat" transform="rotate(-9 100 30)"><path fill="url(#mint)" d="M64 42Q66 6 107 7Q143 6 151 44Q110 29 64 42"/><path fill="#15839d" d="M64 36Q15 29 37 44Q62 52 96 37Z"/><path fill="#ffef71" stroke-width="2" d="M110 17h13l-7 7h6l-14 10 4-8h-6Z"/></g>
</g></g></g></svg>`
}
