# Testing rules

How to drive the page and what to assert. The words of the journey are in [semantic-rules](semantic-rules.md). The bans the linter enforces are in the package README.

Cite a rule by its short name, `testing / role-and-name`.

## Role and name

`testing / role-and-name`

Find a control by its role and the name the person sees. A test id is for a control that has no role and no name.

```ts
// bad: the id is invisible to the person
await page.getByTestId('new-project').click()
```

```ts
// good: the button's accessible name
await page.getByRole('button', { name: 'New project' }).click()
```

## Assert the claim

`testing / assert-the-claim`

The `expect` is the thing the beat claims. A visible container is not that thing.

```ts
// bad: the gallery shell is up, the piece may be missing
await expect(gallery).toBeVisible()
```

```ts
// good: the piece the beat is about
await expect(gallery.getByRole('img', { name: 'Harbor at dusk' })).toBeVisible()
```

## Answer the mental model

`testing / answer-the-mental-model`

The effect checks the experience the mental model described. Each belief and each open question should show up as text, a heading, a label, or a piece of information the person can read. A click that only proves the button worked leaves the mental model untested.

```ts
// mentalModel: 'The list is still there. The dialog should ask for a name.'

// bad: the dialog opened. The list and the name are untested.
await expect(dialog).toBeVisible()
```

```ts
// good: the list is still there, the dialog has its title, and it asks for a name
await expect(projectsShell.getByRole('heading', { name: 'My projects' })).toBeVisible()
await expect(dialog.getByRole('heading', { name: 'New project' })).toBeVisible()
await expect(dialog.getByLabel('Name')).toBeVisible()
```

```ts
// mentalModel: 'Will Create open it, or only save the name?'

// bad: the dialog closed. The project may not exist.
await expect(dialog).not.toBeVisible()
```

```ts
// good: the name they typed is on the list, and that card is the project they opened
await expect(projectsShell.getByRole('link', { name: 'Harbor at dusk' })).toBeVisible()
await expect(page).toHaveURL(/\/create\?projectId=/)
await expect(page.getByRole('heading', { name: 'Harbor at dusk' })).toBeVisible()
```

## The condition is the wait

`testing / condition-is-the-wait`

Wait by asserting what should become true. A fixed pause hides whether it did.

```ts
// bad
await page.waitForTimeout(1000)
await expect(dialog).toBeVisible()
```

```ts
// good
await expect(dialog).toBeVisible()
```

## Do not force the click

`testing / no-force`

If the control cannot be clicked, the page is not ready. Forcing the click skips that.

```ts
// bad
await page.getByRole('button', { name: 'Create' }).click({ force: true })
```

```ts
// good
await page.getByRole('button', { name: 'Create' }).click()
```

## One door

`testing / one-door`

After `journey.enter`, move by using the page. `freshPage.goto` belongs inside `journey.outcome`.

```ts
// bad: a second door
await page.goto('/create')
```

```ts
// good: the control that goes there
await page.getByRole('link', { name: 'New project' }).click()
```

## Data the person would type

`testing / realistic-data`

The name you type is the name the assertion and the shot will show.

Use the host project's fixture or seed mechanism to recreate the design's [starting state](journey-structure-rules.md#representative-starting-state) before entry. Keep the competing items, meaningful descriptions, prior activity and relevant dates consistent across runs. Create through the UI whatever the journey says the person adds. In the capture, check that the reader can see why this particular item was chosen and recognize what changed afterward. For example, when two tasks are visible before creation, a check that *a task exists* could already pass. Verify the newly named task in its intended place.

```ts
// bad
await nameField.fill('test')
```

```ts
// good
await nameField.fill('Harbor at dusk')
```

## Owning component

`testing / owning-component`

For each action or effect in a spec, ask: **Which component would I inspect to understand why this particular behavior happens?** Start with the sentence in the journey, then check the implementation.

1. **For an action, trace the gesture.** Find the control the person operates and follow its handler to the component that gives the gesture its product meaning. A shared button can forward a click. Its caller may decide that the click opens a project editor.
2. **For an effect, trace the visible result.** Find the component that presents the state claimed in the effect. Identify it independently for each effect. The action and effect can have the same owner when the same component handles both.
3. **Check the source before naming the owner.** Open the file, locate the relevant handler, state or rendering code, and set `componentFile` to its path relative to `appRoot`. Set `componentName` to its filename in words, for example `ProjectsShell.tsx` → `projects shell`. A valid path and matching name can still identify the wrong owner.
4. **Choose the capture from the claim.** For a component shot, use the locator for the named owner. Use the viewport when the reader needs surrounding context. The metadata still names the component responsible for the behavior. See [Frame the visible claim](screenshot-rules.md#frame-the-visible-claim).

Suppose `ProjectsShell.tsx` wires the New project button to open the editor, and `CreateProjectModal.tsx` renders its name field:

| Journey entry | Bad attribution | Good attribution and reason |
|---|---|---|
| Action · I press New project. | `Button.tsx` because the locator clicks a button. | `ProjectsShell.tsx` supplies the handler that opens this editor. |
| Effect · A dialog asks me to name the project. | `ProjectsShell.tsx` copied from the preceding action. | `CreateProjectModal.tsx` presents the name field the person can now fill in. |

If the effect also says the project list remains visible behind the dialog, keep the modal as the owner of the prompt. Assert both visible details and capture the viewport so the reader can inspect their relationship.
