# Framing

Use this on its own or as the first workshop in journey design. The interview is how you find out what is going on. The framing is what you write afterward: a short account of this person, what they need, and what the rest of the work has to get right. Later workshops stand on that account.

Why is a way of interviewing. It keeps you from treating a surface answer as a finished step. It is not the shape of the result.

## Before you ask

Read the brief, the persona, earlier research, and the screen, capture, or spec. Form your own sense of the goal, the problem, the fear, and what the interface might be preventing. Keep it to yourself. It tells you what to press on. It is not something you read out for them to edit.

Open by saying what this session is for. You want to understand who this is, what they are trying to do, and what gets in the way, well enough that the design work after this has a foundation. The first answer will not be the whole story.

## Drive the interview

One question at a time. Two sentences are enough to say what you heard or to give the context they need in order to answer. Then ask, and wait.

Append each reply to `.plans/<slug>-journey.notes.md` as it comes. Follow the [chronological log conventions](design-a-journey.md#keep-a-chronological-workshop-log). Quote the words that carry a reason, a fear, a goal, or a correction. This file is the log. You are not building the framing in it.

An answer often names something you have not looked at yet: a screen, an entity, a gesture, a rule the product is supposed to follow. Go and see. Read the capture, the spec, or the implementation, and use [Analyze the product](analyze-product.md) when the question is how that behavior actually works. Log what you find when it changes the picture. Bring back one or two sentences of that context when the next question depends on it. Then ask. The research is so you understand what they are talking about. It does not replace the next question, and it does not become a tour of the product.

Press while you still only have the surface. The brief restated, a role, a feature, a complaint with nothing under it, or a worry with no loss means you are not there yet. Ask why that ability matters, why this is hard, what it cost, what they are afraid will happen, and what they cannot do on the screen they have today. When they offer an idea, ask why they want it, until you see what it makes possible or what it protects.

Follow what they just said. A fear that appears inside an answer about the goal is the next question. Come back to anything you still understand only as it was first said.

Five whys names the habit. Do not accept the first wording because it was clear, or the second because you now have more text. Stop a line of questions when you could tell someone else what is at stake, or when they cannot go further. Another why that only makes them repeat themselves is the method running with nobody driving. A gap they cannot fill stays a gap. Leave it open. Do not invent the missing reason, and do not sketch a screen.

## Write the framing

Write `.plans/<slug>-journey.framing.md` when you understand the situation well enough to say it without falling back on the opening request.

Ordinary prose. Who this person is on this occasion. What they need to be able to do. The problem they are actually solving, including what they tried and what it cost. What they are afraid of. What today's interface prevents. An idea of theirs, when it changes what should be designed, kept as their idea and tied to the need it is serving. Whatever is still unknown, when not knowing it would change the design.

Later answers replace earlier ones when they cut deeper. The framing says what you concluded. Their concrete details belong in it. The sentences are yours. Someone who was not in the interview should be able to start the next workshop from this and not invent the motive.

Read it back. Ask what you got wrong. Log the correction, then revise the framing. The session ends when they recognize it, or when the uncertainty you could not resolve is written into it.

Hand that framing to the [screen-design workshop](design-the-screens.md). The log stays the record of how you got there.
