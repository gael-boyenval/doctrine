import { describe, expect, it } from "vitest";
import { explainRule, formatRulesList, listPackRules } from "../src/explain.js";
import { loadPack } from "../src/packs.js";

describe("rules --pack", () => {
  it("lists rules from core-structure pack.yaml", () => {
    const rules = listPackRules("core-structure");
    const ids = rules.map((rule) => rule.ruleId);

    expect(ids).toEqual([
      "path-policy",
      "dependency-graph",
      "kit-foreign-use",
      "capability-door-oracles",
    ]);

    const pack = loadPack("core-structure");
    expect(pack).not.toBeNull();
    const listed = formatRulesList(pack!);
    expect(listed).toMatch(/^pack: core-structure@0\.1\.0/m);
    for (const id of ids) {
      expect(listed).toContain(id);
    }
  });

  it("explains a rule without a prior gate fail", () => {
    const result = explainRule("path-policy");

    expect(result.ruleId).toBe("path-policy");
    expect(result.packId).toBe("core-structure");
    expect(result.why.length).toBeGreaterThan(0);
    expect(result.claim).toMatch(/path policy/i);
    expect(result.trace).toContain("path-policy");
  });
});
