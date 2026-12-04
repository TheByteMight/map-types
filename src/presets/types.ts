import type { DomainPresetId } from "../schemas/enums.ts";

/** i18n keys (for `map-web`) of entity display names. */
export interface PresetTerminology {
	venue: string;
	location: string;
	space: string;
	person: string;
	topic: string;
	audience: string;
	program: string;
	scheduleEvent: string;
}

/** Plain-English hints about the domain for `map-ai-worker` prompts. */
export interface PresetAiHints {
	venue: string;
	location: string;
	space: string;
	person: string;
	topic: string;
	audience: string;
	program: string;
	scheduleEvent: string;
}

/** Declarative domain preset. Recommended values only, never enforced by SQL. */
export interface DomainPreset {
	id: DomainPresetId;
	spaceTypes: readonly string[];
	eventTypes: readonly string[];
	personTypes: readonly string[];
	personRoles: readonly string[];
	programTypes: readonly string[];
	terminology: PresetTerminology;
	aiHints: PresetAiHints;
}
