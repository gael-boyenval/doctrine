import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { loadPack } from "../src/packs.js";
import { parseCustomAdapterJson } from "../src/parsers/custom-adapter.js";

const fixturesDir = join(dirname(fileURLToPath(import.meta.url)), "..", "fixtures", "doc-sync");
const knownGaps = JSON.parse(readFileSync(join(fixturesDir, "findings", "known-gaps.json"), "utf8"));

describe("parsers/custom-adapter", () => {
  const pack = loadPack("doc-sync")!;
  const adapter = {
    adapterId: "adapter.two-file-body-parity",
    script: "scripts/check-known-gaps-stub.mjs",
    tier: 0,
    severity: "error" as const,
    ruleIds: ["DOC-SYNC-KNOWN-GAPS"],
    sources: ["text-compare"],
  };

  it("maps adapter JSON to L2-complete findings", () => {
    const findings = parseCustomAdapterJson(knownGaps, {
      pack,
      adapter,
      section: "known-gaps",
    });

    expect(findings).toHaveLength(1);
    expect(findings[0]!.ruleId).toBe("DOC-SYNC-KNOWN-GAPS");
    expect(findings[0]!.section).toBe("known-gaps");
    expect(findings[0]!.claim).toMatch(/Known-gaps human doc/);
    expect(findings[0]!.trace).toMatch(/witness gate --rule DOC-SYNC-KNOWN-GAPS --section known-gaps/);
  });
});
