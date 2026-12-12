/**
 * The three sentences shared by a journey, a step, and a sub-step.
 * `setupJourney`, `journey.step`, and `substep` all take {@link Narrative}.
 */
/** A mental model shorter than this is too thin to carry motivations and fears. */
export declare const MENTAL_MODEL_MIN_CHARS = 40;
type HasMinLength<S extends string, N extends number, Seen extends unknown[] = []> = Seen['length'] extends N ? true : S extends `${infer _Char}${infer Rest}` ? HasMinLength<Rest, N, [...Seen, 1]> : false;
/**
 * The name of this journey, step, or sub-step, written as a user story.
 * Describes what this person does here, not the clicks inside it.
 * On a journey it is the Playwright test title.
 * On a step it is the chapter: one place and one intention.
 * On a sub-step it is narrower than the step and wider than a single click.
 * Use this person's words.
 */
export type UserStory = string;
/**
 * What this visit, chapter, or moment is for.
 * Stays true even if the interface changes.
 * Says what the screen solves or allows, not how the screen is built.
 * Not the name of a feature, and not the list of steps.
 * Something this person could still find later.
 */
export type Goal = string;
/**
 * A detailed psychological profile for this journey, step, or sub-step.
 * Motivations, fears, and what they are asking themselves, tied to this journey.
 * Based on the persona and on what they are looking at right now.
 * Include the concrete detail that shapes the use case, such as a frame size,
 * a fear the piece never becomes a print, or a question this screen must answer.
 * Use the words and the style this person would use.
 * At least {@link MENTAL_MODEL_MIN_CHARS} characters.
 * A wide `string` stays a string. A short literal becomes an error message.
 */
export type MentalModel<S extends string = string> = string extends S ? string : HasMinLength<S, typeof MENTAL_MODEL_MIN_CHARS> extends true ? S : `mentalModel must be at least ${typeof MENTAL_MODEL_MIN_CHARS} characters`;
/**
 * `userStory`, `goal`, and `mentalModel` for a journey, a step, or a sub-step.
 */
export type Narrative<TMentalModel extends string = string> = {
    /** See {@link UserStory}. */
    userStory: UserStory;
    /** See {@link Goal}. */
    goal: Goal;
    /** See {@link MentalModel}. */
    mentalModel: MentalModel<TMentalModel>;
};
export {};
