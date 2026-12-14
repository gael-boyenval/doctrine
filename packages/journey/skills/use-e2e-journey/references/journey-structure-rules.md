# Journey structure rules

Use these criteria when designing a journey, translating it into a spec, or reading its capture. The [semantic rules](semantic-rules.md) define what the fields mean. The criteria below concern how their contents fit together over the visit.

Prose examples are the fictional print from the semantic rules: Maya wants a print of her dog for an 11 × 13 cm frame, with a white border, and she worries the border might crop his ears. Those details belong to the example. Use the workshop's own material for the actual design.

## From the opening need to the outcome

`structure / goal-to-outcome`

Read the opening need and the ending together. Which action, decision or visible trace along the way lets the person say they have made the promised progress? Follow the specific work they came to do. An interruption can belong in the journey. If it displaces that work, establish what the person returns to or what prompts them to change their goal.

For example, “I want a print that fits the frame I bought” can end when Maya sees the saved print with both ears inside the white border. “I want to know whether this crop will still fit after I order” needs a different ending, such as reopening the saved print and finding the same crop. If both endings fit the workshop notes, ask which one would satisfy the person before drafting the outcome.

## Representative starting state

`structure / representative-data`

Give the person the amount and variety of work they would encounter on this occasion. Include the items they pass over, prior work that still matters, and enough content inside an item to explain what they do with it. For a first-use journey, an empty account can itself be the circumstance that shapes the visit.

For example, Maya opens a project that already holds the dog portrait, an older crop that cut an ear off, and another photograph she does not want for this frame. The portrait is large enough that the ear problem is visible. She can choose the portrait, see why the older crop failed, and leave the other photograph alone.

**Review.** What does this person choose among? What in the content, history or timing changes their choice? The setup has to contain the alternatives, history, and content the decision depends on. One eligible item cannot show a choice among several. Judge the amount of data against the person's situation and the decision the screen must support.

## Step boundary

`structure / intention`

Give a step an intermediate goal the person can recognize as accomplished. Finish this sentence in their voice: “When this step is done, I can say that…” Start the next step when they have that result and turn to a different goal. A step can span several panels or places.

| Scope | In the person's words | Result they can recognize |
|---|---|---|
| Journey | I prepare and save a print of my dog for the frame I bought. | I can reopen the project and find that print, with its white border and the crop I chose. |
| Step | I fit the photograph into my frame. | I have a layout that keeps the whole face inside the white border. Now I can save it. |
| Sub-step | I check the tips of his ears against the top border. | I know whether I need to move the photo down. |

Two signs help locate a misplaced boundary:

- **Too fine.** “I open the size menu”, “I drag the photo” and “I close the menu” only reveal their purpose when read together. Keep those gestures in order within the moment.
- **Too broad.** Halfway through, the person can say “Both ears are inside the white border. Now I should save this.” Fitting the photograph has produced a layout she can recognize. Saving it deserves its own step.

## Sub-step density

`structure / density`

A sub-step is a distinct moment that helps explain how the person reaches the step's goal. Keep the gestures, observations and effects in experience order. Several gestures may produce one result. One gesture may have several visible consequences. If a doubt sends the person back to check something they already established, keep the doubt, the return and what they see in the same moment, while they are still on that question. Start a new sub-step when the person takes up a distinct question or piece of work within the same goal.

In the print example, dragging the photo, widening the border and checking the ear all serve the same immediate question: whether both ears stay inside the white. Reading the size after that drag answers a new question about whether the print still fits the frame. That change of question gives the next sub-step a clear beginning.

## Continuity

`structure / continuity`

Read the exit of one moment next to the entry of the next. Can the person reach the next control from here? Track the items, values, time and state the person carries forward. Include the return gesture or automatic event when it explains how the next state became possible. Keep unchosen alternatives at their fork. During design, mark an unknown transition for the workshop; during review, cite the two entries on either side of the gap.

## Repetition with a purpose

`structure / repetition`

Establish the scene on arrival. Revisit a detail when it changes, answers a live question or helps the person choose. Seeing the ear again after widening the border matters to Maya, who wonders whether the first crop was lost. Keep the doubt in her voice and the visible detail that answers it. Repeating the whole project inventory at that point would hide the cue.

## Branches and continuations

1. **Record an unchosen path with `branchTo`.** The person could make a different choice here, the current journey follows one path, and the alternative leads to a specific step in another journey. A visible button or a second way to perform the same gesture is insufficient on its own. **Review:** If the person chose the alternative now, where would they land and what would they do there?
2. **Place the branch where the choice is still open.** Attach it to the sub-step that makes the option available, or to the step when the choice applies to the whole step. Describe the alternative in the person's words. Include their reason for passing it over when the account supplies one. **Review:** At this point, does the person have the information and means to take either path?
3. **Record a handoff with `continueTo`.** Attach it to the step or sub-step where the current journey reaches the state the next journey needs. Describe what carries over and what the person can do with it. **Review:** Does the named target step actually start from that state?

**Maya's print.** At the print preview Maya can order immediately or save her layout. She chooses Save. The preview sub-step carries a `branchTo` for the unchosen option: “I could order this print straight from the preview.” Once Maya sees the saved print in her project, that later moment can carry a `continueTo`: “My crop and border are saved. I can reopen this print to order it.” The branch target starts with the current preview; the continuation target starts with a saved print.

**In the design**, keep an expressed alternative or handoff in prose at the relevant moment, even when the target journey still needs designing. **In the spec**, add the link once its journey slug and target step ID exist for the same persona and device. Both calls record a relationship. Navigation and execution of the target remain separate from that record.
