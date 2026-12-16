/**
 * Content model. Every string may contain inline math between $ signs
 * (rendered with KaTeX at build time). Fields named `tex` or `work` are
 * display math and hold raw TeX without $ signs.
 */
export type Example = {
  id: string;
  title: string;
  prompt: string;
  given?: string[];
  find?: string;
  /** The equation you pick, as TeX. */
  equation?: string;
  /** Why this equation (or this move) is the right one. */
  why?: string;
  /** Substitution lines, as TeX. */
  work: string[];
  answer: string;
  note?: string;
};

export type Check = { q: string; a: string };

export type Practice = {
  q: string;
  work: string[];
  answer: string;
  note?: string;
};

export type Idea = { term: string; body: string };

export type Unit = {
  slug: string;
  number: string;
  title: string;
  /** One line for the unit card. */
  short: string;
  /** Opening paragraph on the unit page. */
  lede: string;
  /** What the final is likely to ask you to do with this unit. */
  onTheFinal: string[];
  /** Which class materials this unit was written from. */
  sources: string[];
  ideas: Idea[];
  examples: Example[];
  checks: Check[];
  traps: string[];
  practice: Practice[];
};
