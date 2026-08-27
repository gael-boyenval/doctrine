import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { CompositeNotImplementedError, ParserNotImplementedError, runGate } from "../src/gate.js";
import { mergeConfig, resolveDepcruiseTargets, resolveDepcruiseConfig } from "../src/merge-config.js";
import { formatL2Card, renderHumanCards } from "../src/render.js";

const fixturesDir = join(dirname(fileURLToPath(import.meta.url)), "..", "fixtures");
const violations = JSON.parse(readFileSync(join(fixturesDir, "depcruise", "violations.json"), "utf8"));
const empty = JSON.parse(readFileSync(join(fixturesDir, "depcruise", "empty.json"), "utf8"));

function config() {
  return mergeConfig(fixturesDir);
}

describe("witness gate (core-structure)", () => {
  it("emits findings for --section dependency-graph", () => {
    const run = runGate(config(), "witness gate --section dependency-graph", { section: "dependency-graph" }, {
      depcruiseJson: violations,
    });

    expect(run.status).toBe("fail");
    expect(run.findings).toHaveLength(1);
    expect(run.findings[0]!.ruleId).toBe("dependency-graph");
    expect(run.findings[0]!.trace).toBe(
      "witness gate --rule dependency-graph --section dependency-graph --path packages/a/src/index.ts",
    );
  });

  it("renders L2 cards on a failing section gate", () => {
    const run = runGate(config(), "witness gate --section dependency-graph", { section: "dependency-graph" }, {
      depcruiseJson: violations,
    });
    const { text } = renderHumanCards(run.findings);
    const card = formatL2Card(run.findings[0]!);

    expect(text).toBe(card);
    expect(card).toMatch(/claim: The dependency graph matches manifest layer edges/);
    expect(card).toMatch(/why: A cycle or undeclared edge/);
    expect(card).toMatch(/howToFix: Break the cycle/);
  });

  it("empty graph passes", () => {
    const run = runGate(config(), "witness gate --section dependency-graph", { section: "dependency-graph" }, {
      depcruiseJson: empty,
    });

    expect(run.status).toBe("pass");
    expect(run.findings).toEqual([]);
    expect(run.findingCount).toBe(0);
  });

  it("scopes --pack core-structure --section path-policy to path-census", () => {
    const run = runGate(
      config(),
      "witness gate --pack core-structure --section path-policy",
      { pack: "core-structure", section: "path-policy" },
      { pathCensusJson: JSON.parse(readFileSync(join(fixturesDir, "path-census", "violations.json"), "utf8")) },
    );

    expect(run.findings.map((finding) => finding.ruleId)).toEqual(["path-policy"]);
    expect(run.findings[0]!.adapterId).toBe("parsers/path-census");
    expect(run.status).toBe("fail");
  });

  it("runs path-policy via fixture script when path_census is mounted", () => {
    const run = runGate(config(), "witness gate --section path-policy", { section: "path-policy" });
    expect(run.findings).toHaveLength(1);
    expect(run.status).toBe("fail");
  });

  it("throws composite not implemented for kit-foreign-use section", () => {
    expect(() =>
      runGate(config(), "witness gate --section kit-foreign-use", { section: "kit-foreign-use" }, {
        depcruiseJson: violations,
      }),
    ).toThrow(CompositeNotImplementedError);
  });

  it("records stale sections when running an unscoped pack gate", () => {
    const run = runGate(config(), "witness gate --pack core-structure", { pack: "core-structure" }, {
      depcruiseJson: empty,
      pathCensusJson: [],
    });

    expect(run.status).toBe("pass");
    expect(run.session?.stale.length).toBeGreaterThan(0);
    expect(run.session?.stale).toContain("section:dead-production-surface");
    expect(run.session?.stale).toContain("section:kit-foreign-use");
  });

  it("scopes --path glob prefix without dropping depcruise findings", () => {
    const run = runGate(
      config(),
      "witness gate --section dependency-graph --path packages/**",
      { section: "dependency-graph", path: "packages/**" },
      { depcruiseJson: violations },
    );

    expect(run.findings).toHaveLength(1);
    expect(run.findings[0]!.ruleId).toBe("dependency-graph");
  });

  it("returns parser not implemented when knip/rev-dep/vitest sections are requested", () => {
    expect(() =>
      runGate(config(), "witness gate --section dead-production-surface", { section: "dead-production-surface" }),
    ).toThrow(ParserNotImplementedError);
    expect(() => runGate(config(), "witness gate --section coverage", { section: "coverage" })).toThrow(
      /parser not implemented: parsers\/vitest/,
    );
    expect(() => runGate(config(), "witness gate --section duplication", { section: "duplication" })).toThrow(
      /parser not implemented: parsers\/rev-dep/,
    );
  });

  it("keeps pack pin validation from slice 1", () => {
    expect(() => mergeConfig(fixturesDir)).not.toThrow();
    expect(config().packPins).toEqual([{ id: "core-structure", version: "0.1.0" }]);
  });
});
