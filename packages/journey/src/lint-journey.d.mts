export type Finding = {
  rule: string
  what: string
  why: string
  use: string
  rerun: string
}

export function scanGenericBans(input: {
  rel: string
  source: string
  rerun: string
  fixtureImport: string
  filePath?: string
  appRoot?: string
  personas?: { id: string; file: string }[]
  devices?: { id: string; viewport?: { width: number; height: number } }[]
}): Finding[]

export function resolveJourneyId(actor: string, device: string, authoredId: string): string

export function scanLinkScope(
  specs: { rel: string; source: string }[],
  rerun: string,
): Finding[]

export function scanPaysFor(
  specs: { rel: string; source: string }[],
  rerun: string,
): Finding[]

export function scanHelperNavigation(input: {
  rel: string
  source: string
  rerun: string
}): Finding[]
