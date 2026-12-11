/**
 * One gate for the 15 existing worlds plus the music world.
 * Run: node preview-music-v1/full-check.mjs
 */
import http from "http";
import fs from "fs";
import path from "path";
import { createRequire } from "node:module";
import { questionById } from "./assets/generator.js";

const { chromium, webkit } = createRequire(import.meta.url)("/tmp/node_modules/playwright-core");
const ROOT = path.resolve(import.meta.dirname, "..");
const WORLDS = ["snow", "wave", "skate", "dance", "forest", "camp", "lookout", "surf", "party", "pets", "market", "station", "ramp", "castle", "bakery"];
const fails = [];
const rows = [];
const fail = (message) => { fails.push(message); console.error("FAIL", message); };
const PRAISE = ["כָּל הַכָּבוֹד", "יוֹפִי", "מְעוּלָּה", "בְּדִיּוּק"];

function startServer() {
  const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".mp3": "audio/mpeg", ".png": "image/png" };
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let url = decodeURIComponent(req.url.split("?")[0]);
      if (url.startsWith("/zoe-math/")) url = url.slice("/zoe-math".length) || "/";
      let file = path.normalize(path.join(ROOT, url));
      if (url.endsWith("/")) file = path.join(file, "index.html");
      if (!file.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
      fs.readFile(file, (error, data) => {
        if (error) { res.writeHead(404); res.end("missing"); return; }
        res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-store" });
        res.end(data);
      });
    });
    server.listen(0, "127.0.0.1", () => resolve(server));
  });
}

async function boot(page) {
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  await page.click("[data-testid=pick-guest]");
  await page.waitForSelector("[data-testid=pick-penguin]");
  await page.click("[data-testid=pick-penguin]");
  await page.waitForSelector("[data-testid=ride-board]");
  await page.click("[data-testid=ride-board]");
  await page.waitForSelector("[data-testid=world-wave]");
}

async function backToMap(page) {
  await page.evaluate(() => {
    const button = [...document.querySelectorAll("button")].find((el) => /מַפָּה|מַּפָּה/.test(el.textContent || ""));
    if (button) button.click();
  });
  await page.waitForSelector("[data-testid=world-wave]", { timeout: 8000 });
}

async function answerExisting(page, world) {
  await page.click(`[data-testid=world-${world}]`);
  for (let step = 0; step < 12; step += 1) {
    const state = await page.evaluate(() => {
      const root = document.querySelector("#root");
      const play = root.querySelector("[data-testid=play]");
      return {
        screen: root.querySelector("[data-screen]")?.getAttribute("data-screen") || "",
        answer: play?.getAttribute("data-answer") || "",
        correct: root.querySelectorAll("[data-correct='1']").length,
        story: !!root.querySelector("[data-testid=story-go]"),
        start: !!root.querySelector("[data-testid=start-session]"),
        go: !!root.querySelector(".pad-go"),
      };
    });
    if (state.correct) {
      await page.locator("#root [data-correct='1']").first().click();
      await page.waitForTimeout(450);
      return;
    }
    if (state.screen === "play" && state.answer && state.go) {
      for (const digit of state.answer) {
        await page.locator("#root .pad-key", { hasText: new RegExp(`^${digit}$`) }).first().click();
      }
      await page.locator("#root .pad-go").click();
      await page.waitForTimeout(500);
      return;
    }
    if (state.story) { await page.locator("#root [data-testid=story-go]").click(); await page.waitForTimeout(300); continue; }
    if (state.start) { await page.locator("#root [data-testid=start-session]").click(); await page.waitForTimeout(300); continue; }
    if (step === 6) await page.evaluate((id) => window.__zoe.drill(id, 2, 0), world);
    await page.waitForTimeout(200);
  }
  fail(`${world} never reached a question`);
}

async function answerSteps(page, question, label) {
  const keys = question.path.slice(1);
  for (let step = 0; step < keys.length; step += 1) {
    await page.locator(`[data-key="${keys[step]}"]`).click();
    if (step < keys.length - 1) {
      const mid = await page.evaluate(() => ({
        active: document.querySelector("#music-root .pill.is-active")?.getAttribute("data-chip") || "",
        done: document.querySelectorAll("#music-root .pill.is-done").length,
        arcs: document.querySelectorAll("#music-root [data-testid=arcs] path[data-order]").length,
      }));
      if (mid.done !== step + 1 || mid.active !== String(step + 1) || mid.arcs < 1) {
        fail(`${label} ${question.id} step ${step + 1} ${JSON.stringify(mid)}`);
      }
    }
  }
  const word = await page.waitForFunction(() => {
    const praise = document.querySelector("[data-testid=praise] .zp-word");
    return praise && praise.textContent.trim() ? praise.textContent.trim() : false;
  }, { timeout: 4000 }).then((handle) => handle.jsonValue()).catch(() => "");
  if (!PRAISE.some((item) => word.includes(item))) fail(`${label} ${question.id} praise "${word}"`);
}

async function proveRetry(page, question, label) {
  const wrong = question.path.includes(7) ? 9 : 7;
  await page.locator(`[data-key="${wrong}"]`).click();
  await page.waitForSelector("[data-testid=hint]");
  const hint = await page.locator("[data-testid=hint]").innerText();
  if (!hint.includes("סִפְרִי אֶת הַקְּפִיצוֹת")) fail(`${label} hint "${hint}"`);
  await page.locator(`[data-key="${wrong}"]`).click();
  await page.waitForFunction(() => {
    const line = document.querySelector("[data-testid=hop-line]");
    return !!line && line.textContent.includes("עוֹד חֲצִי טוֹן") && line.textContent.includes("בְּיַחַד");
  }, { timeout: 4000 });
  await page.waitForSelector("[data-testid=now-try]", { timeout: 4000 });
  const now = await page.locator("[data-testid=now-try]").innerText();
  if (!now.includes("עַכְשָׁיו אַתְּ")) fail(`${label} now-try "${now}"`);
  const retryId = await page.evaluate(() => window.__zoeMusic.state.questionId);
  const retry = questionById(retryId);
  if (retry.typeKey !== question.typeKey || retry.id === question.id) fail(`${label} retry ${retryId}`);
  await answerSteps(page, retry, label);
  await page.waitForFunction((id) => {
    const state = window.__zoeMusic.state;
    return state.phase === "ask" && state.questionId !== id;
  }, retryId, { timeout: 8000 });
}

async function playMusic(page, label) {
  await page.click("[data-testid=world-music]");
  await page.waitForSelector("[data-testid=lesson-text]");
  const samples = await page.evaluate(async () => {
    const out = [];
    for (let midi = 60; midi <= 72; midi += 1) {
      const response = await fetch(`./assets/piano/${midi}.mp3`);
      const bytes = await response.arrayBuffer();
      out.push({ midi, status: response.status, size: bytes.byteLength, type: response.headers.get("content-type") || "" });
    }
    return out;
  });
  if (samples.some((item) => item.status !== 200 || item.size < 15000 || item.size > 32000 || !item.type.includes("mpeg"))) {
    fail(`${label} piano files ${JSON.stringify(samples)}`);
  }
  const before = fails.length;
  for (let step = 0; step < 3; step += 1) await page.click("[data-testid=continue]");
  await page.waitForSelector("[data-testid=prompt]");
  if (label === "1280") {
    await page.waitForFunction(() => window.__zoeMusic.state.samplesReady === true, { timeout: 8000 });
  }
  for (let level = 1; level <= 4; level += 1) {
    for (let q = 0; q < 10; q += 1) {
      await page.waitForSelector("[data-testid=prompt]");
      const info = await page.evaluate(() => {
        const state = window.__zoeMusic.state;
        const labels = [...document.querySelectorAll("#music-root .arc-labels .pill")].map((el) => el.textContent.trim());
        const chipRows = document.querySelectorAll("#music-root .chips").length;
        const chips = [...document.querySelectorAll("#music-root .chips .pill")].map((el) => el.textContent.trim());
        const active = document.querySelectorAll("#music-root .pill.is-active").length;
        return { id: state.questionId, labels, chipRows, chips, active };
      });
      if (questionById(info.id).typeKey.startsWith("hear:")) {
        if (info.labels.some((text) => text.includes("טוֹן") && !text.includes("❓"))) fail(`${label} ${info.id} shows the answer pill`);
        const hidden = await page.locator("[data-testid=hidden-arc]").allTextContents();
        if (!hidden.length || hidden.some((text) => text.trim() !== "❓")) fail(`${label} ${info.id} hidden marks ${hidden.join("|")}`);
        const ink = await page.evaluate(() => [...document.querySelectorAll("#music-root [data-testid=arcs] path")].map((path) => path.getAttribute("stroke")));
        if (ink.includes("#0072B2") || ink.includes("#D55E00")) fail(`${label} ${info.id} answer-colored arc`);
      }
      if (label === "844" && level === 1 && q === 0) {
        await page.setViewportSize({ width: 844, height: 390 });
        await page.waitForTimeout(150);
        const landscape = await page.evaluate(() => ({
          display: getComputedStyle(document.querySelector("[data-testid=landscape-overlay]")).display,
          inert: document.querySelector("#music-root").inert,
          id: window.__zoeMusic.state.questionId,
          w: innerWidth,
          h: innerHeight,
        }));
        if (landscape.display === "none" || !landscape.inert) fail(`landscape overlay did not cover the game ${JSON.stringify(landscape)}`);
        await page.setViewportSize({ width: 390, height: 664 });
        await page.waitForTimeout(150);
        const back = await page.evaluate(() => ({
          id: window.__zoeMusic.state.questionId,
          inert: document.querySelector("#music-root").inert,
          display: getComputedStyle(document.querySelector("[data-testid=landscape-overlay]")).display,
        }));
        if (back.id !== landscape.id) fail("landscape lost the question");
        if (back.inert || back.display !== "none") fail(`landscape did not release ${JSON.stringify(back)}`);
      }
      const question = questionById(info.id);
      if (level === 4) {
        if (info.chipRows !== 1) fail(`${label} ${info.id} has ${info.chipRows} chip rows`);
        if (info.chips.length < 2 || info.chips.length > 3) fail(`${label} ${info.id} chips ${info.chips.length}`);
        if (info.active !== 1) fail(`${label} ${info.id} active chips ${info.active}`);
        if (info.labels.length) fail(`${label} ${info.id} duplicate arc labels`);
        if (question.jumps.some((jump) => jump < 0)) {
          const arrows = await page.locator("#music-root .jump-arrow").allTextContents();
          if (!arrows.includes("←")) fail(`${label} ${info.id} missing down arrow`);
        }
      }
      if (label === "390" && info.id === "4.1") {
        await proveRetry(page, question, label);
        continue;
      }
      if (question.type === "steps") {
        await answerSteps(page, question, label);
      } else if (question.type === "choice") {
        await page.locator(`[data-choice="${question.correct}"]`).click();
      } else await page.locator(`[data-key="${question.answerIndex}"]`).click();
      try {
        await page.waitForFunction((id) => {
          const state = window.__zoeMusic.state;
          return state.questionId !== id || state.screen !== "play";
        }, info.id, { timeout: 8000 });
      } catch {
        fail(`${label} stuck on ${info.id}`);
        return;
      }
    }
    if (level < 4) await page.click("[data-testid=next-level]");
    else {
      await page.waitForSelector("[data-testid=world-end]");
      const end = await page.locator("[data-testid=world-end]").innerText();
      if (!end.includes("תָּו הַזָּהָב") || end.includes("הַתָּו")) fail(`${label} treasure text`);
      if (!(await page.locator("[data-testid=replay]").count())) fail(`${label} missing replay`);
    }
  }
  rows.push({ kind: "music", label, samples: samples.length, ok: fails.length === before });
}

const server = await startServer();
const port = server.address().port;
const base = `http://127.0.0.1:${port}/preview-music-v1/?test=1&fast=1`;

async function watch(page) {
  const problems = [];
  page.on("pageerror", (error) => problems.push(`page ${error}`));
  page.on("console", (msg) => { if (msg.type() === "error") problems.push(`console ${msg.text()}`); });
  page.on("request", (req) => {
    try {
      const host = new URL(req.url()).hostname;
      if (host !== "127.0.0.1" && host !== "localhost") problems.push(`cdn ${req.url()}`);
    } catch { /* ignore */ }
  });
  page.on("requestfailed", (req) => problems.push(`net ${req.url()} ${req.failure()?.errorText || ""}`));
  page.on("response", (res) => { if (res.status() >= 400) problems.push(`http ${res.status()} ${res.url()}`); });
  return problems;
}

try {
  const mac = await webkit.launch();
  const phone = await webkit.launch();
  const desktop = await chromium.launch();
  const probe = await desktop.newPage();
  await probe.goto(base, { waitUntil: "domcontentloaded" });
  const decoded = await probe.evaluate(async () => {
    const ctx = new AudioContext();
    const out = [];
    for (let midi = 60; midi <= 72; midi += 1) {
      const response = await fetch(`./assets/piano/${midi}.mp3`);
      try {
        const audio = await ctx.decodeAudioData((await response.arrayBuffer()).slice(0));
        out.push({ midi, ok: audio.duration > 1, external: false });
      } catch (error) {
        out.push({ midi, ok: false, err: String(error) });
      }
    }
    return out;
  });
  if (decoded.some((item) => !item.ok)) fail(`chromium could not decode piano ${JSON.stringify(decoded.filter((item) => !item.ok))}`);
  await probe.close();
  for (const [engine, viewport, name] of [[mac, { width: 1024, height: 700 }, "mac"], [phone, { width: 390, height: 664 }, "iphone"]]) {
    const page = await engine.newPage({ viewport });
    const problems = await watch(page);
    await page.goto(base, { waitUntil: "networkidle" });
    await boot(page);
    for (const world of WORLDS) {
      const before = problems.length;
      await answerExisting(page, world);
      await backToMap(page);
      const fresh = problems.slice(before).filter((line) => !/favicon/i.test(line));
      if (fresh.length) fail(`${name} ${world}: ${fresh.slice(0, 3).join(" | ")}`);
      else rows.push({ kind: "world", name, world, ok: true });
    }
    await page.close();
  }
  const musicPages = [
    [webkit, { width: 375, height: 553 }, "375"],
    [webkit, { width: 390, height: 664 }, "390"],
    [webkit, { width: 390, height: 664 }, "844"],
    [webkit, { width: 1024, height: 700 }, "1024"],
    [chromium, { width: 1280, height: 720 }, "1280"],
  ];
  for (const [engine, viewport, label] of musicPages) {
    const browser = label === "1280" ? desktop : await webkit.launch();
    const page = await browser.newPage({ viewport });
    const problems = await watch(page);
    await page.goto(base, { waitUntil: "networkidle" });
    await boot(page);
    await playMusic(page, label);
    const bad = problems.filter((line) => !/favicon/i.test(line));
    if (bad.length) fail(`${label} ${bad.slice(0, 3).join(" | ")}`);
    await page.close();
    if (label !== "1280") await browser.close();
  }
  await mac.close();
  await phone.close();
  await desktop.close();
} finally {
  server.close();
}

console.log(JSON.stringify(rows, null, 2));
if (fails.length) {
  console.error(`${fails.length} failure(s)`);
  process.exit(1);
}
console.log("FULL CHECK OK");
