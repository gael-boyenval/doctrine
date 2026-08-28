import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { runGate } from "../src/gate.js";
import { mergeConfig } from "../src/merge-config.js";
import { parseCustomAdapterJson } from "../src/parsers/custom-adapter.js";
import { loadPack } from "../src/packs.js";
import { formatL2Card } from "../src/render.js";

const root = dirname(fileURLToPath(import.meta.url));
const gDir = join(root, "..", "fixtures", "g-workspace");
const ombreDir = join(root, "..", "fixtures", "ombre");
const deskDir = join(root, "..", "fixtures", "desk");

const profileHonesty = JSON.parse(
  readFileSync(join(gDir, "findings", "profile-honesty.json"), "utf8"),
);
const extractEval = JSON.parse(readFileSync(join(ombreDir, "findings", "extract-eval.json"), "utf8"));

describe("witness gate (slice 5 — G-workspace)", () => {
  const config = () => mergeConfig(gDir);

  it("fails profile-honesty with donor-shaped L2 card", () => {
    const run = runGate(
      config(),
      "witness gate --pack profile-honesty",
      { pack: "profile-honesty" },
      { adapterJson: { "adapter.profile-honesty-check": profileHonesty } },
    );
    expect(run.status).toBe("fail");
    expect(run.findings[0]!.ruleId).toBe("DE-1.2 / second-dialect");
    expect(run.findings[0]!.whyUri).toBe("recipe:DE-1.2");
    expect(formatL2Card(run.findings[0]!)).toMatch(/howToFix:/);
  });

  it("passes profile-slots on green fixture", () => {
    const run = runGate(config(), "witness gate --pack profile-slots", { pack: "profile-slots" });
    expect(run.status).toBe("pass");
  });

  it("fails journey-spine section", () => {
    const run = runGate(config(), "witness gate --pack journey-spine", { pack: "journey-spine" });
    expect(run.status).toBe("fail");
    expect(run.findings[0]!.ruleId).toBe("TJ-3.3 / fixture-import");
  });

  it("excludes tier-1 turbo adapter from default gate", () => {
    const run = runGate(config(), "witness gate", {});
    expect(run.findings.some((f) => f.ruleId === "GW-MONOREPO-AFFECTED")).toBe(false);
  });
});

describe("witness gate (slice 6 — Ombre)", () => {
  const config = () => mergeConfig(ombreDir);

  it("passes bot-space-tier0 default gate", () => {
    const run = runGate(config(), "witness gate --pack bot-space-tier0", { pack: "bot-space-tier0" });
    expect(run.status).toBe("pass");
  });

  it("fails extract-eval with contrast + replay when section explicit", () => {
    const run = runGate(
      config(),
      "witness gate --pack bot-extract-contract --section extract-eval",
      { pack: "bot-extract-contract", section: "extract-eval" },
      { adapterJson: { "adapter.bot-extract-eval": extractEval } },
    );
    expect(run.status).toBe("fail");
    expect(run.findings[0]!.ruleId).toBe("BOT-EXTRACT-TAG-PICTURE");
    expect(run.findings[0]!.contrast).toEqual({
      expected: "profiles[] count >= 1",
      actual: "profiles[] count 0",
    });
    expect(run.findings[0]!.replay?.evalScripts).toContain("evals/tag-picture.js");
  });
});

describe("witness gate (slice 7 — desk)", () => {
  const config = () => mergeConfig(deskDir);

  it("fails router-orient sessions placement", () => {
    const run = runGate(config(), "witness gate --pack router-orient", { pack: "router-orient" });
    expect(run.status).toBe("fail");
    expect(run.findings[0]!.ruleId).toBe("DESK-ORIENT-SESSIONS");
  });

  it("passes desk-placement on green fixture", () => {
    const run = runGate(config(), "witness gate --pack desk-placement", { pack: "desk-placement" });
    expect(run.status).toBe("pass");
  });
});

describe("custom-adapter legacy boundary", () => {
  it("maps Rule/What/Why/Use/Rerun at adapter JSON boundary", () => {
    const pack = loadPack("profile-honesty")!;
    const findings = parseCustomAdapterJson(
      [
        {
          Rule: "DE-1.2 / second-dialect",
          What: "dialect drift",
          Why: "parity",
          Use: "fix dialect",
          Rerun: "pnpm check:profiles",
        },
      ],
      {
        pack,
        adapter: {
          adapterId: "adapter.profile-honesty-check",
          tier: 0,
          ruleIds: ["DE-1.2 / second-dialect"],
        },
        section: "profile-honesty",
      },
    );
    expect(findings[0]!.smell).toBe("dialect drift");
    expect(findings[0]!.trace).toBe("pnpm check:profiles");
  });
});
