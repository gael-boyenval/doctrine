/**
 * Build the journey annotations for one spec.
 * The spec calls `test(setup.userStory, { tag, annotation: setup.annotation }, fn)`.
 * Tags stay on that call so Playwright sees a string title and a tag list.
 * Auth follows the persona's storageState.
 */

import type { TestDetailsAnnotation } from '@playwright/test'

import type { DeviceInput, PersonaInput } from './define-journey-config.ts'
import type { MentalModel, Narrative } from './narrative.ts'

type LowerLetter =
  | 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g' | 'h' | 'i' | 'j'
  | 'k' | 'l' | 'm' | 'n' | 'o' | 'p' | 'q' | 'r' | 's' | 't'
  | 'u' | 'v' | 'w' | 'x' | 'y' | 'z'
type Digit = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9'
type SlugChar = LowerLetter | Digit

type IsSlugWord<S extends string> = S extends `${infer Head}${infer Tail}`
  ? Head extends SlugChar
    ? Tail extends ''
      ? true
      : IsSlugWord<Tail>
    : false
  : false

type IsJourneySlug<S extends string> = string extends S
  ? true
  : S extends `${infer Head}-${infer Tail}`
    ? IsSlugWord<Head> extends true
      ? Tail extends ''
        ? false
        : IsJourneySlug<Tail>
      : false
    : IsSlugWord<S>

/**
 * Journey slug. Matches `/^[a-z0-9]+(?:-[a-z0-9]+)*$/`.
 * A wide `string` stays a string. A literal that breaks the pattern becomes an error message.
 * @example "create-print"
 */
export type JourneySlug<S extends string = string> = IsJourneySlug<S> extends true
  ? S
  : `journey slug "${S}" must match /^[a-z0-9]+(?:-[a-z0-9]+)*$/`

/**
 * Full journey id `{actor}-{device}-{slug}`.
 * `TActor` and `TDevice` are keys of the journey config.
 * @example "VST-D-open-projects"
 */
export type JourneyName<TActor extends string = string, TDevice extends string = string> = `${TActor}-${TDevice}-${string}`

/**
 * Fields of one journey.
 * `TActor` and `TDevice` are the keys of the config passed to {@link createSetupJourney}.
 */
export type JourneySetupFields<
  TActor extends string = string,
  TDevice extends string = string,
  TSlug extends string = string,
  TMentalModel extends string = string,
> = Narrative<TMentalModel> & {
  /** Key of `personas` in the journey config. The `actor` annotation. */
  actor: TActor
  /**
   * Journey slug. The spec file is `{actor}-{device}-{id}.spec.ts`.
   * The `id` annotation. See {@link JourneySlug}.
   */
  id: JourneySlug<TSlug>
  /** Key of `devices` in the journey config. The `device` annotation. */
  device: TDevice
  /**
   * Journey that pays for this one. Build it with {@link getJourneyName}.
   * The `pays-for` annotation. See {@link JourneyName}.
   */
  paysFor?: JourneyName<TActor, TDevice>
}

/**
 * One Playwright annotation written by {@link createSetupJourney}.
 * `type` and `description` match {@link TestDetailsAnnotation}. `description` is always set.
 * `user-story`, `goal`, and `mental-model` stay sentences. The other descriptions are ids.
 */
export type JourneyAnnotation<
  TActor extends string = string,
  TDevice extends string = string,
  TSlug extends string = string,
> =
  | { type: 'id'; description: JourneySlug<TSlug> }
  | { type: 'device'; description: TDevice }
  | { type: 'actor'; description: TActor }
  | { type: 'auth'; description: 'storageState' | 'none' }
  | { type: 'user-story'; description: string }
  | { type: 'goal'; description: string }
  | { type: 'mental-model'; description: string }
  | { type: 'pays-for'; description: JourneyName<TActor, TDevice> }

/** Each member is a Playwright {@link TestDetailsAnnotation}: `type` plus a `description`. */
type _JourneyAnnotationIsTestDetails = JourneyAnnotation extends TestDetailsAnnotation ? true : never

/**
 * Value passed to Playwright as the test title and the `annotation` list.
 * Tags are not included. The spec writes them on the `test()` call.
 */
export type JourneySetup<
  TActor extends string = string,
  TDevice extends string = string,
  TSlug extends string = string,
> = {
  /** {@link JourneySetupFields.userStory}. Pass this as the Playwright test title. */
  userStory: string
  /** Annotations for Playwright's {@link TestDetailsAnnotation} list. */
  annotation: JourneyAnnotation<TActor, TDevice, TSlug>[]
}

/**
 * Full journey id `{actor}-{device}-{slug}`.
 * `actor` and `device` are config keys. `slug` is the journey slug.
 */
export function getJourneyName<TActor extends string, TDevice extends string, TSlug extends string>(
  actor: TActor,
  device: TDevice,
  slug: TSlug & JourneySlug<TSlug>,
): `${TActor}-${TDevice}-${TSlug}` {
  return `${actor}-${device}-${slug}`
}

export function createSetupJourney<
  const TConfig extends {
    personas: Record<string, PersonaInput>
    devices: Record<string, DeviceInput>
  },
>(journeyConfig: TConfig) {
  type ActorId = keyof TConfig['personas'] & string
  type DeviceId = keyof TConfig['devices'] & string
  const actor = {} as { [K in ActorId]: K }
  const device = {} as { [K in DeviceId]: K }
  for (const id of Object.keys(journeyConfig.personas) as ActorId[]) actor[id] = id
  for (const id of Object.keys(journeyConfig.devices) as DeviceId[]) device[id] = id

  return function setupJourney<const TFields extends JourneySetupFields<ActorId, DeviceId>>(
    define: (
      config: { actor: typeof actor; device: typeof device },
      journeyName: typeof getJourneyName,
    ) => TFields & {
      id: JourneySlug<TFields['id'] & string>
      mentalModel: MentalModel<TFields['mentalModel'] & string>
    },
  ): JourneySetup<ActorId, DeviceId, TFields['id'] & string> {
    const fields = define({ actor, device }, getJourneyName)
    const personas = journeyConfig.personas as Record<string, PersonaInput>
    const persona = personas[fields.actor]
    const data = persona?.data
    const hasSession = Boolean(
      data && typeof data === 'object' && 'storageState' in data && typeof data.storageState === 'string',
    )
    const annotation: JourneyAnnotation<ActorId, DeviceId, TFields['id'] & string>[] = [
      { type: 'id', description: fields.id },
      { type: 'device', description: fields.device },
      { type: 'actor', description: fields.actor },
      { type: 'auth', description: hasSession ? 'storageState' : 'none' },
      { type: 'user-story', description: fields.userStory },
      { type: 'goal', description: fields.goal },
      { type: 'mental-model', description: fields.mentalModel },
    ]
    if (fields.paysFor) annotation.push({ type: 'pays-for', description: fields.paysFor })
    return { userStory: fields.userStory, annotation }
  }
}
