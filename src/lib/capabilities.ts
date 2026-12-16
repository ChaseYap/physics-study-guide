"use client";

/**
 * Device checks used to decide how much motion to run.
 * "Low power" here means the browser asked to save data, or the device
 * reports very little memory or very few cores. Battery saver itself is not
 * exposed to web pages, so this is a best-effort signal.
 */
type NavigatorExtras = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function hasFinePointer() {
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

export function isLowPower() {
  const nav = navigator as NavigatorExtras;
  if (nav.connection?.saveData) return true;
  if (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 2) return true;
  if (typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency <= 2) return true;
  return false;
}

/**
 * WebGL on a real GPU. A software renderer (SwiftShader, llvmpipe, Windows'
 * Basic Render Driver: blocklisted GPUs, VMs, remote desktops, headless
 * browsers) counts as no WebGL: the live scene would stall the main thread
 * there, so the still stays instead.
 */
export function hasWebGL() {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return false;
    // Firefox names the renderer directly (and warns if asked through the
    // debug extension); Chromium and Safari answer "WebKit WebGL" there.
    let renderer = String(gl.getParameter(gl.RENDERER) ?? "");
    if (/^webkit webgl$/i.test(renderer)) {
      const info = gl.getExtension("WEBGL_debug_renderer_info");
      if (info) renderer = String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL) ?? "");
    }
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !/swiftshader|llvmpipe|softpipe|software|basic render driver/i.test(renderer);
  } catch {
    return false;
  }
}

/** Full motion: smooth scroll, custom cursor, live 3D. */
export function allowsRichMotion() {
  return !prefersReducedMotion() && !isLowPower();
}
