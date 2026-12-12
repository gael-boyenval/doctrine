/**
 * Build journey.md from the capture record.
 * Capture passes the record in memory. This does not read flow.json.
 */
function formatSubstepId(id) {
    const match = /^(\d+)([A-Z])$/.exec(id);
    return match ? `${match[1]}.${match[2]}` : id;
}
function linkLine(kind, branch) {
    const step = branch.stepId ? ` · \`${branch.stepId}\`` : '';
    const href = `../${branch.journeyId}/journey.md`;
    return `> ${kind}: [\`${branch.journeyId}\`${step}](${href}) — ${branch.description}`;
}
function evidenceLines(dir, evidence, name) {
    const pad = name ? '  ' : '';
    const heading = name ? `${pad}evidence: ${name}` : 'evidence:';
    return [
        heading,
        `${pad}- [screenshot](${dir}/${evidence.screenshot})`,
        `${pad}- [accessibility tree](${dir}/${evidence.accessibility})`,
        '',
    ];
}
function displayFile(file) {
    const norm = String(file).replaceAll('\\', '/');
    const at = norm.lastIndexOf('/e2e/');
    return at === -1 ? norm : norm.slice(at + 1);
}
const NARRATIVE = [
    ['user-story', 'User story'],
    ['goal', 'Goal'],
    ['mental-model', 'Mental model'],
];
function appendPreamble(lines, flow) {
    lines.push(`# ${flow.title ?? ''}`, '');
    if (flow.generatedAt)
        lines.push(`generated: ${flow.generatedAt}`, '');
    if (flow.topology)
        lines.push('**topology:** [connections.yaml](connections.yaml)', '');
    if (flow.file)
        lines.push(`**file:** ${displayFile(flow.file)}`, '');
}
function appendAnnotations(lines, annotations) {
    const narrativeTypes = new Set(NARRATIVE.map(([type]) => type));
    for (const [type, heading] of NARRATIVE) {
        const found = annotations.find((annotation) => annotation.type === type);
        if (!found)
            continue;
        lines.push(`### ${heading}`, '', String(found.description ?? '').trim(), '');
    }
    for (const annotation of annotations) {
        if (narrativeTypes.has(annotation.type))
            continue;
        const label = annotation.type === 'actor' ? 'actor' : annotation.type;
        lines.push(`**${label}:** ${annotation.description}`);
    }
    if (annotations.some((annotation) => !narrativeTypes.has(annotation.type)))
        lines.push('');
}
function checkpointHeading(checkpoint, stepNumber) {
    if (checkpoint.kind === 'step')
        return `## ${stepNumber} · ${checkpoint.title}`;
    if (checkpoint.kind === 'outcome')
        return `## Outcome · ${checkpoint.title}`;
    return `## ${checkpoint.kind} · ${checkpoint.title}`;
}
function appendLinks(lines, branches, continuations) {
    for (const branch of branches ?? [])
        lines.push(linkLine('branch not followed', branch), '');
    for (const next of continuations ?? [])
        lines.push(linkLine('continues', next), '');
}
function appendBeat(lines, dir, beat) {
    lines.push(`- ${beat.kind}: ${beat.title}`);
    if (beat.componentName)
        lines.push(`  component: ${beat.componentName}`);
    if (beat.component)
        lines.push(`  \`${beat.component}\``);
    if (beat.shot)
        lines.push(`  shot: ${beat.shot}`);
    if (beat.evidence)
        lines.push(...evidenceLines(dir, beat.evidence, beat.title));
}
function appendProse(lines, heading, body) {
    const text = body?.trim();
    if (!text)
        return;
    lines.push(`### ${heading}`, '', text, '');
}
function appendMentalModel(lines, mentalModel) {
    if (!mentalModel)
        return;
    if (Array.isArray(mentalModel)) {
        if (mentalModel.length === 0)
            return;
        lines.push('### user mental-model', '');
        for (const item of mentalModel)
            lines.push(`- ${item}`);
        lines.push('');
        return;
    }
    appendProse(lines, 'user mental-model', mentalModel);
}
function appendSubstep(lines, dir, substep) {
    lines.push(`#### ${formatSubstepId(substep.id)} · ${substep.title}`, '');
    appendProse(lines, 'Goal', substep.goal);
    appendMentalModel(lines, substep.mentalModel);
    for (const beat of substep.beats)
        appendBeat(lines, dir, beat);
    if (substep.evidence)
        lines.push(...evidenceLines(dir, substep.evidence));
    if (lines[lines.length - 1] !== '')
        lines.push('');
    appendLinks(lines, substep.branches, substep.continuations);
}
function appendCheckpoint(lines, checkpoint, stepNumber) {
    lines.push(checkpointHeading(checkpoint, stepNumber), '');
    lines.push(`route: ${checkpoint.route}`);
    if (checkpoint.id)
        lines.push(`id: ${checkpoint.id}`);
    if (checkpoint.context)
        lines.push(`context: ${checkpoint.context}`);
    lines.push('evidence on entry:', `- [screenshot](${checkpoint.dir}/screenshot.png)`, `- [accessibility tree](${checkpoint.dir}/accessibility.yaml)`, '');
    appendProse(lines, 'Goal', checkpoint.goal);
    appendMentalModel(lines, checkpoint.mentalModel);
    for (const substep of checkpoint.substeps ?? [])
        appendSubstep(lines, checkpoint.dir, substep);
    appendLinks(lines, checkpoint.branches, checkpoint.continuations);
}
export function renderJourneyMarkdown(flow) {
    const lines = [];
    appendPreamble(lines, flow);
    appendAnnotations(lines, flow.annotations ?? []);
    const checkpoints = flow.checkpoints ?? [];
    const entry = checkpoints.find((checkpoint) => checkpoint.kind === 'entry');
    if (entry)
        lines.push(`route: ${entry.route}`, '');
    let stepNumber = 0;
    for (const checkpoint of checkpoints) {
        if (checkpoint.kind === 'entry')
            continue;
        if (checkpoint.kind === 'step')
            stepNumber += 1;
        appendCheckpoint(lines, checkpoint, stepNumber);
    }
    return `${lines.join('\n').trimEnd()}\n`;
}
