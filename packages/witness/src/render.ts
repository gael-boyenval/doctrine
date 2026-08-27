import { assertL2Complete } from "./legacy.js";
import { HUMAN_CAP, type Finding, type Scope, type WitnessRun } from "./types.js";

export { HUMAN_CAP };

/** L2 action card — claim + smell + why + howToFix + trace. Sources stay in JSON / explain. */
export function formatL2Card(finding: Finding): string {
  const lines = [
    `ruleId: ${finding.ruleId}`,
    `claim: ${finding.claim}`,
    `smell: ${finding.smell}`,
    `why: ${finding.why}`,
    `howToFix: ${finding.howToFix}`,
    `trace: ${finding.trace}`,
  ];
  if (finding.whyUri) lines.push(`whyUri: ${finding.whyUri}`);
  return lines.join("\n");
}

export function renderHumanCards(
  findings: Finding[],
  cap = HUMAN_CAP,
): { text: string; truncated: number } {
  for (const finding of findings) assertL2Complete(finding);
  const shown = findings.slice(0, cap);
  const truncated = Math.max(0, findings.length - cap);
  const cards = shown.map(formatL2Card).join("\n\n");
  if (truncated === 0) return { text: cards, truncated };
  const pointer = `+${truncated} more (see --json or witness frontier)`;
  return { text: cards ? `${cards}\n\n${pointer}` : pointer, truncated };
}

export function buildWitnessRun(input: {
  witness?: string;
  command: string;
  profile: string;
  status: WitnessRun["status"];
  findings: Finding[];
  scope?: Scope;
  stale?: string[];
  humanFindings?: Finding[];
}): WitnessRun {
  const humanFindings = input.humanFindings ?? input.findings;
  const humanTruncated = Math.max(0, humanFindings.length - HUMAN_CAP);
  return {
    witness: input.witness ?? "orchestrator",
    command: input.command,
    profile: input.profile,
    status: input.status,
    findingCount: input.findings.length,
    findings: input.findings,
    session: {
      scope: input.scope ?? {},
      humanCap: HUMAN_CAP,
      humanTruncated,
      stale: input.stale ?? [],
      humanFindings,
    },
  };
}
