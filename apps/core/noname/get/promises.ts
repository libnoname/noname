import type JSZip from "jszip";

export class Promises {
	async zip(): Promise<JSZip> {
		const { default: JSZip } = await import("jszip");
		return new JSZip();
	}
}
