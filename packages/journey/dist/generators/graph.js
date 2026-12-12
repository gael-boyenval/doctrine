/**
 * graph.md from every connections.yaml under the artifact root.
 * One Mermaid diagram per persona and device. Do not edit the file by hand.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseConnectionsYaml } from "./connections.js";
function edgesOf(doc) {
    const edges = [];
    for (const ref of doc.prerequisites ?? []) {
        edges.push({ from: ref.journey, to: doc.id, label: 'continuation' });
    }
    for (const ref of doc.continuations ?? []) {
        edges.push({
            from: doc.id,
            to: ref.journey,
            label: ref.step ? `continuation · ${ref.step}` : 'continuation',
        });
    }
    for (const ref of doc.branches ?? []) {
        edges.push({
            from: doc.id,
            to: ref.journey,
            label: ref.from ? `branch · ${ref.from}` : 'branch',
        });
    }
    return edges;
}
function sectionOf(doc) {
    const persona = doc.id.split('-')[0] || doc.id;
    return `${persona} / ${doc.context}`;
}
export function renderGraphMarkdown(docs) {
    const bySection = new Map();
    for (const doc of docs) {
        const section = sectionOf(doc);
        const list = bySection.get(section) ?? [];
        list.push(doc);
        bySection.set(section, list);
    }
    const lines = [
        '# Journey graph',
        '',
        '> **Generated** from `*/connections.yaml`. Do not edit by hand.',
        '> One diagram per persona and device. Journeys with no cross-journey edges appear as isolated nodes.',
        '',
    ];
    for (const section of [...bySection.keys()].sort()) {
        const group = bySection.get(section) ?? [];
        const ids = new Set(group.map((doc) => doc.id));
        const edges = group.flatMap(edgesOf).filter((edge) => ids.has(edge.from) && ids.has(edge.to));
        for (const edge of edges) {
            ids.add(edge.from);
            ids.add(edge.to);
        }
        lines.push(`## ${section}`, '', '```mermaid', 'flowchart LR');
        for (const id of [...ids].sort()) {
            lines.push(`    ${id}["${id}"]`);
        }
        lines.push('');
        const seen = new Set();
        for (const edge of edges) {
            const key = `${edge.from}|${edge.label}|${edge.to}`;
            if (seen.has(key))
                continue;
            seen.add(key);
            lines.push(`    ${edge.from} -->|${edge.label}| ${edge.to}`);
        }
        lines.push('```', '');
    }
    return `${lines.join('\n').trimEnd()}\n`;
}
export function loadConnections(root) {
    if (!existsSync(root))
        return [];
    const docs = [];
    for (const name of readdirSync(root, { withFileTypes: true })) {
        if (!name.isDirectory())
            continue;
        const file = path.join(root, name.name, 'connections.yaml');
        if (!existsSync(file))
            continue;
        docs.push(parseConnectionsYaml(readFileSync(file, 'utf8')));
    }
    return docs;
}
export function writeGraph(root) {
    writeFileSync(path.join(root, 'graph.md'), renderGraphMarkdown(loadConnections(root)));
}
