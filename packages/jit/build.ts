import { build } from "tsdown";
import fs from "node:fs/promises";
await build({
	config: false,
	clean: true,
	entry: ["src/index.ts"],
	format: ["esm"],
	platform: "node",
	dts: true,
	deps: {
		neverBundle: ["vite"],
	},
	fixedExtension: false,
});
await build({
	config: false,
	clean: false,
	entry: ["src/entry.ts"],
	format: ["esm"],
	platform: "browser",
	dts: false,
	fixedExtension: false,
});
await build({
	config: false,
	clean: false,
	entry: ["src/service-worker/index.ts"],
	outDir: "dist/service-worker",
	format: ["esm"],
	platform: "browser",
	deps: {
		alwaysBundle: ["typescript", "@vue/compiler-sfc", "dedent"],
	},
	minify: true,
	dts: false,
	fixedExtension: false,
});
await fs.cp("public", "dist/public", { recursive: true });
