#!/usr/bin/env node
/**
 * Generic journey bans. The host project supplies `rerun`.
 *
 *   node dist/lint-journey.js --self-test
 */
/**
 * @param {string} actor
 * @param {string} device
 * @param {string} authoredId
 * @returns {string}
 */
export declare function resolveJourneyId(actor: string, device: string, authoredId: string): string;
export type Finding = {
    rule: string;
    what: string;
    why: string;
    use: string;
    rerun: string;
};
export declare function stepShortIds(source: string): string[];
export declare function linkTargets(source: string, callee: string): {
    journey: string;
    step: string;
}[];
export declare function branchTargets(source: string): {
    journey: string;
    step: string;
}[];
/**
 * A link slug has to be a journey on the same persona and the same device.
 * @param {{ rel: string, source: string }[]} specs
 * @param {string} rerun
 * @returns {Finding[]}
 */
export declare function scanLinkScope(specs: {
    rel: string;
    source: string;
}[], rerun: string): Finding[];
/**
 * `pays-for` names a full journey id that has to exist in this set.
 * @param {{ rel: string, source: string }[]} specs
 * @param {string} rerun
 * @returns {Finding[]}
 */
export declare function scanPaysFor(specs: {
    rel: string;
    source: string;
}[], rerun: string): Finding[];
/**
 * A helper must not open a second door. The host chooses which files to pass.
 * @param {{ rel: string, source: string, rerun: string }} input
 * @returns {Finding[]}
 */
export declare function scanHelperNavigation({ rel, source, rerun, }: {
    rel: string;
    source: string;
    rerun: string;
}): Finding[];
/**
 * @param {object} input
 * @param {string} input.rel
 * @param {string} input.source
 * @param {string} input.rerun
 * @param {string} input.fixtureImport
 * @param {string | undefined} input.filePath
 * @param {string | undefined} input.appRoot
 * @param {{ id: string, file: string }[] | undefined} input.personas
 * @param {{ id: string, viewport?: { width: number, height: number } }[] | undefined} input.devices
 * @returns {Finding[]}
 */
export declare function scanGenericBans({ rel, source, rerun, fixtureImport, filePath, appRoot, personas, devices, }: {
    rel: string;
    source: string;
    rerun: string;
    fixtureImport: string;
    filePath?: string;
    appRoot?: string;
    personas?: {
        id: string;
        file: string;
    }[];
    devices?: {
        id: string;
        viewport?: {
            width: number;
            height: number;
        };
    }[];
}): Finding[];
/**
 * Per-spec standards that do not name a project.
 * @param {{ rel: string, source: string, rerun: string }} input
 * @returns {Finding[]}
 */
export declare function scanJourneyStandards({ rel, source, rerun, }: {
    rel: string;
    source: string;
    rerun: string;
}): Finding[];
/**
 * Read one spec and throw when it breaks a journey standard.
 * Called from the journey fixture before the test body runs.
 * @param {{ filePath: string, appRoot: string, fixtureImport: string, personas?: { id: string, file: string }[], devices?: { id: string, viewport?: { width: number, height: number } }[] }} input
 */
export declare function assertJourneySpec({ filePath, appRoot, fixtureImport, personas, devices, }: {
    filePath: string;
    appRoot: string;
    fixtureImport: string;
    personas?: {
        id: string;
        file: string;
    }[];
    devices?: {
        id: string;
        viewport?: {
            width: number;
            height: number;
        };
    }[];
}): void;
/** @returns {number} */
export declare function runGenericSelfTest(): number;
