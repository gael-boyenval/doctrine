#!/usr/bin/env node
// Gate: the skill's prose must agree with the vocabulary it ships.
//
// Two artifacts sit beside each other and nothing forced them to agree, which is
// how `evidence`, `ai-harness` and `ops` shipped in subjects.yaml while appearing
// zero times in the file agents actually read.
//
// Word boundaries are load-bearing. A substring count reported `ops` as covered
// three times when the true count was zero — it was matching "drops" and
// "Operator". A check that under-reports in the direction that raises no alarm is
// worse than no check.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const skillDir = join(dirname(fileURLToPath(import.meta.url)), "..", "skills", "memory-use");
const subjectsPath = join(skillDir, "subjects.yaml");
const skillPath = join(skillDir, "SKILL.md");

const subjects = readFileSync(subjectsPath, "utf8");
const skill = readFileSync(skillPath, "utf8");

// Parse name AND the `when:` prose. Reading only the names is the defect this
// gate exists to catch: two separate tools in this system parsed `^name:` and
// discarded the meaning, which is why the vocabulary's definitions had never
// been consumed by anything.
const entries = subjects
  .split(/^- name: /m)
  .slice(1)
  .map((block) => {
    const name = block.match(/^(\S+)/)[1];
    const prose = block.slice(name.length).replace(/^\s*when: >/, "").replace(/\s+/g, " ").trim();
    return { name, prose };
  });
const names = entries.map((e) => e.name);
if (names.length === 0) {
  console.error(`FAIL  no names parsed from ${subjectsPath}`);
  process.exit(1);
}

const failures = [];

// 1. Every shipped subject must be documented in the prose.
const undocumented = names.filter((name) => {
  const wordBoundary = new RegExp(`(?<![\\w-])${name}(?![\\w-])`);
  return !wordBoundary.test(skill);
});
if (undocumented.length > 0) {
  failures.push(`undocumented subjects (in subjects.yaml, absent from SKILL.md): ${undocumented.join(", ")}`);
}

// 2. The skill must declare a version, or no consumer can tell what it installed.
if (!/^version:\s*\S+/m.test(skill)) {
  failures.push("SKILL.md has no `version:` field — installed copies become unidentifiable");
}

// 3. Every `Not ... (other-name)` pointer inside a `when:` block must name a real
//    subject. These pointers are how the handbook separates neighbouring names, so
//    a dangling one means a rename or removal left a definition pointing at nothing.
const danglingPointers = [];
for (const { name, prose } of entries) {
  for (const [, target] of prose.matchAll(/\(([a-z-]+)\)/g)) {
    if (!names.includes(target) && target !== name) danglingPointers.push(`${name} -> (${target})`);
  }
}
if (danglingPointers.length > 0) {
  failures.push(`exclusion pointers naming a subject that does not exist: ${danglingPointers.join(", ")}`);
}

// 4. Where the skill defines a name inline, report which of the handbook's
//    exclusions that definition does not carry. Reported, never failed: the skill
//    abbreviates on purpose and only a human can say whether an omission misleads.
const definedInline = entries.filter(({ name }) =>
  new RegExp(`^\\s*[-*]\\s*\\*\\*\`${name}\`\\*\\*`, "m").test(skill),
);
const thinDefinitions = [];
for (const { name, prose } of definedInline) {
  const excluded = [...prose.matchAll(/\(([a-z-]+)\)/g)]
    .map(([, t]) => t)
    .filter((t) => names.includes(t) && t !== name);
  const skillParagraph = skill.match(new RegExp(`^\\s*[-*]\\s*\\*\\*\`${name}\`\\*\\*.*$`, "m"))?.[0] ?? "";
  const missing = excluded.filter((t) => !skillParagraph.includes(t));
  if (missing.length > 0) thinDefinitions.push(`${name} omits vs ${missing.join(", ")}`);
}

// 5. Names used in worked `subjects` arrays that the vocabulary does not contain.
//    Reported, never failed: the file deliberately carries anti-examples built on
//    invalid names. A human judges each one. This check must not claim to know
//    which are intentional, because it does not.
const used = new Set();
for (const match of skill.matchAll(/"subjects":\s*\[([^\]]*)\]/g)) {
  for (const token of match[1].matchAll(/"([^"]+)"/g)) used.add(token[1]);
}
const offVocabulary = [...used].filter((name) => !names.includes(name));

console.log(`checked ${new Date().toISOString()}`);
console.log(`  subjects.yaml  ${names.length} names`);
console.log(`  SKILL.md       ${skill.match(/^version:\s*(\S+)/m)?.[1] ?? "no version"}`);
if (offVocabulary.length > 0) {
  console.log(`  note: off-vocabulary names in subjects arrays: ${offVocabulary.join(", ")}`);
  console.log("        expected in anti-examples; confirm each is deliberate.");
}
if (thinDefinitions.length > 0) {
  console.log(`  note: inline definitions lighter than the handbook's:`);
  for (const line of thinDefinitions) console.log(`        ${line}`);
}

// State the limit. This gate compares presence and structure; it cannot tell you
// that two prose definitions of the same name agree, and a green run is not a
// claim that they do. `ai-harness` carried two contradictory definitions for four
// hours and no mechanical check available here would have caught it.
console.log("  scope: presence and structure only — does not verify prose agrees.");

if (failures.length > 0) {
  for (const failure of failures) console.error(`FAIL  ${failure}`);
  process.exit(1);
}
console.log("OK");
