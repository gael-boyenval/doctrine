/**
 * graph.md from every connections.yaml under the artifact root.
 * One Mermaid diagram per persona and device. Do not edit the file by hand.
 */
import { type ConnectionsDoc } from './connections.ts';
export declare function renderGraphMarkdown(docs: ConnectionsDoc[]): string;
export declare function loadConnections(root: string): ConnectionsDoc[];
export declare function writeGraph(root: string): void;
