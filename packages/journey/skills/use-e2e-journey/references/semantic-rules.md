# Semantic rules

How to write the words a reader sees in the capture. A journey, a step, and an action take different sentences. How the test finds and asserts is in [testing-rules](testing-rules.md).

Cite a rule by its short name, `semantic / goal`.

## The journey

Written once, on `setupJourney`: `userStory`, `goal`, and `mentalModel`. `userStory` is the test title. The outcome claim is the `journey.outcome` title.

### User story

`semantic / user-story`

The test title. What this person does on this visit. The same key on a step is the chapter, and on a sub-step it is one moment.

### Goal

`semantic / goal`

What is true for this person when the visit is done. Something they could still find later. Stays true even if the interface changes. It says what the screen solves or allows, not how the screen is built.

### Mental model

`semantic / mental-model`

One string. Motivations, fears, and what they are asking themselves, tied to this journey and to what they are looking at now. Based on the persona. Include the concrete detail that shapes the use case. Use this person's words. A fear that could sit on any screen does not belong. On a step, this is what they believe in this place before they act. A question for a later step waits for that step.

### journey.outcome

`semantic / outcome`

The title of `journey.outcome`. The claim a later visit still shows. It can be narrower than the goal. The goal is the visit. The outcome is the proof it lasted.

### One person

`semantic / one-person`

One actor for the whole journey. These sentences match that person's portrait.

From `MYA-D-create-print`. `test` is the one the project fixture exports. The journey sentences are the annotation descriptions and the `journey.outcome` title. The outcome body is omitted here.

```ts
import { setupJourney, test } from ''

// the test name, written as a user story, describe the actual journey
const userStory = `As Maya, I create a print based on a gallery image and saved it in a project`

// the goal should stay true even if the interface change. It should not describe the UI, but what the UI solve, or allow.
const goal = `I want to use a photo in my phone and choose the way it's going to be printed`

// a detailed psychological profile, motivations, fears, in relation of the current journey. based on persona, and current navigation experience. give details that will inform the use case, here the frame size. Use words and style the user would.
const motivationsAndMentalState = `
I had uploaded a photo of me and my dog in my gallery. 
I really really want to be able to print it. I want to display it in a small frame I bought earlier.
The frame is 11cm by 13cm. I need this tool to guide me. I'd like beautifull white border like I saw in art gallery... it makes the photo look so good.
Will my image be good enough ? can it be printed ? I don't know anything about printing a photo.
This really have to be as simple as possible.
I hope it's going to be simple enough.
Pixels, résolution, color spaces, paper types, I have no clue what that means.
I can feel overwelmed by complex user interfaces.
I like to use my mouse, more than my keyboard.
`

// overide pw config here
const pwMergeConfig = {
    tag: ['@journey', '@smoke', '@authed']
}

const setup = setupJourney((config, getJourneyName) => ({
  userStory,
  goal,
  mentalModel: motivationsAndMentalState,
  actor: config.actor.MYA,
  id: 'create-print',
  device: config.device.D,
  paysFor: getJourneyName(config.actor.MYA, config.device.D, 'open-projects'),
}))

test(setup.userStory, {
  tag: pwMergeConfig.tag,
  annotation: setup.annotation,
}, async ({ journey }) => {
    /*... your tests */
  },
)
```

## The step

Written on `journey.step`. `userStory` is the chapter. `goal` is what this chapter is for. `mentalModel` is what they believe in this place before they act. The sub-step is one moment inside the chapter, with the same three keys. `action` and `effect` live inside the sub-step. A link says why another journey, in their words.

### Step title

`semantic / step-title`

One place and one intention. It does not name the clicks inside it. The key is `userStory`.

### Sub-step title

`semantic / substep-title`

Narrower than the step title. Wider than a single click. The key is `userStory` on `substep`.

### Link

`semantic / link`

On `branchTo`, what they could do here and do not. On `continueTo`, what this visit hands them.

From the same journey. The step title and the mental model are the `make-project` step. The link is the `branchTo` on `piece-on-print`, not on this step. The beats inside the sub-step are omitted.

```ts
await journey.step({
    id: 'make-project',
    // describe what the step does functionaly
    userStory: 'I create a new project',
    // stable goal, would exist even if UX change
    goal: 'I need a place to choose my photo size',
    // what user sees, ask himself, wants etc..
    mentalModel: `I'm in my gallery, I have my fav doggy photo here. Hmmm... what should I do ? I can see my gallery, but there is also a button to create a project. I see that in order to choose my photo size and configure my print, I nedd to click on it, because in the projects bloc, I see no project yet, create one to configure your print`
}, async ({ substep }) => {
    // test current page to macth mental model expectations
    expect(...)

    await substep({
        userStory: 'I see guidance and use the ',
        goal: 'I need a place to choose my photo size',
        mentalModel: `there is a black button on the top of the column, directly linked to the empty project space, that’s helpfull. Let’s click on it !
The modal shows 2 fields, title and decription. And two buttons. close or save, simple enough`,
    }, async ({ action, effect }) => {
        await action('I click New project', {
            componentName: 'projects shell',
            // give a location on where to find the related file in teh code base
            componentFile: 'src/app/projects/_components/ProjectsShell.tsx'
        }, () => {})

        await effect('I see a project modal', {
            componentName: 'projects shell',
            componentFile: 'src/app/projects/_components/ProjectsShell.tsx'
        }, () => {})
    })
})
```

```ts
branchTo(
  'save-piece',
  'save-piece',
  'I could save this piece to the project instead of printing it.',
)
```

## The action and the effect

Written inside the sub-step. The action is what they do. The effect is what they now see and understand. The result does not go on the action. The component name does not go on the effect.

### Action

`semantic / action`

What they do. The control they use can be named.

### Effect

`semantic / effect`

What they now understand. Not the name of the component that appeared.

### Owning component

`semantic / owning-component`

`componentFile` is the component that owns the behavior this beat describes. `componentName` is that file in words (`ProjectsShell.tsx` is `projects shell`).

An action's owner is the component whose job this gesture is. A click on New project belongs to the projects shell. A shared button does not own that behavior. An effect's owner is the component that now holds what they understand. The dialog they see belongs to the create-project modal. The dialog chrome does not.

```ts
// bad: the leaf that was clicked
await action(
  'I click New project',
  { componentName: 'button', componentFile: 'src/components/ui/Button.tsx' },
  async () => {
    await shell.getByRole('button', { name: /new project/i }).click()
  },
)
```

```ts
// good: the component that owns creating a project
await action(
  'I click New project',
  { componentName: 'projects shell', componentFile: 'src/app/projects/_components/ProjectsShell.tsx' },
  async () => {
    await shell.getByRole('button', { name: /new project/i }).click()
  },
)
```

```ts
await substep('I open the new project dialog', async ({ action, effect }) => {
  const projectsShell = page.getByTestId('projects-shell')
  await action(
    'I click New project',
    { componentName: 'projects shell', componentFile: 'src/app/projects/_components/ProjectsShell.tsx' },
    async () => {
      await projectsShell.getByRole('button', { name: /new project/i }).click()
    },
    { capture: projectsShell },
  )
  const dialog = page.getByRole('dialog')
  await effect(
    'I see the new project dialog',
    { componentName: 'create project modal', componentFile: 'src/app/projects/_components/CreateProjectModal.tsx' },
    async () => {
      // ... make your assertions here
    },
    { capture: dialog },
  )
})
```
