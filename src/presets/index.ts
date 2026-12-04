import { educationPreset } from "./education.ts";
import { eventPreset } from "./event.ts";
import { genericPreset } from "./generic.ts";
import type { DomainPreset } from "./types.ts";

export type {
	DomainPreset,
	PresetAiHints,
	PresetTerminology,
} from "./types.ts";
export { educationPreset, eventPreset, genericPreset };

/** Presets by id. `office` has no dedicated preset and maps to `generic`. */
export const domainPresets = {
	education: educationPreset,
	event: eventPreset,
	office: genericPreset,
	generic: genericPreset,
} as const satisfies Record<string, DomainPreset>;
