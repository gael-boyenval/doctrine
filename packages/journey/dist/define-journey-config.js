/**
 * Project journey config.
 *
 * {@link defineJourneyConfig} checks the input and returns {@link JourneyConfig}.
 * Device picture fields are Playwright's. The fixture writes them onto the
 * browser context. `data` is the project's bag. Paths resolve from `process.cwd()`.
 */
import { existsSync } from 'node:fs';
import path from 'node:path';
export { createSetupJourney, getJourneyName } from "./setup-journey.js";
export { MENTAL_MODEL_MIN_CHARS } from "./narrative.js";
/** Playwright values this package accepts for {@link ColorScheme}. */
const COLOR_SCHEMES = ['light', 'dark', 'no-preference'];
/** Playwright values this package accepts for {@link ReducedMotion}. */
const REDUCED_MOTIONS = ['reduce', 'no-preference'];
function requiredText(value, label) {
    const text = value.trim();
    if (text.length === 0)
        throw new Error(`journey config ${label} is empty`);
    return text;
}
function requiredChoice(value, label, allowed) {
    if (!allowed.includes(value)) {
        throw new Error(`journey config ${label} must be one of ${allowed.join(', ')}`);
    }
    return value;
}
function requiredViewport(value, label) {
    const width = value?.width;
    const height = value?.height;
    if (!Number.isInteger(width) || width < 1 || !Number.isInteger(height) || height < 1) {
        throw new Error(`journey config ${label} viewport needs a positive width and height`);
    }
    return { width, height };
}
/**
 * Check the config and resolve its directories.
 * Persona `file` paths must exist. `data` is not inspected.
 */
export function defineJourneyConfig(input) {
    const appRoot = path.resolve(input.appRoot);
    const captureDir = path.resolve(appRoot, input.captureDir);
    const devices = {};
    const personas = {};
    for (const [id, device] of Object.entries(input.devices)) {
        const key = requiredText(id, 'device id');
        if (!/^[A-Z][A-Z0-9]*$/.test(key)) {
            throw new Error(`journey config device id ${key} is the short code, such as D`);
        }
        devices[key] = {
            name: requiredText(device.name, `device ${key} name`),
            viewport: requiredViewport(device.viewport, `device ${key}`),
            colorScheme: requiredChoice(device.colorScheme, `device ${key} colorScheme`, COLOR_SCHEMES),
            locale: requiredText(device.locale, `device ${key} locale`),
            timezoneId: requiredText(device.timezoneId, `device ${key} timezoneId`),
            reducedMotion: requiredChoice(device.reducedMotion, `device ${key} reducedMotion`, REDUCED_MOTIONS),
        };
    }
    for (const [id, persona] of Object.entries(input.personas)) {
        const key = requiredText(String(id), 'persona id');
        const file = path.resolve(appRoot, persona.file);
        if (!existsSync(file)) {
            throw new Error(`persona ${key} file does not exist: ${persona.file}`);
        }
        personas[key] = {
            ...persona,
            name: requiredText(persona.name, `persona ${key} name`),
            description: requiredText(persona.description, `persona ${key} description`),
        };
    }
    return {
        appRoot,
        captureDir,
        capture: input.capture ?? true,
        devices,
        personas,
    };
}
/** `true` when this test should write capture artifacts. */
export function captureEnabled(config, test) {
    return typeof config.capture === 'function' ? config.capture(test) : config.capture;
}
/**
 * The device named by the test's `device` annotation.
 * Throws when the annotation is missing or the id is not in the config.
 */
export function deviceFor(config, test) {
    const id = test.annotations.find((annotation) => annotation.type === 'device')?.description?.trim();
    if (!id)
        throw new Error(`journey is missing a device annotation: ${test.title}`);
    const device = config.devices[id];
    if (!device)
        throw new Error(`device ${id} is not in the journey config: ${test.title}`);
    return { id: id, ...device };
}
/**
 * The persona named by the test's `actor` annotation.
 * Throws when the annotation is missing or the id is not in the config.
 */
export function personaFor(config, test) {
    const id = test.annotations.find((annotation) => annotation.type === 'actor')?.description?.trim();
    if (!id)
        throw new Error(`journey is missing an actor annotation: ${test.title}`);
    const persona = config.personas[id];
    if (!persona)
        throw new Error(`actor ${id} is not in the journey config: ${test.title}`);
    return {
        id: id,
        name: persona.name,
        description: persona.description,
        file: persona.file,
        data: persona.data,
    };
}
