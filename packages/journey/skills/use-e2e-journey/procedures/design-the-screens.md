# Design the screens together

Use this workshop to work out how a person moves through a proposed interaction. Read the [framing notes](frame-the-problem.md) or the owner's existing brief. Open with the decision for this session, grounded in the person's concern: “You want to know whether your first photo is still selected when you change albums. Let's work out what you'd need to see and what you'd do next.”

## 1. Establish where the interaction starts

Inspect the relevant capture, implementation or spec. Show the owner the relevant part of today's screen, cite the source and say what the person can do there. If the surface is new, identify the starting state as proposed. Populate the ASCII screen with the examples collected in framing. Keep the surrounding choices visible and show a representative description when expanded content affects the layout or decision. Follow the chosen item across sketches. Use the actual device and available space when known.

## 2. Bring a proposal the owner can walk through

Start a sibling working file, `.plans/<slug>-journey.screens.md`, or reuse the project's equivalent. Give the flow a heading based on the person's task. Draw the relevant states in fenced ASCII. Show the content, hierarchy and exact control labels needed for this decision. A panel opening, a selection changing or a return to the same screen can each deserve a sketch.

For example, these two proposed states follow one choice across albums:

```text
Add photos to Harbor                 Add photos to Harbor
Album: [Monday v]                    Album: [Tuesday v]
[x] Low tide                         [ ] Ferry wake
                                     [ ] Last crossing
Selected: Low tide                   Selected: Low tide
[Add 1 to Harbor]                    [Add 1 to Harbor]
```

Walk through the change in ordinary language: “I tick Low tide, open the album menu and choose Tuesday. The grid changes. Low tide is still named above the Add button.” Explain your recommendation and the trade-off. Here the selection uses a line of space, but lets the photographer check the first pick without leaving Tuesday. If identifying a photo requires seeing it, sketch a thumbnail alternative and let the owner compare.

## 3. Critique and redraw the same flow

Show the active sketch in chat. Ask the owner to try the decision that matters: “You're on Tuesday now. What would let you recognize the photo you picked?” Follow their reasoning. If they push back, change the sketch and walk through the affected interaction again. Extend the flow to show where the person lands, what carries over and how they know the choice took effect. Include alternative routes when they change a decision in this use case.

Replace superseded sketches in the working file. Append consequential changes and their reasons to the same chronological notes used for framing. Keep the person's own words when they explain a fear or preference. Mark open proposals so another session can resume at the decision still in play.

## 4. Hand the chosen flow to journey design

Walk from the entry state to the result using the controls actually drawn. Resolve a missing control, unexplained transition or ambiguous result with the owner, or identify it explicitly as open. For a screen-only request, close with the revised sketches and decisions. For the complete journey, pass the sketches, framing and updated notes to [Design a journey](design-a-journey.md#workshop-3--build-the-full-journey-and-review-it). The walkthrough there can reopen any screen decision.
