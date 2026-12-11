import { COPY } from "./strings.js";
import { createAudio } from "./audio.js";
import {
  HALF, TONE, UNKNOWN, KEYS, arcKind, arcLabel, explanation, noteRecord,
} from "./theory.js";
import { levelFourPhrases, retryFor, sessionQuestions } from "./generator.js";
import {
  loadSave, mergeSaves, pullCloud, pushCloud, readPlayer, writeSave,
} from "./save.js";

const UI = COPY.ui_strings;
const params = new URLSearchParams(location.search);
const TEST = params.get("test") === "1";
const FAST = params.get("fast") === "1";
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const player = readPlayer(localStorage);
const audio = createAudio();
audio.setMuted(false);

const app = document.querySelector("#music-root");
let save = loadSave(localStorage, player);
audio.setMuted(save.mute === true);

let screen = "map";
let lesson = 0;
let level = 1;
let index = 0;
let questions = [];
let current = null;
let wrongs = 0;
let missed = new Set();
let hint = "";
let praise = "";
let nowTry = false;
let phase = "ask";
let hopText = "";
let sounding = null;
let wrongKey = null;
let silentOn = false;
let cloudTimer = 0;
let rewardArcs = [];
let hotArc = -1;
let built = 0;
let concealLabels = false;

const ORIENT = matchMedia("(orientation: landscape) and (max-height: 480px) and (max-width: 950px)");

function wait(ms) {
  const time = REDUCED ? 0 : FAST ? Math.min(ms, 40) : ms;
  return new Promise((resolve) => window.setTimeout(resolve, time));
}

function gap() {
  return FAST || REDUCED ? 0.05 : 0.5;
}

function persist() {
  writeSave(localStorage, player, save);
  if (player !== "zoe" || TEST) return;
  window.clearTimeout(cloudTimer);
  cloudTimer = window.setTimeout(() => {
    pushCloud(save).catch(() => {});
  }, 2000);
}

function music() {
  return save.worlds.music;
}

function characterSrc() {
  const who = save.character === "fox" || save.character === "cat" ? save.character : "penguin";
  return `../art/char-${who}.webp`;
}

function esc(text) {
  return String(text).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
}

function choiceHtml(text, wrong) {
  const body = /^\d+$/.test(text) ? `<bdi dir="ltr">${text}</bdi>` : esc(text);
  const mark = wrong ? `<span class="x" aria-hidden="true">✕</span>` : "";
  const correct = TEST && current && text === current.correct ? ` data-correct="1"` : "";
  return `<button type="button" class="choice${wrong ? " is-wrong" : ""}" data-choice="${esc(text)}"${correct}>${body}${mark}</button>`;
}

function lessonView(n) {
  if (n === 0) {
    return { arcs: [], lit: [0], play: [noteRecord(0)], chips: null, scaleGuide: null };
  }
  if (n === 1) {
    return {
      arcs: [{ from: 0, to: 1, semitones: 1, kind: "half", label: HALF, dir: 1, stub: false }],
      lit: [0, 1],
      play: [0, 1].map(noteRecord),
      chips: [HALF],
      scaleGuide: null,
    };
  }
  return {
    arcs: [
      { from: 0, to: 1, semitones: 1, kind: "half", label: HALF, dir: 1, stub: false },
      { from: 1, to: 2, semitones: 1, kind: "half", label: HALF, dir: 1, stub: false },
    ],
    lit: [0, 1, 2],
    play: [0, 1, 2].map(noteRecord),
    chips: [HALF, HALF],
    scaleGuide: null,
  };
}

function view() {
  if (screen === "lesson") return lessonView(lesson);
  if (screen === "world-end") return { arcs: rewardArcs, lit: [], play: [], chips: null, scaleGuide: null, chipDir: "up" };
  if (!current) return { arcs: [], lit: [], play: [], chips: null, scaleGuide: null, jumps: null, type: "" };
  if (current.type === "steps") {
    const arcs = [];
    for (let i = 0; i < built; i += 1) {
      const jump = current.jumps[i];
      arcs.push({
        from: current.path[i],
        to: current.path[i + 1],
        semitones: jump,
        kind: arcKind(jump),
        label: arcLabel(jump),
        dir: Math.sign(jump) || 1,
        stub: false,
      });
    }
    return { ...current, arcs, lit: current.path.slice(0, built + 1) };
  }
  return current;
}

function keyState(i) {
  const seen = view();
  const lit = seen.lit || [];
  const names = [];
  if (sounding === i) names.push("is-on");
  if (wrongKey === i) names.push("is-wrong");
  if (phase === "praise" && current && i === current.answerIndex) names.push("is-target");
  else if (lit.includes(i)) {
    if (i === lit[0]) names.push("is-start");
    else if (current && current.type !== "tap" && i === lit[lit.length - 1]) names.push("is-target");
    else names.push("is-path");
  }
  return names.join(" ");
}

function ariaFor(key) {
  const name = key.sol || "קְלִיד";
  return `${name} ${key.i + 1}`;
}

function keyboardHtml() {
  const whites = KEYS.filter((key) => key.white).map((key) => `
    <button type="button" class="white-key ${keyState(key.i)}" data-key="${key.i}" data-testid="white-key" aria-label="${esc(ariaFor(key))}">
      <bdi class="step" dir="ltr">${key.i + 1}</bdi>
      ${key.sol ? `<span class="sol">${key.sol}</span>` : ""}
    </button>`).join("");
  const blacks = KEYS.filter((key) => !key.white).map((key) => `
    <button type="button" class="black-key ${keyState(key.i)}" data-key="${key.i}" data-testid="black-key" aria-label="${esc(ariaFor(key))}" style="left:calc(${key.b} * var(--wk-w) - var(--bk-touch) / 2)">
      <span class="black-visual"></span>
      <bdi class="step" dir="ltr">${key.i + 1}</bdi>
    </button>`).join("");
  const seen = view();
  const chips = (seen.chips || []).map((chip, chipIndex) => {
    const state = seen.type === "steps" ? (chipIndex < built ? " is-done" : chipIndex === built ? " is-active" : "") : "";
    const arrow = seen.type === "steps" && chipIndex > 0
      ? `<span class="jump-arrow" dir="ltr">${seen.jumps[chipIndex] < 0 ? "←" : "→"}</span>`
      : "";
    return `${arrow}<span class="pill ${pillKind(chip)}${state}" data-chip="${chipIndex}">${esc(chip)}</span>`;
  }).join("");
  const guide = (seen.scaleGuide || []).map((step, stepIndex) => {
    const hidden = stepIndex === seen.guideFocus;
    const label = hidden ? UNKNOWN : step === "S" ? HALF : TONE;
    const kind = hidden ? "missing" : step === "S" ? "half" : "tone";
    return `<span class="pill ${kind}" data-guide="${hidden ? "?" : step}">${label}</span>`;
  }).join("");
  const labels = concealLabels || seen.type === "steps" ? "" : (seen.arcs || []).map((arc) => `<span class="pill ${pillKind(arc.label)}">${esc(arc.label)}</span>`).join("");
  const hiddenMarks = concealLabels ? (seen.arcs || []).map(() => `<span class="pill missing" data-testid="hidden-arc">❓</span>`).join("") : "";
  const down = seen.chipDir === "down" ? " is-down" : "";
  const dot = phase === "hop" ? `<span class="hop-dot" data-testid="hop-dot"></span>` : "";
  return `
    <div class="kb-assembly" dir="ltr">
      ${chips ? `<div class="chips${down}" data-testid="chips">${chips}</div>` : ""}
      ${guide ? `<div class="guide" data-testid="scale-guide">${guide}</div>` : ""}
      ${hiddenMarks ? `<div class="arc-labels" data-testid="arc-labels">${hiddenMarks}</div>` : ""}
      ${labels ? `<div class="arc-labels" data-testid="arc-labels">${labels}</div>` : ""}
      <div class="piano-bezel">
        <div class="lane-wrap">
          <svg class="music-arcs" data-testid="arcs" aria-hidden="true"></svg>
        </div>
        <div class="piano-kb" data-testid="piano">${whites}<div class="black-layer">${blacks}</div>${dot}</div>
      </div>
    </div>`;
}

function pillKind(label) {
  if (label === HALF) return "half";
  if (label === TONE) return "tone";
  if (label === UNKNOWN) return "missing";
  return "multi";
}

function headHtml(count) {
  const soundLabel = save.mute ? UI.sound_toggle_off : UI.sound_toggle_on;
  return `
    <header class="head">
      <button type="button" class="icon-btn" data-action="back" data-testid="back" aria-label="${esc(UI.level_end_map_button)}">↩</button>
      <h1 class="title" data-testid="title">${esc(COPY.world_name)}</h1>
      ${count ? `<span class="count"><bdi dir="ltr">${count}</bdi></span>` : ""}
      <button type="button" class="icon-btn" data-action="mute" data-testid="sound-toggle" aria-pressed="${save.mute ? "true" : "false"}" aria-label="${esc(soundLabel)}">${save.mute ? "🔇" : "🔊"}</button>
    </header>`;
}

function stageChrome(notes, showHint) {
  const hintBtn = showHint
    ? `<button type="button" class="hint-btn" data-action="hint" data-testid="hint-btn" aria-label="${esc(UI.first_hint)}">?</button>`
    : "";
  return `
    <img class="char" alt="" src="${characterSrc()}" />
    ${toastHtml()}
    ${notes ? `<div class="stage-notes">${notes}</div>` : ""}
    <div class="stage-actions">
      <button type="button" class="replay" data-action="replay" data-testid="replay">🔊 ${esc(UI.replay_button)}</button>
      ${hintBtn}
    </div>`;
}

function toastHtml() {
  if (!silentOn) return "";
  return `<button type="button" class="mute-toast" data-testid="mute-note" data-action="dismiss-note">${esc(UI.muted_fallback_note)}</button>`;
}

function render() {
  concealLabels = screen === "play" && current && String(current.typeKey || "").startsWith("hear:") && phase === "ask";
  app.dataset.screen = screen;
  if (screen === "map") {
    const row = music();
    app.innerHTML = `
      ${headHtml("")}
      <main class="map" data-testid="map">
        <p class="blurb">${esc(COPY.world_blurb)}</p>
        <button type="button" class="world-card" data-action="open" data-testid="world-card">
          <img src="./art/world-music.webp" alt="" />
          <span>
            <span class="name" data-testid="world-name">${esc(COPY.world_name)}</span>
            <span class="skill">${esc(COPY.skill_label)}</span>
            <span class="level" data-testid="world-level">רָמָה <bdi dir="ltr">${row.level}</bdi></span>
            <span class="skill">⭐ <bdi dir="ltr">${row.stars}</bdi></span>
          </span>
        </button>
        <p class="story">${esc(COPY.family_story_flavour.opening)}</p>
        <p class="story">${esc(COPY.family_story_flavour.dad_teaches)}</p>
      </main>
      <section class="act"></section>`;
    return;
  }
  if (screen === "lesson") {
    const line = COPY.intro_screens[lesson];
    app.innerHTML = `
      ${headHtml(`<bdi dir="ltr">${lesson + 1}/3</bdi>`)}
      <div class="prompt-row"><p class="prompt" data-testid="lesson-text">${esc(line.text)}</p></div>
      <section class="stage" data-testid="stage">
        ${stageChrome("", false)}
        ${keyboardHtml()}
      </section>
      <section class="act"><button type="button" class="go" data-action="continue" data-testid="continue">${esc(line.cta)}</button></section>`;
    layoutArcs();
    requestAnimationFrame(layoutArcs);
    return;
  }
  if (screen === "level-end" || screen === "world-end") {
    const done = screen === "world-end" ? 4 : level - 1;
    const card = UI.level_end[done - 1];
    const reward = save.mute || audio.blocked ? UI.melody_reward_title_muted : UI.melody_reward_title_sound;
    const body = screen === "world-end"
      ? `<h2>${esc(UI.world_end.title)}</h2><p>${esc(reward)}</p><p>${esc(UI.world_end.body)}</p><p>${esc(UI.world_end.treasure_line)}</p>`
      : `<h2>${esc(card.title)}</h2><p>${esc(card.body)}</p>`;
    const actions = screen === "world-end"
      ? `<button type="button" class="replay" data-action="replay" data-testid="replay">🔊 ${esc(UI.replay_button)}</button><button type="button" class="go" data-action="map" data-testid="map-btn">${esc(UI.world_end.button)}</button>`
      : `<div class="end-actions"><button type="button" class="go" data-action="next" data-testid="next-level">${esc(UI.level_end_next_button)}</button><button type="button" class="text-btn" data-action="map" data-testid="map-btn">${esc(UI.level_end_map_button)}</button></div>`;
    app.innerHTML = `
      ${headHtml("")}
      <section class="stage" data-testid="stage">
        ${toastHtml()}
        <div class="end-panel" data-testid="${screen}">${body}</div>
        ${screen === "world-end" ? keyboardHtml() : ""}
      </section>
      <section class="act">${actions}</section>`;
    if (screen === "world-end") {
      layoutArcs();
      requestAnimationFrame(layoutArcs);
    }
    return;
  }
  const count = `${index + 1}/10`;
  const setup = current.setup ? `<p class="setup" data-testid="setup">${esc(current.setup)}</p>` : "";
  const hintLine = hint ? `<p class="hint-line" data-testid="hint">${esc(hint)}</p>` : "";
  const hopLine = phase === "hop" ? `<p class="hop-line" data-testid="hop-line">${esc(hopText)}</p>` : "";
  const badge = nowTry ? `<p class="now-try" data-testid="now-try">${esc(UI.now_you_try)}</p>` : "";
  const dock = phase === "praise"
    ? `<div class="zoe-praise" data-testid="praise" role="status"><div class="zp-stars" aria-hidden="true">⭐ 🎉 ⭐</div><b class="zp-word">${esc(praise)}</b><div class="zp-stars" aria-hidden="true">✨ ⭐ ✨</div></div>`
    : current.type === "choice"
      ? `<div class="choice-grid count-${current.choices.length}" data-testid="choices">${current.choices.map((choice) => choiceHtml(choice, missed.has(choice))).join("")}</div>`
      : "";
  app.innerHTML = `
    ${headHtml(`<bdi dir="ltr">${count}</bdi>`)}
    <div class="prompt-row">
      ${badge}
      <p class="prompt" data-testid="prompt">${esc(current.prompt)}</p>
    </div>
    <section class="stage" data-testid="stage">
      ${stageChrome(`${setup}${hintLine}${hopLine}`, wrongs >= 1)}
      ${keyboardHtml()}
    </section>
    <section class="act">${dock}</section>`;
  layoutArcs();
  requestAnimationFrame(layoutArcs);
}

function pxVar(name) {
  const raw = getComputedStyle(app).getPropertyValue(name);
  return parseFloat(raw) || 0;
}

function layoutArcs() {
  const kb = app.querySelector(".piano-kb");
  const svg = app.querySelector(".music-arcs");
  if (!kb || !svg) return;
  const width = kb.clientWidth;
  const height = svg.clientHeight || pxVar("--lane");
  if (width < 8) return;
  const white = width / 8;
  kb.style.setProperty("--wk-w", `${white}px`);
  svg.setAttribute("width", String(width));
  svg.setAttribute("height", String(height));
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.replaceChildren();
  const arcs = view().arcs || [];
  const centers = arcs.map((arc) => {
    const x1 = arc.from == null ? null : centerOf(arc.from, white);
    const x2 = arc.stub || arc.to == null ? (x1 == null ? null : x1 + arc.dir * 36) : centerOf(arc.to, white);
    return { x1, x2, mid: x1 == null || x2 == null ? null : (x1 + x2) / 2 };
  });
  const ns = "http://www.w3.org/2000/svg";
  arcs.forEach((arc, arcIndex) => {
    const spot = centers[arcIndex];
    if (spot.x1 == null || spot.x2 == null) return;
    const rise = arc.kind === "half" || arc.stub ? pxVar("--rise-half") : arc.kind === "tone" ? pxVar("--rise-tone") : pxVar("--rise-multi");
    const y = height - 4;
    const x2 = Math.max(8, Math.min(width - 8, spot.x2));
    const d = `M ${spot.x1} ${y} Q ${(spot.x1 + x2) / 2} ${y - rise} ${x2} ${y}`;
    const color = concealLabels ? "#6B4226" : arc.kind === "half" ? "#0072B2" : arc.kind === "missing" ? "#CC79A7" : "#D55E00";
    const stroke = concealLabels || arc.kind === "half" || arc.stub || arc.kind === "missing" ? 5 : 6;
    const dash = concealLabels || arc.kind === "half" || arc.stub || arc.kind === "missing" ? "10 7" : "";
    for (const layer of ["halo", "ink"]) {
      const path = document.createElementNS(ns, "path");
      path.setAttribute("d", d);
      path.setAttribute("fill", "none");
      path.setAttribute("stroke-linecap", "round");
      path.setAttribute("data-order", String(arcIndex));
      path.setAttribute("data-to", arc.to == null ? "" : String(arc.to));
      if (layer === "halo") {
        path.setAttribute("stroke", "#FFF8EC");
        path.setAttribute("stroke-width", String(stroke + 6));
        path.setAttribute("stroke-opacity", "0.95");
      } else {
        path.setAttribute("stroke", color);
        path.setAttribute("stroke-width", String(stroke));
        if (dash) path.setAttribute("stroke-dasharray", dash);
        if (hotArc === arcIndex) path.setAttribute("class", "is-hot");
      }
      svg.appendChild(path);
    }
    const arrow = document.createElementNS(ns, "path");
    const s = 7;
    const tip = arc.dir < 0
      ? `M ${x2} ${y} L ${x2 + s} ${y - 5} L ${x2 + s} ${y + 5} Z`
      : `M ${x2} ${y} L ${x2 - s} ${y - 5} L ${x2 - s} ${y + 5} Z`;
    arrow.setAttribute("d", tip);
    arrow.setAttribute("fill", color);
    svg.appendChild(arrow);
    if (arc.stub) {
      const star = document.createElementNS(ns, "polygon");
      const sx = x2;
      const sy = y - 16;
      star.setAttribute("points", starPoints(sx, sy, 8));
      star.setAttribute("fill", "none");
      star.setAttribute("stroke", "#3B2416");
      star.setAttribute("stroke-width", "2");
      svg.appendChild(star);
    }
  });
  const bracket = view().repeatBracket;
  if (bracket && centers[bracket[0]]?.x1 != null && centers[bracket[1]]?.mid != null) {
    const xA = centers[bracket[0]].x1;
    const xB = centers[bracket[1]].x2 ?? centers[bracket[1]].mid;
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", `M ${xA} 8 H ${xB} M ${xA} 8 V 16 M ${xB} 8 V 16`);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "#3B2416");
    path.setAttribute("stroke-width", "2");
    svg.appendChild(path);
  }
  const dot = app.querySelector("[data-testid=hop-dot]");
  if (dot && sounding != null) dot.style.left = `${centerOf(sounding, white)}px`;
}

function centerOf(index, white) {
  const key = KEYS[index];
  return key.white ? (key.w + 0.5) * white : key.b * white;
}

function starPoints(cx, cy, r) {
  const pts = [];
  for (let n = 0; n < 5; n += 1) {
    const angle = -Math.PI / 2 + n * (Math.PI * 2 / 5);
    pts.push(`${cx + Math.cos(angle) * r},${cy + Math.sin(angle) * r}`);
    const inner = angle + Math.PI / 5;
    pts.push(`${cx + Math.cos(inner) * r * 0.45},${cy + Math.sin(inner) * r * 0.45}`);
  }
  return pts.join(" ");
}

function notesOf(list) {
  return (list || []).map((note) => (typeof note === "number" ? noteRecord(note) : note));
}

function playList(list) {
  const notes = notesOf(list);
  if (!notes.length) return;
  audio.playNotes(notes, {
    gap: gap(),
    dur: FAST ? 0.08 : 0.48,
    onNote: (note) => {
      sounding = note.index;
      paintKeys();
      if (!ORIENT.matches) layoutArcs();
    },
  });
  maybeSilent();
}

function paintKeys() {
  for (const button of app.querySelectorAll("[data-key]")) {
    const i = Number(button.dataset.key);
    button.className = `${button.classList.contains("white-key") ? "white-key" : "black-key"} ${keyState(i)}`.trim();
  }
}

async function maybeSilent() {
  if (sessionStorage.getItem("zoe-music-silent-note") === "1") return;
  if (!save.mute && !audio.blocked) return;
  sessionStorage.setItem("zoe-music-silent-note", "1");
  silentOn = true;
  if (!app.querySelector("[data-testid=mute-note]")) render();
  window.setTimeout(() => {
    if (!silentOn) return;
    silentOn = false;
    if (app.querySelector("[data-testid=mute-note]")) render();
  }, FAST ? 40 : 4500);
}

function playCurrent() {
  if (screen === "lesson") {
    playList(lessonView(lesson).play);
    return;
  }
  if (current) playList(current.play);
}

async function succeed() {
  if (phase !== "ask" && phase !== "playout") return;
  phase = "praise";
  praise = UI.praise_existing[Math.floor(Math.random() * UI.praise_existing.length)];
  save.stars = (save.stars || 0) + 1;
  music().stars = (music().stars || 0) + 1;
  music().cleanStreak = wrongs === 0 ? (music().cleanStreak || 0) + 1 : 0;
  persist();
  audio.playChord([0, 4, 7].map(noteRecord));
  sounding = current.answerIndex;
  render();
  await wait(FAST ? 320 : 1400);
  if (screen !== "play" || phase !== "praise") return;
  index += 1;
  if (index >= questions.length) finishLevel();
  else loadQuestion(questions[index], false);
}

async function miss() {
  if (phase !== "ask") return;
  wrongs += 1;
  music().cleanStreak = 0;
  music().recentMistakes = (music().recentMistakes || 0) + 1;
  persist();
  if (wrongs === 1) {
    hint = UI[current.hint === "combine" ? "first_hint_combine" : current.hint === "pattern" ? "first_hint_pattern" : "first_hint"];
    render();
    return;
  }
  if (current.type === "steps") {
    current.hop = { from: current.path[built], steps: current.jumps[built] };
  }
  phase = "hop";
  hopText = "חֲצִי טוֹן";
  render();
  await runHops();
  if (screen !== "play") return;
  const next = retryFor(current);
  loadQuestion(next, true);
}

async function runHops() {
  const hop = current.hop;
  const steps = Math.abs(hop.steps);
  const dir = Math.sign(hop.steps) || 1;
  let at = hop.from;
  const parts = [];
  for (let n = 1; n <= steps; n += 1) {
    at += dir;
    if (at < 0 || at > 12) break;
    parts.push(n === 1 ? "חֲצִי טוֹן" : "עוֹד חֲצִי טוֹן");
    hopText = parts.join(", ");
    sounding = at;
    showHop(hopText);
    paintKeys();
    audio.playNotes([noteRecord(at)], { gap: 0.2, dur: FAST ? 0.08 : 0.28, onNote: () => {} });
    const dot = app.querySelector("[data-testid=hop-dot]");
    const kb = app.querySelector(".piano-kb");
    if (dot && kb) dot.style.left = `${centerOf(at, kb.clientWidth / 8)}px`;
    await wait(520);
  }
  hopText = explanation(steps);
  showHop(hopText);
  await new Promise((resolve) => window.setTimeout(resolve, FAST ? 400 : 900));
}

function showHop(text) {
  let line = app.querySelector("[data-testid=hop-line]");
  if (!line) {
    render();
    line = app.querySelector("[data-testid=hop-line]");
  }
  if (line) line.textContent = text;
}

function loadQuestion(question, retry) {
  current = question;
  wrongs = 0;
  missed = new Set();
  hint = "";
  praise = "";
  nowTry = retry;
  phase = "ask";
  hopText = "";
  wrongKey = null;
  sounding = null;
  built = 0;
  screen = "play";
  music().level = level;
  music().questionIndex = index;
  persist();
  render();
  playCurrent();
}

function startLevel(nextLevel, at) {
  level = Math.min(Math.max(nextLevel, 1), 4);
  questions = sessionQuestions(level);
  index = Math.min(Math.max(at, 0), questions.length);
  music().level = level;
  if (index >= questions.length) {
    finishLevel();
    return;
  }
  loadQuestion(questions[index], false);
}

function finishLevel() {
  const finished = level;
  music().questionIndex = 0;
  music().sessionsCompleted = (music().sessionsCompleted || 0) + 1;
  if (finished < 4) {
    music().level = finished + 1;
    level = finished + 1;
    persist();
    screen = "level-end";
    render();
    return;
  }
  music().level = 4;
  music().mastered = true;
  persist();
  screen = "world-end";
  const phrases = levelFourPhrases();
  rewardArcs = phraseArcs(phrases[0] || []);
  render();
  playReward(phrases);
}

function phraseArcs(phrase) {
  const arcs = [];
  for (let i = 0; i < phrase.length - 1; i += 1) {
    const jump = phrase[i + 1].index - phrase[i].index;
    arcs.push({
      from: phrase[i].index,
      to: phrase[i + 1].index,
      semitones: jump,
      kind: arcKind(jump),
      label: arcLabel(jump),
      dir: Math.sign(jump) || 1,
      stub: false,
    });
  }
  return arcs;
}

async function playReward(phrases) {
  for (const phrase of phrases) {
    if (screen !== "world-end") return;
    rewardArcs = phraseArcs(phrase);
    render();
    for (let i = 0; i < phrase.length; i += 1) {
      if (screen !== "world-end") return;
      sounding = phrase[i].index;
      hotArc = i === 0 ? -1 : i - 1;
      paintKeys();
      layoutArcs();
      audio.playNotes([phrase[i]], { gap: 0.2, dur: FAST ? 0.08 : 0.42, onNote: () => {} });
      await wait(500);
    }
    await wait(200);
  }
  hotArc = -1;
}

function openWorld() {
  audio.unlock().then(() => maybeSilent());
  if (!music().lessonsSeen.includes("intro")) {
    screen = "lesson";
    lesson = 0;
    render();
    playCurrent();
    return;
  }
  startLevel(music().level > 4 ? 4 : music().level, music().questionIndex || 0);
}

async function finishSteps() {
  phase = "playout";
  const notes = current.path.map(noteRecord);
  for (let i = 0; i < notes.length; i += 1) {
    if (screen !== "play") return;
    sounding = notes[i].index;
    paintKeys();
    audio.playNotes([notes[i]], { gap: 0.05, dur: FAST ? 0.08 : 0.4, onNote: () => {} });
    await wait(FAST ? 40 : 420);
  }
  if (screen === "play") succeed();
}

function onKey(i) {
  audio.unlock().then(() => maybeSilent());
  sounding = i;
  if (current && current.type === "steps" && phase === "ask" && screen === "play") {
    const expect = current.path[built + 1];
    audio.playNotes([noteRecord(i)], { gap: 0.05, dur: FAST ? 0.08 : 0.4, onNote: () => {} });
    if (i === expect) {
      built += 1;
      wrongs = 0;
      hint = "";
      wrongKey = null;
      if (built >= current.jumps.length) finishSteps();
      else render();
      return;
    }
    wrongKey = i;
    miss();
    return;
  }
  if (screen === "lesson" || !current || current.type !== "tap" || phase !== "ask") {
    audio.playNotes([noteRecord(i)], { gap: 0.2, dur: FAST ? 0.08 : 0.4, onNote: () => {} });
    paintKeys();
    return;
  }
  if (i === current.answerIndex) {
    audio.playNotes([noteRecord(i)], { gap: 0.2, dur: 0.3, onNote: () => {} });
    succeed();
    return;
  }
  wrongKey = i;
  audio.playNotes([noteRecord(i)], { gap: 0.2, dur: 0.25, onNote: () => {} });
  miss();
}

let lastPointer = 0;
app.addEventListener("pointerdown", (event) => {
  const key = event.target.closest("[data-key]");
  if (!key || ORIENT.matches) return;
  event.stopPropagation();
  event.preventDefault();
  lastPointer = performance.now();
  onKey(Number(key.dataset.key));
});

app.addEventListener("click", (event) => {
  if (ORIENT.matches) return;
  const key = event.target.closest("[data-key]");
  if (key) {
    if (performance.now() - lastPointer < 400) return;
    onKey(Number(key.dataset.key));
    return;
  }
  const action = event.target.closest("[data-action]")?.dataset.action;
  const choice = event.target.closest("[data-choice]")?.dataset.choice;
  if (choice) {
    if (phase !== "ask" || !current) return;
    audio.unlock().then(() => maybeSilent());
    if (choice === current.correct) succeed();
    else {
      missed.add(choice);
      miss();
    }
    return;
  }
  if (action === "open") openWorld();
  else if (action === "back" || action === "map") closeToMap();
  else if (action === "mute") {
    save.mute = !save.mute;
    audio.setMuted(save.mute);
    persist();
    maybeSilent();
    render();
  } else if (action === "replay") {
    audio.unlock().then(() => maybeSilent());
    if (screen === "world-end") playReward(levelFourPhrases());
    else playCurrent();
  } else if (action === "hint" && current && phase === "ask" && !hint) {
    hint = UI[current.hint === "combine" ? "first_hint_combine" : current.hint === "pattern" ? "first_hint_pattern" : "first_hint"];
    render();
  } else if (action === "continue") {
    audio.unlock().then(() => maybeSilent());
    if (lesson < 2) {
      lesson += 1;
      render();
      playCurrent();
      return;
    }
    if (!music().lessonsSeen.includes("intro")) {
      music().lessonsSeen = [...music().lessonsSeen, "intro"];
      persist();
    }
    startLevel(music().level || 1, music().questionIndex || 0);
  } else if (action === "next") {
    startLevel(music().level, 0);
  } else if (action === "dismiss-note") {
    silentOn = false;
    render();
  }
});

document.addEventListener("pointerdown", () => {
  audio.unlock().then(() => maybeSilent());
}, { once: false });

function musicOpen() {
  return !app.hidden;
}

function closeToMap() {
  audio.stop();
  screen = "idle";
  app.hidden = true;
  app.inert = false;
  app.removeAttribute("inert");
  const latest = loadSave(localStorage, readPlayer(localStorage));
  const root = document.querySelector("#root");
  if (root) root.inert = ORIENT.matches;
  if (typeof window.__zoeApplySave === "function") {
    window.__zoeApplySave((current) => ({
      ...current,
      stars: latest.stars,
      mute: latest.mute === true,
      worlds: { ...(current.worlds || {}), music: latest.worlds.music },
    }));
  } else location.reload();
}

function applyOrient() {
  const on = window.matchMedia("(orientation: landscape) and (max-height: 480px) and (max-width: 950px)").matches;
  const root = document.querySelector("#root");
  if (on) {
    app.inert = true;
    app.setAttribute("inert", "");
    app.setAttribute("aria-hidden", "true");
    if (root) root.inert = true;
    audio.stop();
    return;
  }
  if (musicOpen()) {
    app.inert = false;
    app.removeAttribute("inert");
    app.setAttribute("aria-hidden", "false");
    if (root) root.inert = true;
    return;
  }
  app.inert = false;
  app.removeAttribute("inert");
  if (root) root.inert = false;
}
ORIENT.addEventListener("change", applyOrient);
window.addEventListener("resize", applyOrient);
applyOrient();
window.addEventListener("resize", () => layoutArcs());

if (player === "zoe" && !TEST) {
  pullCloud().then((remote) => {
    if (!remote) return;
    save = mergeSaves(save, remote);
    audio.setMuted(save.mute === true);
    persist();
  }).catch(() => {});
}

window.__openMusic = () => {
  save = loadSave(localStorage, readPlayer(localStorage));
  audio.setMuted(save.mute === true);
  const root = document.querySelector("#root");
  if (root) root.inert = true;
  app.hidden = false;
  openWorld();
};

window.__zoeMusic = {
  get state() {
    return {
      screen,
      level,
      index,
      questionId: current?.id || null,
      phase,
      wrongs,
      built,
      samplesReady: audio.samplesReady,
      save: JSON.parse(JSON.stringify(save)),
    };
  },
};
