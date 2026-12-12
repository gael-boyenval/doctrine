import { HUMAN_CAP, type Finding, type Scope, type WitnessRun } from "./types.js";
export { HUMAN_CAP };
/** L2 action card — claim + smell + why + howToFix + trace. Sources stay in JSON / explain. */
export declare function formatL2Card(finding: Finding): string;
export declare function renderHumanCards(findings: Finding[], cap?: number): {
    text: string;
    truncated: number;
};
export declare function buildWitnessRun(input: {
    witness?: string;
    command: string;
    profile: string;
    status: WitnessRun["status"];
    findings: Finding[];
    scope?: Scope;
    stale?: string[];
    humanFindings?: Finding[];
}): WitnessRun;
