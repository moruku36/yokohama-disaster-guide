/**
 * What the Explore map can show, one at a time. Not the same list as `hazardSchema`: that one names
 * the facts of a point lookup, and only the flood can be looked up.
 */
export const EXTRA_HAZARDS = ["storm-surge", "tsunami", "landslide"] as const;
/** Shown on the illustration only. There is no answer for a single point. */
export type ExtraHazard = (typeof EXTRA_HAZARDS)[number];

export const MAP_HAZARDS = ["flood", ...EXTRA_HAZARDS] as const;
export type MapHazard = (typeof MAP_HAZARDS)[number];
