/**
 * Round 3 checks: Try first, drill keyboard focus, print output, 404, phone
 * equation overflow, and the social card image.
 *   node qa/round3.mjs [baseUrl] [--og]
 */
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const BASE = process.argv.find((a) => a.startsWith("http")) ?? "http://localhost:3217";
const OUT = path.resolve("qa/out");
fs.mkdirSync(OUT, { recursive: true });
const report = {};
const browser = await chromium.launch({ channel: "msedge", headless: true, args: ["--enable-gpu", "--ignore-gpu-blocklist"] });

if (process.argv.includes("--og")) {
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.waitForFunction(() => document.querySelector(".hero-stage")?.dataset.frameloop === "demand", null, { timeout: 30000 });
  await page.addStyleTag({ content: ".hero-drop,.cursor-dot,.cursor-ring{display:none!important}" });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.resolve("public/og.png") });
  report.og = "public/og.png 1200x630";
  await ctx.close();
}

/* Try first on a unit page. */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/units/falling-objects", { waitUntil: "networkidle" });
  const sw = page.locator(".switch");
  await sw.scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  const count = () =>
    page.evaluate(() => ({
      workVisible: [...document.querySelectorAll(".example .step-hideable")].filter((e) => e.offsetParent !== null).length,
      gatesVisible: [...document.querySelectorAll(".example .example-gate")].filter((e) => e.offsetParent !== null).length,
    }));
  const before = await count();
  await sw.click();
  await page.waitForTimeout(300);
  const on = await count();
  const firstExample = page.locator(".example").first();
  await firstExample.scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  await firstExample.screenshot({ path: path.join(OUT, "r3-tryfirst-hidden.png") });
  await firstExample.locator(".example-gate button").click();
  await page.waitForTimeout(450);
  await firstExample.screenshot({ path: path.join(OUT, "r3-tryfirst-revealed.png") });
  const revealed = await count();
  const focusAfterReveal = await page.evaluate(() => document.activeElement?.className ?? null);
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  const persisted = await page.evaluate(() => document.querySelector(".switch")?.getAttribute("aria-checked"));
  report.tryFirst = { before, on, revealed, focusAfterReveal, persistedAfterReload: persisted };
  await ctx.close();
}

/* Drill: keyboard-only focus path. */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/review", { waitUntil: "networkidle" });
  await page.locator(".drill-choice").first().focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(400);
  const afterAnswer = await page.evaluate(() => document.activeElement?.textContent?.trim());
  await page.keyboard.press("Enter");
  await page.waitForTimeout(700);
  const afterNext = await page.evaluate(() => ({ cls: document.activeElement?.className, q: document.querySelector(".t-small")?.textContent }));
  report.drillFocus = { afterAnswer, afterNext };
  await ctx.close();
}

/* Print: PDF of a unit page plus a print-media screenshot. */
{
  const ctx = await browser.newContext({ viewport: { width: 1000, height: 1400 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/units/falling-objects", { waitUntil: "networkidle" });
  await page.emulateMedia({ media: "print" });
  await page.waitForTimeout(300);
  const printState = await page.evaluate(() => ({
    headerShown: getComputedStyle(document.querySelector(".site-header")).display !== "none",
    hiddenSolutionsShown: [...document.querySelectorAll(".disclosure-body:not([data-open])")].filter((e) => getComputedStyle(e).display !== "none").length,
    totalSolutions: document.querySelectorAll(".disclosure-body").length,
    // Only what prints: an element under a display:none parent (the live example's radios) has no boxes.
    invisibleBlocks: [...document.querySelectorAll("main *")].filter((e) => e.getClientRects().length && getComputedStyle(e).opacity === "0").length,
    liveStepsPrinted: [...document.querySelectorAll(".live-step")].filter((e) => getComputedStyle(e).display !== "none").length,
    liveVersionsPrinted: [...document.querySelectorAll(".live-var")].filter((e) => getComputedStyle(e).display !== "none").length,
  }));
  await page.screenshot({ path: path.join(OUT, "r3-print-unit-02.png"), fullPage: false });
  await page.emulateMedia({ media: "screen" });
  await page.pdf({ path: path.join(OUT, "r3-print-unit-02.pdf"), format: "Letter", printBackground: true });
  report.print = printState;
  await ctx.close();
}

/* 404. */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const res = await page.goto(BASE + "/no-such-page", { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(OUT, "r3-404.png") });
  report.notFound = { status: res.status(), h1: await page.locator("h1").first().textContent() };
  await ctx.close();
}

/* Phone: equation lines that run on get the fade marker. */
{
  const ctx = await browser.newContext({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.goto(BASE + "/units/falling-objects", { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  report.phoneOverflow = await page.evaluate(() => {
    const lines = [...document.querySelectorAll(".math-line")].filter((e) => e.offsetParent !== null);
    return {
      visibleLines: lines.length,
      overflowing: lines.filter((e) => e.scrollWidth - e.clientWidth > 1).length,
      marked: lines.filter((e) => e.dataset.overflow === "more").length,
    };
  });
  const ex = page.locator(".example").first();
  await ex.scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  await ex.screenshot({ path: path.join(OUT, "r3-phone-example.png") });
  await ctx.close();
}

await browser.close();
fs.writeFileSync(path.join(OUT, "round3.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
