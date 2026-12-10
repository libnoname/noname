import type { InlineConfig } from "vite";

const preloadConfig: InlineConfig = {
	configFile: false,
	root: import.meta.dirname,
	publicDir: false,
	build: {
		lib: {
			entry: "src/preload.ts",
			formats: ["es"],
			fileName: () => "preload.js",
		},
		outDir: "dist",
		emptyOutDir: false,
		copyPublicDir: false,
		minify: false,
	},
};

export default preloadConfig;
