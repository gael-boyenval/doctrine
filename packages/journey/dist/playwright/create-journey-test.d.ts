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
import { type Locator, type Page, type PlaywrightTestArgs, type PlaywrightTestOptions, type PlaywrightWorkerArgs, type PlaywrightWorkerOptions, type TestInfo, type TestType } from '@playwright/test';
import { type JourneyConfig, type PersonaInput } from '../define-journey-config.ts';
import type { Goal, MentalModel, Narrative } from '../narrative.ts';
import { type CaptureTarget } from './capture.ts';
export { createCaptureSession } from './create-capture-session.ts';
export type { CaptureSession } from './capture.ts';
/**
 * The single door a journey opens the product through.
 *
 * Structural on purpose. The host keeps its own catalog and passes one value
 * here. `kind` is the host's label and is copied onto the `entry-kind`
 * annotation. `path` is the URL passed to `page.goto`.
 */
export type JourneyEntry = {
    /** Host label for the door, such as `public-root`, `auth-root`, or `app-root`. */
    kind: string;
    /** Path `enter` navigates to. One navigation for the whole journey. */
    path: string;
    /**
     * Set to `'required'` when this door only makes sense with an authenticated
     * Playwright project. The factory records an `entry-auth` annotation.
     * It does not load storage state. The project config already did that for
     * the journey page.
     */
    auth?: 'required';
};
/** What `observe` waits on before it records the checkpoint. */
type ObserveOptions = {
    /** Locator that must be visible for the observation to count. */
    ready: Locator;
};
/**
 * Body of `outcome`.
 * `freshPage` belongs to a new browser context, not the journey page.
 */
type OutcomeBody = (args: {
    /** Page opened in the fresh context, with the host's outcome storage state. */
    freshPage: Page;
}) => Promise<void>;
/**
 * The component that owns the behavior this beat describes.
 * Name the owner, not the leaf control that was clicked.
 * A click on New project belongs to the projects shell. A shared button does not own that behavior.
 * `componentName` is that file in words: `ProjectsShell.tsx` is `projects shell`.
 * `componentFile` is the path relative to the app root.
 */
export type BeatComponent = {
    /**
     * Owner file in words. `ProjectsShell.tsx` is `projects shell`.
     * The component that owns this beat, not the control inside it.
     */
    componentName: string;
    /** Path of that owning component, relative to the app root. */
    componentFile: string;
};
/**
 * Per-beat capture choice.
 * Omit it, or pass `false`, and this beat writes no screenshot.
 */
type BeatOptions = {
    /**
     * Locator of the component named in the same beat, or `'page'` for the viewport.
     * A locator is a component shot. Its file name carries the component name.
     * An action is shot before its body, so the control is still on screen.
     * An effect is shot after its body, so the picture shows the assertion result.
     */
    capture?: CaptureTarget | false;
};
/**
 * Tools available inside one sub-step.
 * A sub-step is one moment. Chain `action` and `effect` in the order they happen.
 * The sub-step throws at the end when it recorded no `effect`.
 */
type SubstepTools = {
    /**
     * What the actor does.
     *
     * @param title - Actor-voiced label. Also the Playwright step name.
     * @param component - {@link BeatComponent.componentName} and {@link BeatComponent.componentFile}.
     * @param body - The click, fill, or other gesture. Runs after the action shot.
     * @param options - Optional beat shot. See {@link BeatOptions.capture}.
     */
    action: (title: string, component: BeatComponent, body: () => Promise<void>, options?: BeatOptions) => Promise<void>;
    /**
     * What the actor then sees. This is where the expectation lives.
     *
     * @param title - Actor-voiced label. Also the Playwright step name.
     * @param component - {@link BeatComponent.componentName} and {@link BeatComponent.componentFile}.
     * @param body - The assertion. The effect shot runs after this resolves.
     * @param options - Optional beat shot. See {@link BeatOptions.capture}.
     */
    effect: (title: string, component: BeatComponent, body: () => Promise<void>, options?: BeatOptions) => Promise<void>;
    /**
     * A fork the actor did not take.
     * Records a link only. It does not navigate.
     *
     * @param journeyId - Slug of a journey with this same persona and device.
     * @param stepId - Step id inside that journey where the fork would land.
     * @param description - Why this fork exists, in the actor's terms.
     */
    branchTo: (journeyId: string, stepId: string, description: string) => void;
    /**
     * The journey that picks up where this moment ends.
     * Records a link only. It does not navigate.
     * The target is this same persona on this same device.
     *
     * @param journeyId - Slug of the next journey.
     * @param stepId - Step id where that journey continues.
     * @param description - What is handed off.
     */
    continueTo: (journeyId: string, stepId: string, description: string) => void;
};
/**
 * Tools available inside a narrative step.
 * The step owns the mental model. Sub-steps own the beats.
 * `branchTo` and `continueTo` here attach the link to the step.
 * The same methods on {@link SubstepTools} attach it to the current sub-step.
 */
export type StepTools = {
    /**
     * One moment inside the step.
     * The sub-step title should not repeat the step title when it is the only moment.
     * Throws if the body finishes without calling `effect`.
     *
     * @param title - What this moment is, in the actor's voice.
     * @param body - Receives {@link SubstepTools}. Chain actions and effects in order.
     */
    substep: {
        (title: string, body: (tools: SubstepTools) => Promise<void>): Promise<void>;
        <const TMentalModel extends string>(fields: Narrative<TMentalModel>, body: (tools: SubstepTools) => Promise<void>): Promise<void>;
    };
    /**
     * A fork the actor did not take, attached to this step.
     * Records a link only. It does not navigate.
     *
     * @param journeyId - Slug of a journey with this same persona and device.
     * @param stepId - Step id inside that journey where the fork would land.
     * @param description - Why this fork exists, in the actor's terms.
     */
    branchTo: (journeyId: string, stepId: string, description: string) => void;
    /**
     * The journey that picks up where this step ends.
     * Records a link only. It does not navigate.
     * The target is this same persona on this same device.
     *
     * @param journeyId - Slug of the next journey.
     * @param stepId - Step id where that journey continues.
     * @param description - What is handed off.
     */
    continueTo: (journeyId: string, stepId: string, description: string) => void;
};
/** The same three sentences on a journey, a step, and a sub-step. See {@link Narrative}. */
export type NarrativeFields<TMentalModel extends string = string> = Narrative<TMentalModel>;
/** Options for the positional form of `journey.step`. `goal` and `mentalModel` match {@link Narrative}. */
type NarrativeStepOptions<TMentalModel extends string = string> = {
    /** See {@link Goal}. */
    goal: Goal;
    /** See {@link MentalModel}. */
    mentalModel: MentalModel<TMentalModel>;
};
/**
 * The `journey` fixture.
 * One journey opens the product once, walks named steps, and ends on a claim
 * that survives a fresh browser context.
 */
export type JourneyApi = {
    /**
     * Open the product. The only `page.goto` the fixture performs.
     * A second call throws: `journey.enter() may run once — already entered`.
     *
     * Writes `entry-kind` and `entry-path` annotations. Writes `entry-auth`
     * when `entry.auth` is `'required'`. When capture is on, records an `entry` checkpoint.
     */
    enter: (entry: JourneyEntry) => Promise<void>;
    step: {
        /**
         * A plain Playwright step with no id, mental model, or sub-steps.
         * Use it for a beat that is not part of the narrative record.
         * When capture is on, records a `step` checkpoint of the whole page after the body.
         *
         * @param title - Playwright step name.
         * @param body - Gestures and assertions. No step tools are passed in.
         */
        (title: string, body: () => Promise<void>): Promise<void>;
        /**
         * A narrative step: a rational group of sub-steps.
         *
         * Throws `journey.step(<id>) needs a mental model` when `mentalModel` is empty.
         * Throws `journey.step(<id>) is missing its body` when the callback is omitted.
         * When capture is on, opens a numbered step directory and writes each beat under it.
         *
         * @param id - Short stable id (`make-project`). Used in the capture folder name.
         * @param title - Long actor-voiced title. This is the Playwright step name.
         * @param options - The mental model for this step. See {@link NarrativeStepOptions.mentalModel}.
         * @param body - Receives {@link StepTools}.
         */
        <const TMentalModel extends string>(id: string, title: string, options: NarrativeStepOptions<TMentalModel>, body: (tools: StepTools) => Promise<void>): Promise<void>;
        <const TMentalModel extends string>(fields: Narrative<TMentalModel> & {
            id: string;
        }, body: (tools: StepTools) => Promise<void>): Promise<void>;
    };
    /**
     * Wait until a locator is visible, then record an `observe` checkpoint.
     * This is a look, not a step: it has no sub-steps and no mental model.
     *
     * @param name - Label stored on the checkpoint and shown as its title.
     * @param options - The locator that must be visible.
     */
    observe: (name: string, options: ObserveOptions) => Promise<void>;
    /**
     * The claim that must still be true in a fresh browser context.
     * Opens a new context, runs `body` with `freshPage`, records an `outcome`
     * checkpoint on that page, and closes the context even when the body throws.
     *
     * The fresh context uses {@link JourneyTestOptions.storageState}. The journey
     * page is left untouched. The Playwright step is named `outcome: <title>`.
     *
     * @param title - The claim, in the actor's voice.
     * @param body - Assertions against `freshPage`. Navigate from here if the claim needs a URL.
     */
    outcome: (title: string, body: OutcomeBody) => Promise<void>;
};
/**
 * Host hooks. `storageState` and `actor` are called with the Playwright
 * `TestInfo` of the current test. Neither is called at import time.
 *
 * `TActor` is the spec's actor fixture. The factory stores the value and
 * never reads its fields.
 */
export type JourneyTestOptions<TActor> = {
    /**
     * Host config. `appRoot` is where component paths resolve.
     * `capture` and `captureDir` decide whether this test writes artifacts.
     */
    config: Pick<JourneyConfig<Record<string, PersonaInput>>, 'appRoot' | 'captureDir' | 'capture' | 'personas' | 'devices'>;
    /** Module specifier the spec must use to import `test`. */
    fixtureImport: string;
    /**
     * Storage-state file for the fresh context opened by `outcome`.
     * Return `undefined` for a signed-out context.
     * This does not change the journey page. That page already inherited the
     * Playwright project's `storageState`.
     */
    storageState: (testInfo: TestInfo) => string | undefined;
    /**
     * Value exposed as the `actor` fixture.
     * Called once per test. Return the credentials, ids, or persona data this
     * app's specs need. The factory does not read the fields.
     */
    actor: (testInfo: TestInfo) => TActor | Promise<TActor>;
};
type JourneyFixtures<TActor> = {
    actor: TActor;
    journey: JourneyApi;
};
type JourneyTest<TActor> = TestType<PlaywrightTestArgs & PlaywrightTestOptions & JourneyFixtures<TActor>, PlaywrightWorkerArgs & PlaywrightWorkerOptions>;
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
export declare function createJourneyTest<TActor>(options: JourneyTestOptions<TActor>): JourneyTest<TActor>;
