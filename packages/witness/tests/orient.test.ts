import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { mergeConfig } from "../src/merge-config.js";
import { buildOrient } from "../src/orient.js";

const fixturesDir = join(dirname(fileURLToPath(import.meta.url)), "..", "fixtures");

describe("orient output shape", () => {
  it("returns L1 registry from fixture manifest + pinned pack", () => {
    const config = mergeConfig(fixturesDir);
    const orient = buildOrient(config);

    expect(orient.profile).toBe("murrmure-monorepo");
    expect(orient.packPins).toEqual(["core-structure"]);
    expect(orient.tierRoster).toEqual([0]);
    expect(orient.explainKinds).toEqual(["skill", "fixture", "live-browser"]);
    expect(orient.scopeFlags).toEqual([
      "--pack",
      "--rule",
      "--path",
      "--section",
      "--since",
      "--tier-max",
    ]);

    expect(orient.packs).toEqual([
      expect.objectContaining({
        id: "core-structure",
        version: "0.1.0",
        ruleIds: expect.arrayContaining([
          "path-policy",
          "dependency-graph",
          "kit-foreign-use",
          "capability-door-oracles",
        ]),
      }),
    ]);

    expect(orient.checks.length).toBeGreaterThan(0);
    expect(orient.checks).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: "path-policy",
          pack: "core-structure",
          tier: 0,
        }),
      ]),
    );
  });
});
