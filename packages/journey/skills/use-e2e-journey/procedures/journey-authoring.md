Use this any time a journey spec changes. A new journey, a rewritten one, and a one-line fix all end the same way: check, capture, read the capture.

The API and the example are in the package README. Before the first edit, read [semantic-rules](../references/semantic-rules.md), [testing-rules](../references/testing-rules.md), and [screenshot-rules](../references/screenshot-rules.md).

Change only the beats the task moves. Keep the rest of the journey.

## 1. One journey

One file, one actor, one device, one slug. The file is `{persona}-{device}-{id}.spec.ts`. Import `{ test, expect }` from the project fixture.

If a design document exists, follow it. Do not invent a second goal inside the file.

## 2. Annotations

On `setupJourney`, set `userStory`, `goal`, and `mentalModel`. `userStory` is the test title. `actor` and `device` are config keys. `id` is the slug. Add `paysFor` from `getJourneyName` when another journey already paid for this session. Pass `setup.userStory` as the test title, with `tag` and `annotation: setup.annotation`.

## 3. Enter once

Open the product with `journey.enter`. That is the only door.

## 4. Steps

Use the [structure rules](../references/journey-structure-rules.md) to group moments by intention and preserve continuity. Give the step a short id and its narrative fields. Within each sub-step, call `action` and `effect` in experience order. The fixture requires at least one effect per sub-step.

On each action and effect, name the component that owns the behavior ([testing / owning-component](../references/testing-rules.md#owning-component)). `componentName` is that file in words. `componentFile` is the path relative to `appRoot`. Pass that component's locator as `capture`, or `'page'` when the whole viewport is the evidence.

## 5. Outcome

End with one `journey.outcome`. The claim is what a later visit still shows.

## 6. Links

`branchTo(slug, stepId, description)` is a fork not taken. `continueTo(slug, stepId, description)` is the journey that picks up here. The slug is this persona on this device.

## 7. Check

Run the project's check. Read Rule, then What, then Use. Fix the spec. Rerun the command in Rerun.

## 8. Capture

Run this journey with capture on. If the change moves a `branchTo`, a `continueTo`, or a `pays-for`, run the journeys on that edge too, so `graph.md` matches.

## 9. Read the capture

Open this journey's `journey.md` and the shots for the beats you changed. Walk [screenshot-rules](../references/screenshot-rules.md) and [semantic-rules](../references/semantic-rules.md) on those beats only.

## 10. Improve what you touched

When a shot or a line is wrong, fix it. Stay on the surfaces this change touched.

- The test: the assertion, the beat, or the `capture` target.
- The artifact: the copy and the shot the spec writes into `journey.md`.
- The product: the screen itself, when the capture shows the problem is there.

A clean capture needs nothing further. Stop.
