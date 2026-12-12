/**
 * Generic journey fixture factory.
 *
 * `createJourneyTest` returns a Playwright `test` extended with two fixtures:
 * `actor` and `journey`. Specs import that `test` from the host fixture, not
 * from this file and not from `@playwright/test`.
 *
 * The factory owns the narrative shape (`enter`, `step`, `observe`, `outcome`,
 * sub-steps, actions, effects, links) and opens capture from the host config.
 * The host owns anything that names a product: which storage-state file an
 * authenticated outcome reuses, and the actor object the spec receives.
 *
 * Capture is off when the config says so. A closed session leaves every
 * `checkpoint` and beat shot as a no-op. The assertions still run.
 */
import { assertJourneySpec } from "../lint-journey.js";
import { test as base, expect, } from '@playwright/test';
import { deviceFor } from "../define-journey-config.js";
import { slugify, } from "./capture.js";
import { createCaptureSession } from "./create-capture-session.js";
export { createCaptureSession } from "./create-capture-session.js";
const ASCII_BEFORE_A = 64;
function substepLetter(count) {
    return String.fromCharCode(ASCII_BEFORE_A + count);
}
function beatToken(used, subId, title, shot, componentName) {
    const slug = slugify(title);
    const name = slug.length > 0 ? slug : 'beat';
    const frame = shot === 'component' ? `component--${slugify(componentName)}--` : '';
    let token = `${subId}--${frame}${name}`;
    let n = 2;
    while (used.has(token)) {
        token = `${subId}--${frame}${name}--${n}`;
        n += 1;
    }
    used.add(token);
    return token;
}
function shotOf(target) {
    if (!target)
        return undefined;
    return target === 'page' ? 'page' : 'component';
}
const AUTHORED_JOURNEY_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
function linkedJourneyId(testInfo, slug) {
    if (!AUTHORED_JOURNEY_ID.test(slug)) {
        throw new Error(`branchTo and continueTo take the journey slug ("${slug}"). They stay on this persona and this device.`);
    }
    const actor = testInfo.annotations.find((item) => item.type === 'actor')?.description?.trim();
    const device = testInfo.annotations.find((item) => item.type === 'device')?.description?.trim();
    if (!actor || !device) {
        throw new Error('branchTo and continueTo need an actor and a device on this journey');
    }
    return `${actor}-${device}-${slug}`;
}
async function recordPlainStep(input) {
    const { page, capture, title, body } = input;
    await base.step(title, body);
    await capture?.checkpoint(page, { kind: 'step', title });
}
async function recordNarrativeStep(input) {
    const { page, capture, testInfo, id, title, options, body } = input;
    const mentalModel = options?.mentalModel ?? '';
    if (!mentalModel.trim()) {
        throw new Error(`journey.step(${id}) needs a mental model`);
    }
    const opened = capture ? await capture.beginStep(page, { id, title, goal: options?.goal ?? '', mentalModel }) : null;
    const stepNumber = opened?.stepNumber ?? 1;
    const substeps = [];
    const branches = [];
    const continuations = [];
    const substepCount = { n: 0 };
    const captureBeat = captureBeatFor(opened);
    const resolveLink = (slug) => linkedJourneyId(testInfo, slug);
    await base.step(title, async () => {
        await body(narrativeTools({
            branches,
            continuations,
            substeps,
            stepNumber,
            captureBeat,
            substepCount,
            resolveLink,
        }));
    });
    await opened?.finish({ substeps, branches, continuations });
}
function narrativeTools(input) {
    const { branches, continuations, substeps, stepNumber, captureBeat, substepCount, resolveLink } = input;
    const remember = (list, slug, stepId, description) => {
        list.push({ journeyId: resolveLink(slug), stepId, description });
    };
    return {
        branchTo(journeyId, stepId, description) {
            remember(branches, journeyId, stepId, description);
        },
        continueTo(journeyId, stepId, description) {
            remember(continuations, journeyId, stepId, description);
        },
        async substep(titleOrFields, subBody) {
            substepCount.n += 1;
            const subId = `${stepNumber}${substepLetter(substepCount.n)}`;
            const fields = typeof titleOrFields === 'string'
                ? { userStory: titleOrFields, goal: '', mentalModel: '' }
                : titleOrFields;
            substeps.push(await runSubstep({
                subTitle: fields.userStory,
                goal: fields.goal,
                mentalModel: fields.mentalModel,
                subBody,
                subId,
                captureBeat,
                resolveLink,
            }));
        },
    };
}
function captureBeatFor(opened) {
    return async (token, target) => {
        if (!opened || !target)
            return undefined;
        return opened.captureTarget(target, token);
    };
}
async function runSubstep(input) {
    const { subTitle, goal, mentalModel, subBody, subId, captureBeat, resolveLink } = input;
    const beats = [];
    const subBranches = [];
    const subContinuations = [];
    const usedTokens = new Set();
    const remember = (list, slug, stepId, description) => {
        list.push({ journeyId: resolveLink(slug), stepId, description });
    };
    await base.step(subTitle, async () => {
        await subBody({
            branchTo(journeyId, stepId, description) {
                remember(subBranches, journeyId, stepId, description);
            },
            continueTo(journeyId, stepId, description) {
                remember(subContinuations, journeyId, stepId, description);
            },
            async action(beatTitle, component, beatBody, beatOptions) {
                const shot = shotOf(beatOptions?.capture);
                const evidence = await captureBeat(beatToken(usedTokens, subId, beatTitle, shot, component.componentName), beatOptions?.capture);
                await base.step(beatTitle, beatBody);
                beats.push({
                    kind: 'action',
                    title: beatTitle,
                    component: component.componentFile,
                    componentName: component.componentName,
                    shot,
                    evidence,
                });
            },
            async effect(beatTitle, component, beatBody, beatOptions) {
                await base.step(beatTitle, beatBody);
                const shot = shotOf(beatOptions?.capture);
                beats.push({
                    kind: 'effect',
                    title: beatTitle,
                    component: component.componentFile,
                    componentName: component.componentName,
                    shot,
                    evidence: await captureBeat(beatToken(usedTokens, subId, beatTitle, shot, component.componentName), beatOptions?.capture),
                });
            },
        });
    });
    if (!beats.some((beat) => beat.kind === 'effect')) {
        throw new Error(`substep "${subTitle}" needs an effect`);
    }
    return {
        id: subId,
        title: subTitle,
        goal,
        mentalModel,
        beats,
        branches: subBranches,
        continuations: subContinuations,
    };
}
function createJourneyApi(input) {
    const { page, browser, testInfo, options } = input;
    let entered = false;
    const capture = createCaptureSession(options.config, testInfo);
    return {
        async enter(entry) {
            if (entered) {
                throw new Error('journey.enter() may run once — already entered');
            }
            entered = true;
            testInfo.annotations.push({ type: 'entry-kind', description: entry.kind }, { type: 'entry-path', description: entry.path });
            if (entry.auth === 'required') {
                testInfo.annotations.push({
                    type: 'entry-auth',
                    description: 'storageState',
                });
            }
            await page.goto(entry.path);
            await capture?.checkpoint(page, { kind: 'entry', title: entry.path });
        },
        async step(idOrTitle, titleOrBody, stepOptions, body) {
            if (typeof idOrTitle === 'object') {
                const fields = idOrTitle;
                const stepBody = titleOrBody;
                if (typeof stepBody !== 'function')
                    throw new Error(`journey.step(${fields.id}) is missing its body`);
                await recordNarrativeStep({
                    page,
                    capture,
                    testInfo,
                    id: fields.id,
                    title: fields.userStory,
                    options: { goal: fields.goal, mentalModel: fields.mentalModel },
                    body: stepBody,
                });
                return;
            }
            if (typeof titleOrBody === 'function') {
                await recordPlainStep({ page, capture, title: idOrTitle, body: titleOrBody });
                return;
            }
            if (!body || typeof titleOrBody !== 'string')
                throw new Error(`journey.step(${idOrTitle}) is missing its body`);
            await recordNarrativeStep({
                page,
                capture,
                testInfo,
                id: idOrTitle,
                title: titleOrBody,
                options: stepOptions ?? { goal: '', mentalModel: '' },
                body,
            });
        },
        async observe(name, observeOptions) {
            await expect(observeOptions.ready).toBeVisible();
            await capture?.checkpoint(page, { kind: 'observe', title: name });
        },
        async outcome(title, body) {
            await base.step(`outcome: ${title}`, async () => {
                const device = deviceFor(options.config, testInfo);
                const context = await browser.newContext({
                    viewport: device.viewport,
                    colorScheme: device.colorScheme,
                    locale: device.locale,
                    timezoneId: device.timezoneId,
                    reducedMotion: device.reducedMotion,
                    baseURL: testInfo.project.use.baseURL,
                    storageState: options.storageState(testInfo),
                });
                try {
                    const freshPage = await context.newPage();
                    await body({ freshPage });
                    await capture?.checkpoint(freshPage, {
                        kind: 'outcome',
                        title,
                        context: 'fresh-session',
                    });
                }
                finally {
                    await context.close();
                }
            });
        },
    };
}
/**
 * Build the Playwright `test` the host re-exports.
 *
 * Extends the base runner with:
 * - `actor` — the value returned by {@link JourneyTestOptions.actor}
 * - `journey` — {@link JourneyApi}, wired to the test's `page`, `browser`, and `TestInfo`
 *
 * `expect` stays the one from `@playwright/test`. The host re-exports it beside `test`.
 *
 * @param options - Host config, outcome storage state, and the actor value. See {@link JourneyTestOptions}.
 * @returns A `test` whose fixtures include `actor` and `journey` on top of Playwright's own.
 */
export function createJourneyTest(options) {
    const deviceOf = (testInfo) => deviceFor(options.config, testInfo);
    const playwrightTest = base.extend({
        viewport: async ({}, use, testInfo) => {
            await use(deviceOf(testInfo).viewport);
        },
        colorScheme: async ({}, use, testInfo) => {
            await use(deviceOf(testInfo).colorScheme);
        },
        locale: async ({}, use, testInfo) => {
            await use(deviceOf(testInfo).locale);
        },
        timezoneId: async ({}, use, testInfo) => {
            await use(deviceOf(testInfo).timezoneId);
        },
        contextOptions: async ({}, use, testInfo) => {
            const projectOptions = testInfo.project.use.contextOptions ?? {};
            await use({
                ...projectOptions,
                reducedMotion: deviceOf(testInfo).reducedMotion,
            });
        },
        actor: async ({}, use, testInfo) => {
            await use(await options.actor(testInfo));
        },
        journey: async ({ page, browser }, use, testInfo) => {
            const specFile = testInfo._requireFile || testInfo.file;
            await assertJourneySpec({
                filePath: specFile,
                appRoot: options.config.appRoot,
                fixtureImport: options.fixtureImport,
                personas: Object.entries(options.config.personas).map(([id, persona]) => ({
                    id,
                    file: persona.file,
                })),
                devices: Object.entries(options.config.devices).map(([id, device]) => ({
                    id,
                    viewport: device.viewport,
                })),
            });
            await options.actor(testInfo);
            await use(createJourneyApi({ page, browser, testInfo, options }));
        },
    });
    return playwrightTest;
}
