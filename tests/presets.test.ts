import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { domainPresets } from "../src/presets/index.ts";
import { domainPresetIds } from "../src/schemas/index.ts";

describe("domain presets", () => {
	it("defines a preset for every domain id", () => {
		for (const id of domainPresetIds) {
			assert.ok(domainPresets[id], id);
		}
	});

	it("exposes AI hints for education and event", () => {
		assert.equal(domainPresets.education.aiHints.space, "classroom");
		assert.equal(domainPresets.education.aiHints.person, "teacher");
		assert.equal(domainPresets.event.aiHints.space, "stage");
		assert.equal(domainPresets.event.aiHints.person, "speaker");
	});

	it("keeps recommended type keys snake_case", () => {
		for (const preset of Object.values(domainPresets)) {
			for (const key of [
				...preset.spaceTypes,
				...preset.eventTypes,
				...preset.personTypes,
				...preset.personRoles,
				...preset.programTypes,
			]) {
				assert.match(key, /^[a-z][a-z0-9_]*$/);
			}
		}
	});
});
