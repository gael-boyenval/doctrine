/**
 * Project journey config.
 *
 * {@link defineJourneyConfig} checks the input and returns {@link JourneyConfig}.
 * Device picture fields are Playwright's. The fixture writes them onto the
 * browser context. `data` is the project's bag. Paths resolve from `process.cwd()`.
 */

import { existsSync } from 'node:fs'
import path from 'node:path'
import type { BrowserContextOptions, PlaywrightTestOptions, TestInfo } from '@playwright/test'

export { createSetupJourney, getJourneyName } from './setup-journey.ts'
export type { JourneyAnnotation, JourneyName, JourneySetup, JourneySetupFields, JourneySlug } from './setup-journey.ts'
export type { Goal, MentalModel, Narrative, UserStory } from './narrative.ts'
export { MENTAL_MODEL_MIN_CHARS } from './narrative.ts'

/**
 * The slice of a Playwright {@link TestInfo} this library reads.
 * `title`, `tags`, and `annotations` are Playwright's own fields.
 */
export type JourneyTestContext = Pick<TestInfo, 'title' | 'tags' | 'annotations'>

/**
 * CSS viewport in pixels.
 * Required form of {@link PlaywrightTestOptions.viewport}. `null` is not allowed.
 * Width and height are integers greater than 0.
 */
export type Viewport = NonNullable<PlaywrightTestOptions['viewport']>

/**
 * `prefers-color-scheme`.
 * Required form of {@link PlaywrightTestOptions.colorScheme}. `null` is not allowed.
 */
export type ColorScheme = NonNullable<PlaywrightTestOptions['colorScheme']>

/**
 * BCP 47 language tag.
 * Required form of {@link PlaywrightTestOptions.locale}.
 * @example "en-US"
 */
export type Locale = NonNullable<PlaywrightTestOptions['locale']>

/**
 * IANA time zone name.
 * Required form of {@link PlaywrightTestOptions.timezoneId}.
 * @example "Europe/Paris"
 */
export type TimeZone = NonNullable<PlaywrightTestOptions['timezoneId']>

/**
 * `prefers-reduced-motion`.
 * Required form of {@link BrowserContextOptions.reducedMotion}. `null` is not allowed.
 * Playwright accepts this on `contextOptions`, not as a top-level test option.
 */
export type ReducedMotion = NonNullable<BrowserContextOptions['reducedMotion']>

/** Playwright values this package accepts for {@link ColorScheme}. */
const COLOR_SCHEMES = ['light', 'dark', 'no-preference'] as const satisfies readonly ColorScheme[]

/** Playwright values this package accepts for {@link ReducedMotion}. */
const REDUCED_MOTIONS = ['reduce', 'no-preference'] as const satisfies readonly ReducedMotion[]

/**
 * One device in {@link JourneyConfig.devices}.
 * The picture fields are copied onto the Playwright context when the test starts.
 */
export type DeviceInput = {
  /** Label in the graph heading `{persona} / {name}`. Not a Playwright option. */
  name: string
  /** {@link PlaywrightTestOptions.viewport}. */
  viewport: Viewport
  /** {@link PlaywrightTestOptions.colorScheme}. */
  colorScheme: ColorScheme
  /** {@link PlaywrightTestOptions.locale}. */
  locale: Locale
  /** {@link PlaywrightTestOptions.timezoneId}. */
  timezoneId: TimeZone
  /**
   * {@link BrowserContextOptions.reducedMotion}.
   * Written to `contextOptions`. `reduce` turns on `prefers-reduced-motion`
   * so the app's own motion CSS settles before capture.
   */
  reducedMotion: ReducedMotion
}

/**
 * App-owned bag stored on a persona.
 * The library reads `storageState` when it is a file path. Every other field is yours.
 */
export type PersonaData = {
  /**
   * Path form of {@link PlaywrightTestOptions.storageState}.
   * Set when this persona is signed in. `journey.outcome` opens a fresh context with this file.
   * An object storage state is not accepted.
   */
  storageState?: Extract<NonNullable<PlaywrightTestOptions['storageState']>, string>
  /** Any other field the app stores on this persona. The library does not read it. */
  [field: string]: unknown
}

/**
 * One persona in {@link JourneyConfig.personas}.
 * The object key is the id (`MYA`). It matches `/^[A-Z][A-Z0-9]*$/`.
 */
export type PersonaInput<TData extends PersonaData = PersonaData> = {
  /** Display name. The graph uses this, not the id. */
  name: string
  /** Who this person is. One short paragraph. */
  description: string
  /**
   * Portrait markdown, relative to {@link JourneyConfig.appRoot}.
   * {@link defineJourneyConfig} throws when the file is missing.
   */
  file: string
  /** See {@link PersonaData}. */
  data: TData
}

/**
 * The object passed to {@link defineJourneyConfig}.
 * Paths may be relative. `capture` defaults to `true` when omitted.
 * Persona keys and device keys are short codes (`MYA`, `D`) matching `/^[A-Z][A-Z0-9]*$/`.
 */
export type JourneyConfigInput<
  TPersonas extends Record<string, PersonaInput> = Record<string, PersonaInput>,
  TDevices extends Record<string, DeviceInput> = Record<string, DeviceInput>,
> = {
  /** Directory that contains the app. Persona files and component paths resolve from here. */
  appRoot: string
  /** Directory capture writes into, relative to `appRoot` unless absolute. */
  captureDir: string
  /**
   * Write journey artifacts for a test.
   * Omitted means `true`. A function receives the Playwright test and returns yes or no.
   */
  capture?: boolean | ((test: JourneyTestContext) => boolean)
  /** Devices keyed by their short code. */
  devices: { [K in keyof TDevices]: TDevices[K] }
  /** Personas keyed by their short code. */
  personas: { [K in keyof TPersonas]: TPersonas[K] }
}

/**
 * Persona returned by {@link personaFor}.
 * `id` is the config key. `file` is the path written in the config.
 */
export type ResolvedPersona<TData extends PersonaData = PersonaData, TId extends string = string> = {
  /** Short code. The `actor` annotation. */
  id: TId
  /** {@link PersonaInput.name}. */
  name: string
  /** {@link PersonaInput.description}. */
  description: string
  /** {@link PersonaInput.file}. Relative to {@link JourneyConfig.appRoot}. */
  file: string
  /** {@link PersonaInput.data}. */
  data: TData
}

/**
 * Journey config after {@link defineJourneyConfig} checks it.
 *
 * Persona keys and device keys are the short codes from the file.
 * `appRoot` and `captureDir` are absolute.
 * Device picture fields are Playwright options. The fixture applies them when the context starts.
 */
export type JourneyConfig<
  TPersonas extends Record<string, PersonaInput> = Record<string, PersonaInput>,
  TDevices extends Record<string, DeviceInput> = Record<string, DeviceInput>,
> = {
  /** Absolute directory resolved from {@link JourneyConfigInput.appRoot}. */
  appRoot: string
  /** Absolute directory resolved from {@link JourneyConfigInput.captureDir}. */
  captureDir: string
  /**
   * Whether a test writes capture artifacts.
   * `true` when the input omits `capture`.
   */
  capture: boolean | ((test: JourneyTestContext) => boolean)
  /** {@link JourneyConfigInput.devices}, after each picture field is checked. */
  devices: { [K in keyof TDevices]: DeviceInput }
  /** {@link JourneyConfigInput.personas}. Keys are the actor ids. */
  personas: { [K in keyof TPersonas]: TPersonas[K] }
}

function requiredText(value: string, label: string): string {
  const text = value.trim()
  if (text.length === 0) throw new Error(`journey config ${label} is empty`)
  return text
}

function requiredChoice<T extends string>(value: T, label: string, allowed: readonly T[]): T {
  if (!allowed.includes(value)) {
    throw new Error(`journey config ${label} must be one of ${allowed.join(', ')}`)
  }
  return value
}

function requiredViewport(value: Viewport, label: string): Viewport {
  const width = value?.width
  const height = value?.height
  if (!Number.isInteger(width) || width < 1 || !Number.isInteger(height) || height < 1) {
    throw new Error(`journey config ${label} viewport needs a positive width and height`)
  }
  return { width, height }
}

/**
 * Check the config and resolve its directories.
 * Persona `file` paths must exist. `data` is not inspected.
 */
export function defineJourneyConfig<
  const TPersonas extends Record<string, PersonaInput>,
  const TDevices extends Record<string, DeviceInput>,
>(input: JourneyConfigInput<TPersonas, TDevices>): JourneyConfig<TPersonas, TDevices> {
  const appRoot = path.resolve(input.appRoot)
  const captureDir = path.resolve(appRoot, input.captureDir)
  const devices = {} as { [K in keyof TDevices]: DeviceInput }
  const personas = {} as JourneyConfig<TPersonas>['personas']

  for (const [id, device] of Object.entries(input.devices)) {
    const key = requiredText(id, 'device id')
    if (!/^[A-Z][A-Z0-9]*$/.test(key)) {
      throw new Error(`journey config device id ${key} is the short code, such as D`)
    }
    devices[key as keyof TDevices] = {
      name: requiredText(device.name, `device ${key} name`),
      viewport: requiredViewport(device.viewport, `device ${key}`),
      colorScheme: requiredChoice(device.colorScheme, `device ${key} colorScheme`, COLOR_SCHEMES),
      locale: requiredText(device.locale, `device ${key} locale`),
      timezoneId: requiredText(device.timezoneId, `device ${key} timezoneId`),
      reducedMotion: requiredChoice(device.reducedMotion, `device ${key} reducedMotion`, REDUCED_MOTIONS),
    }
  }

  for (const [id, persona] of Object.entries(input.personas) as [keyof TPersonas, TPersonas[keyof TPersonas]][]) {
    const key = requiredText(String(id), 'persona id')
    const file = path.resolve(appRoot, persona.file)
    if (!existsSync(file)) {
      throw new Error(`persona ${key} file does not exist: ${persona.file}`)
    }
    personas[key as keyof TPersonas] = {
      ...persona,
      name: requiredText(persona.name, `persona ${key} name`),
      description: requiredText(persona.description, `persona ${key} description`),
    }
  }

  return {
    appRoot,
    captureDir,
    capture: input.capture ?? true,
    devices,
    personas,
  }
}

/** `true` when this test should write capture artifacts. */
export function captureEnabled(config: Pick<JourneyConfig, 'capture'>, test: JourneyTestContext): boolean {
  return typeof config.capture === 'function' ? config.capture(test) : config.capture
}

/**
 * The device named by the test's `device` annotation.
 * Throws when the annotation is missing or the id is not in the config.
 */
export function deviceFor<TDevices extends Record<string, DeviceInput>>(
  config: Pick<JourneyConfig<Record<string, PersonaInput>, TDevices>, 'devices'>,
  test: JourneyTestContext,
): { id: keyof TDevices & string } & DeviceInput {
  const id = test.annotations.find((annotation) => annotation.type === 'device')?.description?.trim()
  if (!id) throw new Error(`journey is missing a device annotation: ${test.title}`)
  const device = config.devices[id]
  if (!device) throw new Error(`device ${id} is not in the journey config: ${test.title}`)
  return { id: id as keyof TDevices & string, ...device }
}

/**
 * The persona named by the test's `actor` annotation.
 * Throws when the annotation is missing or the id is not in the config.
 */
export function personaFor<TPersonas extends Record<string, PersonaInput>>(
  config: JourneyConfig<TPersonas>,
  test: JourneyTestContext,
): ResolvedPersona<TPersonas[keyof TPersonas]['data'], keyof TPersonas & string> {
  const id = test.annotations.find((annotation) => annotation.type === 'actor')?.description?.trim()
  if (!id) throw new Error(`journey is missing an actor annotation: ${test.title}`)
  const persona = config.personas[id]
  if (!persona) throw new Error(`actor ${id} is not in the journey config: ${test.title}`)
  return {
    id: id as keyof TPersonas & string,
    name: persona.name,
    description: persona.description,
    file: persona.file,
    data: persona.data,
  }
}
