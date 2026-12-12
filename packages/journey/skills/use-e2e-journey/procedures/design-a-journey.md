Use this when the owner wants to create a user journey, or change one enough that the experience itself moves.

This is a workshop. They may not know the shape yet. Help them design it. Ask what is missing. Propose a spine and let them correct it. The journey document comes after they agree, not before.

Stay on what the person believes, does, and understands. If they slide into components, files, selectors, routes-as-code, mocks, or how a test should click, park that and ask what the person sees and decides.

The workshop ends when they accept the document in the shape below. After that, you may propose a split. Show the result in the thread until they name a file. On a change to an existing journey, read that `journey.md` first, ignore its captures, and rewrite only the chapters that move.

## 1. Open tell

Ask them to say the journey in their words. Who, what they want, where it starts, where it ends. Messy is fine.

Stay in their words. Do not sort the tell into Goal, Motivation, or chapters while they are still talking.

If they are changing an existing journey, ask what should be different. Keep every chapter they do not mention.

## 2. Work the gaps

Listen for a fuzzy done-state, a screen they cannot picture, a generic fear, or a click list with no reason.

Ask the question that unblocks the next design decision. Not a form.

Useful when they fit:

- If they came back tomorrow, what would still be there?
- What are they afraid did not happen?
- What is on screen when this starts, and what are they unsure of?
- What else could they do here, and why don't they?
- Before they touch anything, what do they believe this screen is for?

When the tell has no real fear, ask once. If they still cannot say what would make this feel failed, say so and keep going.

If you notice a place where a later visit already proves an earlier goal, mark that seam and keep going.

## 3. Propose the spine

Give back the chapters they described, as many as they want. Each chapter is one place and one intention. No clicks.

Wait. They agree, or they correct it. If a later scene shows a chapter is wrong, come back here.

## 4. Design each chapter

Mental model first, before beats. Beliefs, and the question the screen must answer. Only lines that change a decision. Skip a line that is only there to fill the section.

Then beats. Action, then effect, in "I" voice, with realistic names and data. The effect is what they now understand. "The list is still there and a dialog is asking for a name" carries the moment. "A modal opens" does not.

Where a capture would have been, write what they see.

Prose always. Add an ASCII frame when words would hide where something sits, or whether the place is empty. A new place, a dialog, a drawer, or a page change gets the whole screen. The same place with one region changed gets that region plus enough around it to know where it sits. You draw the frame from their words. They correct it.

## 5. Forks and outcome

Name what they could do here and do not, and which journey that would be. Name what this journey hands off to.

The outcome is what a later visit still shows. That is the done-bar. If you cannot say it, the spine is not finished.

## 6. Write

Write only after the spine and the scenes are agreed. Leave components, file paths, selectors, screenshots, and accessibility trees out. Those belong to capture, later.

User story, goal, and mental model come from the tell. The mental model holds motivations, fears, and what they are asking. If a section adds nothing a reader would use, leave it out.

## 7. Split, if it helps

Read the finished journey for the seams you marked. A seam is a place where the done-state could stand on its own.

Propose cutting there into separate journey documents, so each one stays manageable. Show the cut. They decide. A long journey they want kept whole stays one document.

If they take the split, rewrite one document per journey, same shape, and name what each hands to the next.

## Document

```markdown
# <user story>

### Goal

<what is true when this journey is done>

### Mental model

<motivations, fears, and what they are asking, in their words>

**who:** <actor, in words>
**device:** <desktop or phone, when it changes what they see>
**starts:** <the place, and whether they are already signed in>

## 1 · <one place, one intention>

### user mental-model

- <belief or open question that changes what they do>

#### 1.A · <beat>

- action: <what I do>
  sees: <what is on screen, and what I now understand>

+--------------------------------------+
| <whole screen, or the region         |
|  with enough around it to place it>  |
+--------------------------------------+

- effect: <what I now understand>

> could have: <other journey> — <why they don't, in their words>

## Outcome · <what a later visit still shows>

sees: <the screen that proves it lasted>
```

## Tone

This sample is the bar for a beat. It is not part of their journey.

```markdown
## 1 · I create a project and open it

### user mental-model

- This is a list of my projects.
- I need a project before I can print.
- Is a project one print, or a collection?
- Will Create open it, or only save the name?

#### 1.A · I open the new project dialog

- action: I click New project
  sees: the project list is still behind a dialog. The dialog asks for a name. Create sits at the bottom. Nothing on the list has changed yet.

+------------------------------------------+
| My projects                 [New project] |
|                                          |
|   +----------------------------------+   |
|   | New project                      |   |
|   | Name                             |   |
|   | [ Summer prints____________ ]    |   |
|   |                       [Create]   |   |
|   +----------------------------------+   |
+------------------------------------------+

- effect: I can name it, and I still do not know if Create will open the project.
```
