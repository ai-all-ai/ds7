export type SchemaNode = Record<string, unknown>;

/** The address of a page with the domain in front: `link('/about')`. Without a site address the path stays as it is. */
export function useSiteLink(): (path?: string) => string;
/** Adds a node (or several) to the JSON-LD graph of the page. */
export function useSchema(node: () => SchemaNode | SchemaNode[] | null | undefined): void;
/** Writes the graph. Call it once, in the layout or in app.vue. */
export function useSchemaGraph(): void;
export function mergeNodes(list: (SchemaNode | SchemaNode[] | null | undefined)[]): SchemaNode[];
