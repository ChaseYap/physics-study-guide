import { chromium } from "playwright";
const b = await chromium.launch({ channel: "msedge", headless: true });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
for (const slug of ["tools-of-physics", "describing-motion", "falling-objects", "newtons-laws", "circular-motion", "work-energy-power", "momentum"]) {
  for (const w of [320, 390, 768]) {
    await p.setViewportSize({ width: w, height: 844 });
    await p.goto(`http://localhost:3217/units/${slug}`, { waitUntil: "networkidle" });
    await p.evaluate(() => document.fonts.ready);
    const r = await p.evaluate(() => {
      const h1 = document.querySelector("h1");
      const measure = () => [...h1.children].map((c) => Math.round(c.getBoundingClientRect().height)).join("/") + " total " + Math.round(h1.getBoundingClientRect().height);
      const real = measure();
      const fam = getComputedStyle(h1).fontFamily;
      h1.querySelectorAll("*").forEach((el) => (el.style.fontFamily = fam.split(",").filter((f) => /Fallback/i.test(f)).join(",")));
      h1.style.fontFamily = fam.split(",").filter((f) => /Fallback/i.test(f)).join(",");
      const fb = measure();
      return { real, fb, html: h1.innerHTML.replace(/style="[^"]*"/g, "").slice(0, 160) };
    });
    if (r.real !== r.fb || slug === "falling-objects") console.log(slug, w, "archivo", r.real, "| fallback", r.fb, w === 320 && slug === "falling-objects" ? r.html : "");
  }
}
await b.close();
