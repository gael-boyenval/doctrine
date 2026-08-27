import { describe, expect, it } from "vitest";
import { assertL2Complete, assertNoLegacyKeys, mapLegacyFinding } from "../src/legacy.js";

const donorRaw = {
  Rule: "DE-1.2 / second-dialect",
  What: "second-dialect.bad.json references a non-postgres dialect",
  Why: "A second dialect splits the ledger and breaks PGlite/Neon parity.",
  Use: "Keep a single postgresql dialect + drizzle/ ledger.",
  Rerun: "pnpm check:profiles",
  tier: 0,
  severity: "error",
  sources: ["scripts/_profile-honesty/negatives/second-dialect.bad.json"],
};

describe("mapLegacyFinding", () => {
  it("maps Rule/What/Why/Use/Rerun and drops aliases", () => {
    const finding = mapLegacyFinding(donorRaw);

    expect(finding.ruleId).toBe("DE-1.2 / second-dialect");
    expect(finding.smell).toBe("second-dialect.bad.json references a non-postgres dialect");
    expect(finding.why).toBe("A second dialect splits the ledger and breaks PGlite/Neon parity.");
    expect(finding.howToFix).toBe("Keep a single postgresql dialect + drizzle/ ledger.");
    expect(finding.trace).toBe("pnpm check:profiles");
    expect(finding.claim).toBe("DE-1.2 / second-dialect");

    expect(finding).not.toHaveProperty("Rule");
    expect(finding).not.toHaveProperty("What");
    expect(finding).not.toHaveProperty("Why");
    expect(finding).not.toHaveProperty("Use");
    expect(finding).not.toHaveProperty("Rerun");
    assertNoLegacyKeys(finding);
  });

  it("prefers canonical keys when both alias and canonical are present", () => {
    const finding = mapLegacyFinding({
      ...donorRaw,
      ruleId: "canonical-id",
      smell: "canonical smell",
    });

    expect(finding.ruleId).toBe("canonical-id");
    expect(finding.smell).toBe("canonical smell");
    expect(finding).not.toHaveProperty("Rule");
    expect(finding).not.toHaveProperty("What");
  });

  it("rejects L2-incomplete findings via assertL2Complete", () => {
    const thin = mapLegacyFinding({ ruleId: "x", claim: "", smell: "", why: "", howToFix: "", trace: "", sources: [] });
    expect(() => assertL2Complete(thin)).toThrow(/L2 incomplete/);
  });
});
