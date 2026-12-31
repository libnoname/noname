import { build, minifySync } from "vite";
import { execFileSync } from "node:child_process";
import { join } from "path";
import { existsSync, readdirSync, writeFileSync } from "fs";
import { Target, viteStaticCopy } from "vite-plugin-static-copy";
import generateImportMap from "./vite-plugin-importmap";
import jit from "@noname/jit";
import type { BuildChannel, BuildInfo } from "../noname/util/meta";

const root = join(import.meta.dirname, "..");

/**
 * 构建脚本入口。
 *
 * 负责收集本体构建需要复制的静态资源、各类单独构建包体的入口，
 * 然后依次执行本体构建和包体构建。
 */
async function main() {
	/**
	 * 编译目标
	 *
	 * 目前无名杀的目标为`Chromium >= 91 || Safari >=16.4.0`
	 */
	const target = ["chrome91", "safari16.4"];

	/**
	 * 无名杀所使用的导入映射（import map，翻译来源MDN）
	 */
	const importMap: Record<string, string> = {
		noname: "/noname.js",
		vue: "vue/dist/vue.esm-browser.js",
		"pinyin-pro": "pinyin-pro",
		dedent: "dedent",
		// jszip: "jszip",
	};

	/**
	 * 本体编译过程需要直接复制的文件
	 */
	const staticModules: Target[] = [
		// { src: "character", dest: "" },
		// { src: "card", dest: "" },
		// { src: "mode", dest: "" },
		{ src: "layout", dest: "" },
		{ src: "font", dest: "" },
		{ src: "theme", dest: "" },
		{ src: "game", dest: "" },
		{ src: "noname", dest: "src" },
		{ src: "typings", dest: "src" },
		{ src: "noname.js", dest: "src" },
	];

	/**
	 * 需要脱离本体单独输出的包体，无名杀中即为武将包、卡牌包和模式
	 *
	 * Individual译为“个体”，不过此处只是找个后续不太用得上的单词
	 */
	const individuals: Record<IndividualType, IndividualContent[]> = {
		character: collectIndividuals("character"),
		mode: collectIndividuals("mode"),
		card: collectIndividuals("card"),
	};

	// 将单独构建的包体全部复制到dist/src中
	for (const [type, content] of Object.entries(individuals)) {
		for (const { source } of content) {
			// vite-plugin-static-copy v4 默认保留 src 前导目录（如 character/xxx）
			staticModules.push({ src: source, dest: "src" });
		}
	}

	// 编译无名杀本体
	await buildSelf(target, importMap, staticModules);

	// 编译脱离本体单独输出的包体
	for (const [type, content] of Object.entries(individuals)) {
		// 构建vite编译输入
		const input: Record<string, string> = {};
		for (const { name, index } of content) {
			input[name] = index;
		}

		// 获取需要单独复制的文件
		const copies: Target[] = [];
		for (const file of readdirSync(join(root, type)).sort()) {
			// 排除入口包体及 AGENTS.md 等 Markdown 文档，避免开发文档混入构建产物
			if (getEntryName(file) in input || file.toLowerCase().endsWith(".md")) {
				continue;
			}

			// vite-plugin-static-copy v4 默认保留 src 前导目录，需剥离 `${type}/`
			copies.push({ src: `${type}/${file}`, dest: "", rename: { stripBase: 1 } });
		}

		await buildIndividual(type, target, input, importMap, copies);
	}

	writeBuildInfo();
}

/**
 * 构建无名杀本体。
 *
 * @param target Vite/Rollup的浏览器编译目标
 * @param importMap 写入最终产物的导入映射
 * @param copies 本体构建阶段需要直接复制到dist的文件
 */
async function buildSelf(target: string | string[], importMap: Record<string, string>, copies: Target[]) {
	// 继承vite.config.ts
	// 合并会导致开发服务器依赖失效
	// Vite 会将 external 模块注入为 <script type="module" src="...">。
	// 浏览器不会对 script.src 应用 import map，且 Node.js 模块应由运行时 require 加载，
	// 因此移除这些额外生成的脚本标签。
	const externals = ["vue", "@electron/remote", "electron", "fs", "path", "http", "https", "url", "os", "ws"];
	const minifyExcludes = ["vue"];
	await build({
		build: {
			target,
			sourcemap: false,
			minify: false,
			rollupOptions: {
				preserveEntrySignatures: "strict",
				treeshake: false,
				external: externals,
				input: {
					index: "index.html",
					noname: "noname.js",
				},
				output: {
					preserveModules: true, // 保留文件结构
					preserveModulesRoot: "./",

					// 去掉 hash
					entryFileNames: "[name].js", // 入口文件
					chunkFileNames: "[name].js", // 代码分块
					assetFileNames: "[name][extname]", // 静态资源
				},
				onwarn(warning, warn) {
					if (warning.code === "CYCLIC_CROSS_CHUNK_REEXPORT") return;
					warn(warning);
				},
			},
		},
		plugins: [
			viteStaticCopy({ targets: copies }),
			generateImportMap(importMap),
			jit(),
			{
				name: "minify-vendor",
				// 在目标浏览器语法转换完成后压缩，避免生成的代码被重新展开。
				generateBundle(_, bundle) {
					for (const chunk of Object.values(bundle)) {
						if (chunk.type !== "chunk") continue;
						const id = chunk.facadeModuleId;
						if (!id?.includes("/node_modules/") || minifyExcludes.some(name => id.includes(`/node_modules/${name}/`))) continue;

						const result = minifySync(chunk.fileName, chunk.code, {
							module: true,
							compress: false,
							mangle: false,
							codegen: { removeWhitespace: true, legalComments: "inline" },
						});
						if (result.errors.length) this.error(`${chunk.fileName}: ${result.errors[0].message}`);
						chunk.code = result.code;
					}
				},
			},
			{
				name: "strip-external-module-scripts",
				transformIndexHtml: {
					order: "post",
					handler(html) {
						return html.replace(/^[ \t]*<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>\r?\n?/gm, (match, src) => (externals.includes(src) ? "" : match));
					},
				},
			},
		],
	});
}

/**
 * 构建需要脱离本体单独输出的包体。
 *
 * @param type 包体类型，同时也是输出目录名
 * @param target Vite/Rollup的浏览器编译目标
 * @param input Rollup入口配置，key会成为最终输出文件名
 * @param importMap 用于决定哪些依赖在单独构建时保持外部引用
 * @param copies 单独构建阶段需要原样复制的同类包体
 */
async function buildIndividual(type: string, target: string | string[], input: Record<string, string>, importMap: Record<string, string>, copies: Target[]) {
	await build({
		build: {
			target,
			sourcemap: false,
			minify: false,
			outDir: `dist/${type}`,
			rollupOptions: {
				preserveEntrySignatures: "strict",
				treeshake: true,
				external: Object.keys(importMap),
				input,
				output: {
					preserveModules: false,
					preserveModulesRoot: "./",

					// 去掉 hash
					entryFileNames: "[name].js", // 入口文件
					chunkFileNames: "[name].js", // 代码分块
					assetFileNames: "[name][extname]", // 静态资源
				},
				onwarn(warning, warn) {
					if (warning.code === "CYCLIC_CROSS_CHUNK_REEXPORT") return;
					warn(warning);
				},
			},
		},
		plugins: [viteStaticCopy({ targets: copies })],
	});
}

/**
 * 从顶层文件或目录名中取得可与Rollup入口配置对比的入口名。
 *
 * @example
 * getEntryName("identity.js") // "identity"
 * getEntryName("guozhan") // "guozhan"
 */
function getEntryName(file: string): string {
	return file.replace(/\.(js|ts)$/, "");
}

/**
 * 扫描顶层目录，收集需要单独构建的包体。
 */
function collectIndividuals(type: IndividualType): IndividualContent[] {
	return readdirSync(join(root, type), { withFileTypes: true })
		.filter(entry => entry.isDirectory() || (type !== "character" && /\.(js|ts)$/.test(entry.name)))
		.sort((a, b) => a.name.localeCompare(b.name))
		.map(entry => {
			const index = entry.isDirectory() ? getDirectoryEntry(type, entry.name) : `${type}/${entry.name}`;
			return { name: getEntryName(entry.name), index, source: `${type}/${entry.name}` };
		});
}

/** 取得目录型包体的入口，优先使用 TypeScript 文件。 */
function getDirectoryEntry(type: IndividualType, name: string): string {
	for (const extension of ["ts", "js"]) {
		const index = `${type}/${name}/index.${extension}`;
		if (existsSync(join(root, index))) {
			return index;
		}
	}

	throw new Error(`未找到${type}包体“${name}”的入口文件`);
}

const buildChannels = ["test", "nightly", "release"] as const satisfies readonly BuildChannel[];
type ArtifactBuildChannel = (typeof buildChannels)[number];

function writeBuildInfo() {
	const channelValue = process.env.NONAME_BUILD_CHANNEL;
	const channel: ArtifactBuildChannel = buildChannels.includes(channelValue as ArtifactBuildChannel) ? (channelValue as ArtifactBuildChannel) : "test";
	let commit = process.env.NONAME_BUILD_COMMIT;
	if (!commit) {
		try {
			commit = execFileSync("git", ["-C", root, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
		} catch {
			commit = "local";
		}
	}

	const buildInfo: BuildInfo = {
		channel,
		commit,
		builtAt: process.env.NONAME_BUILD_TIME || "unknown",
	};
	writeFileSync(join(root, "dist/game/build-info.json"), `${JSON.stringify(buildInfo, null, "\t")}\n`, "utf8");
}

/** 支持按包体维度处理的目录类型。 */
type IndividualType = "character" | "card" | "mode";

/** 单个需要独立构建的包体配置。 */
interface IndividualContent {
	/** 包体名称，同时作为 Rollup input 的 key 使用。 */
	name: string;
	/** 包体入口文件，使用相对于 apps/core 的路径。 */
	index: string;
	/** 复制到 dist/src 的源码文件或目录。 */
	source: string;
}

if (import.meta.main) {
	await main();
}
