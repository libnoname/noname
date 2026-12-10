import { defineConfig } from "tsup";

export default defineConfig({
	entry: ["src/preload.ts"],
	format: ["esm"],
	target: ["chrome91", "safari16.4"],
	clean: false,
	platform: "browser",
	// 预加载脚本由浏览器直接加载，依赖必须打进产物，不能留下无法解析的裸导入
	noExternal: ["path-browserify-esm"],
	splitting: false,
	sourcemap: true,
});
