/** Semitone math for עוֹלַם הַמַּנְגִּינוֹת. Indices 0..12 are C4..C5. */

export const KEYS = [
  { i: 0, id: "C4", code: "C4", white: true, w: 0, sol: "דּוֹ" },
  { i: 1, id: "Cs4", code: "C#4", white: false, b: 1 },
  { i: 2, id: "D4", code: "D4", white: true, w: 1, sol: "רֶה" },
  { i: 3, id: "Ds4", code: "D#4", white: false, b: 2 },
  { i: 4, id: "E4", code: "E4", white: true, w: 2, sol: "מִי" },
  { i: 5, id: "F4", code: "F4", white: true, w: 3, sol: "פָה" },
  { i: 6, id: "Fs4", code: "F#4", white: false, b: 4 },
  { i: 7, id: "G4", code: "G4", white: true, w: 4, sol: "סוֹל" },
  { i: 8, id: "Gs4", code: "G#4", white: false, b: 5 },
  { i: 9, id: "A4", code: "A4", white: true, w: 5, sol: "לָה" },
  { i: 10, id: "As4", code: "A#4", white: false, b: 6 },
  { i: 11, id: "B4", code: "B4", white: true, w: 6, sol: "סִי" },
  { i: 12, id: "C5", code: "C5", white: true, w: 7, sol: "דּוֹ" },
];

export const HALF = "חֲצִי טוֹן";
export const TONE = "טוֹן";
export const UNKNOWN = "❓";

export const SUM_NAME = {
  1: "חֲצִי טוֹן",
  2: "טוֹן אֶחָד",
  3: "טוֹן וָחֵצִי",
  4: "שְׁנֵי טוֹנִים",
  5: "שְׁנֵי טוֹנִים וָחֵצִי",
  6: "שְׁלוֹשָׁה טוֹנִים",
  7: "שְׁלוֹשָׁה טוֹנִים וָחֵצִי",
  8: "אַרְבָּעָה טוֹנִים",
  9: "אַרְבָּעָה טוֹנִים וָחֵצִי",
  10: "חֲמִשָּׁה טוֹנִים",
  11: "חֲמִשָּׁה טוֹנִים וָחֵצִי",
  12: "שִׁשָּׁה טוֹנִים",
};

export const HALF_COUNT_NAME = {
  1: "חֲצִי טוֹן אֶחָד",
  2: "שְׁנֵי חֲצָאֵי טוֹן",
  3: "שְׁלוֹשָׁה חֲצָאֵי טוֹן",
};

export function midiOf(index) {
  return 60 + index;
}

export function hzOf(index) {
  return 440 * 2 ** ((midiOf(index) - 69) / 12);
}

export function inRange(index) {
  return Number.isInteger(index) && index >= 0 && index <= 12;
}

export function addSemis(start, delta) {
  const to = start + delta;
  if (!inRange(start) || !inRange(to)) {
    throw new Error(`semitone path leaves the keyboard: ${start} + ${delta}`);
  }
  return to;
}

export function keyCenter(index, whiteWidth) {
  const key = KEYS[index];
  if (!key) throw new Error(`no key ${index}`);
  return key.white ? (key.w + 0.5) * whiteWidth : key.b * whiteWidth;
}

export function hashString(text) {
  let u = 2166136261;
  for (const ch of text) {
    u ^= ch.charCodeAt(0);
    u = Math.imul(u, 16777619);
  }
  return (u >>> 0) || 1;
}

export function rotate(list, amount) {
  const n = list.length;
  const k = ((amount % n) + n) % n;
  return list.slice(k).concat(list.slice(0, k));
}

export function noteRecord(index) {
  const key = KEYS[index];
  return {
    index,
    name: key.id,
    solfege: key.sol || null,
    black: !key.white,
    midi: midiOf(index),
    hz: hzOf(index),
  };
}

export function walk(start, jumps) {
  const notes = [start];
  let at = start;
  for (const jump of jumps) {
    if (jump == null) break;
    at = addSemis(at, jump);
    notes.push(at);
  }
  return notes;
}

export function arcKind(semitones) {
  const abs = Math.abs(semitones);
  if (abs === 1) return "half";
  if (abs === 2) return "tone";
  return "multi";
}

export function arcLabel(semitones) {
  const abs = Math.abs(semitones);
  if (abs === 1) return HALF;
  if (abs === 2) return TONE;
  return SUM_NAME[abs] || `${abs}`;
}

export function choiceValue(text) {
  const map = {
    "חֲצִי טוֹן": "h1",
    "טוֹן": "h2",
    "טוֹן אֶחָד": "h2",
    "טוֹן וָחֵצִי": "h3",
    "שְׁנֵי טוֹנִים": "h4",
    "שְׁנֵי טוֹנִים וָחֵצִי": "h5",
    "שְׁלוֹשָׁה טוֹנִים": "h6",
    "חֲצִי טוֹן אֶחָד": "c1",
    "שְׁנֵי חֲצָאֵי טוֹן": "c2",
    "שְׁלוֹשָׁה חֲצָאֵי טוֹן": "c3",
    "1": "n1",
    "2": "n2",
    "3": "n3",
    "4": "n4",
  };
  return map[text] ?? `raw:${text}`;
}

export function explanation(halfCount) {
  const n = Math.abs(halfCount);
  if (n < 1) return "";
  const parts = [HALF];
  for (let i = 1; i < n; i += 1) parts.push("עוֹד חֲצִי טוֹן");
  parts.push(`בְּיַחַד ${SUM_NAME[n]}`);
  return `${parts.join(", ")}.`;
}

export function breakDistance(semitones) {
  const sign = Math.sign(semitones) || 1;
  let left = Math.abs(semitones);
  const parts = [];
  while (left > 0) {
    if (left >= 2) {
      parts.push(sign * 2);
      left -= 2;
    } else {
      parts.push(sign);
      left -= 1;
    }
  }
  return parts;
}
