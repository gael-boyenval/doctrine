Use this when the owner wants to create a user journey, or change one enough that the experience itself moves. Use the journey file as the working draft and the chat for focused review. For a new journey, agree where to keep the draft. For a change, read the existing `journey.md` first, skip its captures, and ask what should be different. Keep the wording of chapters the change leaves alone.

### Two files, one evolving design

Follow the owner's paths or the consuming project's convention. Otherwise start with the following siblings. Reuse an existing design for the same journey; check for a name collision before creating either file. Keep both outside the generated capture directory.

| File | What the lead agent writes |
|---|---|
| `.plans/<slug>-journey.notes.md` | Workshop evidence, in the order it arrives. Preserve named items, actual gestures, alternatives, constraints, uncertainty and corrections. Quote exact wording when paraphrasing could change meaning. |
| `.plans/<slug>-journey.md` | The current design in visit order. Refine the same file across passes. Its final accepted version is the deliverable. |

Link both files once. For an existing design, keep the original version available for comparison.

### Keep a chronological workshop log

1. **Append before editing the journey.** At every phase, including review, capture each new detail that could change how someone understands the experience. Split a reply across entries when its points concern different moments. Give each entry a stable ID, its source, its wording, and the step or field it informs. Use “place later” when the destination is unclear. Context about another step is worth recording as soon as the owner gives it.
2. **Preserve the voice.** Keep telling phrases verbatim in their original language, including small qualifications such as “I think”, “again” or “just in case”. These can explain why a person pauses or checks something twice. Distinguish the owner's own comment, words they attribute to the person in the journey, and an agent suggestion. Put quotation marks only around words actually supplied.
3. **Record changes of mind as new entries.** When two statements appear incompatible, append the apparent conflict with both IDs and the precise point of disagreement. Context may resolve it: selecting an item and confirming it can be different moments. If the owner explicitly reverses a decision, append the replacement, the earlier ID, its scope and any reason they gave. Leave earlier entries readable. An unanswered contradiction stays open; a suggestion becomes a decision when the owner accepts it.
4. **Reconcile before the next question.** Read relevant entries, later corrections and “place later” items. Update every affected passage in the journey with the current understanding. A superseded detail remains traceable in the log. If a previously unplaced detail finds a home, append a short pointer to its destination.

Illustrative log for a photo selection workshop:

```text
N07 · owner decision · “Save each photo when I tick it.” · 2.A, when the sheet changes
N08 · owner's account of the photographer · “Hang on, did I just lose Monday's one?” · 2.A, switching albums
N09 · owner proposal · “Maybe they should stay in the tray until I press Add.” · conflicts with N07 on save timing; open
N10 · owner decision · “Yes, wait for Add. I want to change my mind while I’m picking.” · accepts N09; supersedes N07 on saving; update 2.A and the outcome
```

### Keep the person's voice through a rewrite

Before restructuring a step, read its previous wording alongside the relevant log entries. Carry forward the person's own question, motivation, hesitation, relief or reason for acting wherever they expressed it. Preserve their words when moving a passage to its new home. After editing, compare the two versions: can a reader still tell why this person took this particular action at this moment? A missing human detail is a review finding even when every gesture still appears in the right order.

For N08, “Hang on, did I just lose Monday's one?” belongs at the switch to Tuesday. “Selection persists across albums” describes behavior, but would lose the photographer's moment of doubt if used as a replacement. The E2E test can verify the cue that answers the question: the Monday thumbnail is still visible in the tray. Attribute any interpretation to the speaker who supplied it; the assertion establishes what the interface showed.

### What gets refined

Use the [structure rules](../references/journey-structure-rules.md) when choosing step boundaries, refining the density of a sub-step and checking transitions. For an independent review of an existing document, see the design scope in [review journeys](review-journeys.md).

The **journey** describes the whole visit. A **step** is a numbered part of that visit with a user intention. A **sub-step** is a particular moment inside a step. Within the sub-step, write what the person notices, does, and learns in experience order. The **outcome** records what a later visit proves. Refer to the exact template location in conversation, for example “step 2”, “sub-step 2.B”, or “2.B · goal”. Phase numbers below refer to running the workshop.

## 1. Capture the starting idea

Open with one invitation: “What would you like someone to be able to do?” Start from any goal, problem, or scene already offered. Let the owner speak in any order and record the details they volunteer. Reflect their starting idea in one or two sentences. A single scene is enough for the next pass.

### At the start of every pass

Pick the passage the owner wants to work on. Read it alongside its parent, the relevant notes, later corrections and details set aside for future use. Apply what the notes already settle. Show the resulting passage and invite a reaction. Ask one focused question only if its answer would change the design. If the owner answers a different question, record what they actually said, update the places it affects, and keep the original question open if it still matters. The examples below are prompts to choose from when useful.

## 2. Level 1 — Define the whole journey

**Write in the file:** the journey header, a short numbered outline of steps, and the intended outcome.

1. Establish who is here, on which device, where they start, what is already present and what brings them here today. Use the notes for named items, times, quantities and status. Mark any proposed starting data as provisional until confirmed.
2. Draft the journey's `userStory`, `goal` and any expressed `mentalModel`. Sketch the observable result that would satisfy the goal, including what a later visit would show. A useful opening when the result is unclear is “What would tell you this visit was worth making?”
3. Give each known major intention one numbered heading, in visit order. Show the short outline. Save a volunteered gesture in the notes even when its destination is still unclear.

**Ready to zoom in:** someone can tell the story in a few sentences, from the starting situation to the intended result, and point to a step worth exploring. The outline can change as that step takes shape.

## 3. Level 2 — Define one step and its sub-steps

**Write in the file:** the selected numbered step's narrative fields and visible entry state, followed by short sub-step titles such as 2.A and 2.B.

1. Read the notes for this intention and the state inherited from the preceding step. Draft what the person wants now, what they believe or wonder on arrival, and what they can actually see. Keep any missing fact open. The step can span several panels while the intention holds.
2. Establish what changes for the person by the end of the step. Use this to sketch the distinct moments needed to get there. For example, “choose the items” and “confirm the selection” are separate moments if the person can revise the selection before confirming.
3. Show the step and its local sequence. If their boundary is uncertain, ask a question grounded in the draft: “When you have chosen the items, is the selection already saved?” A reply about a later visit also belongs in the notes and may refine the journey outcome.

**Ready to zoom in:** the step has a recognizable entry, intention and exit, and the owner can recognize the proposed moments. Select one sub-step for the next pass. Gestures can still be open.

## 4. Level 3 — Replay one sub-step in experience order

**Write in the file:** the sub-step's `userStory`, `goal` and expressed `mentalModel`, followed by the concrete sequence inside it.

1. Begin in the state reached just before this moment. Pull in the notes about the actual control, objects and values used. Record what the person notices when it matters to their next choice. Distinguish the visible cue from the conclusion they draw.
2. Write gestures, observations, automatic changes and effects in the order experienced. Several gestures can precede a visible result. Keep an alternative at the point where it becomes available. Add a sketch when layout explains what is visible or reachable.
3. Replay the passage from entry to exit. If the next gesture uses a control on another screen, look for the transition in the notes. When the notes leave it open, ask about that precise jump. Check the names, values and state the following sub-step inherits.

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

## 5. Launch four review subagents in parallel

### 5.1 Prepare a single review version

The lead agent saves the complete draft and identifies the starting scene, numbered entries, and outcome in the working file. Give every subagent the same saved text or read-only snapshot. Include the matching notes file with later corrections in order, relevant original conversation excerpts when available, the previous design when revising one, and the [semantic rules](../references/semantic-rules.md) and [structure rules](../references/journey-structure-rules.md). Supply the material directly when the subagent cannot see the conversation or open the file. If part of the source is missing, record the affected scope as unverified. Keep later owner corrections for reconciliation after the reports arrive.

### 5.2 Assign one job to each subagent

| Subagent | Procedure | What a finding looks like |
|---|---|---|
| Fidelity to the owner | Trace current notes into the draft and superseded decisions to their replacements. Compare the earlier wording and original remarks with revised passages. Flag erased qualifications, lost motives, invented feelings and unresolved contradictions presented as settled. Cite the note IDs and the affected passage. | The draft still checks the selection count, but the photographer's question about losing Monday's photo and the cue that answers it have disappeared. |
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

### 5.3 Collect the reports

Use one row per finding. A clean report names the scope actually checked. A reviewer who lacks evidence says what was unavailable. The four reports are working material; the journey file holds the design.

```text
Axis: <assigned axis>
Checked: <steps or entries covered>
Location | Evidence | Discrepancy | Source-backed correction or open question
<entry and field> | <owner's words, prior state or rule> | <specific mismatch> | <next step>
```

### 5.4 Resolve findings in the working file

1. Collect all four reports and compare their locations. Merge duplicate reports of the same defect. If a reviewer supplies a proposed correction, check the cited evidence before adopting it.
2. Apply corrections settled by the source at the exact location in the draft. For an unresolved product choice, show the current field or sub-step and ask the owner the specific question from the report. Record the answer and update every affected entry.
3. Recheck the edited passage against its source and adjacent states. Incorporate any owner correction received since the review version. Name any unreviewed axis if a subagent could not finish. Proceed to the final replay with the updated file.

## 6. Replay, accept, then consider a split

Review the journey file from start to finish, from the starting scene through every action and effect to the later visit. Follow the choice the person made at each fork and check where the alternatives and any handoff belong. In chat, briefly say whether the sequence reaches the intended result and what the person sees later that proves it. Link to the journey file. Quote only the field, sub-step, or step the owner wants to inspect or needs to decide. Use phase 4 for each affected passage, then replay the revised draft privately and update the result. Ask the owner to accept the whole journey.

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

Inside that sequence, use `action` for a gesture, `sees` for something the person notices at that moment, and `effect` for a consequence they can establish from what happened. Each label can recur, including on consecutive lines. Attach a supplied `could have` at its fork. Keep the entries together while they serve the same immediate intention. The next sub-step begins when the person turns to a different question or task.

### Worked example — Putting together a contact sheet

The photographer is preparing a contact sheet called *Harbor* to take to the printer. It already contains *Breakwater*. Two more photographs belong on it, one from each day of the shoot. Both albums are available in the photo picker. These consecutive sub-steps come from the same visit.

```markdown
#### 2.A · I gather the other two photographs for Harbor
goal: All three photographs are together on the sheet I will take to the printer.
mentalModel: I remember which day I took each shot. Can I keep my first pick while I look through the other album?

- sees: Harbor shows one thumbnail, Breakwater. The photo picker beside it is open to Monday. Low tide is in the first row.
- action: I tick Low tide.
- action: I open the Tuesday album.

  *Hang on, did I just lose Monday's one?*

- sees: The grid now shows Tuesday's photographs. I can still see the Low tide thumbnail in the selection tray above the new grid. I can carry on here.
- action: I tick Ferry wake.
- effect: The tray now shows Low tide and Ferry wake together. The button below them reads “Add 2 to Harbor”.
> could have: I could remove Low tide from the tray here. I keep it because it shows the harbor before the ferry arrived.
- action: I press “Add 2 to Harbor”.
- effect: The picker closes. On Harbor, I can read all three captions: Breakwater, Low tide, Ferry wake.
- effect: The sheet header changes from “1 photo” to “3 photos”. The two picks have joined the photograph that was already there.

#### 2.B · I check whether the three photographs fit on one printed page
goal: I know how many pages to ask the printer for.
mentalModel: All three photographs are on the sheet. I still need to know whether the last one spills onto a second page.

- action: I open Print preview.
- effect: The page counter reads “1 of 1”, and I can see Ferry wake at the bottom of that page. One page is enough.
```
