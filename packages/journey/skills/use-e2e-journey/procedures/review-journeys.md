# Review journeys

Use this for a design document, a journey spec and its evidence, or a complete E2E journey suite. Deliver findings. Edit the reviewed material only when the owner requests changes. For a request limited to the captured screens and copy, use [review UI design](review-ui-design.md).

## 1. Establish scope and evidence

Identify the requested journey, design file, or host suite. For a suite, enumerate the journey specs from the host project and record the actor, device, goal and outcome for each. Locate available designs, workshop notes, run results, generated journey files and connections. Match captures to the reviewed spec/run where possible. Record missing or stale evidence against the claim it affects. A design review can proceed from the document and its available sources.

## 2. Review each journey at the requested level

- **Design.** Replay the chosen path using the [structure rules](../references/journey-structure-rules.md) and [semantic rules](../references/semantic-rules.md). Compare it with the notes when available. Locate missing gestures, lost motivations, invented feelings and decisions that later entries supersede. Name the visible outcome that would satisfy the person's original goal.
- **Spec.** Match its actor, device, entry and outcome to the intended use case. Follow each gesture and assertion using the [testing rules](../references/testing-rules.md). Check the host project's journey lint results, or run its documented check when available. Compare the wording with the accepted design when available. If a fear or question explains a choice, identify the interface cue the test checks in response.
- **Generated evidence.** Read the matching journey file in order and inspect the relevant images using the [screenshot rules](../references/screenshot-rules.md). Can a reader locate the turning point and see the evidence for the claim? Distinguish a claim in a spec from a result actually observed in a run.

For a spec review, ask “What could be false while this assertion still passes?” In the fictional print, a visible dialog satisfies a check that some dialog opened, while the print is still unsaved or saved with the wrong crop. A size label of 11 × 13 cm can be true while the ears are cropped. For “both ears fit”, look for the ears in that preview. For “the print is saved”, look for that print, with its border and crop, on a later visit.

For a claim about a later visit, locate where the spec reopens the relevant view and checks the saved item on the newly opened page. Then inspect the corresponding outcome capture from the run. Report separately if the assertion reads the earlier page or if the capture leaves the saved state unreadable.

## 3. Review the suite across journeys

For a suite review, complete the per-journey checks and then examine the set:

1. Map expected use cases from the available designs, requirements and explicit handoffs to specs by actor and device. Cite that source before declaring a coverage gap. If expected coverage is unknown, describe what the suite exercises and identify the remaining uncertainty.
2. Follow branches, continuations and session prerequisites in the specs and available connection records. Check that the target exists and that its starting state agrees with what the origin supplies. Inspect target steps for branches and continuations. Where the graph is used, check that it reflects the connections under review.
3. Compare journeys with similar goals. Identify overlap when two journeys exercise the same risk and outcome; keep the distinction when a different persona, device or starting state changes the experience. Check that each promised durable outcome has evidence on a later visit.

## 4. Report

Start with the findings that most affect the user's experience or confidence in the suite. For each, give the location, the applicable rule or source, what diverges and a concrete correction. For a suite-wide issue, name the affected journeys or the expected use case that lacks one. End with the scope actually reviewed and any claims still unverified. If the checks found no issues, state that briefly.
