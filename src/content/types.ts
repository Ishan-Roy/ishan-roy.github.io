/** Every text on the site exists twice: once for each side of the bridge. */
export type Read = "business" | "it";
export type Both = Record<Read, string>;
