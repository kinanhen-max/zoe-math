/**
 * Checks every seeded question and the save rules, then writes the R12 tables.
 * Run from the repo root: node preview-music-v1/verify.mjs
 */
import fs from "fs";
import { ALL, retryFor, sessionQuestions, tableRow } from "./assets/generator.js";
import { choiceValue, hzOf, midiOf, walk } from "./assets/theory.js";
import { COPY } from "./assets/strings.js";
import {
  clampExistingLevel, ensureMusic, freshSave, mergeSaves, musicLevel, normalizeMusic,
} from "./assets/save.js";

const failures = [];
function fail(message) {
  failures.push(message);
}

const HEBREW = /[\u05D0-\u05EA]/;
const NIKUD = /[\u0591-\u05C7]/;
const LATIN = /[A-Za-z]/;

function badNikud(text) {
  const bad = [];
  for (const word of String(text).split(/\s+/)) {
    if (!HEBREW.test(word)) continue;
    if (!NIKUD.test(word)) bad.push(word);
    if (LATIN.test(word)) bad.push(`latin:${word}`);
  }
  return bad;
}

function childBits(question) {
  const bits = [question.prompt, question.setup, question.questionText];
  if (question.choices) bits.push(...question.choices);
  for (const arc of question.arcs) if (arc.label) bits.push(arc.label);
  if (question.chips) bits.push(...question.chips.filter((chip) => chip !== "❓"));
  return bits.filter(Boolean);
}

const goldById = Object.fromEntries(COPY.questions.map((question) => [question.id, question]));
const rows = [];

for (const question of ALL) {
  const row = tableRow(question);
  rows.push(row);
  for (const bit of childBits(question)) {
    const bad = badNikud(bit);
    if (bad.length) fail(`${question.id} nikud ${bad.join(", ")} in ${bit}`);
  }
  if (question.session && question.level < 4) {
    const gold = goldById[question.id];
    if (question.questionText !== gold.prompt) fail(`${question.id} prompt drifted`);
    if (question.type === "choice" && gold.correct !== question.correct) fail(`${question.id} correct drifted`);
    if (question.choices) {
      const shown = [...question.choices].sort().join("|");
      const expected = [...gold.choices].sort().join("|");
      if (shown !== expected) fail(`${question.id} choice set drifted`);
    }
  }
  if (question.choices) {
    if (question.choices.length !== new Set(question.choices).size) fail(`${question.id} duplicate choices`);
    const values = question.choices.map(choiceValue);
    if (new Set(values).size !== values.length) fail(`${question.id} equivalent choices ${values.join(",")}`);
    if (question.choices.filter((choice) => choice === question.correct).length !== 1) fail(`${question.id} correct count`);
  }
  if (question.type === "tap") {
    const landed = walk(question.math.start, question.math.jumps)[question.math.missingAt ?? question.math.jumps.length];
    const target = question.math.answerIndex;
    if (landed !== target) fail(`${question.id} tap math ${landed} != ${target}`);
    if (!question.arcs.every((arc) => arc.to !== target)) fail(`${question.id} arc lands on the answer key`);
    const hz = hzOf(target);
    const midi = midiOf(target);
    if (Math.abs(hz - 440 * 2 ** ((midi - 69) / 12)) > 1e-9) fail(`${question.id} hz`);
  }
  if (question.math?.jumps && question.type !== "tap") {
    const end = walk(question.math.start, question.math.jumps.filter((jump) => jump != null));
    if (end.at(-1) !== question.math.answerIndex && question.math.answerIndex != null) {
      fail(`${question.id} path ends ${end.at(-1)} not ${question.math.answerIndex}`);
    }
  }
  for (const note of question.play) {
    if (Math.abs(note.hz - hzOf(note.index)) > 1e-9) fail(`${question.id} played hz ${note.name}`);
    if (note.midi !== midiOf(note.index)) fail(`${question.id} midi`);
  }
  try {
    const retry = retryFor(question);
    if (retry.typeKey !== question.typeKey || retry.id === question.id) fail(`${question.id} retry ${retry.id}`);
  } catch (error) {
    fail(`${question.id} ${error.message}`);
  }
}

for (const level of [1, 2, 3, 4]) {
  const session = sessionQuestions(level);
  if (session.length !== 10) fail(`level ${level} has ${session.length} questions`);
  if (new Set(session.map((question) => question.id)).size !== 10) fail(`level ${level} repeats an id`);
  const texts = session.map((question) => `${question.questionText}|${question.math.start}|${JSON.stringify(question.math.jumps)}`);
  if (new Set(texts).size !== 10) fail(`level ${level} repeats a question body`);
  const choiceQuestions = session.filter((question) => question.choices);
  const positions = new Set(choiceQuestions.map((question) => question.choices.indexOf(question.correct)));
  if (choiceQuestions.length && positions.size < 2) fail(`level ${level} correct choice does not move`);
}

const levelFour = sessionQuestions(4);
if (levelFour.some((question) => question.type !== "steps")) fail("level 4 is not the melody builder");
levelFour.forEach((question, index) => {
  const count = question.jumps.length;
  if (question.chips.length !== count) fail(`${question.id} chip count`);
  if (index < 3 && count !== 2) fail(`${question.id} should be 2 jumps`);
  if (index >= 3 && count !== 3) fail(`${question.id} should be 3 jumps`);
  if (question.path.some((key) => key < 0 || key > 12)) fail(`${question.id} leaves the keyboard`);
  if (new Set(question.chips).size > 2) fail(`${question.id} unexpected chip`);
});
if (levelFour[3].jumps.join(",") !== "2,2,1" || levelFour[3].path.at(-1) !== 5) fail("4.4 should land on F");
if (levelFour[4].path.at(-1) !== 12) fail("4.5 should land on C5");
for (const id of ["1.3", "1.4"]) {
  const question = ALL.find((item) => item.id === id);
  if (Math.abs(question.math.total) !== 1) fail(`${id} should be one semitone`);
}

const uiBits = [
  COPY.world_name, COPY.skill_label, COPY.world_blurb, COPY.world_blurb_short, COPY.treasure_name,
  COPY.family_story_flavour.opening, COPY.family_story_flavour.dad_teaches, ...COPY.family_story_flavour.cameos,
  ...COPY.family_story_flavour.level_openers.map((item) => item.text),
  ...COPY.intro_screens.flatMap((item) => [item.text, item.cta]),
  ...Object.values(COPY.ui_strings).flatMap((value) => (typeof value === "string" ? [value] : Array.isArray(value) ? value.flatMap((item) => typeof item === "string" ? [item] : [item.title, item.body, item.button].filter(Boolean)) : [])),
  UI_SAFE(COPY.ui_strings),
].flat().filter((value) => typeof value === "string");

function UI_SAFE(ui) {
  return [
    ui.replay_button, ui.muted_fallback_note, ui.sound_toggle_on, ui.sound_toggle_off, ui.free_play_label,
    ui.arc_label_half, ui.arc_label_tone, ui.first_hint, ui.first_hint_combine, ui.first_hint_pattern,
    ui.now_you_try, ...ui.praise_existing, ui.level_end_next_button, ui.level_end_map_button,
    ui.melody_reward_title_sound, ui.melody_reward_title_muted, ui.world_end.title, ui.world_end.body,
    ui.world_end.treasure_line, ui.world_end.button, ...ui.level_end.flatMap((item) => [item.title, item.body]),
    ...ui.solfege_labels, "סוֹבְבִי אֶת הַטֶּלֶפוֹן",
  ];
}
for (const bit of UI_SAFE(COPY.ui_strings)) {
  const bad = badNikud(bit);
  if (bad.length) fail(`ui nikud ${bad.join(", ")} in ${bit}`);
}

const legacy = {
  v: 2,
  stars: 12,
  coins: 30,
  mute: false,
  level: 4,
  worlds: {
    wave: { level: 5, step: 1, lessonsSeen: ["intro"], sessionsCompleted: 2, cleanStreak: 3 },
    bakery: { level: 3, sessionsCompleted: 1 },
  },
  collectibles: ["shell"],
  character: "fox",
};
const loaded = ensureMusic(structuredClone(legacy));
if (loaded.worlds.wave.level !== 5 || loaded.worlds.wave.sessionsCompleted !== 2) fail("v85 wave progress changed");
if (loaded.worlds.bakery.level !== 3) fail("v85 bakery progress changed");
if (loaded.coins !== 30 || loaded.stars !== 12 || loaded.collectibles[0] !== "shell") fail("v85 top-level fields changed");
if (loaded.character !== "fox") fail("character changed");
if (loaded.worlds.music.level !== 1 || loaded.worlds.music.stars !== 0) fail("music did not default to level 1");
loaded.stars += 1;
loaded.worlds.music.stars += 1;
loaded.worlds.music.level = 1;
loaded.worlds.music.lessonsSeen = ["intro"];
const again = ensureMusic(JSON.parse(JSON.stringify(loaded)));
if (again.worlds.music.level !== 1 || again.worlds.music.stars !== 1) fail("level 1 or music stars dropped on reload");
if (again.stars !== 13 || again.worlds.wave.level !== 5) fail("reload changed other progress");
if (musicLevel(1) !== 1 || musicLevel(7) !== 7 || musicLevel(0) !== 1 || musicLevel(8) !== 1) fail("music level range");
if (clampExistingLevel(1) !== 2 || clampExistingLevel(5) !== 5) fail("existing world clamp");
const remote = freshSave();
remote.updatedAt = 10;
remote.stars = 4;
remote.worlds.music.stars = 2;
remote.worlds.music.level = 3;
remote.worlds.music.lessonsSeen = ["intro"];
remote.worlds.music.sessionsCompleted = 1;
loaded.updatedAt = 20;
loaded.worlds.music.lessonsSeen = ["scales"];
const merged = mergeSaves(loaded, remote);
if (merged.stars !== 13) fail(`merge stars ${merged.stars}`);
if (merged.worlds.music.stars !== 2) fail(`merge music stars ${merged.worlds.music.stars}`);
if (merged.worlds.music.level !== 3) fail(`merge music level ${merged.worlds.music.level}`);
if (!merged.worlds.music.lessonsSeen.includes("intro") || !merged.worlds.music.lessonsSeen.includes("scales")) fail("merge lessons");
if (merged.worlds.music.sessionsCompleted !== 1) fail("merge sessions");
if (merged.worlds.wave.level !== 5) fail("merge dropped wave");
if (normalizeMusic({ level: 1, stars: 4, lessonsSeen: ["intro"], sessionsCompleted: 2 }).level !== 1) fail("normalize");

const sources = ["index.html", "assets/index-MusicV1.js", "assets/audio.js", "assets/generator.js", "assets/theory.js"];
for (const file of sources) {
  const text = fs.readFileSync(new URL(file, import.meta.url), "utf8");
  if (/speechSynthesis|new Audio\(/.test(text)) fail(`${file} uses speech or an audio element`);
  if (/\.mp3|\.wav|\.ogg/.test(text) && file !== "assets/audio.js") fail(`${file} references an audio file`);
  if (/https?:\/\/[^\s"']+\.(mp3|wav|ogg)/.test(text)) fail(`${file} loads audio from the network`);
}
for (let midi = 60; midi <= 72; midi += 1) {
  const file = new URL(`assets/piano/${midi}.mp3`, import.meta.url);
  const stat = fs.statSync(file);
  if (stat.size < 12000 || stat.size > 40000) fail(`piano ${midi}.mp3 is ${stat.size} bytes`);
}
const html = fs.readFileSync(new URL("index.html", import.meta.url), "utf8");
if (/serviceWorker|zoe-sw-bust|Workbox/.test(html)) fail("preview html registers a service worker");

const json = {
  seed: "music-v1",
  note: "Session order is the 10 gold questions. Other rows are עַכְשָׁיו אַתְּ retries of the same typeKey. Repeating level-4 patterns show at least five known jumps plus a repeat bracket. Scale items show the guide טוֹן, טוֹן, חֲצִי טוֹן, טוֹן.",
  questions: rows,
};
fs.writeFileSync(new URL("question-table.json", import.meta.url), `${JSON.stringify(json, null, 2)}\n`);

const lines = [
  "# Question table — עוֹלַם הַמַּנְגִּינוֹת",
  "",
  "Seed `music-v1`. Every interval is computed from semitone steps on C4–C5 (indices 0–12). Frequencies use A4 = 440 Hz.",
  "",
  "| level | id | question text | keys/arcs shown | choices | correct answer | semitone math | notes/Hz played |",
  "|---|---|---|---|---|---|---|---|",
];
for (const row of rows) {
  const choices = row.choices ? row.choices.join(" / ") : "הַקָּשָׁה עַל קְלִיד";
  const math = `${JSON.stringify(row.math)}`;
  const cells = [row.level, row.id, row.questionText, row.shown, choices, row.correct, math, row.notesHz]
    .map((cell) => String(cell).replaceAll("|", "\\|").replaceAll("\n", " "));
  lines.push(`| ${cells.join(" | ")} |`);
}
fs.writeFileSync(new URL("question-table.md", import.meta.url), `${lines.join("\n")}\n`);

if (failures.length) {
  console.error(failures.join("\n"));
  console.error(`\n${failures.length} failure(s)`);
  process.exit(1);
}
console.log(`OK ${rows.length} questions, ${sessionQuestions(1).length * 4} in sessions, save round-trip held.`);
