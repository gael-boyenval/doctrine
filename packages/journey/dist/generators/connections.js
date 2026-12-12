/**
 * connections.yaml for one journey. Capture writes this from the spec record.
 * Empty edge lists are omitted.
 */
function quote(value) {
    return `"${value.replaceAll('\\', '\\\\').replaceAll('"', '\\"')}"`;
}
function section(name, refs) {
    if (!refs || refs.length === 0)
        return [];
    const lines = ['', `${name}:`];
    for (const ref of refs) {
        lines.push(`  - journey: ${ref.journey}`);
        lines.push(`    path: ${ref.path}`);
        if (ref.from)
            lines.push(`    from: ${ref.from}`);
        if (ref.step)
            lines.push(`    step: ${ref.step}`);
    }
    return lines;
}
export function renderConnectionsYaml(doc) {
    const lines = [
        `id: ${doc.id}`,
        `title: ${quote(doc.title)}`,
        `context: ${doc.context}`,
        ...section('prerequisites', doc.prerequisites),
        ...section('branches', doc.branches),
        ...section('continuations', doc.continuations),
    ];
    return `${lines.join('\n')}\n`;
}
function unquote(value) {
    const match = value.match(/^"(.*)"$/);
    const inner = match?.[1];
    if (inner === undefined)
        return value;
    return inner.replaceAll('\\"', '"').replaceAll('\\\\', '\\');
}
const SECTION_NAMES = ['prerequisites', 'branches', 'continuations'];
const NESTED_KEYS = ['path', 'from', 'step'];
function sectionHeading(line) {
    if (line.startsWith(' ') || !line.endsWith(':'))
        return null;
    const name = line.slice(0, -1);
    return SECTION_NAMES.find((section) => section === name) ?? null;
}
function topField(line) {
    if (line.startsWith(' ') || line.startsWith('-'))
        return null;
    const colon = line.indexOf(':');
    if (colon <= 0)
        return null;
    const key = line.slice(0, colon);
    if (!/^[A-Za-z]+$/.test(key))
        return null;
    return { key, value: unquote(line.slice(colon + 1).trim()) };
}
function applyTopField(doc, key, value) {
    if (key === 'id')
        doc.id = value;
    if (key === 'title')
        doc.title = value;
    if (key === 'context')
        doc.context = value;
}
function journeyItem(line) {
    const trimmed = line.trim();
    const prefix = '- journey:';
    if (!line.startsWith(' ') || !trimmed.startsWith(prefix))
        return null;
    return trimmed.slice(prefix.length).trim();
}
function nestedField(line) {
    if (!line.startsWith(' '))
        return null;
    const trimmed = line.trim();
    for (const key of NESTED_KEYS) {
        const prefix = `${key}:`;
        if (trimmed.startsWith(prefix))
            return { key, value: trimmed.slice(prefix.length).trim() };
    }
    return null;
}
function applyNested(current, key, value) {
    if (key === 'path')
        current.path = value;
    if (key === 'from')
        current.from = value;
    if (key === 'step')
        current.step = value;
}
export function parseConnectionsYaml(source) {
    const doc = { id: '', title: '', context: '' };
    let sectionName = null;
    let current = null;
    const push = () => {
        if (!sectionName || !current)
            return;
        const list = doc[sectionName] ?? [];
        list.push(current);
        doc[sectionName] = list;
        current = null;
    };
    for (const raw of source.split('\n')) {
        const line = raw.trimEnd();
        if (!line.trim() || line.trim().startsWith('#'))
            continue;
        const heading = sectionHeading(line);
        if (heading) {
            push();
            sectionName = heading;
            continue;
        }
        const field = topField(line);
        if (field) {
            push();
            sectionName = null;
            applyTopField(doc, field.key, field.value);
            continue;
        }
        const journey = journeyItem(line);
        if (journey) {
            push();
            current = { journey, path: '' };
            continue;
        }
        const nested = nestedField(line);
        if (nested && current)
            applyNested(current, nested.key, nested.value);
    }
    push();
    return doc;
}
