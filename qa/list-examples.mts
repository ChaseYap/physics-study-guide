import { units } from "../src/content/units";
for (const u of units) {
  console.log(`\n## ${u.number} ${u.slug}`);
  u.examples.forEach((e, i) => console.log(`${i + 1}. [${e.id}] ${e.title} :: ${e.prompt}\n   given: ${(e.given ?? []).join(" | ")}\n   answer: ${e.answer}`));
}
