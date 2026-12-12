The package `@doctrine/journey` is already installed. This skill is already installed. The human got here from the package README, then `/use-e2e-journey`.

You can see this package and their project. Nothing else. Fit the files to how their project already lays out tests, config, and scripts. Ask where each file should live. Do not invent a folder layout for them.

Read the package README before you write files. Host rules are in [playwright-config-rules](../references/playwright-config-rules.md). A product journey is a later procedure. This one ends when the gate runs.

The package exports the lint and `writeGraph`. It does not ship a check script or a graph script. You write those in their project, and they call the exports. Rules live on the journey config. The linter applies them. The check script does not restate them.

Ask only what the package cannot know:

- the command that starts the app, and the base URL
- where the journey config, the fixture, the specs, the check script, and the graph script should live
- which personas exist now (at least one), and where each portrait file goes
- whether a persona starts already signed in
- when a journey should write capture artifacts

## 1. Dependencies

`@doctrine/journey` is already a dependency. `@playwright/test` is a peer. Add it if it is missing.

Run `playwright install chromium` now, with the package manager this project already uses. Once per machine. Do not add a script for it.

If the project already lints with ESLint, add `eslint-plugin-playwright`. Skip that when it does not.

## 2. Config

Write the journey config where they said. One call to `defineJourneyConfig` from `@doctrine/journey`.

`appRoot` is the directory persona files and component paths resolve from. `captureDir` is where capture writes, relative to `appRoot` unless absolute. They choose both.

`capture` decides which tests write `journey.md` and screenshots. The linter does not read it. Capture does.

- omit it, or `true`: every journey writes artifacts
- `false`: none do
- a function `(test) => boolean`: they decide per test. `test` has `title`, `tags`, and `annotations`. A tag check or an environment variable both fit here. Write the condition they asked for

`devices` is at least one short code, such as `D`. Each device has a name, a viewport, a color scheme (`light`, `dark`, or `no-preference`), a locale, a timezone, and reduced motion (`reduce` or `no-preference`). `reduce` turns on `prefers-reduced-motion` for that device. The fixture applies the device when the browser context starts. Capture also takes each shot with animations disabled. `personas` is at least one id, with a name, a description, a `file` that exists, and `data`.

A spec file is `{persona}-{device}-{id}.spec.ts`. `persona` and `device` are keys in this config. `id` is the journey slug inside the spec. The linter builds that name from the personas and from each device that has a viewport. There is no filename pattern to set.

`data` is their bag. The package stores it and does not read it. A saved browser session belongs here when a persona starts already signed in: Playwright's `storageState` file, cookies and local storage written after a real sign-in, so later journeys do not type the password. The path is whatever file their sign-in setup writes. A persona with no session uses `data: {}`.

Write each portrait at its `file` path. `defineJourneyConfig` throws when the file is missing. The portrait is who they are.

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
      file: './personas/ADA.md',
      data: {},
    },
  },
})
```

That sample is the shape. Replace the paths, `capture`, and the persona with their answers.

## 3. Fixture

Write the fixture where they said. It calls `createJourneyTest` from `@doctrine/journey/playwright` with the config, `actor` from `personaFor`, and `fixtureImport` set to the module specifier a spec will use to import this file. It re-exports `expect`.

`storageState` on `createJourneyTest` is a function of the Playwright test. Return the session file path from the persona's `data` when this persona has one. Return `undefined` when they do not. That path is for the fresh browser `journey.outcome` opens. The journey page itself takes the session from the Playwright project, in the next step.

Specs will import `{ test, expect }` from this fixture.

## 4. Playwright

The project owns its Playwright config. The package does not ship one.

- the test directory is the spec directory they chose
- `baseURL` and `webServer` are the answers from the start of this procedure
- do not collect files that are negative fixtures, when they have any
- the fixture applies the device from the journey config; the project `use` keeps the session and the base URL
- a signed-in project depends on a setup project that writes the session file, and sets `use.storageState` to that file
- a signed-out persona gets a project with no session file

## 5. Check script

Write it where they said. It loads the journey config from step 2 and walks the spec directory they chose. An empty directory exits 0.

For each spec, call `scanJourneyStandards` and `scanGenericBans` from `@doctrine/journey/lint`. Then call `scanLinkScope` and `scanPaysFor` once, with `{ rel, source }` for every spec. Pass `fixtureImport`, `appRoot`, `rerun`, and from the config: the persona ids and their `file` paths, and the device ids and viewports. Call `scanHelperNavigation` on any helper file that journeys use, such as an intents module.

`rerun` is the command that runs this script.

Print each finding as Rule, What, Use, Rerun. Exit 1 when any finding remains.

The linter checks the spec basename against `{persona}-{device}-{id}.spec.ts` using those personas and devices. This script does not declare a filename pattern.

## 6. Graph script

Write it where they said. It loads the same config and calls `writeGraph` from `@doctrine/journey/graph` with `config.captureDir`.

## 7. Gitignore

Ignore the `captureDir` they chose. Ignore the session file when a persona has one.

## 8. Editor lint

When the project already uses ESLint, lint the spec directory with `eslint-plugin-playwright`, and reject an import of `test` from `@playwright/test` there. The journey linter remains the gate. ESLint repeats the same bans in the editor: focused tests, skipped tests, `force`, `waitForTimeout`.

## 9. Agent guide

When the project has an agent guide, add a short section: the check script path, the spec directory, the fixture import, and the capture directory, using the paths they chose. Further journey work goes through `/use-e2e-journey`. Do not list the journeys there.

## 10. Prove

The check script exits 0. Playwright lists the spec directory. A spec that imports `test` from `@playwright/test` fails the check script. A spec whose basename is not `{persona}-{device}-{id}.spec.ts` fails the same way.

Stop. Do not author a journey here.
