import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { assertL2Complete } from "../src/legacy.js";
import { loadPack } from "../src/packs.js";
import { parsePathCensusJson } from "../src/parsers/path-census.js";
import { formatL2Card } from "../src/render.js";

const fixturesDir = join(dirname(fileURLToPath(import.meta.url)), "..", "fixtures");
const violations = JSON.parse(readFileSync(join(fixturesDir, "path-census", "violations.json"), "utf8"));

describe("parsers/path-census", () => {
  const pack = loadPack("core-structure")!;

  it("maps fixture debt to L2-complete path-policy findings", () => {
    const findings = parsePathCensusJson(violations, { pack });
    expect(findings).toHaveLength(1);
    expect(findings[0]!.ruleId).toBe("path-policy");
    expect(findings[0]!.section).toBe("path-policy");
    expect(findings[0]!.smell).toMatch(/path-role-marker/);
    assertL2Complete(findings[0]!);
    expect(findings[0]!.sources).toContain("path-census");
  });

  it("renders L2 cards from path-census findings", () => {
    const [finding] = parsePathCensusJson(violations, { pack, section: "path-policy" });
    const card = formatL2Card(finding!);
    expect(card).toMatch(/ruleId: path-policy/);
    expect(card).toMatch(/trace: witness gate --rule path-policy --section path-policy/);
  });
});
