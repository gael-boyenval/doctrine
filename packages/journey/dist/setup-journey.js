/**
 * Build the journey annotations for one spec.
 * The spec calls `test(setup.userStory, { tag, annotation: setup.annotation }, fn)`.
 * Tags stay on that call so Playwright sees a string title and a tag list.
 * Auth follows the persona's storageState.
 */
/**
 * Full journey id `{actor}-{device}-{slug}`.
 * `actor` and `device` are config keys. `slug` is the journey slug.
 */
export function getJourneyName(actor, device, slug) {
    return `${actor}-${device}-${slug}`;
}
export function createSetupJourney(journeyConfig) {
    const actor = {};
    const device = {};
    for (const id of Object.keys(journeyConfig.personas))
        actor[id] = id;
    for (const id of Object.keys(journeyConfig.devices))
        device[id] = id;
    return function setupJourney(define) {
        const fields = define({ actor, device }, getJourneyName);
        const personas = journeyConfig.personas;
        const persona = personas[fields.actor];
        const data = persona?.data;
        const hasSession = Boolean(data && typeof data === 'object' && 'storageState' in data && typeof data.storageState === 'string');
        const annotation = [
            { type: 'id', description: fields.id },
            { type: 'device', description: fields.device },
            { type: 'actor', description: fields.actor },
            { type: 'auth', description: hasSession ? 'storageState' : 'none' },
            { type: 'user-story', description: fields.userStory },
            { type: 'goal', description: fields.goal },
            { type: 'mental-model', description: fields.mentalModel },
        ];
        if (fields.paysFor)
            annotation.push({ type: 'pays-for', description: fields.paysFor });
        return { userStory: fields.userStory, annotation };
    };
}
