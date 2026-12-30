import { defineConfig } from "tsdown";

export default defineConfig({
	entry: ["src/index.ts", "src/entry.ts"],
	format: ["esm", "cjs"],
	clean: true,
	platform: "node",
	shims: true,
	dts: true,
	sourcemap: true,
	fixedExtension: false,
});
