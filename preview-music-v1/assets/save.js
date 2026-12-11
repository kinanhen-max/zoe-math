/**
 * Preview save adapter. Live v85 keys stay the same.
 * Am() still means "at least level 2" for the 15 existing worlds.
 * "music" keeps level 1..7, default 1, and keeps its own stars.
 * This module never rewrites other worlds' fields.
 */

export const PLAYER_KEY = "zoe-player";
export const ZOE_KEY = "snow-mountain-zoe-v1";
export const GUEST_KEY = "snow-mountain-guest-v1";
export const KM = 7;
export const ON = ["wave", "skate", "dance", "forest", "camp", "lookout", "surf", "party", "pets", "market", "station", "ramp", "castle", "bakery", "music"];

const FM = "https://firestore.googleapis.com/v1/projects/zoe-math/databases/(default)/documents/saves/zoe?key=AIzaSyDdJMjh_ijDmY8gAyZvViwIbNk7w5SlSBk";
const KG = "https://firestore.googleapis.com/v1/projects/zoe-math/databases/(default)/documents/saves?documentId=zoe&key=AIzaSyDdJMjh_ijDmY8gAyZvViwIbNk7w5SlSBk";

export function nonneg(value) {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
}

export function isLevel(value) {
  return Number.isInteger(value) && value >= 1 && value <= KM;
}

/** v85 rule for the 15 existing worlds. Not used for music. */
export function clampExistingLevel(value) {
  return typeof value === "number" && isLevel(value) ? Math.max(2, value) : 2;
}

export function musicLevel(value) {
  return isLevel(value) ? value : 1;
}

export function storageKey(player) {
  return player === "zoe" ? ZOE_KEY : GUEST_KEY;
}

export function emptyMusic() {
  return {
    level: 1,
    step: 0,
    cleanStreak: 0,
    recentMistakes: 0,
    visualSupport: false,
    smallNumbers: false,
    lessonsSeen: [],
    sessionsCompleted: 0,
    stars: 0,
    questionIndex: 0,
  };
}

export function normalizeMusic(entry) {
  const src = entry && typeof entry === "object" ? entry : {};
  const step = src.step === 0 || src.step === 1 || src.step === 2 ? src.step : 0;
  const lessons = Array.isArray(src.lessonsSeen) ? src.lessonsSeen.filter((item) => typeof item === "string") : [];
  return {
    level: musicLevel(src.level),
    step,
    cleanStreak: nonneg(src.cleanStreak),
    recentMistakes: nonneg(src.recentMistakes),
    visualSupport: src.visualSupport === true,
    smallNumbers: src.smallNumbers === true,
    lessonsSeen: lessons,
    sessionsCompleted: nonneg(src.sessionsCompleted),
    stars: nonneg(src.stars),
    questionIndex: nonneg(src.questionIndex),
    mastered: src.mastered === true,
  };
}

export function freshSave() {
  const worlds = {};
  for (const id of ON) {
    if (id === "music") worlds.music = emptyMusic();
    else {
      worlds[id] = {
        level: 2,
        step: 0,
        cleanStreak: 0,
        recentMistakes: 0,
        visualSupport: false,
        smallNumbers: false,
        lessonsSeen: [],
        sessionsCompleted: 0,
      };
    }
  }
  return {
    v: 2,
    level: 2,
    step: 0,
    cleanStreak: 0,
    recentMistakes: 0,
    visualSupport: false,
    smallNumbers: false,
    worlds,
    coins: 0,
    stars: 0,
    lessonsSeen: [],
    equipped: { deck: "deck-ice", wheels: "wheel-white", sticker: "sticker-none", skate: "skate-ice", skateSticker: "sticker-none" },
    character: "penguin",
    ride: "board",
    purses: {},
    owned: [],
    collectibles: [],
    mute: false,
    sessionsCompleted: 0,
    lastPlayed: 0,
    updatedAt: 0,
    stats: { attempts: 0, cleans: 0, hints: 0, wrongs: 0, byTopic: {}, history: [] },
  };
}

/** Patch music onto a v85 save without rebuilding the other worlds. */
export function ensureMusic(save) {
  const next = save && typeof save === "object" ? save : freshSave();
  if (!next.worlds || typeof next.worlds !== "object") next.worlds = {};
  next.worlds.music = normalizeMusic(next.worlds.music);
  if (typeof next.stars !== "number" || !Number.isFinite(next.stars)) next.stars = 0;
  if (next.mute !== true) next.mute = false;
  if (next.v !== 2) next.v = 2;
  return next;
}

export function mergeWorld(left, right) {
  if (!left && !right) return null;
  const higher = (left?.level ?? 1) >= (right?.level ?? 1) ? (left ?? right) : (right ?? left);
  const lessons = [...new Set([...(left?.lessonsSeen ?? []), ...(right?.lessonsSeen ?? [])].filter((item) => typeof item === "string"))];
  return {
    ...(left ?? right),
    ...(higher ?? {}),
    level: Math.max(left?.level ?? 1, right?.level ?? 1),
    stars: Math.max(left?.stars ?? 0, right?.stars ?? 0),
    lessonsSeen: lessons,
    sessionsCompleted: Math.max(left?.sessionsCompleted ?? 0, right?.sessionsCompleted ?? 0),
    questionIndex: Math.max(left?.questionIndex ?? 0, right?.questionIndex ?? 0),
    mastered: left?.mastered === true || right?.mastered === true,
  };
}

/** Cloud merge. Newer snapshot wins ties, with the music-world whitelist on top. */
export function mergeSaves(localSave, remoteSave) {
  const a = ensureMusic(structuredClone(localSave));
  const u = ensureMusic(structuredClone(remoteSave));
  const localAt = a.updatedAt ?? 0;
  const remoteAt = u.updatedAt ?? 0;
  const newer = remoteAt > localAt ? u : a;
  const older = newer === u ? a : u;
  const purses = { ...(newer.purses || {}) };
  for (const who of ["penguin", "fox", "cat"]) {
    const left = newer.purses?.[who];
    const right = older.purses?.[who];
    if (!left && !right) continue;
    const richer = (left?.coins ?? 0) >= (right?.coins ?? 0) ? left : right;
    purses[who] = {
      coins: Math.max(left?.coins ?? 0, right?.coins ?? 0),
      owned: [...new Set([...(left?.owned ?? []), ...(right?.owned ?? [])])],
      ride: richer?.ride ?? left?.ride ?? right?.ride ?? "board",
      equipped: richer?.equipped ?? left?.equipped ?? right?.equipped,
    };
  }
  const worlds = { ...(newer.worlds || {}) };
  const ids = new Set([...Object.keys(a.worlds || {}), ...Object.keys(u.worlds || {})]);
  for (const id of ids) {
    const merged = mergeWorld(newer.worlds?.[id], older.worlds?.[id]);
    if (merged) worlds[id] = id === "music" ? normalizeMusic(merged) : merged;
  }
  const characterPurse = purses[newer.character] ?? newer;
  return ensureMusic({
    ...newer,
    level: Math.max(newer.level ?? 2, older.level ?? 2),
    stars: Math.max(newer.stars ?? 0, older.stars ?? 0),
    coins: characterPurse.coins ?? newer.coins ?? 0,
    owned: characterPurse.owned ?? newer.owned,
    equipped: characterPurse.equipped ?? newer.equipped,
    ride: characterPurse.ride ?? newer.ride,
    purses,
    worlds,
    lessonsSeen: [...new Set([...(newer.lessonsSeen ?? []), ...(older.lessonsSeen ?? [])])],
    collectibles: [...new Set([...(newer.collectibles ?? []), ...(older.collectibles ?? [])])],
    sessionsCompleted: Math.max(newer.sessionsCompleted ?? 0, older.sessionsCompleted ?? 0),
    mute: newer.mute === true,
    updatedAt: Math.max(localAt, remoteAt),
  });
}

export function readPlayer(storage) {
  try {
    return storage.getItem(PLAYER_KEY);
  } catch {
    return null;
  }
}

export function loadSave(storage, player) {
  const key = storageKey(player);
  try {
    const raw = storage.getItem(key);
    if (!raw) return ensureMusic(freshSave());
    return ensureMusic(JSON.parse(raw));
  } catch {
    return ensureMusic(freshSave());
  }
}

export function writeSave(storage, player, save) {
  const key = storageKey(player);
  save.updatedAt = Date.now();
  save.lastPlayed = save.updatedAt;
  ensureMusic(save);
  storage.setItem(key, JSON.stringify(save));
  return save;
}

export async function pullCloud() {
  const response = await fetch(FM);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(String(response.status));
  const body = await response.json();
  const json = body.fields?.json?.stringValue;
  if (!json) return null;
  const parsed = JSON.parse(json);
  const updatedAt = Number(body.fields?.updatedAt?.integerValue ?? parsed.updatedAt ?? 0);
  return { ...parsed, updatedAt };
}

export async function pushCloud(save) {
  const updatedAt = save.updatedAt ?? Date.now();
  const fields = {
    json: { stringValue: JSON.stringify({ ...save, updatedAt }) },
    updatedAt: { integerValue: String(updatedAt) },
  };
  const patch = await fetch(`${FM}&updateMask.fieldPaths=json&updateMask.fieldPaths=updatedAt`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fields }),
  });
  if (patch.ok) return;
  if (patch.status !== 404) throw new Error(String(patch.status));
  const created = await fetch(KG, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fields }),
  });
  if (!created.ok && created.status !== 409) throw new Error(String(created.status));
}
