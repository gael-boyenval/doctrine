/**
 * connections.yaml for one journey. Capture writes this from the spec record.
 * Empty edge lists are omitted.
 */
export type ConnectionRef = {
    journey: string;
    path: string;
    from?: string;
    step?: string;
};
export type ConnectionsDoc = {
    id: string;
    title: string;
    context: string;
    prerequisites?: ConnectionRef[];
    branches?: ConnectionRef[];
    continuations?: ConnectionRef[];
};
export declare function renderConnectionsYaml(doc: ConnectionsDoc): string;
export declare function parseConnectionsYaml(source: string): ConnectionsDoc;
