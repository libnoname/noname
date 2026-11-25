import { defineConfig } from "tsup";

export default defineConfig({
	entry: ["src/preload.ts"],
	format: ["esm"],
	target: ["chrome91", "safari16.4"],
	clean: false,
	platform: "browser",
	external: [
		"/noname/init/browser.js",
	],
	splitting: false,
	sourcemap: true,
});
