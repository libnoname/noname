import "../../../../../noname.js";
import StepCompiler from "./StepCompiler.js";
import AsyncCompiler from "./AsyncCompiler.js";
import ArrayCompiler from "./ArrayCompiler.js";
import _classPrivateFieldInitSpec from "../../../../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/classPrivateFieldInitSpec.js";
import { lib } from "../../../index.js";
import _classPrivateFieldGet2 from "../../../../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/classPrivateFieldGet2.js";
// noname/library/element/GameEvent/compilers/ContentCompiler.ts
var _compilerTypes = /* @__PURE__ */ new WeakMap();
var _compilers = /* @__PURE__ */ new WeakMap();
var _compiledContent = /* @__PURE__ */ new WeakMap();
var ContentCompiler = class {
	constructor() {
		_classPrivateFieldInitSpec(this, _compilerTypes, /* @__PURE__ */ new Set());
		_classPrivateFieldInitSpec(this, _compilers, /* @__PURE__ */ new Set());
		_classPrivateFieldInitSpec(this, _compiledContent, /* @__PURE__ */ new WeakMap());
	}
	/**
	* ```plain
	* 注册一个编译器实例
	*
	* 如果后面开始全面迁移到 TypeScript，那么请使用依赖注入代替这个方法喵
	* ```
	*
	* @todo 应该使用依赖注入替代
	* @param compiler 编译器实例对象
	*/
	addCompiler(compiler) {
		const type = compiler.constructor;
		if (typeof type !== "function") throw new TypeError("content编译器没有明确的类型");
		if (_classPrivateFieldGet2(_compilerTypes, this).has(type)) throw new TypeError("相同的content编译器类型不能重复注册");
		_classPrivateFieldGet2(_compilerTypes, this).add(type);
		_classPrivateFieldGet2(_compilers, this).add(compiler);
	}
	/**
	* ```plain
	* 对无法直接编译的数据做处理
	* ```
	*
	* @param content
	* @returns
	*/
	regularize(content) {
		if (typeof content === "string") return lib.element.content[content] ?? lib.element.contents[content];
		else if (Symbol.iterator in content) return Array.from(content);
		return content;
	}
	/**
	* ```plain
	* 集成的编译函数
	* 通过责任链模式将content分发给所有注册的编译器喵
	* ```
	*
	* @param content
	*/
	compile(content) {
		if (content.compiled) return content;
		const target = this.regularize(content);
		const cached = _classPrivateFieldGet2(_compiledContent, this).get(target);
		if (cached) return cached;
		for (const compiler of _classPrivateFieldGet2(_compilers, this)) {
			if (!compiler.filter(target)) continue;
			const compiled = compiler.compile(target);
			compiled.compiled = true;
			compiled.type = compiler.type;
			compiled.original = content;
			_classPrivateFieldGet2(_compiledContent, this).set(target, compiled);
			return compiled;
		}
		throw new Error(`不受支持的content: \n ${String(target)}`);
	}
};
var compiler = new ContentCompiler();
compiler.addCompiler(new ArrayCompiler());
compiler.addCompiler(new AsyncCompiler());
compiler.addCompiler(new StepCompiler());
export { compiler as default };
