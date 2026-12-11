/**
 * Headless checks for the music-world preview.
 * node --experimental-vm-modules is not required. Run with NODE_PATH pointing at puppeteer-core.
 */
import http from "http";
import fs from "fs";
import path from "path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const puppeteer = require("puppeteer-core");
import { questionById } from "./assets/generator.js";

const ROOT = path.resolve(import.meta.dirname, "..");
const failures = [];
function fail(message) {
  failures.push(message);
  console.error("FAIL", message);
}

function startServer() {
  const types = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".webp": "image/webp",
    ".svg": "image/svg+xml",
    ".woff2": "font/woff2",
    ".woff": "font/woff",
    ".json": "application/json",
    ".png": "image/png",
  };
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const url = decodeURIComponent(req.url.split("?")[0]);
      let file = path.normalize(path.join(ROOT, url));
      if (!file.startsWith(ROOT)) {
        res.writeHead(403);
        res.end();
        return;
      }
      if (url.endsWith("/")) file = path.join(file, "index.html");
      fs.readFile(file, (error, data) => {
        if (error) {
          res.writeHead(404);
          res.end("missing");
          return;
        }
        res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-store" });
        res.end(data);
      });
    });
    server.listen(0, "127.0.0.1", () => resolve(server));
  });
}

async function measure(page) {
  return page.evaluate(() => {
    const box = (el) => {
      const r = el.getBoundingClientRect();
      return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height };
    };
    const whites = [...document.querySelectorAll("[data-testid=white-key]")].map(box).sort((a, b) => a.left - b.left);
    const blacks = [...document.querySelectorAll("[data-testid=black-key]")].map(box).sort((a, b) => a.left - b.left);
    let whiteOverlap = 0;
    for (let i = 1; i < whites.length; i += 1) whiteOverlap = Math.max(whiteOverlap, whites[i - 1].right - whites[i].left);
    let blackGap = 999;
    for (let i = 1; i < blacks.length; i += 1) blackGap = Math.min(blackGap, blacks[i].left - blacks[i - 1].right);
    const overflow = [];
    for (const el of document.querySelectorAll(".white-key,.black-key,.choice,.prompt,.title,.go,.replay,.icon-btn,.arc-pill")) {
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) continue;
      if (r.left < -1 || r.top < -1 || r.right > window.innerWidth + 1 || r.bottom > window.innerHeight + 1) {
        overflow.push(`${el.className} l${r.left.toFixed(0)} t${r.top.toFixed(0)} r${r.right.toFixed(0)} b${r.bottom.toFixed(0)}`);
      }
    }
    const title = document.querySelector("[data-testid=title]");
    const app = document.querySelector("#app");
    const assembly = document.querySelector(".kb-assembly");
    return {
      whiteW: whites.length ? Math.min(...whites.map((r) => r.width)) : 0,
      whiteH: whites.length ? Math.min(...whites.map((r) => r.height)) : 0,
      blackW: blacks.length ? Math.min(...blacks.map((r) => r.width)) : 0,
      blackGap,
      whiteCount: whites.length,
      blackCount: blacks.length,
      whiteOverlap,
      dir: assembly?.getAttribute("dir") || "",
      titleOverflow: title ? title.scrollWidth > title.clientWidth + 1 : false,
      appOverflow: app.scrollHeight > app.clientHeight + 2,
      overflow,
      promptCount: document.querySelectorAll("[data-testid=prompt], [data-testid=lesson-text]").length,
      screen: app.dataset.screen,
      inert: app.inert,
      turn: getComputedStyle(document.querySelector(".turn")).display,
    };
  });
}

async function answer(page) {
  const before = await page.evaluate(() => window.__zoeMusic.state.questionId);
  const choice = await page.$("[data-correct='1']");
  if (choice) await choice.click();
  else {
    const id = before;
    const question = questionById(id);
    await page.click(`[data-key="${question.answerIndex}"]`);
  }
  await page.waitForFunction((prev) => {
    const state = window.__zoeMusic.state;
    return state.questionId !== prev || state.screen !== "play";
  }, { timeout: 8000 }, before);
}

async function openPlay(page) {
  await page.waitForSelector("[data-testid=world-card]");
  await page.click("[data-testid=world-card]");
  for (let step = 0; step < 3; step += 1) {
    await page.waitForSelector("[data-testid=lesson-text]");
    const text = await page.$eval("[data-testid=lesson-text]", (el) => el.textContent);
    if (!text || text.length < 4) fail("empty lesson");
    await page.click("[data-testid=continue]");
  }
  await page.waitForSelector("[data-testid=prompt]");
}

async function playThrough(page, label, sample) {
  await openPlay(page);
  for (let level = 1; level <= 4; level += 1) {
    for (let q = 0; q < 10; q += 1) {
      await page.waitForSelector("[data-testid=prompt]", { timeout: 8000 });
      const prompts = await page.$$eval("[data-testid=prompt]", (nodes) => nodes.length);
      if (prompts !== 1) fail(`${label} level ${level} q ${q} has ${prompts} prompts`);
      if (q === 0) {
        const metrics = await measure(page);
        sample.push({ label, level, ...metrics });
        if (metrics.whiteCount !== 8 || metrics.blackCount !== 5) fail(`${label} key count`);
        if (metrics.dir !== "ltr") fail(`${label} keyboard dir`);
        if (metrics.whiteOverlap > 1.5) fail(`${label} white keys overlap ${metrics.whiteOverlap}`);
        if (metrics.blackGap < 0) fail(`${label} black keys overlap`);
        if (metrics.titleOverflow) fail(`${label} title clipped`);
        if (metrics.appOverflow) fail(`${label} app scrolls`);
        if (metrics.overflow.length) fail(`${label} clipped ${metrics.overflow.slice(0, 4).join(" ; ")}`);
        if (label.startsWith("375") && (metrics.whiteW < 44 || metrics.whiteH < 110 || metrics.blackW < 32)) {
          fail(`${label} keys ${metrics.whiteW.toFixed(2)}x${metrics.whiteH.toFixed(2)} black ${metrics.blackW.toFixed(2)}`);
        }
      }
      await answer(page);
    }
    if (level < 4) {
      await page.waitForSelector("[data-testid=level-end]");
      await page.click("[data-testid=next-level]");
    } else {
      await page.waitForSelector("[data-testid=world-end]", { timeout: 8000 });
    }
  }
}

const server = await startServer();
const port = server.address().port;
const base = `http://127.0.0.1:${port}/preview-music-v1/?test=1&fast=1`;
const browser = await puppeteer.launch({
  executablePath: "/usr/local/bin/google-chrome",
  headless: "new",
  args: ["--no-sandbox", "--disable-gpu", "--autoplay-policy=no-user-gesture-required"],
});

const sizes = [
  ["375x553", 375, 553],
  ["390x664", 390, 664],
  ["1024x700", 1024, 700],
  ["1280x720", 1280, 720],
];
const samples = [];

try {
  const page = await browser.newPage();
  const errors = [];
  const audioHits = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("request", (req) => {
    if (/\.(mp3|wav|ogg|m4a|aac|flac)(\?|$)/i.test(req.url())) audioHits.push(req.url());
  });
  await page.evaluateOnNewDocument(() => {
    window.__spoke = false;
    const synth = window.speechSynthesis;
    if (synth) synth.speak = () => { window.__spoke = true; };
  });

  await page.setViewport({ width: 375, height: 553 });
  await page.goto(base, { waitUntil: "networkidle0" });
  await openPlay(page);
  const wrong = await page.$eval("[data-testid=choices] button:not([data-correct='1'])", (el) => el.dataset.choice);
  await page.click(`[data-choice="${wrong}"]`);
  await page.waitForSelector("[data-testid=hint]");
  await page.click(`[data-choice="${wrong}"]`);
  await page.waitForSelector("[data-testid=now-try]", { timeout: 8000 });
  const after = await page.evaluate(() => window.__zoeMusic.state.questionId);
  if (after === "1.1") fail("retry did not change the question");

  await page.evaluate(() => localStorage.clear());
  await page.goto(base, { waitUntil: "networkidle0" });
  for (const [label, width, height] of sizes) {
    await page.setViewport({ width, height });
    await page.goto(`${base}&fresh=${label}`, { waitUntil: "networkidle0" });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: "networkidle0" });
    await playThrough(page, label, samples);
  }

  await page.setViewport({ width: 390, height: 664 });
  await page.goto(`${base}&fresh=reload`, { waitUntil: "networkidle0" });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle0" });
  await openPlay(page);
  await answer(page);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("snow-mountain-guest-v1")));
  if (saved.worlds.music.stars < 1 || saved.stars < 1) fail("stars were not saved");
  if (!saved.worlds.music.lessonsSeen.includes("intro")) fail("intro was not saved");
  if (saved.worlds.music.level !== 1) fail(`level changed early ${saved.worlds.music.level}`);
  const qIndex = saved.worlds.music.questionIndex;
  await page.reload({ waitUntil: "networkidle0" });
  await page.click("[data-testid=world-card]");
  await page.waitForSelector("[data-testid=prompt]");
  const restored = await page.evaluate(() => window.__zoeMusic.state);
  if (restored.index !== qIndex) fail(`reload lost question index ${restored.index} != ${qIndex}`);
  if (restored.save.worlds.music.stars < 1) fail("reload lost stars");

  await page.evaluate(() => {
    localStorage.setItem("zoe-player", "guest");
    localStorage.setItem("snow-mountain-guest-v1", JSON.stringify({
      v: 2, stars: 12, coins: 30, mute: false, level: 4, character: "fox",
      worlds: { wave: { level: 5, step: 1, lessonsSeen: ["intro"], sessionsCompleted: 2 }, bakery: { level: 3, sessionsCompleted: 1 } },
      collectibles: ["shell"],
    }));
  });
  await page.reload({ waitUntil: "networkidle0" });
  const loaded = await page.evaluate(() => window.__zoeMusic.state.save);
  if (loaded.worlds.wave.level !== 5 || loaded.coins !== 30 || loaded.stars !== 12) fail("v85 save was not kept");
  if (loaded.worlds.music.level !== 1) fail("v85 save did not start music at level 1");
  const levelText = await page.$eval("[data-testid=world-level]", (el) => el.textContent);
  if (!levelText.includes("1")) fail(`map level text ${levelText}`);
  await openPlay(page);
  await answer(page);
  const afterSave = await page.evaluate(() => JSON.parse(localStorage.getItem("snow-mountain-guest-v1")));
  if (afterSave.worlds.wave.level !== 5 || afterSave.coins !== 30 || afterSave.collectibles[0] !== "shell") fail("answering changed the v85 save");
  if (afterSave.stars !== 13 || afterSave.worlds.music.stars !== 1) fail(`star update ${afterSave.stars}/${afterSave.worlds.music.stars}`);
  if (afterSave.mute !== false) fail("mute changed");

  await page.click("[data-testid=sound-toggle]");
  const muted = await page.evaluate(() => JSON.parse(localStorage.getItem("snow-mountain-guest-v1")).mute);
  if (muted !== true) fail("sound toggle did not write save.mute");

  const mid = await page.evaluate(() => window.__zoeMusic.state.questionId);
  await page.setViewport({ width: 844, height: 390 });
  await page.waitForFunction(() => getComputedStyle(document.querySelector(".turn")).display !== "none" && document.querySelector("#app").inert === true);
  const landscape = await measure(page);
  if (landscape.turn === "none") fail("landscape overlay hidden");
  if (!landscape.inert) fail("game was unmounted in landscape");
  await page.setViewport({ width: 390, height: 664 });
  await page.waitForFunction(() => getComputedStyle(document.querySelector(".turn")).display === "none" && document.querySelector("#app").inert === false);
  const back = await page.evaluate(() => window.__zoeMusic.state.questionId);
  if (back !== mid) fail("landscape dropped the question");
  const portrait = await measure(page);
  if (portrait.inert) fail("game stayed inert in portrait");

  const spoke = await page.evaluate(() => window.__spoke);
  if (spoke) fail("speechSynthesis was used");
  if (audioHits.length) fail(`audio files requested ${audioHits.join(",")}`);
  const realErrors = errors.filter((line) => !/favicon|net::ERR_FAILED/.test(line));
  if (realErrors.length) fail(`console ${realErrors.slice(0, 6).join(" | ")}`);

  console.log(JSON.stringify(samples.map((item) => ({
    label: item.label,
    level: item.level,
    white: `${item.whiteW.toFixed(2)}x${item.whiteH.toFixed(2)}`,
    black: item.blackW.toFixed(2),
    gap: item.blackGap.toFixed(2),
    overflow: item.overflow.length,
  })), null, 2));
} finally {
  await browser.close();
  server.close();
}

if (failures.length) {
  console.error(`${failures.length} failure(s)`);
  process.exit(1);
}
console.log("SELF-TEST OK");
