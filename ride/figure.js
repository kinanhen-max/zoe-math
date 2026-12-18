export const items = [
  ['top', 'יַם', 'חֻלְצַת יָם', 0, '#13d5cd'],
  ['top', 'וֶרֶד', 'חֻלְצַת וֶרֶד', 5, '#ff528e'],
  ['top', 'לִילָךְ', 'חֻלְצַת לִילָךְ', 10, '#b994ff'],
  ['top', 'שֶׁמֶשׁ', 'חֻלְצַת שֶׁמֶשׁ', 15, '#ffd040'],
  ['head', 'פֶּרַח', 'פֶּרַח', 0],
  ['head', 'סֶרֶט', 'סֶרֶט', 5],
  ['head', 'כֶּתֶר', 'כֶּתֶר', 20],
  ['face', 'מִשְׁקָפַיִם', 'מִשְׁקְפֵי שֶׁמֶשׁ', 10],
  ['board', 'גַּלְשַׁן שֶׁמֶשׁ', 'גַּלְשַׁן שֶׁמֶשׁ', 0, '#fff3ba'],
  ['board', 'מֶנְטָה', 'גַּלְשַׁן מֶנְטָה', 10, '#62ffc3'],
  ['board', 'גָּלַקְסְיָה', 'גַּלְשַׁן גָּלַקְסְיָה', 20, '#9684ff'],
  ['hair','קוּקוּ','קוּקוּ',0],
  ['hair','גֻּלְגֻּלִים','גֻּלְגֻּלִים',3],
  ['hair','צַמָּה','צַמָּה',4],
  ['board','סְקֵייטְבּוֹרְד','סְקֵייטְבּוֹרְד',6,'#ff6487'],
  ['board','גַּלְגִּלִּיּוֹת','גַּלְגִּלִּיּוֹת',8,'#8b76ff'],
  ['board','תּוּת','גַּלְגִּלִּיּוֹת תּוּת',24,'#ff396e'],
  ['board','לָגוּנָה','גַּלְגִּלִּיּוֹת לָגוּנָה',28,'#00d4bf'],
  ['board','זָהָב','גַּלְגִּלִּיּוֹת זָהָב',36,'#ffb000'],
  ['board','לַיְלָה','גַּלְגִּלִּיּוֹת לַיְלָה',42,'#333872'],
  ['pet','גּוּר','גּוּר כְּלָבִים',12],
  ['pet','חֲתַלְתּוּל','חֲתַלְתּוּל',15],
  ['pet','אַרְנָבוֹן','אַרְנָבוֹן',22],
  ['board','חַד־קֶרֶן','חַד־קֶרֶן',90,'#ffedff'],
]
for(const item of items.slice(0,16))item[3]*=2
export function petArt(n){
  if(n===20||n===21)return '<img class="petArt" src="pics/'+(n===20?'obj-puppy':'obj-kitten')+'.webp" alt="'+items[n][1]+'">'
  if(n!==22)return ''
  return '<svg class="petArt" viewBox="0 0 100 100" role="img" aria-label="אַרְנָבוֹן"><g fill="#fff4ef" stroke="#8a4971" stroke-width="3"><ellipse cx="33" cy="35" rx="12" ry="32" transform="rotate(-14 33 35)"/><ellipse cx="67" cy="35" rx="12" ry="32" transform="rotate(14 67 35)"/><ellipse fill="#ffa1bb" stroke="none" cx="31" cy="31" rx="6" ry="20"/><ellipse fill="#ffa1bb" stroke="none" cx="69" cy="31" rx="6" ry="20"/><ellipse cx="50" cy="66" rx="38" ry="30"/></g><circle cx="34" cy="62" r="6" fill="#49204b"/><circle cx="66" cy="62" r="6" fill="#49204b"/><path d="M44 69h12l-6 6Z" fill="#ff7392"/><path d="M40 76q5 7 10 0q5 7 10 0" fill="none" stroke="#532244" stroke-width="2"/></svg>'
}
export const defaultLook = () => ({top:0,head:4,board:8,hair:11,wheels:{14:0,15:1,16:2,17:4,18:3,19:7}})
export const actor = (pose='stand') =>
  '<canvas class="zoe" width="480" height="480" data-pose="'+pose+'" role="img" aria-label="זוֹאִי"></canvas>'

// Each ride keeps its own colour pairing.
export const palettes=[
 ['שְׁקִיעָה','#ff476c','#ffb32c'],
 ['לָגוּנָה','#12e6d5','#925aff'],
 ['סֻכָּרִיָּה','#fa64bf','#66d6ff'],
 ['לַיְלָה','#8071ff','#f5e44f'],
 ['יָם','#19c6ff','#19c6ff'],
 ['וֶרֶד','#ff6393','#ff6393'],
 ['תּוּת וְשַׁמֶּנֶת','#ff215a','#fff5ec'],['בָּרָק','#a7ff14','#2ff6ff'],
 ['סָגֹל','#be45ff','#723cfd'],['אֵשׁ','#ff412c','#ffd635'],
 ['מֶנְטָה','#18db9b','#9affd8'],['פְּנִינָה','#ffffff','#a4c4ff']
]
export const coinArt='<img class="token" alt="מַטְבְּעוֹת" src="../preview-v2/art/obj-coin-hud.webp">'
export function thumbnail(i,look){
 const [slot,,,cost,color]=items[i]
 const [,left,right]=palettes[look.wheels[i]??0]
 const shape=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>'
 const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
 const wheel=(x,c)=>dot(x,54,10,c)+dot(x,54,4,'#fff8e7')
 const gleam=d=>'<path d="'+d+'" stroke="#fff" stroke-opacity=".8" fill="none"/>'
 const gold='#ffc537',rose='#ff4679',hair='#843a50',cream='#fff5df'
 let art=''
 if(slot==='pet')return petArt(i)
 if(i===23){
   art=shape('M28 62Q4 27 56 18L77 6L73 28L96 46Q88 65 68 54L54 65Z','#ffedff')+shape('M31 58Q0 21 58 14L41 30L50 31Z','#ed62ae')+shape('M69 27L94 3L80 34Z',gold)+dot(65,37,5,hair)
 }else if(slot==='board'&&i<14){
   art=shape('M5 38Q42 -4 107 30Q65 77 5 38Z',color)+shape('M5 38Q56 46 107 30Q65 77 5 38Z',rose)+gleam('M30 28Q55 18 79 25')
 }else if(i===14){
   art=wheel(29,left)+wheel(83,right)+shape('M5 22Q16 31 27 31H85Q96 31 107 22Q109 43 86 43H26Q3 43 5 22Z',color)+gleam('M23 36H84')
 }else if(i>=15&&i<=19){
   art=wheel(38,left)+wheel(74,right)+shape('M23 7H55L59 24Q96 25 90 44H23Z',color)+shape('M23 7H55V16H23Z',cream)+gleam('M46 24L57 22M49 31L60 28')
 }else if(slot==='top'){
   art=shape('M25 13L43 6Q56 22 69 6L87 13L99 32L81 41L77 34V63H35V34L31 41L13 32Z',color)+dot(56,36,10,cream)+dot(56,36,5,gold)+gleam('M40 56H72')
 }else if(i===4){
   for(let j=0;j<5;j++)art+=dot(56+17*Math.sin(j*1.257),36-17*Math.cos(j*1.257),14,cream)
   art+=dot(56,36,12,gold)
 }else if(i===5){
   art=shape('M55 30Q9 -7 16 31L20 55Q25 65 55 42Q88 65 92 55L96 31Q103 -7 55 30Z',rose)+dot(56,35,11,gold)
 }else if(i===6){
   art=shape('M24 56L13 14L39 31L56 5L73 31L99 14L88 56Z',gold)+dot(56,38,8,rose)+gleam('M31 48H41M71 48H81')
 }else if(i===7){
   art='<g stroke="#ffd666">'+shape('M8 22H48Q49 58 28 55Q8 55 8 22ZM64 22H104Q104 55 84 55Q63 58 64 22ZM48 27Q56 20 64 27','#312657')+'</g>'+gleam('M18 38L26 30M74 38L82 30')
 }else{
   if(i===11)art=shape('M63 24Q37 -10 23 19Q17 43 7 41Q29 61 43 28Z',hair)+dot(46,20,7,rose)
   if(i===12)art=dot(31,19,15,hair)+dot(81,19,15,hair)
   if(i===13)for(let j=0;j<5;j++)art+=dot(79+j%2*6,21+j*9,10-j,hair)
   art+=dot(56,36,26,hair)+shape('M36 39Q55 37 60 26Q67 36 76 37Q76 60 56 60Q36 60 36 39Z','#ffbf88')+dot(48,45,2,'#371939')+dot(64,45,2,'#371939')+gleam('M43 20Q52 14 61 17')
 }
 return '<svg class="product" aria-hidden="true" viewBox="0 0 112 70" stroke="#301c46" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">'+art+'</svg>'
}
