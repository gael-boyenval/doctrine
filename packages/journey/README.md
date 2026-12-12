# @doctrine/journey

Playwright journey fixture, capture, and the spec linter.

The spec is the source. Capture writes `journey.md` while the test runs. The linter reads the spec.

## Install

Depend on `@doctrine/journey` and `@playwright/test` (`^1.45.1`).

The agent skill ships at `skills/use-e2e-journey`. After the package is installed:

```bash
npx skills add ./node_modules/@doctrine/journey/skills/use-e2e-journey
```

`npx skills sync -y` links every skill an installed dependency ships. Then run `/use-e2e-journey`.

Once per machine, from the app: `playwright install chromium`.

## Package

| Export | What |
|---|---|
| `@doctrine/journey` | `defineJourneyConfig`, `personaFor`, `deviceFor`, `captureEnabled` |
| `@doctrine/journey/playwright` | `createJourneyTest` |
| `@doctrine/journey/lint` | spec bans, link checks, `assertJourneySpec` |
| `@doctrine/journey/graph` | `writeGraph` |

The package does not ship a Playwright config, a check script, or a graph script. The app owns those. `writeGraph(captureDir)` reads every `connections.yaml` under that directory and writes `graph.md`. Call it after a capture run.

## Config

One module, loaded by the host fixture.

```ts
import { defineJourneyConfig } from '@doctrine/journey'

export default defineJourneyConfig({
  appRoot: '.',
  captureDir: '.artifacts/journeys',
  capture: true,
  devices: {
    D: {
      name: 'desktop',
      viewport: { width: 1280, height: 800 },
      colorScheme: 'light',
      locale: 'en-US',
      timezoneId: 'Europe/Paris',
      reducedMotion: 'reduce',
    },
  },
  personas: {
    ADA: {
      name: 'Ada',
      description: 'Who this person is.',
      file: './e2e/personas/ADA.md',
      data: {},
    },
  },
})
```

`defineJourneyConfig` returns `JourneyConfig`. It resolves `appRoot` and `captureDir`, checks that each persona `file` exists, and checks each device. Persona ids and device ids are short codes such as `ADA` and `D`. A device id matches `^[A-Z][A-Z0-9]*$`. Device `viewport`, `colorScheme`, `locale`, and `timezoneId` are Playwright test options. `reducedMotion` is Playwright's context option. All five are required on a journey device.

| Field | Meaning |
|---|---|
| `appRoot` | Directory persona files and component paths resolve from |
| `captureDir` | Where capture writes, relative to `appRoot` unless absolute |
| `capture` | `true` (default), `false`, or `(test) => boolean`. `test` has `title`, `tags`, and `annotations` |
| `devices` | Viewport, color scheme (`light`, `dark`, `no-preference`), locale, IANA timezone, reduced motion (`reduce`, `no-preference`) |
| `personas` | `name`, `description`, portrait `file`, and `data` |
| `data` | The app's bag. The package stores it and does not read it |

`deviceFor(config, test)` and `personaFor(config, test)` read the `device` and `actor` annotations. `captureEnabled(config, test)` is the capture switch for that test.

`reducedMotion: 'reduce'` turns on `prefers-reduced-motion` for that device. Capture also passes `animations: 'disabled'` on each shot.

## Fixture

Specs import `{ test, expect }` from the host fixture. Never from this package, and never from `@playwright/test`.

```ts
import { expect, type TestInfo } from '@playwright/test'
import { personaFor } from '@doctrine/journey'
import { createJourneyTest } from '@doctrine/journey/playwright'

import config from '../journey.config'

export const test = createJourneyTest({
  config,
  fixtureImport: '../fixtures/journey',
  storageState: (testInfo: TestInfo) => {
    const { data } = personaFor(config, testInfo)
    const file = data.storageState
    return typeof file === 'string' ? file : undefined
  },
  actor: (testInfo) => personaFor(config, testInfo),
})

export { expect }
```

`fixtureImport` is the specifier the spec must use. The linter rejects any other import of `test`.

`storageState` is the session file for the fresh browser `journey.outcome` opens. Return `undefined` for a signed-out persona. It does not change the journey page. That page uses the Playwright project's `storageState`.

`actor` is stored and exposed as a fixture. The factory does not read its fields.

The fixture applies the device when the browser context starts: viewport, color scheme, locale, timezone, and reduced motion. A spec that breaks the standard throws before the test body runs.

The app owns `playwright.config`. Point `testDir` at the spec directory. Set `baseURL` and `webServer` there. Do not set the device fields there. Do not collect `**/*.bad.ts`. A signed-in project depends on a setup project that writes the session file. A signed-out persona gets a project with no session file.

## Spec

A journey is one actor, one device, one slug, and one outcome. The id annotation is the slug (`save-piece`). `actor` and `device` are keys in the config. Capture writes `{actor}-{device}-{slug}`.

`setupJourney` builds the annotations. The journey, each step, and each sub-step take `userStory`, `goal`, and `mentalModel` (one string). Pass `setup.userStory` as the test title, and put tags on that same call. `pays-for` is another journey's full id, from `getJourneyName(actor, device, slug)`. `branchTo(slug, stepId, description)` is a fork not taken. `continueTo(slug, stepId, description)` is the journey that picks up at the end. Both slugs are this persona on this device.

Open the product once, with `journey.enter`. End with one `journey.outcome`. A sub-step chains `action` and `effect`. Every sub-step needs an effect. `action` and `effect` stay `(title, { componentName, componentFile }, body, { capture }?)`.

`componentFile` is the component that owns the behavior, not the control that was clicked. `componentName` is that file in words. `capture` is the locator of that same component, or `'page'` for the viewport.

```ts
const setup = setupJourney((config, getJourneyName) => ({
  userStory: 'As Maya, I create a print from a gallery image and save it in a project',
  goal: 'A print of this piece is on the project sheet.',
  mentalModel: 'Turn the piece into something that can be printed.',
  actor: config.actor.MYA,
  id: 'create-print',
  device: config.device.D,
  paysFor: getJourneyName(config.actor.VST, config.device.D, 'open-projects'),
}))

test(setup.userStory, {
  tag: ['@journey', '@smoke'],
  annotation: setup.annotation,
}, async ({ page, journey }) => {
await journey.step({
  id: 'make-project',
  userStory: 'I create a project and open it',
  goal: 'I have a project open before I can print.',
  mentalModel: 'I need a project before I can print. The piece needs a home.',
}, async ({ substep }) => {
  await substep({
    userStory: 'I open the new project dialog',
    goal: 'I can name a project.',
    mentalModel: 'The list is still there. The dialog asks for a name.',
  }, async ({ action, effect }) => {
    const shell = page.getByTestId('projects-shell')
    await action(
      'I click New project',
      { componentName: 'projects shell', componentFile: 'src/app/projects/_components/ProjectsShell.tsx' },
      async () => {
        await shell.getByRole('button', { name: /new project/i }).click()
      },
      { capture: shell },
    )
    const dialog = page.getByRole('dialog', { name: /new project/i })
    await effect(
      'I see the new project dialog',
      { componentName: 'create project modal', componentFile: 'src/app/projects/_components/CreateProjectModal.tsx' },
      async () => {
        await expect(dialog).toBeVisible()
      },
      { capture: dialog },
    )
  })
})
})
```

The spec file is `{persona}-{device}-{id}.spec.ts`.

## Capture

Under `captureDir/{actor}-{device}-{slug}/`:

| File | What |
|---|---|
| `journey.md` | The journey, with a `generated:` time |
| `connections.yaml` | `branchTo`, `continueTo`, and `pays-for` |
| `NN-<step-id>/` | One directory per step. The entry shot is the viewport |
| `screenshot--1A--<beat>.png` | A page shot, named from the beat |
| `screenshot--1A--component--<name>--<beat>.png` | A component shot |

An action is shot before it runs. An effect is shot after the assertion. `graph.md` is the diagram of those connections, one section per persona and device. Do not edit it.

## Lint

`@doctrine/journey/lint` exports:

| Function | When |
|---|---|
| `assertJourneySpec` | The fixture, before the test body. Throws. |
| `scanJourneyStandards` | One spec: production imports, `@journey` tag, navigation, storage writes |
| `scanGenericBans` | One spec: fixture import, shape, components, filename, persona, device |
| `scanLinkScope` | The whole set: `branchTo` and `continueTo` |
| `scanPaysFor` | The whole set: `pays-for` names a journey id in the set |
| `scanHelperNavigation` | A helper file the app chooses |
| `resolveJourneyId(actor, device, slug)` | `{actor}-{device}-{slug}` |
| `runGenericSelfTest` | Proves this package's negatives |

A finding is `{ rule, what, why, use, rerun }`. Print them in that order. Exit non-zero when any remain.

Pass `fixtureImport`, `appRoot`, `rerun`, persona `{ id, file }`, and device `{ id, viewport }`. The filename check uses those personas and devices.

The linter rejects:

- An import of `test` from anywhere but `fixtureImport`
- A missing `journey.enter`, `journey.step`, or `journey.outcome`
- A missing user story, goal, or mental model. A step with no `substep`. A sub-step with no `effect`
- A helper that accepts `{ substep }` and never calls it
- An action or effect with no component, a `componentName` that is not the file in words, or a `componentFile` that is not a file
- A spec basename other than `{persona}-{device}-{id}.spec.ts`
- `test.only`, `test.skip`, `fixme`, `{ force: true }`, `waitForTimeout`
- `@smoke` and `@quarantine` on the same spec
- `page.goto`, `page.reload`, `page.goBack`, or `page.goForward` on the journey page (`freshPage.goto` inside `journey.outcome` is allowed)
- `page.goto` or `page.reload` in a helper passed to `scanHelperNavigation`
- A `branchTo` or `continueTo` slug that is not this persona on this device, or a step that journey does not have
- A `pays-for` id that is not a journey in the set

Prove this package with `node src/lint-journey.mjs --self-test` from the package root. Each ban has a negative in `test-utils/negatives` that must fail that self-test.
