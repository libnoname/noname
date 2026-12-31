import { AsyncFunction } from "../../../../util/index.js";
import compiler from "./ContentCompiler.js";
import ContentCompilerBase from "./ContentCompilerBase.js";
import _defineProperty from "../../../../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/defineProperty.js";
// noname/library/element/GameEvent/compilers/AsyncCompiler.ts
var AsyncCompiler = class extends ContentCompilerBase {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "type", "async");
	}
	filter(content) {
		return typeof content === "function" && content instanceof AsyncFunction;
	}
	compile(content) {
		return compiler.compile([content]);
	}
};
export { AsyncCompiler as default };
