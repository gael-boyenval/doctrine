# Playwright config rules

What stays in the project's Playwright config, and what belongs on the journey device. The package does not ship a Playwright config.

Cite a rule by its short name, `playwright / device-on-journey`.

## Device on the journey

`playwright / device-on-journey`

Viewport, color scheme, locale, timezone, and reduced motion live on the device in the journey config. The fixture applies them when the browser context starts.

```ts
// bad: the device picture is set in Playwright
export default defineConfig({
  use: { viewport: { width: 1280, height: 800 }, locale: 'en-US' },
})
```

```ts
// good: Playwright keeps the session and the base URL
export default defineConfig({
  use: { baseURL: 'http://127.0.0.1:3102', storageState: 'e2e/.auth/maya.json' },
})
```

## Project owns the browser

`playwright / project-owns-browser`

The Playwright config sets the browser, `baseURL`, `webServer`, and `storageState`. A signed-in project depends on a setup project that writes the session file. A signed-out persona gets a project with no session file.

`journey.outcome` opens a fresh context with the session returned from the fixture. The journey page uses the project's `storageState`.

## Do not collect negatives

`playwright / no-negatives`

Point `testDir` at the spec directory. Do not collect `**/*.bad.ts`. Those files exist so the package linter can prove its bans.
