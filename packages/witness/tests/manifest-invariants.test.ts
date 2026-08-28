import { describe, expect, it } from "vitest";
import {
  canonicalEnforcedBy,
  manifestWhyUri,
  parseEnforcedBy,
} from "../src/manifest-invariants.js";

describe("manifest-invariants (unit)", () => {
  it("builds manifest whyUri paths", () => {
    expect(manifestWhyUri("INV-bank-scope")).toBe("manifest:invariants/INV-bank-scope");
  });

  it("returns unknown pins unchanged from canonicalEnforcedBy", () => {
    expect(canonicalEnforcedBy("test:tests/custom/foo.test.ts")).toBe("test:tests/custom/foo.test.ts");
  });

  it("parses pack pins", () => {
    expect(parseEnforcedBy("pack:layer-import-direction")).toEqual({
      kind: "pack",
      pack: "layer-import-direction",
    });
  });
});
