import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { explainRule } from "../src/explain.js";
import { runGate } from "../src/gate.js";
import {
  canonicalEnforcedBy,
  enrichFindingsWithManifest,
  legacyTestPins,
  parseEnforcedBy,
} from "../src/manifest-invariants.js";
import { mergeConfig } from "../src/merge-config.js";
import { formatL2Card } from "../src/render.js";

const fixturesDir = join(dirname(fileURLToPath(import.meta.url)), "..", "fixtures", "memory");
const layerImports = JSON.parse(
  readFileSync(join(fixturesDir, "findings", "layer-imports.json"), "utf8"),
);
const bankScope = JSON.parse(readFileSync(join(fixturesDir, "findings", "bank-scope.json"), "utf8"));

function config() {
  return mergeConfig(fixturesDir);
}

describe("witness gate (layer-import-direction / Memory slice 4)", () => {
  it("fails layer-imports with INV-layer-imports ruleId and whyUri", () => {
    const run = runGate(
      config(),
      "witness gate --pack layer-import-direction --section layer-imports",
      { pack: "layer-import-direction", section: "layer-imports" },
      { depcruiseJson: layerImports },
    );

    expect(run.status).toBe("fail");
    expect(run.findings).toHaveLength(1);
    expect(run.findings[0]!.ruleId).toBe("INV-layer-imports");
    expect(run.findings[0]!.whyUri).toBe("manifest:invariants/INV-layer-imports");
    expect(formatL2Card(run.findings[0]!)).toMatch(/whyUri: manifest:invariants\/INV-layer-imports/);
  });

  it("excludes tier-1 bank-scope from default gate (tierRoster [0])", () => {
    const run = runGate(
      config(),
      "witness gate --pack layer-import-direction",
      { pack: "layer-import-direction" },
      {
        depcruiseJson: { summary: { violations: [] } },
        adapterJson: { "adapter.bank-scope": bankScope },
      },
    );

    expect(run.findings.filter((finding) => finding.ruleId === "INV-bank-scope")).toEqual([]);
  });

  it("runs tier-1 bank-scope when section is explicit", () => {
    const run = runGate(
      config(),
      "witness gate --section bank-scope",
      { section: "bank-scope" },
      { adapterJson: { "adapter.bank-scope": bankScope } },
    );

    expect(run.status).toBe("fail");
    expect(run.findings[0]!.ruleId).toBe("INV-bank-scope");
    expect(run.findings[0]!.whyUri).toBe("manifest:invariants/INV-bank-scope");
    expect(run.findings[0]!.tier).toBe(1);
  });

  it("runs mounted bank-scope stub script", () => {
    const run = runGate(config(), "witness gate --section bank-scope", { section: "bank-scope" });
    expect(run.status).toBe("fail");
    expect(run.findings[0]!.adapterId).toBe("adapter.bank-scope");
  });

  it("explain pulls invariant statement for INV-layer-imports", () => {
    const explained = explainRule("INV-layer-imports", { manifest: config().manifest });
    expect(explained.whyUri).toBe("manifest:invariants/INV-layer-imports");
    expect(explained.invariant?.id).toBe("INV-layer-imports");
    expect(explained.invariant?.statement).toMatch(/no module imports across an edge/);
  });
});

describe("manifest-invariants", () => {
  it("parses rule and test enforced_by pins", () => {
    expect(parseEnforcedBy("rule:layer-import-direction/INV-layer-imports")).toEqual({
      kind: "rule",
      pack: "layer-import-direction",
      rule: "INV-layer-imports",
    });
    expect(parseEnforcedBy("test:tests/invariants/bank-scope.invariant.test.ts")).toEqual({
      kind: "test",
      path: "tests/invariants/bank-scope.invariant.test.ts",
    });
  });

  it("aliases legacy test pins to canonical rule pins", () => {
    expect(
      canonicalEnforcedBy("test:tests/invariants/bank-scope.invariant.test.ts"),
    ).toBe("rule:layer-import-direction/INV-bank-scope");
  });

  it("lists legacy test pins still on the manifest", () => {
    const legacy = legacyTestPins(config().manifest);
    expect(legacy.map((entry) => entry.id)).toEqual(["INV-bank-scope", "INV-heavy-deps-load-lazily"]);
  });

  it("enriches findings with manifest invariant whyUri", () => {
    const [enriched] = enrichFindingsWithManifest(
      [
        {
          ruleId: "INV-bank-scope",
          claim: "x",
          why: "",
          smell: "y",
          howToFix: "z",
          trace: "t",
          tier: 1,
          severity: "error",
          sources: [],
        },
      ],
      config().manifest,
    );
    expect(enriched!.whyUri).toBe("manifest:invariants/INV-bank-scope");
    expect(enriched!.why).toMatch(/bank_id/);
  });
});
