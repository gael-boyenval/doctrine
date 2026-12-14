# Analyze the product from captured journeys

Use this procedure to explain how a product behaves or how a person moves through it. Start with the owner's question and the artifacts already available.

## 1. Frame the question

Identify the claim the owner wants explained. “How do I know my work was saved?” could concern the feedback immediately after Save, whether the work survives a later visit, or both. Each calls for different evidence. Carry the persona, device, starting state and product version into the investigation when they affect the answer.

## 2. Follow the relevant path

Find the relevant `{actor}-{device}-{slug}/journey.md` under the capture directory. Read its goal, entry and `generated:` time to establish the scope of this run. Go to the step or sub-step that bears on the question. Follow the state before the gesture, the gesture itself, the visible result and, when relevant, the next visit.

Open the linked images at the decisive moments. The entry shot shows the starting viewport. An action shot precedes the gesture; an effect shot follows the check. A component shot covers only its region. Use the paired accessibility tree to identify a control's role or accessible name when the image is ambiguous.

For a question spanning journeys, use `graph.md` to locate related captures and `connections.yaml` to inspect the links. Open the target journey before describing what happens there. For a question about a persona's stated priorities, consult the portrait referenced by that persona's `file` in the journey config. Stop gathering artifacts once the question is answered. If the decisive capture is missing or predates the change being discussed, identify exactly which view or transition still needs evidence.

## 3. Separate observation from inference

- **Observed in this run.** Describe the UI state visible in a capture or the transition supported by the recorded sequence. Read the narrative labels as the author's description; inspect the linked evidence for a claim about what the person could see. A cropped image leaves the area outside its frame unknown.
- **Documented context.** The goal, portrait and mental model explain the intended perspective. A branch records an alternative the person could take; a continuation identifies a handoff. Neither link executes the target journey.
- **Inferred or unresolved.** Name the cue behind an interpretation and qualify it. A visible “Saved” message shows that the interface confirmed the action. It may reassure someone. To establish persistence, look for the same item on a later visit. To establish how real people felt, user research would be needed.

## 4. Answer in product language

Lead with the answer. Describe the few moments that explain it in the person's terms, and link each consequential claim to its journey, step or screenshot. Include the relevant actor, device or capture date if the conclusion depends on it. If the evidence supports only part of the answer, give that part and identify the remaining uncertainty in one sentence.
