// With a software WebGL renderer the hero must keep its still (no live canvas).
import { chromium } from "playwright";
for (const args of [["--use-angle=swiftshader", "--enable-unsafe-swiftshader"], ["--disable-gpu"]]) {
  const b = await chromium.launch({ channel: "msedge", headless: true, args });
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await p.goto("http://localhost:3217/", { waitUntil: "networkidle" });
  await p.waitForTimeout(2500);
  const r = await p.evaluate(() => {
    const c = document.createElement("canvas").getContext("webgl2") || document.createElement("canvas").getContext("webgl");
    const ext = c && c.getExtension("WEBGL_debug_renderer_info");
    return {
      renderer: c ? String(c.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : c.RENDERER)).slice(0, 60) : "no webgl",
      canvas: !!document.querySelector(".hero-canvas canvas"),
      live: document.querySelector(".hero-stage")?.dataset.live,
      still: document.querySelector(".hero-still")?.currentSrc.split("/").pop(),
    };
  });
  console.log(args.join(" "), JSON.stringify(r));
  await b.close();
}
