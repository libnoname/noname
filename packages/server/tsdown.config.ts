import { defineConfig } from "tsdown";

// Rolldown 不支持在多入口下设 codeSplitting: false，拆为两个单入口以保持与原 tsup splitting: false 一致的无共享 chunk 输出
export default defineConfig([
	{
		entry: ["src/index.ts"],
		format: ["esm", "cjs"],
		dts: true,
		sourcemap: true,
		clean: true,
		fixedExtension: false,
		outputOptions: {
			codeSplitting: false,
		},
	},
	{
		entry: ["src/cli.ts"],
		format: ["esm", "cjs"],
		dts: true,
		sourcemap: true,
		clean: false,
		fixedExtension: false,
		outputOptions: {
			codeSplitting: false,
		},
	},
]);
