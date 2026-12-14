Use this to design or substantially change a user journey with its owner. Run three workshops in sequence: understand the need in the existing product, explore a concrete design together, then write and review the journey. They can span several conversations or flow into one another. On resuming, pick up the question the previous workshop left open. For a revision, read the existing design and focus discovery on the experience that is changing.

When opening or resuming a workshop, tell the owner what you are trying to learn or decide together and what their reply will be used for. At a transition, say what you understood and what you will now bring them. Scope agreement to the passage or decision just discussed. Start screen design from the framing the owner recognizes. A framing written while the interview is still on the surface does not open that workshop.

### Workshop files

Follow the owner's paths or the consuming project's convention. Otherwise start with the following siblings. Reuse an existing design for the same journey; check for a name collision before creating a file. Keep workshop files outside the generated capture directory.

| File | What the lead agent writes |
|---|---|
| `.plans/<slug>-journey.notes.md` | The log. Workshop evidence, in the order it arrives. Preserve named items, actual gestures, alternatives, constraints, uncertainty and corrections. Quote exact wording when paraphrasing could change meaning. |
| `.plans/<slug>-journey.framing.md` | The framing. The account written at the end of discovery, revised when the owner corrects it. Later workshops read this, not the log, to know what they are designing for. |
| `.plans/<slug>-journey.screens.md` | Working ASCII from screen design. Good enough when the layout and the information are clear. Journey authoring embeds the sketches and reviews the steps. |
| `.plans/<slug>-journey.md` | The current design in visit order. Refine the same file across passes. Its final accepted version is the deliverable. |

Start the notes during discovery. Write the framing when the interview supports it. Link the screen sketches from the notes during screen design. Create the complete journey draft in the third workshop and link its source notes and sketches. For an existing design, keep the original version available for comparison.

### Keep a chronological workshop log

1. **Append before editing the journey.** At every phase, including review, capture each new detail that could change how someone understands the experience. Give each entry a stable ID, source and wording. During discovery, a topic such as “whether the wider border crops the ear” is enough to find it again. Once steps exist, link relevant entries to them. Record details about other moments whenever they arise.
2. **Preserve the person's reasoning.** Quote the passage in its original language when it explains a fear, expectation, goal or choice. Keep the whole paragraph when the connection depends on several sentences. Retain qualifications that change the meaning. Attribute remarks to their speaker and context. If the owner is puzzled by your question, explain what you were trying to learn and rephrase it in terms of the experience. Log only a substantive correction that follows. For example, “Which story?” calls for a clearer question. “I don't know if the tips of his ears are still in the picture” is a doubt about the product worth carrying into the journey.
3. **Record changes of mind as new entries.** When two statements appear incompatible, append the apparent conflict with both IDs and the precise point of disagreement. Context may resolve it: selecting an item and confirming it can be different moments. If the owner explicitly reverses a decision, append the replacement, the earlier ID, its scope and any reason they gave. Leave earlier entries readable. An unanswered contradiction stays open; a suggestion becomes a decision when the owner accepts it.
4. **Reconcile before the next question.** Read relevant entries, later corrections and “place later” items. Update every affected passage in the journey with the current understanding. A superseded detail remains traceable in the log. If a previously unplaced detail finds a home, append a short pointer to its destination.

Illustrative log for the fictional print. These details belong to the example.

```text
N07 · owner decision · “Save as soon as the border looks right.” · 2.A, when the border changes
N08 · owner's account of Maya · “Hang on, did that wider edge just crop the ear?” · 2.A, widening the border
N09 · owner proposal · “Maybe nothing is kept until she presses Save.” · conflicts with N07 on save timing; open
N10 · owner decision · “Yes, wait for Save. She needs to see both ears before she keeps it.” · accepts N09; supersedes N07 on saving; update 2.A and the outcome
```

### Keep the person's voice through a rewrite

Before restructuring a step, read its previous wording alongside the relevant log entries. Carry forward the person's own question, motivation, hesitation, relief or reason for acting wherever they expressed it. Preserve their words when moving a passage to its new home. After editing, compare the two versions: can a reader still tell why this person took this particular action at this moment? A missing human detail is a review finding even when every gesture still appears in the right order.

For N08, “Hang on, did that wider edge just crop the ear?” belongs at the change to the wider border. “The crop survives a border change” describes behavior, but would lose Maya's moment of doubt if used as a replacement. The E2E test can verify the cue that answers the question: the tip of the left ear is still visible inside the white. Attribute any interpretation to the speaker who supplied it; the assertion establishes what the interface showed.

### What gets refined

Use the [structure rules](../references/journey-structure-rules.md) when choosing step boundaries, refining the density of a sub-step and checking transitions. For an independent review of an existing document, see the design scope in [review journeys](review-journeys.md).

The **journey** describes the whole visit. A **step** is a numbered part of that visit with a user intention. A **sub-step** is a particular moment inside a step. Within the sub-step, write what the person notices, does, and learns in experience order. The **outcome** records what a later visit proves. Refer to the exact template location in conversation, for example “step 2”, “sub-step 2.B”, or “2.B · goal”. Use these labels with the owner once you begin structuring the draft in the third workshop.

## Workshop 1 — Understand the need in context

Run [Framing](frame-the-problem.md). Resume an accepted framing from its file. Resume an unfinished interview at the point you still do not understand. Carry the framing into the next workshop.

## Workshop 2 — Design the screens

Run [Design the screens together](design-the-screens.md). Start from the framing: what information they need, then a layout good enough to carry forward. Resume an existing schema when that interview is already done.

## Workshop 3 — Build the full journey and review it

Use the agreed scene to anchor the outline. Work outward to what brought the person there and what they do afterward. Refine the journey at the three levels below. At any level, when a gap concerns current behavior, inspect the product. When it concerns a design choice, bring a reasoned proposal. Ask the owner about the judgment or experience only they can supply.

Read the framing and screen-design decisions together. Use the person's intention to set step boundaries. Name each gesture using the agreed screen label and meaningful target, and carry the selected item into the next state. Embed the relevant ASCII sketch at the moment where it helps the reader follow the choice. Once incorporated, the journey holds the current design for that screen; link the earlier workshop sketch to its location.

If replay exposes a better interaction, redraw or replace that screen in the journey with the owner. Append the reason to the notes and update affected action labels, effects and downstream states. Replay from the last unchanged state through the first place the revised choice matters.

### At the start of each drafting pass

Pick the passage the owner wants to work on. Read it alongside its parent, the relevant notes, later corrections and details set aside for future use. Apply what the notes already settle. Show the resulting passage and invite a reaction. Ask one focused question only if its answer would change the design. If the owner answers a different question, record what they actually said, update the places it affects, and keep the original question open if it still matters. The examples below are prompts to choose from when useful.

### Level 1 — Define the whole journey

**Write in the file:** the journey header, a short numbered outline of steps, and the intended outcome.

1. Establish who is here, on which device, where they start and what brings them here today. Write the [representative starting state](../references/journey-structure-rules.md#representative-starting-state) from the notes and sketches. Include the names, contents, relationships and statuses an author would need to recreate the scene. Distinguish what already exists from what the person creates during the visit. Mark proposed details as provisional until confirmed.
2. Draft the journey's `userStory`, `goal` and any expressed `mentalModel`. Sketch the observable result that would satisfy the goal, including what a later visit would show. A useful opening when the result is unclear is “What would tell you this visit was worth making?”
3. Give each known major intention one numbered heading, in visit order. Show the short outline. Save a volunteered gesture in the notes even when its destination is still unclear.

**Ready to zoom in:** someone can tell the story in a few sentences, from the starting situation to the intended result, and point to a step worth exploring. The outline can change as that step takes shape.

### Level 2 — Define one step and its sub-steps

**Write in the file:** the selected numbered step's narrative fields and visible entry state, followed by short sub-step titles such as 2.A and 2.B.

1. Read the notes for this intention and the state inherited from the preceding step. Draft what the person wants now, what they believe or wonder on arrival, and what they can actually see. Keep any missing fact open. The step can span several panels while the intention holds.
2. Establish what changes for the person by the end of the step. Use this to sketch the distinct moments needed to get there. For example, “choose the items” and “confirm the selection” are separate moments if the person can revise the selection before confirming.
3. Show the step and its local sequence. If their boundary is uncertain, ask a question grounded in the draft: “When you have chosen the items, is the selection already saved?” A reply about a later visit also belongs in the notes and may refine the journey outcome.

**Ready to zoom in:** the step has a recognizable entry, intention and exit, and the owner can recognize the proposed moments. Select one sub-step for the next pass. Gestures can still be open.

### Level 3 — Replay one sub-step in experience order

**Write in the file:** the sub-step's `userStory`, `goal` and expressed `mentalModel`, followed by the concrete sequence inside it.

1. Begin in the state reached just before this moment. Pull in the notes about the actual control, objects and values used. Record what the person notices when it matters to their next choice. Distinguish the visible cue from the conclusion they draw.
2. Write gestures, observations, automatic changes and effects in the order experienced. Several gestures can precede a visible result. Keep an alternative at the point where it becomes available. Add a sketch when layout explains what is visible or reachable.
3. Replay the passage from entry to exit. If the next gesture uses a control on another screen, look for the transition in the notes. If the notes leave a gap, check the existing flow or propose how a new one could work. Bring the owner the choice that still needs their judgment. Check the names, values and state the following sub-step inherits.

**Ready to move on:** the passage can be replayed without supplying an unrecorded gesture, and its visible results support the stated conclusions. Continue with the next sub-step. When a discovery changes a step boundary or the overall goal, update the parent and revisit the affected passages. Continue until the whole path can be replayed.

On entering or revisiting a passage, display the current wording at the requested level. Use the following exchange shape, omitting lines that add nothing:

```text
Reviewing: <file link> · <journey / step / sub-step / field>
Current wording: <passage>
Question: <one point the notes do not settle>
```

After updating the notes and design:

```text
Revised wording: <updated passage>
Also affected: <other location and what changed>
Check: <concrete question if confirmation is needed>
```

Move to independent review when the main path can be followed from entry to outcome and every substantive note is accounted for in the design, an open question, or a later decision that supersedes it. The owner can keep shaping the draft throughout.

### Launch four review subagents in parallel

#### Prepare a single review version

The lead agent saves the complete draft and identifies the starting scene, numbered entries, and outcome in the working file. Give every subagent the same saved text or read-only snapshot. Include the matching notes file with later corrections in order, relevant original conversation excerpts when available, the previous design when revising one, and the [semantic rules](../references/semantic-rules.md) and [structure rules](../references/journey-structure-rules.md). Supply the material directly when the subagent cannot see the conversation or open the file. If part of the source is missing, record the affected scope as unverified. Keep later owner corrections for reconciliation after the reports arrive.

#### Assign one job to each subagent

| Subagent | Procedure | What a finding looks like |
|---|---|---|
| Fidelity to the owner | Trace product-relevant notes into the draft and superseded decisions to their replacements. Compare earlier passages with the rewrite for lost reasoning, especially when a paragraph became a label. Flag workshop misunderstandings attributed to the person using the product, invented feelings and open questions presented as settled. Cite the note IDs and passage. | The draft still checks the size label, but Maya's question about the cropped ear and the cue that answers it have disappeared. |
| Field meanings | At journey, step and sub-step scope, check each field against its purpose. `userStory` names what the person does, `goal` the result sought, and `mentalModel` the person's expressed expectations, motivations or questions. Check visible facts, gestures and consequences in their workshop fields. | A button click appears only as a belief in the mental model. Name where the gesture belongs. |
| Entries and transitions | Replay the chosen path in order. At each entry check where the person is, what is accessible, what they do, and what state they reach. Compare that state with the next entry's starting point. | A gesture uses a button on a different screen and the return to that screen is missing. |
| Whole use case and data | Starting with the original named items, track quantities, times, ownership and status through each change. Reconcile the outcome with the goal and the visible evidence on the later visit. | Two items were added to an initial three. The outcome shows four with no recorded removal. |

Launch four subagents with the following assignment, filling in the inputs and the **one** row for each. The lead agent owns edits. Each subagent returns its report to the lead agent in its task response.

```text
Your review axis: <axis and procedure from the table>
Draft under review: <file path and shared version, or the full saved text>
Workshop notes: <notes file and version; relevant original remarks>
Previous design, if applicable: <reference or text>
Applicable field rules: <reference or text>
Read the complete path once, then check your assigned axis.
Return the report below. Cite a step, sub-step and field, or an insertion point.
```

#### Collect the reports

Use one row per finding. A clean report names the scope actually checked. A reviewer who lacks evidence says what was unavailable. The four reports are working material; the journey file holds the design.

```text
Axis: <assigned axis>
Checked: <steps or entries covered>
Location | Evidence | Discrepancy | Source-backed correction or open question
<entry and field> | <owner's words, prior state or rule> | <specific mismatch> | <next step>
```

#### Resolve findings in the working file

1. Collect all four reports and compare their locations. Merge duplicate reports of the same defect. If a reviewer supplies a proposed correction, check the cited evidence before adopting it.
2. Apply corrections settled by the source at the exact location in the draft. For an unresolved product choice, show the current field or sub-step and ask the owner the specific question from the report. Record the answer and update every affected entry.
3. Recheck the edited passage against its source and adjacent states. Incorporate any owner correction received since the review version. Name any unreviewed axis if a subagent could not finish. Proceed to the final replay with the updated file.

### Replay, accept, then consider a split

Review the journey file from start to finish, from the starting scene through every action and effect to the later visit. Follow the choice the person made at each fork and check where the alternatives and any handoff belong. In chat, briefly say whether the sequence reaches the intended result and what the person sees later that proves it. Link to the journey file. Quote only the field, sub-step, or step the owner wants to inspect or needs to decide. Replay each affected sub-step with the owner, then reread the revised journey privately and update the result. Ask the owner to accept the whole journey.

Only then, if an intermediate result could stand on its own, show a possible cut and what each journey would hand to the next. The owner decides. If they take the split, give each journey the same shape. A long journey can stay whole.

## Working shape

Repeat the three narrative fields at their own scope. The other labels below are workshop notation. Keep selectors, components, screenshots, and test mechanics for authoring.

```markdown
# <userStory for the visit>
goal: <what the person came to achieve>
mentalModel: <what brings me here and what I believe or wonder now>
who / device / starts: <person, device, entry place, sign-in and starting data>

## 1 · <step userStory>
goal: <what this chapter achieves>
mentalModel: <what I believe in this place before acting>
sees: <visible entry state>

#### 1.A · <sub-step userStory>
goal: <what this moment allows>
mentalModel: <what matters to my choice here>
<write the sequence here, using as many entries as the account supplies>

## Outcome · <claim that holds on a later visit>
sees: <visible proof for the same named item or result>
hands off to: <next journey, if supplied>
```

Inside that sequence, use `action` for a gesture, `sees` for something the person notices at that moment, and `effect` for a consequence they can establish from what happened. Each label can recur, including on consecutive lines. Attach a supplied `could have` at its fork. Keep the entries together while they serve the same immediate intention. The next sub-step begins when the person turns to a different question or piece of work.

### Worked example — Fitting the print

Maya is preparing a print of her dog for an 11 × 13 cm frame. She wants a white border and worries it might crop his ears. The project already holds that portrait. These details belong to the fictional print in the [semantic rules](../references/semantic-rules.md). These consecutive sub-steps come from the same visit. Saving the layout is a later step.

```markdown
#### 2.A · I check the tips of his ears against the top border
goal: I want to know whether I need to move the photo down before I keep this crop.
mentalModel: I know the size of my frame. That top edge looks awfully close. Is the tip of his left ear still in there?

- sees: The preview reads 11 × 13 cm. A thin white border is on. The top edge sits just above his ears.
- action: I look at the left ear against the top border.
- action: I choose the wider gallery border.

  *Hang on, did that wider edge just crop the ear?*

- sees: The white edge is wider. I can still see the tip of his left ear inside it. I can carry on here.
- action: I drag the photo down a little inside the frame.
- effect: There's a strip of white above both ears now.
- sees: Save is still there. The preview has not been kept.
> could have: I could try a borderless print here, but I want that white edge for my desk frame.

#### 2.B · I check the frame size still matches
goal: I know the drag did not change the 11 × 13 cm size.
mentalModel: Both ears are inside the white. I still need to know the print still fits the frame I bought.

- action: I look at the size under the preview.
- effect: It still reads 11 × 13 cm, and the strip of white is still above both ears. The frame I bought still fits.
```
