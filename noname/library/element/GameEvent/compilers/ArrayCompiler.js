import ContentCompilerBase from "./ContentCompilerBase.js";
import _defineProperty from "../../../../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/defineProperty.js";
// noname/library/element/GameEvent/compilers/ArrayCompiler.ts
var ArrayCompiler = class extends ContentCompilerBase {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "type", "array");
	}
	filter(content) {
		return Array.isArray(content) && content.every((item) => typeof item === "function");
	}
	compile(content) {
		if (!Array.isArray(content)) throw new ReferenceError("content必须是一个数组");
		const compiler = this;
		return async function(event) {
			if (!Number.isInteger(event.step)) event.step = 0;
			while (!event.finished) {
				if (event.step >= content.length) {
					event.finish();
					break;
				}
				compiler.beforeExecute(event);
				event.step++;
				let result;
				if (!compiler.isPrevented(event)) {
					const original = content[event.step];
					result = await Reflect.apply(original, this, [
						event,
						event._trigger,
						event.player,
						event._result
					]);
				}
				const nextResult = await event.waitNext();
				event._result = result ?? nextResult ?? event._result;
				compiler.afterExecute(event);
			}
		};
	}
};
export { ArrayCompiler as default };
