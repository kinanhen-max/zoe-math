/**
 * Copy live v85's bundle into the preview and apply only the music-world hooks.
 * The live file assets/index-Zoe85m.js is never written.
 */
import fs from "fs";
import path from "path";

const root = path.resolve(import.meta.dirname, "..");
const source = fs.readFileSync(path.join(root, "assets/index-Zoe85m.js"), "utf8");
let next = source;

function swap(from, to, label) {
  const count = next.split(from).length - 1;
  if (count !== 1) throw new Error(`${label} matched ${count} times`);
  next = next.replace(from, to);
}

swap(
  'const Bs=["surf","party","pets","market","station","ramp","castle","bakery"]',
  'const Bs=["surf","party","pets","market","station","ramp","castle","bakery","music"]',
  "Bs",
);

swap(
  'treasure:"פְּרוּסַת עוּגָה"}},s1=',
  'treasure:"פְּרוּסַת עוּגָה"},music:{id:"music",name:"עוֹלַם הַמַּנְגִּינוֹת",skill:"טוֹנִים וַחֲצָאֵי טוֹנִים",theme:"theme-music",blurb:"קְפִיצוֹת, טוֹנִים וּמַנְגִּינוֹת עִם אַבָּא!",treasure:"הַתָּו הַזָּהָב"}},s1=',
  "registry",
);

swap(
  "worlds:Object.fromEntries(on.map(a=>[a,Sl()]))",
  'worlds:Object.fromEntries(on.map(a=>[a,a==="music"?{...Sl(),level:1,stars:0,questionIndex:0}:Sl()]))',
  "Ds",
);

swap(
  "for(const ye of on){const fe=J[ye];fe&&(V[ye]={level:Am(fe.level),step:ec(fe.step)?fe.step:0,cleanStreak:$e(fe.cleanStreak),recentMistakes:$e(fe.recentMistakes),visualSupport:fe.visualSupport===!0,smallNumbers:fe.smallNumbers===!0,lessonsSeen:Array.isArray(fe.lessonsSeen)?fe.lessonsSeen.filter(ge=>typeof ge==\"string\"):[],sessionsCompleted:$e(fe.sessionsCompleted)})}",
  'for(const ye of on){const fe=J[ye];fe&&(V[ye]=ye==="music"?{level:typeof fe.level=="number"&&Io(fe.level)?fe.level:1,step:ec(fe.step)?fe.step:0,cleanStreak:$e(fe.cleanStreak),recentMistakes:$e(fe.recentMistakes),visualSupport:fe.visualSupport===!0,smallNumbers:fe.smallNumbers===!0,lessonsSeen:Array.isArray(fe.lessonsSeen)?fe.lessonsSeen.filter(ge=>typeof ge=="string"):[],sessionsCompleted:$e(fe.sessionsCompleted),stars:$e(fe.stars),questionIndex:$e(fe.questionIndex),mastered:fe.mastered===!0}:{level:Am(fe.level),step:ec(fe.step)?fe.step:0,cleanStreak:$e(fe.cleanStreak),recentMistakes:$e(fe.recentMistakes),visualSupport:fe.visualSupport===!0,smallNumbers:fe.smallNumbers===!0,lessonsSeen:Array.isArray(fe.lessonsSeen)?fe.lessonsSeen.filter(ge=>typeof ge=="string"):[],sessionsCompleted:$e(fe.sessionsCompleted)})}',
  "Tg",
);

swap(
  "y[P]={...H??Y,...ce??{},level:Math.max((H==null?void 0:H.level)??1,(Y==null?void 0:Y.level)??1)}",
  'y[P]=P==="music"?{...H??Y,...ce??{},level:Math.max((H==null?void 0:H.level)??1,(Y==null?void 0:Y.level)??1),stars:Math.max((H==null?void 0:H.stars)??0,(Y==null?void 0:Y.stars)??0),lessonsSeen:[...new Set([...(H==null?void 0:H.lessonsSeen)??[],...(Y==null?void 0:Y.lessonsSeen)??[]].filter(ge=>typeof ge=="string"))],sessionsCompleted:Math.max((H==null?void 0:H.sessionsCompleted)??0,(Y==null?void 0:Y.sessionsCompleted)??0),questionIndex:Math.max((H==null?void 0:H.questionIndex)??0,(Y==null?void 0:Y.questionIndex)??0)}:{...H??Y,...ce??{},level:Math.max((H==null?void 0:H.level)??1,(Y==null?void 0:Y.level)??1)}',
  "Wg",
);

swap(
  'const y=Nl(g.id)&&!r1(g.id,i)&&new URLSearchParams(window.location.search).get("test")!=="1"',
  'const y=g.id!=="music"&&Nl(g.id)&&!r1(g.id,i)&&new URLSearchParams(window.location.search).get("test")!=="1"',
  "music unlock",
);

swap(
  'onOpen:C=>C==="snow"?S("home"):da(C)',
  'onOpen:C=>C==="music"?(window.__openMusic&&window.__openMusic()):C==="snow"?S("home"):da(C)',
  "onOpen",
);

swap(
  'async function I(C){Le.current=C,Ve(C);try{localStorage.setItem("zoe-player",C)}catch{}if(!u){if(C==="guest"){h(ii(localStorage,Zo)),y.current=ii(localStorage,Zo),G("off");return}',
  'async function I(C){Le.current=C,Ve(C);try{localStorage.setItem("zoe-player",C)}catch{}if(C==="guest"||u){const B=ii(localStorage,C==="guest"?Zo:un);h(B),y.current=B,G("off");return}if(!u){if(C==="guest"){h(ii(localStorage,Zo)),y.current=ii(localStorage,Zo),G("off");return}',
  "player load",
);

swap(
  'return o.jsxs("div",{className:"app-shell"',
  'window.__zoeApplySave=B=>{const n=typeof B==="function"?B(y.current):B;y.current=n,h(n)};return o.jsxs("div",{className:"app-shell"',
  "apply save",
);

swap(
  'style:{backgroundImage:`url("/zoe-math/art/thumb/${Lm[g.id]??"world-snow.webp"}")`}',
  'style:{backgroundImage:`url("${g.id==="music"?"/zoe-math/preview-music-v1/art/world-music.webp":"/zoe-math/art/thumb/"+(Lm[g.id]??"world-snow.webp")}")`}',
  "thumb",
);

swap(
  'if("serviceWorker"in navigator){if(g=await bb(async()=>{const{Workbox:A}=await import("./workbox-window.prod.es5-BBnX5xw4.js")',
  'if(false){if(g=await bb(async()=>{const{Workbox:A}=await import("./workbox-window.prod.es5-BBnX5xw4.js")',
  "workbox",
);

swap(
  'if("serviceWorker"in navigator){let a=!1;navigator.serviceWorker.addEventListener("controllerchange"',
  'if(false){let a=!1;navigator.serviceWorker.addEventListener("controllerchange"',
  "controllerchange",
);

const out = path.join(root, "preview-music-v1/assets/index-PreviewShell.js");
fs.writeFileSync(out, next);
console.log("wrote", out, "bytes", next.length, "delta", next.length - source.length);
