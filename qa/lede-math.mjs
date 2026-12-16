// Width of each inline math expression in the first-screen ledes, in ems of the surrounding text.
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "msedge", headless: true });
const p = await b.newPage();
const out = {};
for (const w of [390, 1440]) {
  await p.setViewportSize({ width: w, height: 900 });
  for (const path of ["/", "/units/falling-objects", "/units/newtons-laws", "/units/describing-motion"]) {
    await p.goto("http://localhost:3217" + path, { waitUntil: "networkidle" });
    await p.evaluate(() => document.fonts.ready);
    const r = await p.evaluate(() =>
      [...document.querySelectorAll(".t-lede .katex")].map((k) => {
        const host = k.closest(".t-lede");
        const em = parseFloat(getComputedStyle(host).fontSize);
        return { tex: k.querySelector("annotation")?.textContent, em: +(k.getBoundingClientRect().width / em).toFixed(4) };
      }),
    );
    for (const { tex, em } of r) (out[tex] ??= []).push(`${w}:${em}`);
  }
}
console.log(JSON.stringify(out, null, 1));
await b.close();
