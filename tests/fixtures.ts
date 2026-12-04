/** Valid 26-char Crockford ULID built from a single seed character. */
export const ulid = (seed: string): string =>
	`${"0".repeat(25)}${seed.toUpperCase()}`;

export const VENUE_ID = ulid("1");
export const LOCATION_ID = ulid("2");
export const FLOOR_ID = ulid("3");
export const SPACE_ID = ulid("4");
export const TOPIC_ID = ulid("5");
export const SLOT_ID = ulid("6");
export const EVENT_ID = ulid("7");
