import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { assertL2Complete } from "../src/legacy.js";
import { buildDepcruiseConfig, mergeConfig, resolveDepcruiseConfig, resolveDepcruiseTargets } from "../src/merge-config.js";
import { loadPack } from "../src/packs.js";
import { parseDepcruiseJson } from "../src/parsers/depcruise.js";
import { formatL2Card } from "../src/render.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const fixturesDir = join(root, "fixtures");
const violations = JSON.parse(readFileSync(join(fixturesDir, "depcruise", "violations.json"), "utf8"));
const empty = JSON.parse(readFileSync(join(fixturesDir, "depcruise", "empty.json"), "utf8"));

describe("parsers/depcruise", () => {
  const pack = loadPack("core-structure")!;

  it("maps fixture violations to L2-complete findings", () => {
    const findings = parseDepcruiseJson(violations, { pack });
    const ids = findings.map((finding) => finding.ruleId);

    expect(ids).toEqual(["path-policy", "dependency-graph", "kit-foreign-use"]);
    expect(findings[1]!.smell).toMatch(/Cycle:/);
    expect(findings[2]!.severity).toBe("warn");

    for (const finding of findings) {
      assertL2Complete(finding);
      expect(finding.sources).toContain("depcruise");
      expect(finding.trace).toMatch(/witness gate --rule /);
      expect(finding.trace).toMatch(/--section /);
    }
  });

  it("renders L2 cards from depcruise findings", () => {
    const [finding] = parseDepcruiseJson(violations, { pack, section: "dependency-graph" });
    expect(finding).toBeDefined();
    const card = formatL2Card(finding!);

    expect(card).toMatch(/ruleId: dependency-graph/);
    expect(card).toMatch(/claim: /);
    expect(card).toMatch(/smell: Cycle:/);
    expect(card).toMatch(/why: /);
    expect(card).toMatch(/howToFix: /);
    expect(card).toMatch(/trace: witness gate --rule dependency-graph --section dependency-graph/);
    expect(card).not.toMatch(/^sources:/m);
  });

  it("empty graph produces no findings", () => {
    expect(parseDepcruiseJson(empty, { pack })).toEqual([]);
  });

  it("formats cycle smells from depcruise object cycle entries", () => {
    const objectCycle = {
      summary: {
        violations: [
          {
            type: "cycle",
            from: "packages/a/src/index.ts",
            to: "packages/b/src/index.ts",
            cycle: [{ name: "packages/a/src/index.ts" }, { name: "packages/b/src/index.ts" }],
            rule: { severity: "error", name: "no-circular" },
          },
        ],
      },
    };
    const [finding] = parseDepcruiseJson(objectCycle, { pack, section: "dependency-graph" });
    expect(finding!.smell).toBe(
      "Cycle: packages/a/src/index.ts → packages/b/src/index.ts",
    );
    expect(finding!.section).toBe("dependency-graph");
  });

  it("section filter keeps only that mapped rule", () => {
    const pathPolicy = parseDepcruiseJson(violations, { pack, section: "path-policy" });
    expect(pathPolicy).toHaveLength(1);
    expect(pathPolicy[0]!.ruleId).toBe("path-policy");
    expect(pathPolicy[0]!.location?.file).toBe("apps/web/src/index.ts");
  });
});

describe("merge-config layers → depcruise", () => {
  it("passes manifest.layers into the depcruise config builder", () => {
    const config = mergeConfig(fixturesDir);
    expect(config.layers.map((layer) => layer.id)).toEqual(["apps", "packages"]);

    const depcruise = buildDepcruiseConfig(config.layers);
    const names = depcruise.forbidden.map((rule) => rule.name);

    expect(names).toContain("no-circular");
    expect(names).toContain("path-policy--packages");
    expect(names).not.toContain("path-policy--apps");

    const blocked = depcruise.forbidden.find((rule) => rule.name === "path-policy--packages");
    expect(blocked?.from).toEqual({ path: "^packages" });
    expect(blocked?.to).toEqual({ path: "^apps" });
  });

  it("uses manifest.paths.scan_roots when --path is omitted", () => {
    const config = mergeConfig(fixturesDir);
    expect(resolveDepcruiseTargets(config)).toEqual(["packages", "apps"]);
    expect(resolveDepcruiseTargets(config, "src/**")).toEqual(["src"]);
  });

  it("prefers donor depcruise config file when mounted", () => {
    const config = mergeConfig(fixturesDir);
    const donor = join(fixturesDir, "depcruise", "donor.config.cjs");
    config.paths.depcruise_config = "depcruise/donor.config.cjs";
    const resolved = resolveDepcruiseConfig(config);
    expect(resolved.kind).toBe("file");
    if (resolved.kind === "file") {
      expect(resolved.path).toBe(donor);
    }
  });
});
