/**
 * Build journey.md from the capture record.
 * Capture passes the record in memory. This does not read flow.json.
 */

export type JourneyAnnotation = {
  type: string
  description?: string
}

export type EvidenceFile = {
  screenshot: string
  accessibility: string
}

export type JourneyBeat = {
  kind: 'action' | 'effect'
  title: string
  component?: string
  componentName?: string
  shot?: 'page' | 'component'
  evidence?: EvidenceFile
}

export type JourneyBranch = {
  journeyId: string
  stepId?: string
  description: string
}

export type JourneySubstep = {
  id: string
  title: string
  goal?: string
  mentalModel?: string
  beats: JourneyBeat[]
  evidence?: EvidenceFile
  branches?: JourneyBranch[]
  continuations?: JourneyBranch[]
}

export type JourneyCheckpoint = {
  kind: string
  title: string
  route: string
  context?: string
  dir: string
  id?: string
  goal?: string
  mentalModel?: string | string[]
  substeps?: JourneySubstep[]
  branches?: JourneyBranch[]
  continuations?: JourneyBranch[]
}

export type JourneyFlow = {
  title?: string
  file?: string
  generatedAt?: string
  topology?: boolean
  annotations?: JourneyAnnotation[]
  checkpoints?: JourneyCheckpoint[]
}

function formatSubstepId(id: string): string {
  const match = /^(\d+)([A-Z])$/.exec(id)
  return match ? `${match[1]}.${match[2]}` : id
}

function linkLine(kind: 'branch not followed' | 'continues', branch: JourneyBranch): string {
  const step = branch.stepId ? ` · \`${branch.stepId}\`` : ''
  const href = `../${branch.journeyId}/journey.md`
  return `> ${kind}: [\`${branch.journeyId}\`${step}](${href}) — ${branch.description}`
}

function evidenceLines(dir: string, evidence: EvidenceFile, name?: string): string[] {
  const pad = name ? '  ' : ''
  const heading = name ? `${pad}evidence: ${name}` : 'evidence:'
  return [
    heading,
    `${pad}- [screenshot](${dir}/${evidence.screenshot})`,
    `${pad}- [accessibility tree](${dir}/${evidence.accessibility})`,
    '',
  ]
}

function displayFile(file: string): string {
  const norm = String(file).replaceAll('\\', '/')
  const at = norm.lastIndexOf('/e2e/')
  return at === -1 ? norm : norm.slice(at + 1)
}

const NARRATIVE: Array<[string, string]> = [
  ['user-story', 'User story'],
  ['goal', 'Goal'],
  ['mental-model', 'Mental model'],
]

function appendPreamble(lines: string[], flow: JourneyFlow): void {
  lines.push(`# ${flow.title ?? ''}`, '')
  if (flow.generatedAt) lines.push(`generated: ${flow.generatedAt}`, '')
  if (flow.topology) lines.push('**topology:** [connections.yaml](connections.yaml)', '')
  if (flow.file) lines.push(`**file:** ${displayFile(flow.file)}`, '')
}

function appendAnnotations(lines: string[], annotations: JourneyAnnotation[]): void {
  const narrativeTypes = new Set(NARRATIVE.map(([type]) => type))
  for (const [type, heading] of NARRATIVE) {
    const found = annotations.find((annotation) => annotation.type === type)
    if (!found) continue
    lines.push(`### ${heading}`, '', String(found.description ?? '').trim(), '')
  }
  for (const annotation of annotations) {
    if (narrativeTypes.has(annotation.type)) continue
    const label = annotation.type === 'actor' ? 'actor' : annotation.type
    lines.push(`**${label}:** ${annotation.description}`)
  }
  if (annotations.some((annotation) => !narrativeTypes.has(annotation.type))) lines.push('')
}

function checkpointHeading(checkpoint: JourneyCheckpoint, stepNumber: number): string {
  if (checkpoint.kind === 'step') return `## ${stepNumber} · ${checkpoint.title}`
  if (checkpoint.kind === 'outcome') return `## Outcome · ${checkpoint.title}`
  return `## ${checkpoint.kind} · ${checkpoint.title}`
}

function appendLinks(
  lines: string[],
  branches: JourneyBranch[] | undefined,
  continuations: JourneyBranch[] | undefined,
): void {
  for (const branch of branches ?? []) lines.push(linkLine('branch not followed', branch), '')
  for (const next of continuations ?? []) lines.push(linkLine('continues', next), '')
}

function appendBeat(lines: string[], dir: string, beat: JourneyBeat): void {
  lines.push(`- ${beat.kind}: ${beat.title}`)
  if (beat.componentName) lines.push(`  component: ${beat.componentName}`)
  if (beat.component) lines.push(`  \`${beat.component}\``)
  if (beat.shot) lines.push(`  shot: ${beat.shot}`)
  if (beat.evidence) lines.push(...evidenceLines(dir, beat.evidence, beat.title))
}

function appendProse(lines: string[], heading: string, body: string | undefined): void {
  const text = body?.trim()
  if (!text) return
  lines.push(`### ${heading}`, '', text, '')
}

function appendMentalModel(lines: string[], mentalModel: string | string[] | undefined): void {
  if (!mentalModel) return
  if (Array.isArray(mentalModel)) {
    if (mentalModel.length === 0) return
    lines.push('### user mental-model', '')
    for (const item of mentalModel) lines.push(`- ${item}`)
    lines.push('')
    return
  }
  appendProse(lines, 'user mental-model', mentalModel)
}

function appendSubstep(lines: string[], dir: string, substep: JourneySubstep): void {
  lines.push(`#### ${formatSubstepId(substep.id)} · ${substep.title}`, '')
  appendProse(lines, 'Goal', substep.goal)
  appendMentalModel(lines, substep.mentalModel)
  for (const beat of substep.beats) appendBeat(lines, dir, beat)
  if (substep.evidence) lines.push(...evidenceLines(dir, substep.evidence))
  if (lines[lines.length - 1] !== '') lines.push('')
  appendLinks(lines, substep.branches, substep.continuations)
}

function appendCheckpoint(lines: string[], checkpoint: JourneyCheckpoint, stepNumber: number): void {
  lines.push(checkpointHeading(checkpoint, stepNumber), '')
  lines.push(`route: ${checkpoint.route}`)
  if (checkpoint.id) lines.push(`id: ${checkpoint.id}`)
  if (checkpoint.context) lines.push(`context: ${checkpoint.context}`)
  lines.push(
    'evidence on entry:',
    `- [screenshot](${checkpoint.dir}/screenshot.png)`,
    `- [accessibility tree](${checkpoint.dir}/accessibility.yaml)`,
    '',
  )
  appendProse(lines, 'Goal', checkpoint.goal)
  appendMentalModel(lines, checkpoint.mentalModel)
  for (const substep of checkpoint.substeps ?? []) appendSubstep(lines, checkpoint.dir, substep)
  appendLinks(lines, checkpoint.branches, checkpoint.continuations)
}

export function renderJourneyMarkdown(flow: JourneyFlow): string {
  const lines: string[] = []
  appendPreamble(lines, flow)
  appendAnnotations(lines, flow.annotations ?? [])
  const checkpoints = flow.checkpoints ?? []
  const entry = checkpoints.find((checkpoint) => checkpoint.kind === 'entry')
  if (entry) lines.push(`route: ${entry.route}`, '')

  let stepNumber = 0
  for (const checkpoint of checkpoints) {
    if (checkpoint.kind === 'entry') continue
    if (checkpoint.kind === 'step') stepNumber += 1
    appendCheckpoint(lines, checkpoint, stepNumber)
  }

  return `${lines.join('\n').trimEnd()}\n`
}
