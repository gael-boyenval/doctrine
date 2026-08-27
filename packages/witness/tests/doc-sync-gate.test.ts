import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { runCheck, runGate } from "../src/gate.js";
import { mergeConfig } from "../src/merge-config.js";
import { formatL2Card } from "../src/render.js";

const fixturesDir = join(dirname(fileURLToPath(import.meta.url)), "..", "fixtures", "doc-sync");
const knownGaps = JSON.parse(readFileSync(join(fixturesDir, "findings", "known-gaps.json"), "utf8"));
const trackerRefs = JSON.parse(readFileSync(join(fixturesDir, "findings", "tracker-refs.json"), "utf8"));

function config() {
  return mergeConfig(fixturesDir);
}

describe("witness gate (doc-sync)", () => {
  it("fails known-gaps via custom adapter", () => {
    const run = runGate(
      config(),
      "witness gate --pack doc-sync --section known-gaps",
      { pack: "doc-sync", section: "known-gaps" },
      { adapterJson: { "adapter.two-file-body-parity": knownGaps } },
    );

    expect(run.status).toBe("fail");
    expect(run.findings[0]!.ruleId).toBe("DOC-SYNC-KNOWN-GAPS");
    expect(run.findings[0]!.adapterId).toBe("adapter.two-file-body-parity");
    expect(formatL2Card(run.findings[0]!)).toMatch(/howToFix:/);
  });

  it("runs mounted adapter scripts for known-gaps", () => {
    const run = runGate(config(), "witness gate --section known-gaps", { section: "known-gaps" });
    expect(run.status).toBe("fail");
    expect(run.findings).toHaveLength(1);
  });

  it("keeps tracker-refs warns off gate status (failOnWarn false)", () => {
    const gate = runGate(
      config(),
      "witness gate --section tracker-refs",
      { section: "tracker-refs" },
      { adapterJson: { "adapter.tracker-path-refs": trackerRefs } },
    );
    const check = runCheck(
      config(),
      "witness check --section tracker-refs",
      { section: "tracker-refs" },
      { adapterJson: { "adapter.tracker-path-refs": trackerRefs } },
    );

    expect(gate.status).toBe("pass");
    expect(gate.findings).toHaveLength(1);
    expect(gate.findings[0]!.severity).toBe("warn");
    expect(check.findings).toHaveLength(1);
  });

  it("scopes --rule DOC-SYNC-KNOWN-GAPS", () => {
    const run = runGate(
      config(),
      "witness gate --rule DOC-SYNC-KNOWN-GAPS",
      { rule: "DOC-SYNC-KNOWN-GAPS" },
      { adapterJson: { "adapter.two-file-body-parity": knownGaps } },
    );

    expect(run.findings).toHaveLength(1);
    expect(run.findings[0]!.section).toBe("known-gaps");
  });
});
