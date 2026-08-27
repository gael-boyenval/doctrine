import { describe, expect, it } from "vitest";
import { buildWitnessRun, formatL2Card, HUMAN_CAP, renderHumanCards } from "../src/render.js";
import type { Finding } from "../src/types.js";

function finding(n: number): Finding {
  return {
    ruleId: `DE-1.2 / hit-${n}`,
    claim: "Single postgresql dialect across ledger",
    smell: `probe ${n} references a non-postgres dialect`,
    why: "A second dialect splits the ledger and breaks PGlite/Neon parity.",
    howToFix: "Keep a single postgresql dialect + drizzle/ ledger.",
    trace: `witness gate --rule DE-1.2 / hit-${n}`,
    tier: 0,
    severity: "error",
    sources: [`scripts/_profile-honesty/negatives/${n}.bad.json`],
  };
}

describe("L2 card render", () => {
  it("inlines claim, smell, why, howToFix, and trace", () => {
    const card = formatL2Card(finding(1));

    expect(card).toMatch(/ruleId: DE-1\.2 \/ hit-1/);
    expect(card).toMatch(/claim: Single postgresql dialect across ledger/);
    expect(card).toMatch(/smell: probe 1 references a non-postgres dialect/);
    expect(card).toMatch(/why: A second dialect splits the ledger/);
    expect(card).toMatch(/howToFix: Keep a single postgresql dialect/);
    expect(card).toMatch(/trace: witness gate --rule DE-1\.2 \/ hit-1/);
    expect(card).not.toMatch(/^sources:/m);
  });

  it("caps human stderr at 5 and leaves JSON uncapped", () => {
    const findings = Array.from({ length: 7 }, (_, i) => finding(i + 1));
    const { text, truncated } = renderHumanCards(findings);

    expect(HUMAN_CAP).toBe(5);
    expect(truncated).toBe(2);
    expect(text.match(/^ruleId:/gm)?.length).toBe(5);
    expect(text).toMatch(/\+2 more/);

    const run = buildWitnessRun({
      command: "witness gate",
      profile: "postgres-hosted",
      status: "fail",
      findings,
    });

    expect(run.findingCount).toBe(7);
    expect(run.findings).toHaveLength(7);
    expect(run.session?.humanCap).toBe(5);
    expect(run.session?.humanTruncated).toBe(2);
  });
});
