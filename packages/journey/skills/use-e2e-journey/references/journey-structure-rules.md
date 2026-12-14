# Journey structure rules

Use these criteria when designing a journey, translating it into a spec, or reading its capture. The [semantic rules](semantic-rules.md) define what the fields mean. The criteria below concern how their contents fit together over the visit.

## From the opening need to the outcome

`structure / goal-to-outcome`

Read the opening need and the ending together. Which action, decision or visible trace along the way lets the person say they have made the promised progress? Follow the specific work they came to do. An interruption can belong in the journey. If it displaces that work, establish what the person returns to or what prompts them to change their goal.

For example, “I want to start a writing session” can end when the writer sees the timer running for the chosen chapter. “I want to know where to resume tomorrow” needs a different ending, such as reopening the chapter and finding the line they marked. If both endings fit the workshop notes, ask which one would satisfy the person before drafting the outcome.

## Representative starting state

`structure / representative-data`

Give the person the amount and variety of work they would encounter on this occasion. Include the items they pass over, prior work that still matters, and enough content inside an item to explain what they do with it. For a first-use journey, an empty account can itself be the circumstance that shapes the visit.

For example, imagine a writer planning Thursday. “Send the revised chapter by Friday” competes with “Prepare Monday's talk”. “Outline the ending” is left over from Wednesday with a note: “The station scene still ends twice. Choose which goodbye to keep before sending the draft.” A rehearsal occupies the afternoon. The weekday habit “Read yesterday's pages” is already done. In this setting, the writer can choose the editing work, see why it fits this morning, and decide what to defer. Use the workshop's own examples for the actual design.

**Review.** What does this person choose among? What in the content, history or timing changes their choice? If the journey claims to cover prioritization but its setup leaves only one possible task, restore the competing work. Judge the amount of data against the person's situation and the decision the screen must support.

## Step boundary

`structure / intention`

Give a step an intermediate goal the person can recognize as accomplished. Finish this sentence in their voice: “When this step is done, I can say that…” Start the next step when they have that result and turn to a different goal. A step can span several panels or places.

| Scope | In the person's words | Result they can recognize |
|---|---|---|
| Journey | I plan my day. | I can come back to my chosen tasks and the time I set aside for them. |
| Step | I choose what to do today. | Today's list contains the tasks I chose. Now I can decide when to do them. |
| Sub-step | I gather tasks from my active projects. | My selection is ready to confirm. |

Two signs help locate a misplaced boundary:

- **Too fine.** “I open the panel”, “I tick the task” and “I close the panel” only reveal their purpose when read together. Keep those gestures in order within the selection.
- **Too broad.** Halfway through, the person can say “I've chosen my tasks. Now where can I find time for them?” Choosing the tasks has produced a usable list. Scheduling them deserves its own step.

## Sub-step density

`structure / density`

A sub-step is a distinct moment that helps explain how the person reaches the step's goal. Keep the gestures, observations and effects in experience order. Several gestures may produce one result. One gesture may have several visible consequences. If a doubt sends the person back to check their first pick, keep the doubt, the return and what they see in the same moment while they are still gathering their selection. Start a new sub-step when the person takes up a distinct task or question within the same goal.

In the contact-sheet example, ticking a photograph, switching albums and checking the selection tray all serve the same immediate task: gathering two photographs for one sheet. Opening print preview answers a new question about how many pages to print. That change of question gives the next sub-step a clear beginning.

## Continuity

`structure / continuity`

Read the exit of one moment next to the entry of the next. Can the person reach the next control from here? Track the items, values, time and state the person carries forward. Include the return gesture or automatic event when it explains how the next state became possible. Keep unchosen alternatives at their fork. During design, mark an unknown transition for the workshop; during review, cite the two entries on either side of the gap.

## Repetition with a purpose

`structure / repetition`

Establish the scene on arrival. Revisit a detail when it changes, answers a live question or helps the person choose. Seeing the Monday thumbnail again after opening Tuesday matters to a photographer who wonders whether the first pick was lost. Keep the doubt in the person's voice and the visible detail that answers it. Repeating the entire Monday album inventory at that point would hide the cue.

## Branches and continuations

1. **Record an unchosen path with `branchTo`.** The person could make a different choice here, the current journey follows one path, and the alternative leads to a specific step in another journey. A visible button or a second way to perform the same gesture is insufficient on its own. **Review:** If the person chose the alternative now, where would they land and what would they do there?
2. **Place the branch where the choice is still open.** Attach it to the sub-step that makes the option available, or to the step when the choice applies to the whole step. Describe the alternative in the person's words. Include their reason for passing it over when the account supplies one. **Review:** At this point, does the person have the information and means to take either path?
3. **Record a handoff with `continueTo`.** Attach it to the step or sub-step where the current journey reaches the state the next journey needs. Describe what carries over and what the person can do with it. **Review:** Does the named target step actually start from that state?

**Maya's print.** At the print preview Maya can order immediately or save her layout. She chooses Save. The preview sub-step carries a `branchTo` for the unchosen option: “I could order this print straight from the preview.” Once Maya sees the saved print in her project, that later moment can carry a `continueTo`: “My crop and border are saved. I can reopen this print to order it.” The branch target starts with the current preview; the continuation target starts with a saved print.

**In the design**, keep an expressed alternative or handoff in prose at the relevant moment, even when the target journey still needs designing. **In the spec**, add the link once its journey slug and target step ID exist for the same persona and device. Both calls record a relationship. Navigation and execution of the target remain separate from that record.
