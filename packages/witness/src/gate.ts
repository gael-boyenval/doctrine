import { buildWitnessRun } from "./render.js";
import type { MergedConfig, Scope, WitnessRun } from "./types.js";

export const GATE_STUB_MESSAGE = "no parsers yet";

export function runGateStub(
  config: MergedConfig,
  command: string,
  scope: Scope = {},
): WitnessRun {
  return buildWitnessRun({
    witness: scope.pack ?? "orchestrator",
    command,
    profile: config.profile,
    status: "pass",
    findings: [],
    scope,
  });
}
