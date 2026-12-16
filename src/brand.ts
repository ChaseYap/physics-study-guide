/**
 * Brand source of truth.
 *
 * To rebrand, edit this file, the palette and fonts in src/styles/tokens.css,
 * and the font imports in src/fonts.ts. Nothing else hard-codes the brand.
 */
export const brand = {
  /** Type-only wordmark, no logo file. On a phone the header breaks it after the first word. */
  name: "Physics Study Guide",
  tagline: "Semester one, worked out.",
  /** Full product title, as the user asked for it. */
  product: "Physics first semester study guide",
  /** How the site talks. Used as a reference for anyone writing copy. */
  voice:
    "Calm and exact. Shows every step, names the trap before you fall in it, never shows off.",
  description:
    "A first-semester physics study guide: worked examples, quick checks and practice problems for every unit, from unit conversions to momentum.",
  /** Production URL (the Netlify site). Used for canonical links, the sitemap and social cards. */
  url: "https://physics-study-guide.netlify.app",
  links: {
    home: "/",
    units: "/#units",
    review: "/review",
  },
  footerNote:
    "Examples follow your class slides and textbook; your teacher's formula sheet is the final word on notation.",
} as const;

export type Brand = typeof brand;
