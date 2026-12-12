# Screenshot rules

Rules for editing a journey spec. Cite one by its short name, `screenshot / entry-viewport`.

## Entry is the viewport

`screenshot / entry-viewport`

The first picture of a step is the whole page. Do not add a beat whose only job is to photograph the page you just landed on.

```ts
// bad: a beat that only reshoots the page
await action(
  'I look at the projects',
  { componentName: 'projects shell', componentFile: 'src/app/projects/_components/ProjectsShell.tsx' },
  async () => {},
  { capture: 'page' },
)
```

```ts
// good: the step starts on that page, and the first beat does the work
await action(
  'I click New project',
  { componentName: 'projects shell', componentFile: 'src/app/projects/_components/ProjectsShell.tsx' },
  async () => {
    await shell.getByRole('button', { name: /new project/i }).click()
  },
  { capture: 'page' },
)
```

## Page when the layout changes

`screenshot / page-on-layout-change`

When the place changes, shoot the whole page. A dialog, a drawer, and a new route are layout changes.

```ts
// bad: the dialog is cropped out of the page it opened over
{ capture: dialog }
```

```ts
// good: the page shows the dialog in place
await effect(
  'I see the new project dialog',
  { componentName: 'create project modal', componentFile: 'src/app/projects/_components/CreateProjectModal.tsx' },
  async () => {
    await expect(dialog).toBeVisible()
  },
  { capture: 'page' },
)
```

## Component when one region changes

`screenshot / component-on-one-region`

When the previous shot already shows the page and only one region changed, shoot that region.

```ts
// bad: the whole page again, for a change inside one block
{ capture: 'page' }
```

```ts
// good: the block that changed
const placement = page.getByTestId('placement-controls')
await action(
  'I scroll to placement',
  { componentName: 'placement controls', componentFile: 'src/app/print/_components/PlacementControls.tsx' },
  async () => {
    await placement.scrollIntoViewIfNeeded()
  },
  { capture: placement },
)
```

## The region, not the control

`screenshot / region-not-control`

The shot has to show where the change sits. A row of choices needs the block that holds them.

```ts
// bad: the control alone
{ capture: page.getByRole('button', { name: 'Fill' }) }
```

```ts
// good: the block around the control
{ capture: page.getByTestId('placement-controls') }
```

## The named component

`screenshot / named-component`

The locator you shoot is the component you named on that beat.

```ts
// bad: the name says placement, the shot is the whole page
await action(
  'I click Fill',
  { componentName: 'placement controls', componentFile: 'src/app/print/_components/PlacementControls.tsx' },
  async () => {
    await placement.getByRole('button', { name: 'Fill' }).click()
  },
  { capture: 'page' },
)
```

```ts
// good: the name and the shot are the same component
await action(
  'I click Fill',
  { componentName: 'placement controls', componentFile: 'src/app/print/_components/PlacementControls.tsx' },
  async () => {
    await placement.getByRole('button', { name: 'Fill' }).click()
  },
  { capture: placement },
)
```

## Action before, effect after

`screenshot / action-before-effect-after`

Put the picture of the control you are about to use on the action. Put the picture of the result on the effect.

```ts
// bad: the result is shot on the click, before the click runs
await action(
  'I click Fill',
  { componentName: 'placement controls', componentFile: 'src/app/print/_components/PlacementControls.tsx' },
  async () => {
    await placement.getByRole('button', { name: 'Fill' }).click()
  },
  { capture: page.getByText('Saved') },
)
```

```ts
// good: the effect asserts the result, then that picture is taken
await effect(
  'a print item is saved',
  { componentName: 'print ready shell', componentFile: 'src/app/print/_components/PrintReadyShell.tsx' },
  async () => {
    await expect(page.getByText('Saved')).toBeVisible()
  },
  { capture: 'page' },
)
```

## Motion has settled

`screenshot / settled-motion`

On the device you shoot, set reduced motion so entrance animation is already finished.

```ts
// bad: motion still runs when the shot is taken
reducedMotion: 'no-preference',
```

```ts
// good
D: {
  name: 'desktop',
  viewport: { width: 1280, height: 800 },
  colorScheme: 'light',
  locale: 'en-US',
  timezoneId: 'Europe/Paris',
  reducedMotion: 'reduce',
}
```

## The frame is finished

`screenshot / finished-frame`

The assertion before the shot has to be the thing the picture must contain. A visible shell is not the content.

```ts
// bad: the gallery container is up, the piece may still be missing
await effect(
  'the gallery shows the piece',
  { componentName: 'gallery', componentFile: 'src/app/create/_components/Gallery.tsx' },
  async () => {
    await expect(gallery).toBeVisible()
  },
  { capture: gallery },
)
```

```ts
// good: the piece is on screen before the shot
await effect(
  'the gallery shows the piece',
  { componentName: 'gallery', componentFile: 'src/app/create/_components/Gallery.tsx' },
  async () => {
    await expect(gallery.getByRole('img', { name: 'Harbor at dusk' })).toBeVisible()
  },
  { capture: gallery },
)
```
