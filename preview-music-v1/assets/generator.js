/**
 * Seeded question generator for levels 1–4.
 * Every interval, target key, and frequency is computed from semitone steps.
 * The session for each level is the 10 gold questions, in order.
 * "עַכְשָׁיו אַתְּ!" uses a different question of the same typeKey.
 */
import { COPY } from "./strings.js";
import {
  HALF, TONE, UNKNOWN, SUM_NAME, HALF_COUNT_NAME, KEYS,
  addSemis, arcKind, arcLabel, breakDistance, hashString, noteRecord, rotate, walk,
} from "./theory.js";

const GOLD = Object.fromEntries(COPY.questions.map((question) => [question.id, question]));

function gold(id) {
  const question = GOLD[id];
  if (!question) throw new Error(`missing gold ${id}`);
  return question;
}

function arcsFrom(start, jumps) {
  const arcs = [];
  let at = start;
  for (const jump of jumps) {
    const to = addSemis(at, jump);
    arcs.push({
      from: at,
      to,
      semitones: jump,
      kind: arcKind(jump),
      label: arcLabel(jump),
      dir: Math.sign(jump) || 1,
      stub: false,
    });
    at = to;
  }
  return arcs;
}

function stub(from, dir, chip) {
  return {
    from,
    to: null,
    semitones: null,
    kind: "missing",
    label: chip || UNKNOWN,
    dir,
    stub: true,
    chip: chip || null,
  };
}

function choicesOf(id, source, correct) {
  if (!source.includes(correct)) throw new Error(`${id} correct is not a choice`);
  if (new Set(source).size !== source.length) throw new Error(`${id} duplicate choices`);
  return rotate(source, hashString(`${id}:pos`) % source.length);
}

function base(def, extra) {
  const prompt = def.prompt;
  const setup = def.setup || "";
  return {
    id: def.id,
    level: def.level,
    session: def.session === true,
    type: def.type,
    typeKey: def.typeKey,
    prompt,
    setup,
    questionText: setup ? `${setup} ${prompt}` : prompt,
    choices: def.choices || null,
    correct: def.correct,
    hint: def.hint,
    arcs: extra.arcs,
    lit: extra.lit,
    play: extra.play.map(noteRecord),
    answerIndex: extra.answerIndex ?? null,
    hop: extra.hop,
    chips: extra.chips || null,
    chipDir: extra.chipDir || "up",
    scaleGuide: extra.scaleGuide || null,
    guideFocus: extra.guideFocus ?? null,
    repeatBracket: extra.repeatBracket || null,
    melodyNotes: extra.melodyNotes || null,
    math: extra.math,
  };
}

function hear(def) {
  const to = addSemis(def.start, def.delta);
  const correct = Math.abs(def.delta) === 1 ? HALF : TONE;
  const source = def.session ? gold(def.id).choices.slice() : [HALF, TONE];
  const prompt = def.session ? gold(def.id).prompt : (def.delta < 0 ? gold("1.6").prompt : gold("1.1").prompt);
  if (def.session && gold(def.id).correct !== correct) {
    throw new Error(`${def.id} gold correct does not match ${correct}`);
  }
  const built = base({
    ...def,
    type: "choice",
    typeKey: `hear:${def.delta}`,
    prompt,
    choices: choicesOf(def.id, source, correct),
    correct,
    hint: "keys",
  }, {
    arcs: arcsFrom(def.start, [def.delta]),
    lit: [def.start, to],
    play: [def.start, to],
    hop: { from: def.start, steps: def.delta },
    math: {
      start: def.start,
      jumps: [def.delta],
      total: def.delta,
      answerIndex: to,
    },
  });
  return built;
}

function tap(def) {
  const to = addSemis(def.start, def.delta);
  const prompt = def.prompt || gold(def.id).prompt;
  if (def.session && def.answerName) {
    const expected = { C4: 0, "C#4": 1, D4: 2, "D#4": 3, E4: 4, F4: 5, "F#4": 6, G4: 7, "G#4": 8, A4: 9, "A#4": 10, B4: 11, C5: 12 }[def.answerName];
    if (expected !== to) throw new Error(`${def.id} tap ${def.answerName} is ${expected}, math landed on ${to}`);
  }
  const task = prompt.includes("הַקִּישִׁי") && prompt.includes(". ") ? prompt.split(". ").pop() : prompt;
  const setup = task === prompt ? "" : prompt.slice(0, prompt.length - task.length).trim();
  return base({
    ...def,
    type: "tap",
    typeKey: `tap:${def.delta}`,
    prompt: task,
    setup,
    correct: `tap:${KEYS[to].code}`,
    hint: "keys",
  }, {
    arcs: [],
    lit: [def.start],
    play: [def.start],
    answerIndex: to,
    hop: { from: def.start, steps: def.delta },
    math: { start: def.start, jumps: [def.delta], total: def.delta, answerIndex: to },
  });
}

function sum(def) {
  const total = def.parts.reduce((summed, part) => summed + part, 0);
  const correct = SUM_NAME[total];
  const prompt = def.session ? gold(def.id).prompt : gold(def.like).prompt;
  const source = (def.session ? gold(def.id) : gold(def.like)).choices.slice();
  if (def.session && gold(def.id).correct !== correct) throw new Error(`${def.id} sum mismatch ${correct}`);
  walk(def.start, def.parts);
  return base({
    ...def,
    type: "choice",
    typeKey: `sum:${def.parts.join(",")}`,
    prompt,
    choices: choicesOf(def.id, source, correct),
    correct,
    hint: "combine",
  }, {
    arcs: arcsFrom(def.start, def.parts),
    lit: walk(def.start, def.parts),
    play: walk(def.start, def.parts),
    hop: { from: def.start, steps: total },
    math: { start: def.start, jumps: def.parts.slice(), total, answerIndex: walk(def.start, def.parts).at(-1) },
  });
}

function count(def) {
  const jumps = Array.from({ length: def.halfCount }, () => 1);
  const correct = String(def.halfCount);
  const prompt = def.session ? gold(def.id).prompt : gold(def.like).prompt;
  const source = (def.session ? gold(def.id) : gold(def.like)).choices.slice();
  if (def.session && gold(def.id).correct !== correct) throw new Error(`${def.id} count mismatch`);
  walk(def.start, jumps);
  return base({
    ...def,
    type: "choice",
    typeKey: `count:${def.halfCount}`,
    prompt,
    choices: choicesOf(def.id, source, correct),
    correct,
    hint: "combine",
  }, {
    arcs: arcsFrom(def.start, jumps),
    lit: walk(def.start, jumps),
    play: walk(def.start, jumps),
    hop: { from: def.start, steps: def.halfCount },
    math: { start: def.start, jumps, total: def.halfCount, answerIndex: walk(def.start, jumps).at(-1) },
  });
}

function distance(def) {
  const delta = def.end - def.start;
  const abs = Math.abs(delta);
  const correct = def.unit === "half" ? HALF_COUNT_NAME[abs] : SUM_NAME[abs];
  const prompt = def.prompt || gold(def.id).prompt;
  const source = (def.choicesFrom ? gold(def.choicesFrom) : gold(def.id)).choices.slice();
  if (def.session && gold(def.id).correct !== correct) throw new Error(`${def.id} distance mismatch ${correct}`);
  const jumps = breakDistance(delta);
  return base({
    ...def,
    type: "choice",
    typeKey: `dist:${Math.abs(delta)}:${def.unit}`,
    prompt,
    choices: choicesOf(def.id, source, correct),
    correct,
    hint: "keys",
  }, {
    arcs: arcsFrom(def.start, jumps),
    lit: [def.start, def.end],
    play: [def.start, def.end],
    hop: { from: def.start, steps: delta },
    math: { start: def.start, jumps, total: delta, answerIndex: def.end },
  });
}

function pattern(def) {
  const sign = def.direction === "down" ? -1 : 1;
  const answerAbs = def.answerStep === "T" ? 2 : 1;
  const correct = answerAbs === 1 ? HALF : TONE;
  const full = def.pattern.map((step) => (step === "?" ? sign * answerAbs : sign * (step === "T" ? 2 : 1)));
  walk(def.start, full);
  const arcs = [];
  const lit = [def.start];
  let at = def.start;
  def.pattern.forEach((step) => {
    if (step === "?") {
      arcs.push(stub(at, sign, UNKNOWN));
      return;
    }
    const jump = sign * (step === "T" ? 2 : 1);
    const to = addSemis(at, jump);
    arcs.push({ from: at, to, semitones: jump, kind: arcKind(jump), label: arcLabel(jump), dir: sign, stub: false });
    lit.push(to);
    at = to;
  });
  const prompt = gold("4.1").prompt;
  const source = (def.session ? gold(def.id) : gold(def.like)).choices.slice();
  if (def.session && gold(def.id).correct !== correct) throw new Error(`${def.id} pattern mismatch ${correct}`);
  const chips = def.pattern.map((step) => (step === "?" ? UNKNOWN : step === "T" ? TONE : HALF));
  return base({
    ...def,
    type: "choice",
    typeKey: `pat:${def.pattern.join("")}:${def.direction}`,
    prompt,
    choices: choicesOf(def.id, source, correct),
    correct,
    hint: "pattern",
  }, {
    arcs,
    lit,
    play: lit,
    hop: { from: lit[lit.length - 1], steps: sign * answerAbs },
    chips,
    chipDir: def.direction,
    scaleGuide: def.scaleGuide || null,
    guideFocus: def.guideFocus ?? null,
    repeatBracket: def.repeatBracket || null,
    math: {
      start: def.start,
      jumps: full,
      shown: def.pattern,
      total: sign * answerAbs,
      answerIndex: walk(def.start, full).at(-1),
    },
  });
}

function melody(def) {
  const notes = walk(def.start, def.jumps);
  const missing = def.missingAt;
  const answer = notes[missing];
  const arcs = [];
  const chips = [];
  def.jumps.forEach((jump, index) => {
    const from = notes[index];
    const to = notes[index + 1];
    chips.push(arcLabel(jump));
    if (index + 1 === missing) {
      chips.push(UNKNOWN);
      arcs.push(stub(from, Math.sign(jump) || 1, arcLabel(jump)));
      return;
    }
    arcs.push({ from, to, semitones: jump, kind: arcKind(jump), label: arcLabel(jump), dir: Math.sign(jump) || 1, stub: false });
  });
  const prompt = gold(def.like || def.id).prompt;
  const into = def.jumps[missing - 1];
  return base({
    ...def,
    type: "tap",
    typeKey: def.missingAt === notes.length - 1 ? "mel:end" : "mel:mid",
    prompt,
    correct: `tap:${KEYS[answer].code}`,
    hint: "pattern",
  }, {
    arcs,
    lit: notes.filter((_, index) => index !== missing),
    play: notes.filter((_, index) => index !== missing),
    answerIndex: answer,
    hop: { from: notes[missing - 1], steps: into },
    melodyNotes: notes.slice(),
    chips,
    chipDir: "up",
    math: { start: def.start, jumps: def.jumps.slice(), missingAt: missing, total: into, answerIndex: answer },
  });
}

function scale(def) {
  const shown = walk(def.start, def.shown);
  const from = shown[shown.length - 1];
  const answer = addSemis(from, def.next);
  const prompt = gold("4.8").prompt;
  return base({
    ...def,
    type: "tap",
    typeKey: "scale:next",
    prompt,
    correct: `tap:${KEYS[answer].code}`,
    hint: "pattern",
  }, {
    arcs: arcsFrom(def.start, def.shown),
    lit: shown,
    play: shown,
    answerIndex: answer,
    hop: { from, steps: def.next },
    melodyNotes: [...shown, answer],
    scaleGuide: ["T", "T", "S", "T"],
    guideFocus: 2,
    chips: [TONE, TONE, UNKNOWN],
    chipDir: "up",
    math: { start: def.start, jumps: [...def.shown, def.next], total: def.next, answerIndex: answer },
  });
}

const HEAR = [
  { id: "1.1", session: true, start: 0, delta: 1 },
  { id: "1.2", session: true, start: 0, delta: 2 },
  { id: "1.3", session: true, start: 4, delta: 1 },
  { id: "1.4", session: true, start: 11, delta: 1 },
  { id: "1.5", session: true, start: 5, delta: 2 },
  { id: "1.6", session: true, start: 2, delta: -1 },
  { id: "1.9", session: true, start: 6, delta: 2 },
  { id: "1.1v", start: 7, delta: 1 },
  { id: "1.1w", start: 9, delta: 1 },
  { id: "1.2v", start: 2, delta: 2 },
  { id: "1.2w", start: 7, delta: 2 },
  { id: "1.9v", start: 1, delta: 2 },
  { id: "1.9w", start: 8, delta: 2 },
  { id: "1.6v", start: 5, delta: -1 },
  { id: "1.6w", start: 12, delta: -1 },
];

const TAPS = [
  { id: "1.7", session: true, start: 7, delta: 1, answerName: "G#4" },
  { id: "1.8", session: true, start: 0, delta: 2, answerName: "D4" },
  { id: "1.10", session: true, start: 9, delta: -2, answerName: "G4" },
  { id: "1.7v", start: 9, delta: 1, prompt: "הַקִּישִׁי עַל הַקְּלִיד שֶׁנִּמְצָא חֲצִי טוֹן מֵעַל לָה." },
  { id: "1.7w", start: 4, delta: 1, prompt: "הַקִּישִׁי עַל הַקְּלִיד שֶׁנִּמְצָא חֲצִי טוֹן מֵעַל מִי." },
  { id: "1.8v", start: 5, delta: 2, prompt: "הַקִּישִׁי עַל הַקְּלִיד שֶׁנִּמְצָא טוֹן אֶחָד מֵעַל פָה." },
  { id: "1.8w", start: 7, delta: 2, prompt: "הַקִּישִׁי עַל הַקְּלִיד שֶׁנִּמְצָא טוֹן אֶחָד מֵעַל סוֹל." },
  { id: "1.10v", start: 7, delta: -2, prompt: "הַקִּישִׁי עַל הַקְּלִיד שֶׁנִּמְצָא טוֹן אֶחָד מִתַּחַת לְסוֹל." },
  { id: "1.10w", start: 11, delta: -2, prompt: "הַקִּישִׁי עַל הַקְּלִיד שֶׁנִּמְצָא טוֹן אֶחָד מִתַּחַת לְסִי." },
  { id: "3.1", session: true, start: 0, delta: 2, answerName: "D4" },
  { id: "3.2", session: true, start: 0, delta: 4, answerName: "E4" },
  { id: "3.3", session: true, start: 0, delta: 3, answerName: "D#4" },
  { id: "3.6", session: true, start: 7, delta: -2, answerName: "F4" },
  { id: "3.8", session: true, start: 5, delta: 3, answerName: "G#4" },
  { id: "3.10", session: true, start: 9, delta: -4, answerName: "F4" },
  { id: "3.1v", start: 5, delta: 2, prompt: "מִפָּה קוֹפְצִים טוֹן אֶחָד לְמַעְלָה. הַקִּישִׁי עַל הַקְּלִיד שֶׁמַּגִּיעִים אֵלָיו." },
  { id: "3.1w", start: 7, delta: 2, prompt: "מִסּוֹל קוֹפְצִים טוֹן אֶחָד לְמַעְלָה. הַקִּישִׁי עַל הַקְּלִיד שֶׁמַּגִּיעִים אֵלָיו." },
  { id: "3.2v", start: 5, delta: 4, prompt: "מִפָּה קוֹפְצִים שְׁנֵי טוֹנִים לְמַעְלָה. הַקִּישִׁי עַל הַקְּלִיד שֶׁמַּגִּיעִים אֵלָיו." },
  { id: "3.2w", start: 2, delta: 4, prompt: "מֵרֶה קוֹפְצִים שְׁנֵי טוֹנִים לְמַעְלָה. הַקִּישִׁי עַל הַקְּלִיד שֶׁמַּגִּיעִים אֵלָיו." },
  { id: "3.3v", start: 7, delta: 3, prompt: "מִסּוֹל קוֹפְצִים טוֹן וָחֵצִי לְמַעְלָה. הַקִּישִׁי עַל הַקְּלִיד שֶׁמַּגִּיעִים אֵלָיו." },
  { id: "3.3w", start: 2, delta: 3, prompt: "מֵרֶה קוֹפְצִים טוֹן וָחֵצִי לְמַעְלָה. הַקִּישִׁי עַל הַקְּלִיד שֶׁמַּגִּיעִים אֵלָיו." },
  { id: "3.6v", start: 9, delta: -2, prompt: "מִלָּה קוֹפְצִים טוֹן אֶחָד לְמַטָּה. הַקִּישִׁי עַל הַקְּלִיד שֶׁמַּגִּיעִים אֵלָיו." },
  { id: "3.6w", start: 11, delta: -2, prompt: "מִסִּי קוֹפְצִים טוֹן אֶחָד לְמַטָּה. הַקִּישִׁי עַל הַקְּלִיד שֶׁמַּגִּיעִים אֵלָיו." },
  { id: "3.8v", start: 4, delta: 3, prompt: "מִמִּי קוֹפְצִים טוֹן וָחֵצִי לְמַעְלָה. הַקִּישִׁי עַל הַקְּלִיד שֶׁמַּגִּיעִים אֵלָיו." },
  { id: "3.8w", start: 9, delta: 3, prompt: "מִלָּה קוֹפְצִים טוֹן וָחֵצִי לְמַעְלָה. הַקִּישִׁי עַל הַקְּלִיד שֶׁמַּגִּיעִים אֵלָיו." },
  { id: "3.10v", start: 11, delta: -4, prompt: "מִסִּי קוֹפְצִים שְׁנֵי טוֹנִים לְמַטָּה. הַקִּישִׁי עַל הַקְּלִיד שֶׁמַּגִּיעִים אֵלָיו." },
  { id: "3.10w", start: 7, delta: -4, prompt: "מִסּוֹל קוֹפְצִים שְׁנֵי טוֹנִים לְמַטָּה. הַקִּישִׁי עַל הַקְּלִיד שֶׁמַּגִּיעִים אֵלָיו." },
];

const SUMS = [
  { id: "2.1", session: true, start: 0, parts: [1, 1] },
  { id: "2.2", session: true, start: 0, parts: [2, 1] },
  { id: "2.3", session: true, start: 0, parts: [2, 2] },
  { id: "2.4", session: true, start: 0, parts: [1, 2] },
  { id: "2.5", session: true, start: 0, parts: [3, 1] },
  { id: "2.8", session: true, start: 0, parts: [1, 1, 1] },
  { id: "2.9", session: true, start: 0, parts: [3, 2] },
  { id: "2.10", session: true, start: 0, parts: [4, 1] },
  { id: "2.1v", like: "2.1", start: 5, parts: [1, 1] },
  { id: "2.1w", like: "2.1", start: 9, parts: [1, 1] },
  { id: "2.2v", like: "2.2", start: 4, parts: [2, 1] },
  { id: "2.2w", like: "2.2", start: 7, parts: [2, 1] },
  { id: "2.3v", like: "2.3", start: 5, parts: [2, 2] },
  { id: "2.3w", like: "2.3", start: 7, parts: [2, 2] },
  { id: "2.4v", like: "2.4", start: 5, parts: [1, 2] },
  { id: "2.4w", like: "2.4", start: 8, parts: [1, 2] },
  { id: "2.5v", like: "2.5", start: 4, parts: [3, 1] },
  { id: "2.5w", like: "2.5", start: 7, parts: [3, 1] },
  { id: "2.8v", like: "2.8", start: 5, parts: [1, 1, 1] },
  { id: "2.8w", like: "2.8", start: 8, parts: [1, 1, 1] },
  { id: "2.9v", like: "2.9", start: 2, parts: [3, 2] },
  { id: "2.9w", like: "2.9", start: 5, parts: [3, 2] },
  { id: "2.10v", like: "2.10", start: 3, parts: [4, 1] },
  { id: "2.10w", like: "2.10", start: 6, parts: [4, 1] },
];

const COUNTS = [
  { id: "2.6", session: true, start: 0, halfCount: 2 },
  { id: "2.7", session: true, start: 0, halfCount: 4 },
  { id: "2.6v", like: "2.6", start: 5, halfCount: 2 },
  { id: "2.6w", like: "2.6", start: 9, halfCount: 2 },
  { id: "2.7v", like: "2.7", start: 4, halfCount: 4 },
  { id: "2.7w", like: "2.7", start: 7, halfCount: 4 },
];

const DISTS = [
  { id: "3.4", session: true, start: 0, end: 4, unit: "tone" },
  { id: "3.5", session: true, start: 4, end: 5, unit: "half" },
  { id: "3.7", session: true, start: 0, end: 5, unit: "tone" },
  { id: "3.9", session: true, start: 2, end: 7, unit: "tone" },
  { id: "3.4v", choicesFrom: "3.4", start: 5, end: 9, unit: "tone", prompt: "כַּמָּה טוֹנִים יֵשׁ מִפָּה עַד לָה?" },
  { id: "3.4w", choicesFrom: "3.4", start: 7, end: 11, unit: "tone", prompt: "כַּמָּה טוֹנִים יֵשׁ מִסּוֹל עַד סִי?" },
  { id: "3.5v", choicesFrom: "3.5", start: 11, end: 12, unit: "half", prompt: "כַּמָּה חֲצָאֵי טוֹן יֵשׁ מִסִּי עַד דּוֹ?" },
  { id: "3.5w", choicesFrom: "3.5", start: 5, end: 4, unit: "half", prompt: "כַּמָּה חֲצָאֵי טוֹן יֵשׁ מִפָּה עַד מִי?" },
  { id: "3.7v", choicesFrom: "3.7", start: 4, end: 9, unit: "tone", prompt: "כַּמָּה טוֹנִים יֵשׁ מִמִּי עַד לָה?" },
  { id: "3.7w", choicesFrom: "3.7", start: 7, end: 12, unit: "tone", prompt: "כַּמָּה טוֹנִים יֵשׁ מִסּוֹל עַד דּוֹ?" },
];

const PATTERNS = [
  { id: "4.1", session: true, start: 0, direction: "up", pattern: ["T", "T", "?"], answerStep: "S", scaleGuide: ["T", "T", "S", "T"], guideFocus: 2 },
  { id: "4.2", session: true, start: 0, direction: "up", pattern: ["S", "S", "S", "S", "S", "?"], answerStep: "S", repeatBracket: [0, 4] },
  { id: "4.3", session: true, start: 0, direction: "up", pattern: ["T", "S", "T", "S", "T", "?"], answerStep: "S", repeatBracket: [0, 1] },
  { id: "4.4", session: true, start: 0, direction: "up", pattern: ["T", "T", "S", "?"], answerStep: "T", scaleGuide: ["T", "T", "S", "T"], guideFocus: 3 },
  { id: "4.5", session: true, start: 0, direction: "up", pattern: ["T", "S", "T", "S", "T", "S", "?"], answerStep: "S", repeatBracket: [0, 1] },
  { id: "4.7", session: true, start: 0, direction: "up", pattern: ["S", "T", "S", "T", "S", "?"], answerStep: "T", repeatBracket: [0, 1] },
  { id: "4.9", session: true, start: 12, direction: "down", pattern: ["T", "S", "T", "S", "T", "?"], answerStep: "S", repeatBracket: [0, 1] },
  { id: "4.1v", like: "4.1", start: 5, direction: "up", pattern: ["T", "T", "?"], answerStep: "S", scaleGuide: ["T", "T", "S", "T"], guideFocus: 2 },
  { id: "4.1w", like: "4.1", start: 2, direction: "up", pattern: ["T", "T", "?"], answerStep: "S", scaleGuide: ["T", "T", "S", "T"], guideFocus: 2 },
  { id: "4.2v", like: "4.2", start: 4, direction: "up", pattern: ["S", "S", "S", "S", "S", "?"], answerStep: "S", repeatBracket: [0, 4] },
  { id: "4.2w", like: "4.2", start: 2, direction: "up", pattern: ["S", "S", "S", "S", "S", "?"], answerStep: "S", repeatBracket: [0, 4] },
  { id: "4.3v", like: "4.3", start: 2, direction: "up", pattern: ["T", "S", "T", "S", "T", "?"], answerStep: "S", repeatBracket: [0, 1] },
  { id: "4.3w", like: "4.3", start: 1, direction: "up", pattern: ["T", "S", "T", "S", "T", "?"], answerStep: "S", repeatBracket: [0, 1] },
  { id: "4.4v", like: "4.4", start: 5, direction: "up", pattern: ["T", "T", "S", "?"], answerStep: "T", scaleGuide: ["T", "T", "S", "T"], guideFocus: 3 },
  { id: "4.4w", like: "4.4", start: 2, direction: "up", pattern: ["T", "T", "S", "?"], answerStep: "T", scaleGuide: ["T", "T", "S", "T"], guideFocus: 3 },
  { id: "4.5v", like: "4.5", start: 2, direction: "up", pattern: ["T", "S", "T", "S", "T", "S", "?"], answerStep: "S", repeatBracket: [0, 1] },
  { id: "4.5w", like: "4.5", start: 1, direction: "up", pattern: ["T", "S", "T", "S", "T", "S", "?"], answerStep: "S", repeatBracket: [0, 1] },
  { id: "4.7v", like: "4.7", start: 2, direction: "up", pattern: ["S", "T", "S", "T", "S", "?"], answerStep: "T", repeatBracket: [0, 1] },
  { id: "4.7w", like: "4.7", start: 3, direction: "up", pattern: ["S", "T", "S", "T", "S", "?"], answerStep: "T", repeatBracket: [0, 1] },
  { id: "4.9v", like: "4.9", start: 11, direction: "down", pattern: ["T", "S", "T", "S", "T", "?"], answerStep: "S", repeatBracket: [0, 1] },
  { id: "4.9w", like: "4.9", start: 10, direction: "down", pattern: ["T", "S", "T", "S", "T", "?"], answerStep: "S", repeatBracket: [0, 1] },
];

const MELODIES = [
  { id: "4.6", session: true, start: 0, jumps: [2, 2, 1], missingAt: 3 },
  { id: "4.6v", like: "4.6", start: 2, jumps: [2, 2, 1], missingAt: 3 },
  { id: "4.6w", like: "4.6", start: 0, jumps: [2, 1, 2], missingAt: 3 },
  { id: "4.6x", like: "4.6", start: 5, jumps: [1, 2, 2], missingAt: 3 },
  { id: "4.10", session: true, start: 0, jumps: [2, 2, 1, 2], missingAt: 2 },
  { id: "4.10v", like: "4.10", start: 0, jumps: [2, 1, 2, 2], missingAt: 2 },
  { id: "4.10w", like: "4.10", start: 5, jumps: [2, 2, 1, 2], missingAt: 2 },
];

const SCALES = [
  { id: "4.8", session: true, start: 0, shown: [2, 2], next: 1 },
  { id: "4.8v", start: 7, shown: [2, 2], next: 1 },
  { id: "4.8w", start: 2, shown: [2, 2], next: 1 },
];

function withLevel(question) {
  const level = Number(question.id[0]);
  return { ...question, level };
}

export const ALL = [
  ...HEAR.map((def) => withLevel(hear({ ...def, level: 1 }))),
  ...TAPS.filter((def) => def.id.startsWith("1.")).map((def) => withLevel(tap({ ...def, level: 1 }))),
  ...SUMS.map((def) => withLevel(sum({ ...def, level: 2 }))),
  ...COUNTS.map((def) => withLevel(count({ ...def, level: 2 }))),
  ...TAPS.filter((def) => def.id.startsWith("3.")).map((def) => withLevel(tap({ ...def, level: 3 }))),
  ...DISTS.map((def) => withLevel(distance({ ...def, level: 3 }))),
  ...PATTERNS.map((def) => withLevel(pattern({ ...def, level: 4 }))),
  ...MELODIES.map((def) => withLevel(melody({ ...def, level: 4 }))),
  ...SCALES.map((def) => withLevel(scale({ ...def, level: 4 }))),
];

const BY_ID = new Map(ALL.map((question) => [question.id, question]));

export function questionById(id) {
  const question = BY_ID.get(id);
  if (!question) throw new Error(`missing question ${id}`);
  return question;
}

export function sessionQuestions(level) {
  const order = goldOrder(level);
  return order.map((id) => questionById(id));
}

function goldOrder(level) {
  return COPY.questions.filter((question) => question.level === level).map((question) => question.id);
}

export function retryFor(question) {
  const pool = ALL.filter((item) => !item.session && item.typeKey === question.typeKey && item.id !== question.id);
  if (!pool.length) throw new Error(`no retry for ${question.id} (${question.typeKey})`);
  return pool[hashString(`${question.id}:retry`) % pool.length];
}

export function levelFourPhrases() {
  return ["4.6", "4.8", "4.10"].map((id) => questionById(id).melodyNotes.map(noteRecord));
}

export function describeKey(index) {
  const key = KEYS[index];
  const sol = key.sol ? ` ${key.sol}` : " קְלִיד שָׁחוֹר";
  return `${key.code}${sol} [${index}]`;
}

export function tableRow(question) {
  const arcText = question.arcs.map((arc) => {
    if (arc.stub) return `${arc.from == null ? "★" : describeKey(arc.from)} → ${arc.label} (stub)`;
    return `${describeKey(arc.from)} → ${describeKey(arc.to)} ${arc.label} (${arc.semitones})`;
  }).join(" | ") || "—";
  const chipText = question.chips ? question.chips.join(" · ") : "";
  const guide = question.scaleGuide
    ? `guide ${question.scaleGuide.map((step, stepIndex) => (stepIndex === question.guideFocus ? "?" : step)).join(" ")}`
    : "";
  const bracket = question.repeatBracket ? `bracket ${question.repeatBracket.join("–")}` : "";
  const shown = [arcText, chipText && `chips ${chipText}`, guide, bracket].filter(Boolean).join("; ");
  const play = question.play.map((note) => `${note.name} ${note.hz.toFixed(3)} Hz`).join(", ");
  const correct = question.answerIndex == null ? question.correct : `${question.correct} ${describeKey(question.answerIndex)}`;
  return {
    level: question.level,
    id: question.id,
    session: question.session,
    typeKey: question.typeKey,
    questionText: question.questionText,
    shown,
    choices: question.choices,
    correct,
    math: question.math,
    notesHz: play,
  };
}
