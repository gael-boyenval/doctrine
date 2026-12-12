export function assertJourneySpec(input: {
  filePath: string
  appRoot: string
  fixtureImport: string
  personas?: { id: string; file: string }[]
  devices?: { id: string; viewport?: { width: number; height: number } }[]
}): Promise<void>
