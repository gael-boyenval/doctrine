# Design the screens together

Use this workshop to work out how a person moves through a proposed interaction. Read the [framing notes](frame-the-problem.md) or the owner's existing brief. Open with the decision for this session, grounded in the person's concern. Name what they are afraid of losing and what changes around it. For example, with the fictional print from the [semantic rules](../references/semantic-rules.md): “You want to know whether both ears stay inside the white border when you widen it. Let's work out what you'd need to see and what you'd do next.”

## 1. Establish where the interaction starts

Inspect the relevant capture, implementation or spec. Show the owner the relevant part of today's screen, cite the source and say what the person can do there. If the surface is new, identify the starting state as proposed. Populate the ASCII screen with the examples collected in framing. Keep the surrounding choices visible and show a representative description when expanded content affects the layout or decision. Follow the chosen item across sketches. Use the actual device and available space when known.

## 2. Bring a proposal the owner can walk through

Start a sibling working file, `.plans/<slug>-journey.screens.md`, or reuse the project's equivalent. Give the flow a heading based on what the person is doing. Draw the relevant states in fenced ASCII. Show the content, hierarchy and exact control labels needed for this decision. A panel opening, a value changing or a return to the same screen can each deserve a sketch.

For example, these two proposed states follow one crop across a border change. They use the fictional print:

```text
Fit the print                         Fit the print
Border: [Thin v]                      Border: [Gallery v]
[portrait, ears near the edge]        [portrait, both ears inside]
11 × 13 cm                            11 × 13 cm
[Save]                                [Save]
```

Walk through the change in ordinary language: “I choose a thin white border, then the wider gallery edge. The frame changes. Both ears are still inside the white, and the size still reads 11 × 13 cm.” Explain your recommendation and the trade-off. Here the preview uses space, but lets Maya check the ear without leaving the size she chose. If recognizing the crop requires a closer view, sketch that alternative and let the owner compare.

## 3. Critique and redraw the same flow

Show the active sketch in chat. Ask the owner to try the decision that matters from the state they just reached. In the print example: “The border is wider now. What would let you recognize that both ears are still in?” Follow their reasoning. If they push back, change the sketch and walk through the affected interaction again. Extend the flow to show where the person lands, what carries over and how they know the choice took effect. Include alternative routes when they change a decision in this use case.

Replace superseded sketches in the working file. Append consequential changes and their reasons to the same chronological notes used for framing. Keep the person's own words when they explain a fear or preference. Mark open proposals so another session can resume at the decision still in play.

## 4. Hand the chosen flow to journey design

Walk from the entry state to the result using the controls actually drawn. Resolve a missing control, unexplained transition or ambiguous result with the owner, or identify it explicitly as open. For a screen-only request, close with the revised sketches and decisions. For the complete journey, pass the sketches, framing and updated notes to [Design a journey](design-a-journey.md#workshop-3--build-the-full-journey-and-review-it). The walkthrough there can reopen any screen decision.
