import { chromium } from "playwright";
const b = await chromium.launch({ channel: "msedge", headless: true });
const p = await b.newPage();
for (const w of [320, 375, 390, 480, 600, 640, 700, 768, 820, 900, 1024, 1280, 1440, 1920]) {
  await p.setViewportSize({ width: w, height: 900 });
  if (w === 320) await p.goto("http://localhost:3217/", { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  const r = await p.evaluate(() => {
    const h1 = document.querySelector("h1");
    const lines = (el) => { const rs = [...el.querySelectorAll("span")].map((s) => Math.round(s.getBoundingClientRect().top)); return new Set(rs).size; };
    const real = lines(h1);
    const fs = getComputedStyle(h1).fontSize;
    // Same text in the fallback face only.
    h1.style.fontFamily = getComputedStyle(h1).fontFamily.split(",").filter((f) => /Fallback/i.test(f)).join(",") || "Arial";
    const fb = lines(h1);
    h1.style.fontFamily = "";
    return { real, fb, fs, avail: h1.clientWidth };
  });
  console.log(w, JSON.stringify(r));
}
await b.close();
