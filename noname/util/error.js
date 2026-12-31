import { __toESM } from "../../_virtual/_rolldown/runtime.js";
import { require_stackframe } from "../../node_modules/.pnpm/stackframe@1.3.4/node_modules/stackframe/stackframe.js";
import { require_error_stack_parser } from "../../node_modules/.pnpm/error-stack-parser@2.1.4/node_modules/error-stack-parser/error-stack-parser.js";
import { require_stacktrace_gps } from "../../node_modules/.pnpm/stacktrace-gps@3.1.2/node_modules/stacktrace-gps/stacktrace-gps.js";
import "./sandbox.js";
import { ErrorManager } from "./sandbox/error.js";
// noname/util/error.ts
var import_stackframe = /* @__PURE__ */ __toESM(require_stackframe(), 1);
var import_error_stack_parser = /* @__PURE__ */ __toESM(require_error_stack_parser(), 1);
var import_stacktrace_gps = /* @__PURE__ */ __toESM(require_stacktrace_gps(), 1);
function getStatusInfo({ lib, get, _status }) {
	if (!_status?.event) return "";
	let str = "";
	const evt = _status.event;
	str += `\nevent.name: ${evt.name}\nevent.step: ${evt.step}`;
	if (evt.parent) str += `\nevent.parent.name: ${evt.parent.name}\nevent.parent.step: ${evt.parent.step}`;
	if (evt.parent && evt.parent.parent) str += `\nevent.parent.parent.name: ${evt.parent.parent.name}\nevent.parent.parent.step: ${evt.parent.parent.step}`;
	if (evt.player || evt.target || evt.source || evt.skill || evt.card) str += "\n-------------";
	if (evt.player) {
		if (lib.translate[evt.player.name]) str += `\nplayer: ${lib.translate[evt.player.name]}[${evt.player.name}]`;
		else str += "\nplayer: " + evt.player.name;
		let distance = get.distance(_status.roundStart, evt.player, "absolute");
		if (distance != 1e400) str += `\n座位号: ${distance + 1}`;
	}
	if (evt.target) {
		if (lib.translate[evt.target.name]) str += `\ntarget: ${lib.translate[evt.target.name]}[${evt.target.name}]`;
		else str += "\ntarget: " + evt.target.name;
	}
	if (evt.source) {
		if (lib.translate[evt.source.name]) str += `\nsource: ${lib.translate[evt.source.name]}[${evt.source.name}]`;
		else str += "\nsource: " + evt.source.name;
	}
	if (evt.skill) {
		if (lib.translate[evt.skill]) str += `\nskill: ${lib.translate[evt.skill]}[${evt.skill}]`;
		else str += "\nskill: " + evt.skill;
	}
	if (evt.card) {
		if (lib.translate[evt.card.name]) str += `\ncard: ${lib.translate[evt.card.name]}[${evt.card.name}]`;
		else str += "\ncard: " + evt.card.name;
	}
	return str;
}
function normalizeError(reason) {
	if (reason instanceof Error) return reason;
	if (typeof reason === "string") return new Error(reason);
	try {
		return new Error(JSON.stringify(reason));
	} catch {
		return new Error(String(reason));
	}
}
/**
* 目前和StackTrace.fromError一样
* @param error
* @param opts
* @returns
*/
async function fromError(error, opts) {
	try {
		const gps = new import_stacktrace_gps.default(opts);
		const stackframes = import_error_stack_parser.default.parse(error);
		return Promise.all(stackframes.map(async (sf) => {
			try {
				return {
					origin: sf,
					source: await gps.pinpoint(sf)
				};
			} catch {
				return { origin: sf };
			}
		}));
	} catch (e) {
		return [{ origin: new import_stackframe.default({}) }];
	}
}
function setOnError({ lib, game, get, _status }) {
	window.onunhandledrejection = async (event) => {
		const error = normalizeError(event.reason);
		window.onerror?.(error.message, void 0, void 0, void 0, error);
	};
	window.onerror = async (_msg, _src, _line, _column, err) => {
		if (!err) return;
		const stackframes = await fromError(err);
		const frame = stackframes[0].source || stackframes[0].origin;
		const msg = err.message;
		const src = frame.fileName;
		const log = [];
		log.push(`错误文件: ${typeof src == "string" ? decodeURI(src).replace(lib.assetURL, "") : "未知文件"}`);
		log.push(`错误信息: ${msg}`);
		const tip = lib.getErrorTip(msg);
		if (tip) log.push(`错误提示: ${tip}`);
		log.push(`行号: ${frame.lineNumber}`);
		log.push(`列号: ${frame.columnNumber}`);
		const version = typeof lib.version != "undefined" ? lib.version : "";
		const match = version.match(/[^\d.]/) != null;
		log.push(`${match ? "游戏" : "无名杀"}版本: ${version || "未知版本"}`);
		if (lib.buildInfo == null) log.push("构建信息: unknown");
		else {
			const { channel, commit, builtAt } = lib.buildInfo;
			log.push(`构建通道: ${channel}`);
			log.push(`构建提交: ${commit}`);
			if (channel === "nightly") log.push(`构建时间: ${builtAt}`);
		}
		if (match) log.push("⚠️您使用的游戏代码不是源于libnoname/noname无名杀官方仓库，请自行寻找您所使用的游戏版本开发者反馈！");
		log.push(getStatusInfo({
			lib,
			get,
			_status
		}));
		log.push("-------------");
		const errorReporter = ErrorManager.getErrorReporter(err);
		if (errorReporter) game.print(errorReporter.report(log.join("\n") + "\n代码出现错误"));
		else {
			if (typeof frame.lineNumber == "number" && (typeof game.readFile == "function" || location.origin != "file://")) {
				/**
				* @param code 源代码
				* @param line 代码报错行数
				*/
				const createShowCode = (code, line) => {
					const lines = code.split("\n");
					const showCode = [];
					for (let i = Math.max(0, line - 5); i < line + 6 && i < lines.length; i++) showCode.push(`${i + 1}| ${line == i + 1 ? "⚠️" : ""}${lines[i]}`);
					showCode.push("-------------");
					return showCode;
				};
				if (frame.functionName === "packStep") {
					const codes = _status.event.content.originals[_status.event.step];
					if (typeof codes == "function") {
						const match = err.stack?.split("\n")[1].match(/<anonymous>:(\d+):\d+/);
						if (match) log.push(...createShowCode(codes.toString(), parseInt(match[1])));
					}
				} else if (typeof src == "string" && src.startsWith(location.protocol) && src.endsWith(".js")) try {
					const source = stackframes[0].source;
					if (!source?.fileName) throw new Error();
					let rawSourceMap = await lib.init.promises.req(src + ".map");
					if (!rawSourceMap) throw new Error();
					const sourceMap = JSON.parse(rawSourceMap);
					function relativeUrl(from, to) {
						try {
							const fromUrl = new URL(from);
							const toUrl = new URL(to);
							if (fromUrl.origin !== toUrl.origin) return to;
							const fromParts = fromUrl.pathname.split("/").filter(Boolean);
							const toParts = toUrl.pathname.split("/").filter(Boolean);
							let i = 0;
							while (i < fromParts.length && i < toParts.length && fromParts[i] === toParts[i]) i++;
							const backSteps = fromParts.length - i;
							return [...Array(backSteps).fill(".."), ...toParts.slice(i)].join("/") || toParts[toParts.length - 1];
						} catch {
							return to;
						}
					}
					const file = relativeUrl(src, source.fileName);
					const content = sourceMap.sourcesContent[sourceMap.sources.indexOf(file)];
					log.push(...createShowCode(content, frame.lineNumber || 0));
				} catch (e) {
					let code = await lib.init.promises.req(src);
					if (code) log.push(...createShowCode(code, frame.lineNumber || 0));
				}
			}
			if (err && err.stack) {
				log.push(`${err.name}: ${err.message}`);
				log.push(...stackframes.map((frame) => {
					const f = frame.source || frame.origin;
					return `    at ${f.functionName || "(anonymous)"} (${decodeURI(f.fileName || "").replace(new RegExp(lib.assetURL, "g"), "")}:${f.lineNumber}:${f.columnNumber})`;
				}));
			}
			alert(log.join("\n"));
			game.print(log.join("\n"));
		}
	};
}
export { setOnError };
