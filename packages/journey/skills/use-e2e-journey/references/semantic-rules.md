# Semantic rules

Use this reference to write a design or review the words a spec supplies to the generated journey. Judge a sentence at its location, in the person's voice, with what they could know at that time. Cite the level and field in a finding, such as “step 2 · goal”.

## Narrative fields at a glance

| Field | Journey | Step | Sub-step |
|---|---|---|---|
| `userStory` | What do I do over the whole visit? | What intermediate task am I undertaking? | What particular moment of that task am I living through? |
| `goal` | What do I want to have achieved by the end? | What intermediate result do I need to reach? | What do I need to establish or obtain right here? |
| `mentalModel` | Why does this visit matter to me, and what expectations do I bring? | How do I understand the situation as I enter this step? | What am I counting on, noticing or questioning just before I act? |

The examples use a fictional print order. Maya wants a print of her dog for an 11 × 13 cm frame. She likes a white border and worries that sizing the print might crop his ears. These details belong to this example. In an actual journey, take the person's motives, language and uncertainties from the workshop or portrait. Preserve a telling word such as “again” or “I think” when revising. An unknown motive is an open question.

## 1. Journey — the whole visit

### `userStory`

Name the undertaking from the person's point of view. This is the test title in the spec.

- **Bad** — “I open the print editor.” The visit continues well beyond opening it.
- **Good** — “I prepare and save a print of my dog for the frame I bought.”
- **Review** — Would the title still describe the visit if you read only its starting situation and outcome?

### `goal`

Describe the result the person came for, in terms that would survive a redesign of the interface.

- **Bad** — “I use the size, border and save controls.” All three could work while producing the wrong print.
- **Good** — “I want a saved print that fits my 11 × 13 cm frame, with a white border and both ears in the picture.”
- **Review** — Can the reader tell what would make the visit worthwhile to this person?

### `mentalModel`

Give the personal circumstance, motivation or uncertainty that shapes the visit. Use the speaker's words when their phrasing carries meaning.

- **Bad** — “I need an intuitive print configuration experience.” This loses both the frame and the reason Maya checks the crop.
- **Good** — “I bought this little frame for my desk. I love the white edges on gallery prints. Will there still be room for both his ears?”
- **Review** — Can you trace these details to the person's account? Does the wording preserve what matters to them and how certain they are?

## 2. Step — an intermediate task

### `userStory`

Name what the person is doing across the step's moments. Use the [structure rules](journey-structure-rules.md) to decide where the step ends.

- **Bad** — “I prepare my print.” This repeats the whole visit and could title every step.
- **Good** — “I fit the photograph into my frame.”
- **Review** — Does the title tell the reader why these moments belong together?

### `goal`

State the recognizable intermediate result that lets the person move on.

- **Bad** — “I open the size menu.” The menu can be open while Maya still has no idea whether the picture fits.
- **Good** — “I have a layout for the 11 × 13 cm frame that keeps the whole face inside the white border.”
- **Review** — Could the person recognize when this part is done, even before saving the print?

### `mentalModel`

Describe what the person brings into this step: what they already know, assume or still need to understand.

- **Bad** — “I know the border fits and the print is saved.” That sentence gives Maya the answers before she has checked the layout.
- **Good** — “I know the size of my frame. What I can’t picture is how much of the photo I’ll lose when I leave a white edge.”
- **Review** — Could this person reasonably say this on entering the step? If it anticipates a later result, did they express it as an expectation?

## 3. Sub-step — one moment within the task

### `userStory`

Name what the person is doing or deciding in this particular moment.

- **Bad** — “I fit the photograph into my frame.” This repeats the enclosing step.
- **Good** — “I check the tips of his ears against the top border.”
- **Review** — Could a reader use this title to find this moment among its neighbors?

### `goal`

Write the immediate result the person needs here. Resolving a doubt can be enough.

- **Bad** — “I want my finished print.” This would still be true at almost any moment of the visit.
- **Good** — “I want to know whether I need to move the photo down before I keep this crop.”
- **Review** — What decision becomes possible when this moment succeeds?

### `mentalModel`

Express the thought the person has *here*. A visible detail can prompt it. Preserve the difference between noticing something, guessing what it means and finding out.

- **Bad** — “The preview confirms that the tips of both ears fit.” Maya has yet to check them.
- **Good** — “That top edge looks awfully close. Is the tip of his left ear still in there?”
- **Review** — Does the thought explain why this person looks again or takes the next action? Has a rewrite given them certainty they never expressed?

## Wording inside the narrative

In the design, descriptions of the intended screen can be ordinary prose. In the spec, the following words are labels or descriptions passed to calls. Capture renders the author's labels alongside evidence. The three narrative fields are listed in the table above.

| Text being written | Rule | Bad | Good | Review question |
|---|---|---|---|---|
| Action label | Name the gesture and its meaningful target or value. | “I fix the crop.” | “I drag the photo down a little inside the frame.” | Could a reader identify what the person actually did? |
| Effect label | Say what changed or became clear, with the cue that supports it. | “The crop is correct.” | “There’s a strip of white above both ears now. I can keep this crop.” | Does the evidence available now support that conclusion? |
| Observation label | Describe the visible detail the person pauses to notice. The spec's `journey.observe` records a separate checkpoint. | “The photo is print-ready.” | “The preview shows 11 × 13 cm beneath the frame.” | Could someone looking here see the detail described? |
| Branch description | Explain the alternative at this fork and its relevance to the person. | “Other option.” | “I could try a borderless print here, but I want that white edge for my desk frame.” | Can the reader tell what choice was available and why this path continued? |
| Continuation description | Say what this visit hands to the next journey. | “Next step.” | “My print is saved with the crop I chose. I can use it when I place the order.” | Is it clear what the next visit can pick up? |
| Outcome title | Name the durable claim a later visit can establish. | “I click Save.” | “When I reopen the project, my 11 × 13 cm print still has its white border and the crop I chose.” | What could the person find again that would support this claim? |

For executable assertions and component ownership, use the [testing rules](testing-rules.md). For what belongs in a shot, use the [screenshot rules](screenshot-rules.md).
