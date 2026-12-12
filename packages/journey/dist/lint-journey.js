#!/usr/bin/env node
/**
 * Generic journey bans. The host project supplies `rerun`.
 *
 *   node dist/lint-journey.js --self-test
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
/** Slug only. The actor trigram and the device code are annotations. */
const AUTHORED_JOURNEY_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/**
 * @param {string} actor
 * @param {string} device
 * @param {string} authoredId
 * @returns {string}
 */
export function resolveJourneyId(actor, device, authoredId) {
    return `${actor}-${device}-${authoredId}`;
}
const NEGATIVE_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'test-utils', 'negatives');
/**
 * Titles written in the spec. The linter reads the test, not journey.md.
 * @param {string} source
 * @param {'step' | 'outcome'} kind
 * @returns {string[]}
 */
function narrativeTitles(source, kind) {
    const re = new RegExp(`journey\\.${kind}\\(\\s*(['"])([\\s\\S]*?)\\1`, 'g');
    return [...source.matchAll(re)].map((match) => match[2]);
}
const QUOTES = new Set(['"', "'", '`']);
const OPEN_DELIM = { '(': ')', '{': '}', '[': ']' };
const CLOSE_DELIM = { ')': '(', '}': '{', ']': '[' };
const NAMED_STEP_BODY_FROM = 3;
const LINK_ARG_COUNT = 3;
const PACKAGE_ROOT_WALK_LIMIT = 8;
/**
 * One source character, skipping an escaped pair inside a quote.
 * `structural` is set only outside quotes.
 * @param {{ source: string, index: number, quote: string | null }} cursor
 */
function stepChar({ source, index, quote }) {
    const ch = source[index];
    if (quote) {
        if (ch === '\\') {
            return { index: index + 2, quote, text: ch + (source[index + 1] ?? ''), structural: null };
        }
        if (ch === quote)
            return { index: index + 1, quote: null, text: ch, structural: null };
        return { index: index + 1, quote, text: ch, structural: null };
    }
    if (QUOTES.has(ch))
        return { index: index + 1, quote: ch, text: ch, structural: null };
    return { index: index + 1, quote: null, text: ch, structural: ch };
}
/**
 * @param {{ source: string, openIndex: number, open: string, close: string }} span
 * @returns {number}
 */
function matchingDelim({ source, openIndex, open, close }) {
    let depth = 0;
    /** @type {string | null} */
    let quote = null;
    let i = openIndex;
    while (i < source.length) {
        const step = stepChar({ source, index: i, quote });
        quote = step.quote;
        if (step.structural === open)
            depth += 1;
        if (step.structural === close) {
            depth -= 1;
            if (depth === 0)
                return i;
        }
        i = step.index;
    }
    return -1;
}
/**
 * @param {string} source
 * @param {number} openIndex index of the opening paren
 * @returns {number}
 */
function matchingParen(source, openIndex) {
    return matchingDelim({ source, openIndex, open: '(', close: ')' });
}
/**
 * @param {string} source
 * @param {string} callee
 * @returns {string[]}
 */
function callArgs(source, callee) {
    const needle = `${callee}(`;
    const args = [];
    let from = 0;
    while (from < source.length) {
        const at = source.indexOf(needle, from);
        if (at === -1)
            break;
        if (at > 0 && /\w/.test(source[at - 1])) {
            from = at + 1;
            continue;
        }
        const open = at + needle.length - 1;
        const close = matchingParen(source, open);
        if (close === -1)
            break;
        args.push(source.slice(open + 1, close));
        from = close + 1;
    }
    return args;
}
/**
 * @param {string} args
 * @returns {string[]}
 */
/**
 * @param {number} depth
 * @param {string | null} ch
 * @returns {number}
 */
function adjustDepth(depth, ch) {
    if (ch && ch in OPEN_DELIM)
        return depth + 1;
    if (ch && ch in CLOSE_DELIM)
        return depth - 1;
    return depth;
}
/**
 * @param {string} args
 * @returns {string[]}
 */
function splitArgs(args) {
    const parts = [];
    let depth = 0;
    /** @type {string | null} */
    let quote = null;
    let buf = '';
    let i = 0;
    while (i < args.length) {
        const step = stepChar({ source: args, index: i, quote });
        quote = step.quote;
        const atComma = step.structural === ',' && depth === 0;
        if (atComma)
            parts.push(buf.trim());
        buf = atComma ? '' : buf + step.text;
        depth = adjustDepth(depth, step.structural);
        i = step.index;
    }
    if (buf.trim())
        parts.push(buf.trim());
    return parts;
}
/**
 * @param {string} arg
 * @returns {string | null}
 */
function stringLiteral(arg) {
    const match = arg.match(/^(['"`])([\s\S]*)\1$/);
    return match ? match[2] : null;
}
const REQUIRED_NARRATIVE = [
    ['user-story', 'User story'],
    ['goal', 'Goal'],
    ['mental-model', 'Mental model'],
];
const SETUP_FIELD = {
    'user-story': 'userStory',
    goal: 'goal',
    'mental-model': 'mentalModel',
    id: 'id',
    actor: 'actor',
    device: 'device',
};
/**
 * Annotation description, or the same fact written in setupJourney.
 * @param {string} source
 * @param {string} type
 * @returns {string}
 */
function authoredValue(source, type) {
    const fromAnnotation = annotationBody(source, type)?.trim() ?? '';
    if (fromAnnotation)
        return fromAnnotation;
    const field = SETUP_FIELD[type];
    if (!field)
        return '';
    if (field === 'actor') {
        const actor = source.match(/\bactor\s*:\s*config\.actor\.([A-Z][A-Z0-9]*)/);
        if (actor)
            return actor[1];
    }
    if (field === 'device') {
        const device = source.match(/\bdevice\s*:\s*config\.device\.([A-Z][A-Z0-9]*)/);
        if (device)
            return device[1];
    }
    const literal = source.match(new RegExp(`\\b${field}\\s*:\\s*(['"\`])([\\s\\S]*?)\\1`));
    return literal ? literal[2].trim() : '';
}
/**
 * @param {string} source
 * @returns {string}
 */
function paysForValue(source) {
    const fromAnnotation = annotationBody(source, 'pays-for')?.trim() ?? '';
    if (fromAnnotation)
        return fromAnnotation;
    const built = source.match(/paysFor\s*:\s*getJourneyName\(\s*config\.actor\.([A-Z][A-Z0-9]*)\s*,\s*config\.device\.([A-Z][A-Z0-9]*)\s*,\s*(['"`])([\w-]+)\3\s*\)/);
    if (built)
        return `${built[1]}-${built[2]}-${built[4]}`;
    const literal = source.match(/paysFor\s*:\s*(['"`])([\s\S]*?)\1/);
    return literal ? literal[2].trim() : '';
}
/**
 * @param {string} source
 * @param {string} type
 * @returns {string | null}
 */
function annotationBody(source, type) {
    const re = new RegExp(`type:\\s*['"\`]${type}['"\`][\\s\\S]{0,2000}?description:\\s*(['"\`])([\\s\\S]*?)\\1`);
    const match = source.match(re);
    return match ? match[2] : null;
}
/**
 * @param {string} source
 * @param {number} openIndex index of the opening brace
 * @returns {number}
 */
function matchingBrace(source, openIndex) {
    return matchingDelim({ source, openIndex, open: '{', close: '}' });
}
/**
 * @param {string} name
 * @param {string[]} sources
 * @returns {string}
 */
function functionBody(name, sources) {
    const re = new RegExp(`(?:async\\s+)?function\\s+${name}\\s*\\(`);
    for (const source of sources) {
        const match = re.exec(source);
        if (!match)
            continue;
        const openParen = source.indexOf('(', match.index);
        const closeParen = matchingParen(source, openParen);
        if (closeParen === -1)
            continue;
        const openBrace = source.indexOf('{', closeParen);
        if (openBrace === -1)
            continue;
        const closeBrace = matchingBrace(source, openBrace);
        if (closeBrace === -1)
            continue;
        return source.slice(openBrace, closeBrace + 1);
    }
    return '';
}
/**
 * @param {string | undefined} filePath
 * @param {string} source
 * @returns {string[]}
 */
function importedSources(filePath, source) {
    if (!filePath)
        return [];
    const dir = path.dirname(filePath);
    const texts = [];
    for (const match of source.matchAll(/from\s+['"](\.[^'"]+)['"]/g)) {
        const base = path.resolve(dir, match[1]);
        const candidate = [base, `${base}.ts`, `${base}.tsx`, `${base}.mjs`].find((file) => existsSync(file));
        if (candidate)
            texts.push(readFileSync(candidate, 'utf8'));
    }
    return texts;
}
/**
 * Real `substep(` calls in the step, plus `substep(` inside a helper this step
 * actually passes `{ substep }` to. A bare `{ substep }` argument is not a substep.
 * @param {string} body
 * @param {string[]} sources
 * @returns {number}
 */
function substepCount(body, sources) {
    const own = body.match(/\bsubstep\s*\(/g);
    let count = own ? own.length : 0;
    const names = new Set([...body.matchAll(/\b([A-Za-z_]\w*)\s*\(/g)].map((match) => match[1]));
    for (const name of names) {
        if (name === 'substep')
            continue;
        const forwards = callArgs(body, name).some((args) => /\{\s*substep\b/.test(args));
        if (!forwards)
            continue;
        const fn = functionBody(name, sources);
        const nested = fn.match(/\bsubstep\s*\(/g);
        if (nested)
            count += nested.length;
    }
    return count;
}
function missingSubstep(rel, rerun) {
    return {
        rule: 'journey-narrative / require-substep',
        what: `${rel} step has no substep`,
        why: 'A step is a beat made of sub-steps. Each sub-step chains actions and effects.',
        use: "await substep('I use the connect bypass', async ({ action, effect }) => { … })",
        rerun,
    };
}
/**
 * @param {object} input
 * @param {string} input.rel
 * @param {string} input.rerun
 * @param {Finding[]} input.findings
 * @param {string[]} input.sources
 * @param {string[]} input.parts
 * @param {string} input.first
 * @returns {boolean} true when the title is empty
 */
function lintLegacyStep({ rel, rerun, findings, sources, parts, first }) {
    findings.push({
        rule: 'journey-narrative / require-step-id',
        what: `${rel} step is missing a short id`,
        why: 'Every step has a short id. The long title is the second argument.',
        use: "await journey.step({ id: 'sign-in', userStory: 'I sign in', goal: 'Projects open only after I sign in.', mentalModel: 'I am on a sign-in page. I do not know if the projects behind it are mine.' }, async ({ substep }) => { … })",
        rerun,
    });
    if (substepCount(parts.slice(1).join(','), sources) < 1) {
        findings.push(missingSubstep(rel, rerun));
    }
    return !first.trim();
}
/**
 * @param {object} input
 * @param {string} input.rel
 * @param {string} input.rerun
 * @param {Finding[]} input.findings
 * @param {string} input.options
 */
function lintMentalModel({ rel, rerun, findings, options }) {
    const list = options.match(/mentalModel\s*:\s*\[([\s\S]*?)\]/);
    const items = list ? [...list[1].matchAll(/(['"`])([\s\S]*?)\1/g)].map((match) => match[2]) : null;
    const text = options.match(/mentalModel\s*:\s*(['"`])([\s\S]*?)\1/);
    const present = list || text;
    const empty = list
        ? !items || items.length === 0 || items.every((item) => !item.trim())
        : !text || !text[2].trim();
    if (present && !empty)
        return;
    findings.push({
        rule: present ? 'journey-narrative / empty-mental-model' : 'journey-narrative / require-mental-model',
        what: present ? `${rel} has an empty mentalModel` : `${rel} narrative step is missing mentalModel`,
        why: 'The mental model is the motivations, fears, and questions the actor carries into the step.',
        use: "mentalModel: 'I am on a sign-in page. I do not know if the projects behind it are mine.'",
        rerun,
    });
}
/**
 * @param {object} input
 * @param {string} input.rel
 * @param {string} input.rerun
 * @param {Finding[]} input.findings
 * @param {string[]} input.sources
 * @param {string[]} input.parts
 * @param {string} input.first
 * @param {string} input.second
 * @returns {boolean}
 */
function lintNamedStep({ rel, rerun, findings, sources, parts, first, second }) {
    if (!first.trim()) {
        findings.push({
            rule: 'journey-narrative / empty-step-id',
            what: `${rel} has an empty step short id`,
            why: 'The short id is how other journeys point at this step.',
            use: "await journey.step({ id: 'sign-in', userStory: 'I sign in', goal: '…', mentalModel: '…' }, async ({ substep }) => { … })",
            rerun,
        });
    }
    lintMentalModel({ rel, rerun, findings, options: parts[2] ?? '' });
    const body = parts.slice(NAMED_STEP_BODY_FROM).join(',');
    if (substepCount(body, sources) < 1)
        findings.push(missingSubstep(rel, rerun));
    return !second.trim();
}
/**
 * @param {object} input
 * @param {string} input.rel
 * @param {string} input.rerun
 * @param {Finding[]} input.findings
 * @param {string[]} input.sources
 * @param {string} input.args
 * @returns {boolean}
 */
function lintObjectStep({ rel, rerun, findings, sources, parts }) {
    const fields = parts[0] ?? '';
    const id = fields.match(/\bid\s*:\s*(['"`])([\s\S]*?)\1/);
    const userStory = fields.match(/\buserStory\s*:\s*(['"`])([\s\S]*?)\1/);
    if (!id || !id[2].trim()) {
        findings.push({
            rule: 'journey-narrative / empty-step-id',
            what: `${rel} has an empty step short id`,
            why: 'The short id is how other journeys point at this step.',
            use: "await journey.step({ id: 'sign-in', userStory: 'I sign in', goal: '…', mentalModel: '…' }, async ({ substep }) => { … })",
            rerun,
        });
    }
    lintMentalModel({ rel, rerun, findings, options: fields });
    const body = parts.slice(1).join(',');
    if (substepCount(body, sources) < 1)
        findings.push(missingSubstep(rel, rerun));
    return !userStory || !userStory[2].trim();
}
function lintStepCall({ rel, rerun, findings, sources, args }) {
    const parts = splitArgs(args);
    if ((parts[0] ?? '').trim().startsWith('{')) {
        return lintObjectStep({ rel, rerun, findings, sources, parts });
    }
    const first = stringLiteral(parts[0] ?? '');
    const second = stringLiteral(parts[1] ?? '');
    if (first === null)
        return false;
    if (second === null)
        return lintLegacyStep({ rel, rerun, findings, sources, parts, first });
    return lintNamedStep({ rel, rerun, findings, sources, parts, first, second });
}
/**
 * @param {object} input
 * @param {string} input.rel
 * @param {string} input.rerun
 * @param {Finding[]} input.findings
 * @param {string} input.args
 */
function lintSubstepCall({ rel, rerun, findings, args }) {
    const parts = splitArgs(args);
    const first = parts[0] ?? '';
    if (first.trim().startsWith('{')) {
        const userStory = first.match(/\buserStory\s*:\s*(['"`])([\s\S]*?)\1/);
        if (userStory && !userStory[2].trim()) {
            findings.push({
                rule: 'journey-narrative / empty-substep-title',
                what: `${rel} has an empty substep title`,
                why: 'The substep userStory is the heading written under the step.',
                use: "await substep({ userStory: 'I open the dialog', goal: '…', mentalModel: '…' }, async ({ effect }) => { … })",
                rerun,
            });
        }
        const body = parts.slice(1).join(',');
        if (/\beffect\s*\(/.test(body))
            return;
        findings.push({
            rule: 'journey-narrative / substep-needs-effect',
            what: `${rel} has a substep with no effect`,
            why: 'A substep records what changed. An action alone is not a claim.',
            use: "await effect('I see my account', { componentName: 'profile button', componentFile: 'src/components/header/ProfileButton.tsx' }, async () => { … })",
            rerun,
        });
        return;
    }
    const title = stringLiteral(first);
    if (title !== null && !title.trim()) {
        findings.push({
            rule: 'journey-narrative / empty-substep-title',
            what: `${rel} has an empty substep title`,
            why: 'The substep title is the heading written under the step.',
            use: "await substep('I use the connect bypass', async ({ effect }) => { … })",
            rerun,
        });
    }
    const body = parts.slice(1).join(',');
    if (/\beffect\s*\(/.test(body))
        return;
    findings.push({
        rule: 'journey-narrative / substep-needs-effect',
        what: `${rel} has a substep with no effect`,
        why: 'A substep records what changed. An action alone is not a claim.',
        use: "await effect('I see my account', { componentName: 'profile button', componentFile: 'src/components/header/ProfileButton.tsx' }, async () => { … })",
        rerun,
    });
}
/**
 * @param {object} input
 * @param {string} input.rel
 * @param {string} input.source
 * @param {string} input.rerun
 * @param {Finding[]} input.findings
 * @param {string[]} input.sources
 */
function lintNarrativeSteps({ rel, source, rerun, findings, sources }) {
    let sawEmptyTitle = false;
    for (const args of callArgs(source, 'journey.step')) {
        if (lintStepCall({ rel, rerun, findings, sources, args }))
            sawEmptyTitle = true;
    }
    if (sawEmptyTitle) {
        findings.push({
            rule: 'TJ-R12 / empty-step-title',
            what: `${rel} has an empty journey.step title`,
            why: 'The step title is the heading written into journey.md.',
            use: "await journey.step('signs in with the connect bypass', async () => { … })",
            rerun,
        });
    }
    for (const args of callArgs(source, 'substep')) {
        lintSubstepCall({ rel, rerun, findings, args });
    }
}
export function stepShortIds(source) {
    const ids = [];
    for (const args of callArgs(source, 'journey.step')) {
        const parts = splitArgs(args);
        const objectId = (parts[0] ?? '').match(/\bid\s*:\s*(['"`])([\s\S]*?)\1/);
        if (objectId) {
            ids.push(objectId[2]);
            continue;
        }
        const first = stringLiteral(parts[0] ?? '');
        const second = stringLiteral(parts[1] ?? '');
        if (first && second)
            ids.push(first);
    }
    return ids;
}
export function linkTargets(source, callee) {
    const found = [];
    for (const args of callArgs(source, callee)) {
        const parts = splitArgs(args).map((part) => stringLiteral(part));
        if (parts[0] && parts[1])
            found.push({ journey: parts[0], step: parts[1] });
    }
    return found;
}
export function branchTargets(source) {
    return [...linkTargets(source, 'branchTo'), ...linkTargets(source, 'continueTo')];
}
/**
 * @param {string | undefined} appRoot
 * @param {string | undefined} filePath
 * @param {string} component
 * @returns {boolean}
 */
/**
 * Used only when a caller does not pass `appRoot`.
 * Walks up from the spec until a directory contains both `src/` and `e2e/`.
 * @param {string | undefined} filePath
 * @returns {string | null}
 */
function walkedPackageRoot(filePath) {
    if (!filePath)
        return null;
    let dir = path.dirname(path.resolve(filePath));
    for (let i = 0; i < PACKAGE_ROOT_WALK_LIMIT; i += 1) {
        if (existsSync(path.join(dir, 'src')) && existsSync(path.join(dir, 'e2e')))
            return dir;
        const parent = path.dirname(dir);
        if (parent === dir)
            break;
        dir = parent;
    }
    return null;
}
function componentFileExists(appRoot, filePath, component) {
    const root = appRoot ? path.resolve(appRoot) : walkedPackageRoot(filePath);
    if (!root)
        return false;
    const resolved = path.resolve(root, component);
    const rel = path.relative(root, resolved);
    if (rel.startsWith('..') || path.isAbsolute(rel))
        return false;
    return existsSync(resolved) && statSync(resolved).isFile();
}
/**
 * @param {{ rel: string, source: string, sources: string[] }} input
 * @returns {{ label: string, body: string }[]}
 */
function beatTargets({ rel, source, sources }) {
    /** @type {{ label: string, body: string }[]} */
    const targets = [{ label: rel, body: source }];
    const imported = sources.slice(1);
    const names = new Set([...source.matchAll(/\b([A-Za-z_]\w*)\s*\(/g)].map((match) => match[1]));
    for (const name of names) {
        if (name === 'substep' || name === 'action' || name === 'effect')
            continue;
        const forwards = callArgs(source, name).some((args) => /\{\s*substep\b/.test(args));
        if (!forwards)
            continue;
        const fn = functionBody(name, imported);
        if (fn)
            targets.push({ label: `${rel} helper ${name}`, body: fn });
    }
    return targets;
}
/**
 * @param {object} input
 * @param {{ label: string, body: string }} input.target
 * @param {string} input.kind
 * @param {string} input.args
 * @param {string | undefined} input.filePath
 * @param {string | undefined} input.appRoot
 * @param {string} input.rerun
 * @param {Finding[]} input.findings
 */
function componentNameFromFile(file) {
    const stem = file.split(/[/\\]/).pop()?.replace(/\.[^.]+$/, '') ?? '';
    return stem
        .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
        .replace(/[._-]+/g, ' ')
        .trim()
        .toLowerCase()
        .replace(/\s+/g, ' ');
}
/**
 * @param {string} arg
 * @returns {{ name: string, file: string }}
 */
function componentSpec(arg) {
    const literal = stringLiteral(arg.trim());
    if (literal !== null)
        return { name: '', file: literal };
    const file = arg.match(/componentFile:\s*(['"`])([^'"`]+)\1/);
    const name = arg.match(/componentName:\s*(['"`])([^'"`]+)\1/);
    return {
        name: name?.[2]?.trim().replace(/\s+/g, ' ') ?? '',
        file: file?.[2]?.trim() ?? '',
    };
}
function lintOneBeat({ target, kind, args, filePath, appRoot, rerun, findings }) {
    const parts = splitArgs(args);
    const title = stringLiteral(parts[0] ?? '') ?? kind;
    const spec = componentSpec(parts[1] ?? '');
    const use = `await ${kind}('${title}', { componentName: 'profile button', componentFile: 'src/components/header/ProfileButton.tsx' }, async () => { … })`;
    if (!spec.file) {
        findings.push({
            rule: 'journey-narrative / beat-component',
            what: `${target.label} ${kind} "${title}" is missing a component file`,
            why: 'Name the component that owns the behavior. A click belongs to that owner, not to the control that was clicked.',
            use,
            rerun,
        });
        return;
    }
    const expected = componentNameFromFile(spec.file);
    if (spec.name.toLowerCase() !== expected) {
        findings.push({
            rule: 'journey-narrative / beat-component-name',
            what: `${target.label} ${kind} "${title}" component name must be "${expected}"`,
            why: 'componentName is the owning component file in words. Capture writes it on a component shot.',
            use,
            rerun,
        });
    }
    if (!filePath || componentFileExists(appRoot, filePath, spec.file))
        return;
    findings.push({
        rule: 'journey-narrative / beat-component-missing',
        what: `${target.label} ${kind} "${title}" points at ${spec.file}, which is not a file`,
        why: 'The component path is relative to the app root and has to exist.',
        use,
        rerun,
    });
}
/**
 * @param {object} input
 * @param {string} input.rel
 * @param {string} input.source
 * @param {string | undefined} input.filePath
 * @param {string | undefined} input.appRoot
 * @param {string} input.rerun
 * @param {Finding[]} input.findings
 * @param {string[]} input.sources
 */
function lintBeatComponents({ rel, source, filePath, appRoot, rerun, findings, sources }) {
    for (const target of beatTargets({ rel, source, sources })) {
        for (const kind of ['action', 'effect']) {
            for (const args of callArgs(target.body, kind)) {
                lintOneBeat({ target, kind, args, filePath, appRoot, rerun, findings });
            }
        }
    }
}
/** @type {{ when: (source: string) => boolean, rule: string, what: (rel: string) => string, why: string, use: string }[]} */
const PATTERN_BANS = [
    {
        when: (source) => /from\s+['"]@playwright\/test['"]/.test(source),
        rule: 'TJ-3.3 / raw-playwright-import',
        what: (rel) => `${rel} imports @playwright/test`,
        why: 'Only the project journey fixture may bind the raw Playwright test API.',
        use: 'Import { test, expect } from the project journey fixture.',
    },
    {
        when: (source) => /\btest\.only\b|\bdescribe\.only\b/.test(source),
        rule: 'TJ-3.4 / no-focused-test',
        what: (rel) => `${rel} contains .only`,
        why: 'Focused tests silently shrink the smoke gate.',
        use: 'Remove .only',
    },
    {
        when: (source) => /\btest\.skip\b|\bdescribe\.skip\b|\bfixme\b/i.test(source),
        rule: 'TJ-3.4 / no-skipped-test',
        what: (rel) => `${rel} contains skip/fixme`,
        why: 'Skipped critical journeys hide debt as green.',
        use: 'Delete or quarantine outside @smoke; do not skip in place.',
    },
    {
        when: (source) => /@quarantine/.test(source) && /@smoke/.test(source),
        rule: 'TJ-3.5 / quarantine-not-smoke',
        what: (rel) => `${rel} is both @quarantine and @smoke`,
        why: 'Quarantined debt must not count toward required smoke.',
        use: 'Drop @smoke while quarantined.',
    },
    {
        when: (source) => /\bpage\.route\s*\(|\broute\.fulfill\s*\(/.test(source),
        rule: 'TJ-3.3 / first-party-interception',
        what: (rel) => `${rel} intercepts network in the journey`,
        why: 'First-party must stay real; doubles belong at external boundaries.',
        use: 'Remove page.route / fulfill from journey specs.',
    },
    {
        when: (source) => source.includes('force: true'),
        rule: 'TJ-3.3 / forced-action',
        what: (rel) => `${rel} uses { force: true }`,
        why: 'Forced clicks mask visibility/intercept bugs.',
        use: 'Fix the locator or UI; remove force.',
    },
    {
        when: (source) => source.includes('waitForTimeout'),
        rule: 'TJ-3.3 / fixed-wait',
        what: (rel) => `${rel} uses waitForTimeout`,
        why: 'Fixed sleeps are flake machines and hide readiness.',
        use: 'Wait on a user-visible locator / assertion instead.',
    },
];
/** @type {{ pattern: RegExp, rule: string, what: (rel: string) => string, why: string, use: string }[]} */
const REQUIRED_CALLS = [
    {
        pattern: /journey\.enter\s*\(/,
        rule: 'TJ-2.4 / one-door',
        what: (rel) => `${rel} never calls journey.enter()`,
        why: 'Every journey needs exactly one declared product door.',
        use: 'await journey.enter(entry)',
    },
    {
        pattern: /journey\.step\s*\(/,
        rule: 'TJ-R12 / named-steps',
        what: (rel) => `${rel} never calls journey.step()`,
        why: 'Progress must be named steps, not an anonymous script.',
        use: "await journey.step('…', async () => { … })",
    },
    {
        pattern: /journey\.outcome\s*\(/,
        rule: 'TJ-2.7 / durable-outcome',
        what: (rel) => `${rel} never calls journey.outcome()`,
        why: 'A journey without a terminal outcome is a tour, not a claim.',
        use: "await journey.outcome('…', async ({ freshPage }) => { … })",
    },
];
/**
 * @param {{ rel: string, source: string, rerun: string, findings: Finding[] }} ctx
 */
function lintPatternBans(ctx) {
    for (const ban of PATTERN_BANS) {
        if (!ban.when(ctx.source))
            continue;
        ctx.findings.push({
            rule: ban.rule,
            what: ban.what(ctx.rel),
            why: ban.why,
            use: ban.use,
            rerun: ctx.rerun,
        });
    }
}
/**
 * @param {{ rel: string, source: string, rerun: string, findings: Finding[] }} ctx
 */
function lintRequiredCalls(ctx) {
    for (const call of REQUIRED_CALLS) {
        if (call.pattern.test(ctx.source))
            continue;
        ctx.findings.push({
            rule: call.rule,
            what: call.what(ctx.rel),
            why: call.why,
            use: call.use,
            rerun: ctx.rerun,
        });
    }
}
/**
 * @param {{ rel: string, source: string, rerun: string, fixtureImport: string, findings: Finding[] }} ctx
 */
function lintFixtureImport(ctx) {
    const escaped = ctx.fixtureImport.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`from\\s+['"]${escaped}['"]`).test(ctx.source))
        return;
    ctx.findings.push({
        rule: 'TJ-3.3 / fixture-import',
        what: `${ctx.rel} does not import test from ${ctx.fixtureImport}`,
        why: 'The journey fixture is what provides enter, step, and outcome.',
        use: `import { test, expect } from '${ctx.fixtureImport}'`,
        rerun: ctx.rerun,
    });
}
/**
 * @param {{ rel: string, source: string, rerun: string, findings: Finding[] }} ctx
 * @param {string} callee
 */
function lintOneLink(ctx, callee) {
    for (const args of callArgs(ctx.source, callee)) {
        const parts = splitArgs(args).map((part) => stringLiteral(part));
        const head = parts.slice(0, LINK_ARG_COUNT);
        const missing = parts.length < LINK_ARG_COUNT || head.some((part) => part === null || !part.trim());
        if (missing) {
            ctx.findings.push({
                rule: 'journey-narrative / branch-target',
                what: `${ctx.rel} ${callee} is missing a journey id, a target step id, or a description`,
                why: 'A link names a real journey and the step it lands on.',
                use: "branchTo('create-print', 'make-project', 'A signed-in user would create a print.')",
                rerun: ctx.rerun,
            });
            continue;
        }
        if (!AUTHORED_JOURNEY_ID.test(parts[0])) {
            ctx.findings.push({
                rule: 'journey-narrative / link-slug',
                what: `${ctx.rel} ${callee} names ${parts[0]}, which is not a slug`,
                why: 'branchTo and continueTo take the journey slug. Capture adds this persona and this device.',
                use: "branchTo('create-print', 'make-project', 'A signed-in user would create a print.')",
                rerun: ctx.rerun,
            });
        }
    }
}
/**
 * A link slug has to be a journey on the same persona and the same device.
 * @param {{ rel: string, source: string }[]} specs
 * @param {string} rerun
 * @returns {Finding[]}
 */
export function scanLinkScope(specs, rerun) {
    /** @type {Map<string, { actor: string, device: string, steps: Set<string> }>} */
    const byFull = new Map();
    /** @type {Map<string, { actor: string, device: string }[]>} */
    const bySlug = new Map();
    for (const spec of specs) {
        const actor = authoredValue(spec.source, 'actor');
        const device = authoredValue(spec.source, 'device');
        const slug = authoredValue(spec.source, 'id');
        if (!actor || !device || !slug)
            continue;
        byFull.set(resolveJourneyId(actor, device, slug), {
            actor,
            device,
            steps: new Set(stepShortIds(spec.source)),
        });
        const list = bySlug.get(slug) ?? [];
        list.push({ actor, device });
        bySlug.set(slug, list);
    }
    const findings = [];
    const use = "branchTo('create-print', 'make-project', '…')";
    for (const spec of specs) {
        const actor = authoredValue(spec.source, 'actor');
        const device = authoredValue(spec.source, 'device');
        if (!actor || !device)
            continue;
        for (const link of branchTargets(spec.source)) {
            if (!AUTHORED_JOURNEY_ID.test(link.journey)) {
                findings.push({
                    rule: 'journey-topology / same-persona-device',
                    what: `${spec.rel} links to ${link.journey}, which names a persona or a device`,
                    why: 'branchTo and continueTo take the slug. The link stays on this persona and this device.',
                    use,
                    rerun,
                });
                continue;
            }
            const known = byFull.get(resolveJourneyId(actor, device, link.journey));
            if (!known) {
                const other = (bySlug.get(link.journey) ?? []).find((item) => item.actor !== actor || item.device !== device);
                findings.push(other
                    ? {
                        rule: 'journey-topology / same-persona-device',
                        what: `${spec.rel} links to ${link.journey}, which is ${other.actor} on ${other.device}, not ${actor} on ${device}`,
                        why: 'A branch or a continuation stays on the same persona and the same device.',
                        use,
                        rerun,
                    }
                    : {
                        rule: 'journey-topology / unresolved-journey',
                        what: `${spec.rel} links to ${link.journey}, which is not a journey on ${actor} ${device}`,
                        why: 'A branch is only written when that slug exists for this persona and this device.',
                        use,
                        rerun,
                    });
                continue;
            }
            if (!known.steps.has(link.step)) {
                findings.push({
                    rule: 'journey-topology / unresolved-step',
                    what: `${spec.rel} links to ${link.journey} step ${link.step}, which that journey does not have`,
                    why: 'The link lands on a step short id in the target journey.',
                    use,
                    rerun,
                });
            }
        }
    }
    return findings;
}
/**
 * `pays-for` names a full journey id that has to exist in this set.
 * @param {{ rel: string, source: string }[]} specs
 * @param {string} rerun
 * @returns {Finding[]}
 */
export function scanPaysFor(specs, rerun) {
    /** @type {Set<string>} */
    const known = new Set();
    for (const spec of specs) {
        const actor = authoredValue(spec.source, 'actor');
        const device = authoredValue(spec.source, 'device');
        const slug = authoredValue(spec.source, 'id');
        if (!actor || !device || !slug)
            continue;
        known.add(resolveJourneyId(actor, device, slug));
    }
    const findings = [];
    for (const spec of specs) {
        const paysFor = paysForValue(spec.source);
        if (!paysFor || known.has(paysFor))
            continue;
        findings.push({
            rule: 'journey-topology / unresolved-journey',
            what: `${spec.rel} pays-for ${paysFor}, which is not a journey id`,
            why: 'A prerequisite is an edge on the graph. The id has to be a journey in this set.',
            use: "{ type: 'pays-for', description: 'VST-D-open-projects' }",
            rerun,
        });
    }
    return findings;
}
/**
 * A helper must not open a second door. The host chooses which files to pass.
 * @param {{ rel: string, source: string, rerun: string }} input
 * @returns {Finding[]}
 */
export function scanHelperNavigation({ rel, source, rerun, }) {
    if (!/\bpage\.goto\s*\(/.test(source) && !/\bpage\.reload\s*\(/.test(source))
        return [];
    return [
        {
            rule: 'TJ-3.3 / helper-hidden-navigation',
            what: `${rel} navigates (page.goto/reload)`,
            why: 'Page objects and intents must never hide a second door.',
            use: 'Remove navigation. The journey enters once, through journey.enter.',
            rerun,
        },
    ];
}
/**
 * The actor is the persona trigram. The id annotation does not repeat it.
 * @param {{ rel: string, source: string, rerun: string, findings: Finding[] }} ctx
 * @param {{ id: string, file: string }[] | undefined} personas
 * @param {string | undefined} appRoot
 */
function lintActor(ctx, personas, appRoot) {
    const actor = authoredValue(ctx.source, 'actor');
    const authored = authoredValue(ctx.source, 'id');
    if (!actor) {
        ctx.findings.push({
            rule: 'journey-narrative / require-actor',
            what: `${ctx.rel} is missing an actor`,
            why: 'The persona trigram is the actor annotation. Capture puts it in front of the id.',
            use: "{ type: 'actor', description: 'MYA' }",
            rerun: ctx.rerun,
        });
    }
    else if (personas) {
        const persona = personas.find((item) => item.id === actor);
        if (!persona) {
            ctx.findings.push({
                rule: 'journey-narrative / unknown-actor',
                what: `${ctx.rel} actor ${actor} is not a persona`,
                why: 'The actor has to be a key in the journey config.',
                use: "{ type: 'actor', description: 'MYA' }",
                rerun: ctx.rerun,
            });
        }
        else if (appRoot && !existsSync(path.resolve(appRoot, persona.file))) {
            ctx.findings.push({
                rule: 'journey-narrative / actor-file',
                what: `${ctx.rel} actor ${persona.id} has no persona file at ${persona.file}`,
                why: 'Each persona is a markdown portrait.',
                use: `file: './e2e/personas/${persona.id}.md'`,
                rerun: ctx.rerun,
            });
        }
    }
    if (authored && !AUTHORED_JOURNEY_ID.test(authored)) {
        ctx.findings.push({
            rule: 'journey-narrative / journey-id-shape',
            what: `${ctx.rel} id ${authored} includes the actor or the device`,
            why: 'The id annotation is the slug. Capture adds the actor and the device.',
            use: "{ type: 'id', description: 'save-piece' }",
            rerun: ctx.rerun,
        });
    }
}
/**
 * @param {{ rel: string, source: string, rerun: string, findings: Finding[] }} ctx
 * @param {{ id: string, viewport?: { width: number, height: number } }[] | undefined} devices
 */
function lintDevice(ctx, devices) {
    const deviceId = authoredValue(ctx.source, 'device');
    if (!deviceId) {
        ctx.findings.push({
            rule: 'journey-narrative / require-device',
            what: `${ctx.rel} is missing a device`,
            why: 'The device code is an annotation. Its name and viewport live in the journey config.',
            use: "{ type: 'device', description: 'D' }",
            rerun: ctx.rerun,
        });
        return;
    }
    if (!devices)
        return;
    const device = devices.find((item) => item.id === deviceId);
    if (!device) {
        ctx.findings.push({
            rule: 'journey-narrative / unknown-device',
            what: `${ctx.rel} device ${deviceId} is not in the journey config`,
            why: 'The device has to be a key in the journey config.',
            use: "{ type: 'device', description: 'D' }",
            rerun: ctx.rerun,
        });
        return;
    }
    const width = device.viewport?.width;
    const height = device.viewport?.height;
    if (!Number.isInteger(width) || width < 1 || !Number.isInteger(height) || height < 1) {
        ctx.findings.push({
            rule: 'journey-narrative / device-viewport',
            what: `${ctx.rel} device ${deviceId} has no viewport`,
            why: 'Each device names the viewport the journey runs in.',
            use: "D: { name: 'desktop', viewport: { width: 1280, height: 800 } }",
            rerun: ctx.rerun,
        });
    }
}
function lintRequiredText(ctx, spec) {
    const body = authoredValue(ctx.source, spec.type);
    if (body.trim())
        return;
    ctx.findings.push({
        rule: spec.rule,
        what: `${ctx.rel} is missing a ${spec.label}`,
        why: spec.why,
        use: spec.use,
        rerun: ctx.rerun,
    });
}
/**
 * Spec basename is `{persona}-{device}-{id}.spec.ts`.
 * Persona ids and device ids come from the journey config.
 * A device counts only when its viewport is a positive size.
 * @param {{ rel: string, filePath: string | undefined, source: string, rerun: string, personas: { id: string }[] | undefined, devices: { id: string, viewport?: { width: number, height: number } }[] | undefined, findings: Finding[] }} input
 */
function lintSpecFilename({ rel, filePath, source, rerun, personas, devices, findings }) {
    if (!personas?.length || !devices?.length)
        return;
    const actor = authoredValue(source, 'actor');
    const deviceId = authoredValue(source, 'device');
    const slug = authoredValue(source, 'id');
    if (!actor || !deviceId || !slug)
        return;
    if (!personas.some((item) => item.id === actor))
        return;
    const device = devices.find((item) => item.id === deviceId);
    const width = device?.viewport?.width;
    const height = device?.viewport?.height;
    if (!device || !Number.isInteger(width) || width < 1 || !Number.isInteger(height) || height < 1)
        return;
    const expected = `${actor}-${deviceId}-${slug}.spec.ts`;
    const base = path.basename(filePath || rel);
    if (base === expected)
        return;
    findings.push({
        rule: 'journey-config / spec-filename',
        what: `${base} is not a name from the journey config. Expected ${expected}.`,
        why: 'The spec file is {persona}-{device}-{id}.spec.ts. Those persona and device ids are keys in the journey config, and the device brings its viewport.',
        use: `Rename the file to ${expected}.`,
        rerun,
    });
}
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
export function scanGenericBans({ rel, source, rerun, fixtureImport, filePath, appRoot, personas, devices, }) {
    const findings = [];
    const ctx = { rel, source, rerun, fixtureImport, findings };
    lintSpecFilename({ rel, filePath, source, rerun, personas, devices, findings });
    lintPatternBans(ctx);
    lintFixtureImport(ctx);
    lintRequiredCalls(ctx);
    const sources = [source, ...importedSources(filePath, source)];
    lintNarrativeSteps({ rel, source, rerun, findings, sources });
    lintBeatComponents({ rel, source, filePath, appRoot, rerun, findings, sources });
    if (narrativeTitles(source, 'outcome').some((title) => !title.trim())) {
        findings.push({
            rule: 'TJ-2.7 / empty-outcome-title',
            what: `${rel} has an empty journey.outcome title`,
            why: 'The outcome title is the last heading written into journey.md.',
            use: "await journey.outcome('a fresh session shows the project', async () => { … })",
            rerun,
        });
    }
    for (const callee of ['branchTo', 'continueTo'])
        lintOneLink(ctx, callee);
    lintDevice(ctx, devices);
    lintActor(ctx, personas, appRoot);
    lintRequiredText(ctx, {
        type: 'id',
        rule: 'journey-narrative / require-journey-id',
        label: 'journey short id',
        why: 'The id annotation is the slug. Capture adds the actor and the device.',
        use: "{ type: 'id', description: 'open-projects' }",
    });
    for (const [type, label] of REQUIRED_NARRATIVE) {
        lintRequiredText(ctx, {
            type,
            rule: `journey-narrative / require-${type}`,
            label: `${label} annotation`,
            why: 'User story, goal, and mental model are mandatory. The body is markdown written into journey.md.',
            use: `{ type: '${type}', description: \`…markdown…\` }`,
        });
    }
    return findings;
}
/**
 * Per-spec standards that do not name a project.
 * @param {{ rel: string, source: string, rerun: string }} input
 * @returns {Finding[]}
 */
export function scanJourneyStandards({ rel, source, rerun, }) {
    const findings = [];
    if (/from\s+['"]@\//.test(source) || /from\s+['"]\.\.\/\.\.\/src\//.test(source)) {
        findings.push({
            rule: 'TJ-3.3 / production-import',
            what: `${rel} imports production internals`,
            why: 'Journeys exercise the UI surface, not server modules.',
            use: 'Remove @/ and src/ imports; use UI intents only.',
            rerun,
        });
    }
    const journeyTag = /@journey/.test(source) || /\bsetupJourney\s*\(/.test(source);
    if ((!/\btag:\s*\[/.test(source) && !/\btags:\s*\[/.test(source) && !/\bsetupJourney\s*\(/.test(source)) || !journeyTag) {
        findings.push({
            rule: 'TJ-3.4 / require-journey-tag',
            what: `${rel} is missing @journey tag`,
            why: 'Tag selection and honesty lint need a stable @journey marker.',
            use: "tag: ['@journey', ...]",
            rerun,
        });
    }
    const withoutFreshGoto = source.replace(/freshPage\.goto\s*\([^)]*\)/g, '');
    if (/page\.goto\s*\(/.test(withoutFreshGoto) ||
        /\bpage\.reload\s*\(/.test(source) ||
        /\bpage\.goBack\s*\(/.test(source) ||
        /\bpage\.goForward\s*\(/.test(source)) {
        findings.push({
            rule: 'TJ-3.3 / navigation-after-entry',
            what: `${rel} navigates the actor page outside journey.enter`,
            why: 'Second doors and reloads break one-door honesty.',
            use: 'Use UI clicks after enter; freshPage.goto only inside journey.outcome.',
            rerun,
        });
    }
    if (/\baddCookies\s*\(/.test(source) ||
        source.includes('localStorage.setItem') ||
        source.includes('sessionStorage.setItem')) {
        findings.push({
            rule: 'TJ-3.3 / storage-mutation',
            what: `${rel} mutates cookies/storage after entry`,
            why: 'Auth shortcuts must be declared fixtures, not ad-hoc storage writes.',
            use: 'Declare the session in the project setup.',
            rerun,
        });
    }
    return findings;
}
/**
 * Read one spec and throw when it breaks a journey standard.
 * Called from the journey fixture before the test body runs.
 * @param {{ filePath: string, appRoot: string, fixtureImport: string, personas?: { id: string, file: string }[], devices?: { id: string, viewport?: { width: number, height: number } }[] }} input
 */
export function assertJourneySpec({ filePath, appRoot, fixtureImport, personas, devices, }) {
    const source = readFileSync(filePath, 'utf8');
    const rel = path.basename(filePath);
    const rerun = 'playwright test';
    const findings = [
        ...scanJourneyStandards({ rel, source, rerun }),
        ...scanGenericBans({ rel, source, rerun, fixtureImport, filePath, appRoot, personas, devices }),
    ];
    if (findings.length === 0)
        return;
    const text = findings
        .map((finding) => `Rule:  ${finding.rule}\nWhat:  ${finding.what}\nUse:   ${finding.use}`)
        .join('\n\n');
    throw new Error(`journey spec is not valid\n\n${text}`);
}
/** @param {string} source @returns {string | null} */
function readExpectRule(source) {
    const match = source.match(/@expect-rule:\s*(.+)/);
    return match ? match[1].trim() : null;
}
/** @returns {number} */
export function runGenericSelfTest() {
    if (!existsSync(NEGATIVE_DIR)) {
        console.error('Missing test-utils/negatives/ for --self-test');
        return 1;
    }
    const files = readdirSync(NEGATIVE_DIR).filter((name) => name.endsWith('.bad.ts'));
    if (files.length === 0) {
        console.error('No *.bad.ts negatives found in test-utils/negatives');
        return 1;
    }
    let failed = 0;
    for (const name of files) {
        const source = readFileSync(path.join(NEGATIVE_DIR, name), 'utf8');
        const expected = readExpectRule(source);
        if (!expected) {
            failed += 1;
            console.error('SELF-TEST FAIL: negative missing expect-rule', { name });
            continue;
        }
        const stem = name.replace(/\.bad\.ts$/, '');
        const findings = scanGenericBans({
            rel: `journeys/${stem}.spec.ts`,
            source,
            rerun: 'self-test',
            fixtureImport: '../fixtures/journey',
            filePath: path.join(NEGATIVE_DIR, name),
        });
        const hit = findings.some((finding) => finding.rule === expected);
        if (!hit) {
            failed += 1;
            const listed = findings.map((finding) => finding.rule).join(', ');
            console.error('SELF-TEST FAIL: negative did not trip', {
                name,
                expected,
                findings: listed.length > 0 ? listed : '(none)',
            });
        }
        else {
            console.log('SELF-TEST OK', { name, expected });
        }
    }
    return failed === 0 ? 0 : 1;
}
const isMain = process.argv[1] &&
    path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
    if (!process.argv.includes('--self-test')) {
        console.error('Usage: node dist/lint-journey.js --self-test');
        process.exit(1);
    }
    process.exit(runGenericSelfTest());
}
