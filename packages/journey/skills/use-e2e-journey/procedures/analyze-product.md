Use this when the owner asks a question about the product, the people, or a journey, and the answer is in the capture.

Hold the question. Do not tour the product. Read only as far as the order below requires.

A capture folder is one journey, `{actor}-{device}-{slug}/`. `graph.md` sits beside those folders. A persona portrait does not. Its path is the `file` on that persona in the journey config.

## 1. Fresh capture

Run every journey with capture on. A smoke run is not enough.

Read the `generated:` line on each `journey.md`. If a journey the question needs is missing, or that line is older than the product they are asking about, say so and stop.

## 2. Map

Read `graph.md`. One section per person and device. Note which journeys continue, which branch, and which sit alone. `pays-for` is not on this diagram.

## 3. People

Read the portrait for every actor on that map. That file is who they are, what they are trying to get done, and what they care about.

## 4. Purposes

Read the header of each `journey.md` on the map. User story, goal, mental model, actor, device, where they enter, and `pays-for`. Read these against the portrait from the previous step.

## 5. Edges

Read `connections.yaml` for the journeys the question touches. Note the step a branch leaves from, and the step a continuation lands on.

## 6. The visit

Read those journeys chapter by chapter, in number order. A chapter is one place. It has a route, a mental model, then beats. An action is what they do. An effect is what they then understand. The outcome chapter is what a later visit still shows.

Open a screenshot when the question is about what is on screen. `screenshot.png` is the chapter as they entered it. `screenshot--1A--….png` is one beat. A page shot is the whole place. A component shot is one region after the page was already shown.

Open the matching `accessibility--….yaml` when the shot does not name the control.

`state.json` is the same chapter as data. Use it to find a shot file. The story is `journey.md`.

## 7. Answer

Answer the question from what you read. Name the journey and the chapter. A recommendation stays inside that evidence. Say what the capture does not show.
