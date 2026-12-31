import { SANDBOX_EXPORT, isSandboxEnabled } from "./initRealms.js";
import _defineProperty from "../../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/defineProperty.js";
import _classPrivateFieldInitSpec from "../../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/classPrivateFieldInitSpec.js";
import _classPrivateFieldSet2 from "../../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/classPrivateFieldSet2.js";
import _classPrivateFieldGet2 from "../../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/classPrivateFieldGet2.js";
import _classPrivateMethodInitSpec from "../../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/classPrivateMethodInitSpec.js";
import _assertClassBrand from "../../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/assertClassBrand.js";
// noname/util/sandbox/sandbox.js
var _Monitor, _Marshal, _Sandbox;
var _Symbol$toStringTag;
/** @typedef {any} Window */
var SANDBOX_ENABLED = isSandboxEnabled();
var SandboxExposer = Symbol("Sandbox.Exposer");
var SandboxExposer2 = Symbol("Sandbox.Exposer2");
var SandboxSignal_InitDomain = Symbol("InitDomain");
var SandboxSignal_GetMarshalledProxy = Symbol("GetMarshalledProxy");
var SandboxSignal_SetMarshalledProxy = Symbol("SetMarshalledProxy");
var SandboxSignal_GetWindow = Symbol("GetWindow");
var SandboxSignal_GetPromise = Symbol("GetPromise");
var SandboxSignal_EnterDomain = Symbol("EnterDomain");
var SandboxSignal_ExitDomain = Symbol("ExitDomain");
var SandboxSignal_ListDomain = Symbol("ListDomain");
var SandboxSignal_UnpackProxy = Symbol("UnpackProxy");
var SandboxSignal_Marshal = Symbol("Marshal");
var SandboxSignal_MarshalArray = Symbol("MarshalArray");
var SandboxSignal_TrapDomain = Symbol("TrapDomain");
var SandboxSignal_DiapatchMonitor = Symbol("DiapatchMonitor");
var SandboxSignal_ListMonitor = Symbol("ListMonitor");
var SandboxSignal_ExposeInfo = Symbol("ExposeInfo");
var SandboxSignal_TryFunctionRefs = Symbol("TryFunctionRefs");
/** @type {typeof import("./error.js").CodeSnippet} */
var CodeSnippet;
/** @type {typeof import("./error.js").ErrorReporter} */
var ErrorReporter;
/** @type {typeof import("./error.js").ErrorManager} */
var ErrorManager;
var WeakRef = window.WeakRef || (_Symbol$toStringTag = Symbol.toStringTag, class WeakRef {
	/**
	* @param {any} target
	*/
	constructor(target) {
		_defineProperty(this, _Symbol$toStringTag, "WeakRef");
		this.target = target;
	}
	/**
	* @returns {any}
	*/
	deref() {
		return this.target;
	}
});
/** @type {typeof Function} */
var GeneratorFunction = function* () {}.constructor;
/** @type {typeof Function} */
var AsyncFunction = async function() {}.constructor;
/** @type {typeof Function} */
var AsyncGeneratorFunction = async function* () {}.constructor;
/**
* ```plain
* 判断是否为基元类型
* ```
*
* @param {any} obj
* @returns {boolean}
*/
function isPrimitive(obj) {
	return Object(obj) !== obj;
}
/**
* ```plain
* AccessAction枚举
* 提供给Rule类作为权限ID
* 对应 Proxy 的12种拦截器
* ```
*/
var AccessAction = class {
	/**
	* 判断给定的action是否是AccessAction
	*
	* @param {number} action
	* @returns
	*/
	static isAccessAction(action) {
		return typeof action == "number" && action >= 0 && action < 12;
	}
};
_defineProperty(AccessAction, "CALL", 0);
_defineProperty(AccessAction, "NEW", 1);
_defineProperty(AccessAction, "READ", 2);
_defineProperty(AccessAction, "WRITE", 3);
_defineProperty(AccessAction, "DESCRIBE", 4);
_defineProperty(AccessAction, "DEFINE", 5);
_defineProperty(AccessAction, "TRACE", 6);
_defineProperty(AccessAction, "META", 7);
_defineProperty(AccessAction, "SEAL", 8);
_defineProperty(AccessAction, "EXISTS", 9);
_defineProperty(AccessAction, "LIST", 10);
_defineProperty(AccessAction, "DELETE", 11);
var _domain = /* @__PURE__ */ new WeakMap();
var _allowMarshal = /* @__PURE__ */ new WeakMap();
var _allowMarshalTo = /* @__PURE__ */ new WeakMap();
var _disallowMarshalTo = /* @__PURE__ */ new WeakMap();
var _permissions = /* @__PURE__ */ new WeakMap();
var _accessControl = /* @__PURE__ */ new WeakMap();
/**
* ```plain
* 指定一个对象的封送规则
*
* 是否允许对象进行封送
* 是否允许对象封送到某个具体的运行域
* 是否允许封送的对象进行特定的操作
* ```
*/
var Rule = class Rule {
	/**
	* ```plain
	* 创建一个封送规则
	* ```
	*
	* @param {Rule?} rule
	*/
	constructor(rule = null) {
		_classPrivateFieldInitSpec(this, _domain, void 0);
		_classPrivateFieldInitSpec(this, _allowMarshal, true);
		_classPrivateFieldInitSpec(this, _allowMarshalTo, null);
		_classPrivateFieldInitSpec(this, _disallowMarshalTo, null);
		_classPrivateFieldInitSpec(this, _permissions, new Array(12).fill(true));
		_classPrivateFieldInitSpec(this, _accessControl, null);
		_classPrivateFieldSet2(_domain, this, Domain.current);
		if (rule instanceof Rule) {
			_classPrivateFieldSet2(_allowMarshal, this, _classPrivateFieldGet2(_allowMarshal, rule));
			_classPrivateFieldSet2(_allowMarshalTo, this, _classPrivateFieldGet2(_allowMarshalTo, rule));
			_classPrivateFieldSet2(_disallowMarshalTo, this, _classPrivateFieldGet2(_disallowMarshalTo, rule));
			_classPrivateFieldSet2(_permissions, this, _classPrivateFieldGet2(_permissions, rule).slice());
			_classPrivateFieldSet2(_accessControl, this, _classPrivateFieldGet2(_accessControl, rule));
		}
	}
	/**
	* ```plain
	* 是否允许对象进行封送
	* ```
	*
	* @type {boolean}
	*/
	get canMarshal() {
		_assertOperator.call(Rule, this);
		return _classPrivateFieldGet2(_allowMarshal, this);
	}
	/**
	* ```plain
	* 是否允许对象进行封送
	* ```
	*
	* @type {boolean}
	*/
	set canMarshal(newValue) {
		_assertOperator.call(Rule, this);
		_classPrivateFieldSet2(_allowMarshal, this, !!newValue);
	}
	/**
	* ```plain
	* 检查当前的规则是否允许封送到指定的运行域
	* ```
	*
	* @param {Domain} domain
	* @returns {boolean}
	*/
	canMarshalTo(domain) {
		_assertOperator.call(Rule, this);
		if (!_classPrivateFieldGet2(_allowMarshal, this)) return false;
		if (_classPrivateFieldGet2(_allowMarshalTo, this)) return _classPrivateFieldGet2(_allowMarshalTo, this).has(domain);
		else if (_classPrivateFieldGet2(_disallowMarshalTo, this)) return !_classPrivateFieldGet2(_disallowMarshalTo, this).has(domain);
		return true;
	}
	/**
	* ```plain
	* 将特定的运行域添加到当前对象的封送白名单
	*
	* 请注意，封送白名单与黑名单不能同时指定
	* ```
	*
	* @param {Domain} domain
	*/
	allowMarshalTo(domain) {
		_assertOperator.call(Rule, this);
		if (!_classPrivateFieldGet2(_allowMarshalTo, this)) {
			if (_classPrivateFieldGet2(_disallowMarshalTo, this)) throw new TypeError("封送黑名单与封送白名单不能同时存在");
			_classPrivateFieldSet2(_allowMarshalTo, this, /* @__PURE__ */ new WeakSet());
		}
		_classPrivateFieldGet2(_allowMarshalTo, this).add(domain);
	}
	/**
	* ```plain
	* 将特定的运行域添加到当前对象的封送黑名单
	*
	* 请注意，封送白名单与黑名单不能同时指定
	* ```
	*
	* @param {Domain} domain
	*/
	disallowMarshalTo(domain) {
		_assertOperator.call(Rule, this);
		if (!_classPrivateFieldGet2(_disallowMarshalTo, this)) {
			if (_classPrivateFieldGet2(_allowMarshalTo, this)) throw new TypeError("封送黑名单与封送白名单不能同时存在");
			_classPrivateFieldSet2(_disallowMarshalTo, this, /* @__PURE__ */ new WeakSet());
		}
		_classPrivateFieldGet2(_disallowMarshalTo, this).add(domain);
	}
	/**
	* ```plain
	* 检查给定的AccessAction是否被允许
	* ```
	*
	* @param {number} action
	* @returns {boolean}
	*/
	isGranted(action) {
		_assertOperator.call(Rule, this);
		if (!AccessAction.isAccessAction(action)) throw new TypeError("参数 action 不是一个有效的操作");
		return _classPrivateFieldGet2(_permissions, this)[action];
	}
	/**
	* ```plain
	* 指定给定的AccessAction是否被允许
	* ```
	*
	* @param {number} action
	* @param {boolean} granted
	*/
	setGranted(action, granted) {
		_assertOperator.call(Rule, this);
		if (!AccessAction.isAccessAction(action)) throw new TypeError("参数 action 不是一个有效的操作");
		_classPrivateFieldGet2(_permissions, this)[action] = !!granted;
	}
	/**
	* ```plain
	* 判断在给定的AccessAction与指定的参数下是否允许访问
	* ```
	*
	* @param {number} action
	* @param  {...any} args
	* @returns {boolean}
	*/
	canAccess(action, ...args) {
		_assertOperator.call(Rule, this);
		if (!this.isGranted(action)) return false;
		if (_classPrivateFieldGet2(_accessControl, this) && !_classPrivateFieldGet2(_accessControl, this).call(this, action, ...args)) return false;
		return true;
	}
	/**
	* ```plain
	* 设置当前的权限控制器
	*
	* 权限控制器形参是拦截器的对应参数
	* 返回值则控制本次访问是否允许
	* ```
	*
	* @param {(action: number, ...args: any[]) => boolean} accessControl
	*/
	setAccessControl(accessControl) {
		_assertOperator.call(Rule, this);
		if (typeof accessControl != "function") throw new TypeError("无效的权限控制器");
		if (_classPrivateFieldGet2(_accessControl, this)) throw new TypeError("权限控制器已经被设置");
		_classPrivateFieldSet2(_accessControl, this, accessControl);
	}
};
function _assertOperator(thiz) {
	if (_classPrivateFieldGet2(_domain, thiz) !== Domain.current) throw new Error("当前不是 Rule 所属的运行域");
}
/**
* ```plain
* 将全局索引函数单独提取了出来
*
* 解析全局索引集合
* 将类似于 "/Object/assign" 的索引解析为 [Object, "assign"] 的索引
* 支持以下几种情况:
* "/Object/assign" -> [[window.Object, "assign"]]
* "/Event/prototype/preventDefault" -> [[window.Event.prototype, "preventDefault"]]
* ["Event", "prototype", "preventDefault"] -> [[window.Event.prototype, "preventDefault"]]
* [/^\w*?Event$/, "prototype", "preventDefault"] -> [
*     [window.Event.prototype, "preventDefault"],
*     [window.UIEvent.prototype, "preventDefault"],
*     [window.MouseEvent.prototype, "preventDefault"],
*     [window.KeyEvent.prototype, "preventDefault"],
*     ...
* ]
* ```
*
* @param {Window} window
* @param {string|Array<string|symbol|RegExp>} selector
* @returns {Array<[any, string|symbol]>}
*/
function buildGlobalIndexes(window, selector) {
	/** @type {Array<string|symbol|RegExp>} */
	const items = Array.isArray(selector) ? selector : selector.split("/").filter(Boolean);
	items.unshift(window);
	const pathes = [items];
	/** @type {Array<[any, string|symbol]>} */
	const indexes = [];
	while (pathes.length) {
		/** @type {Array} */
		const path = pathes.shift();
		if (path.length == 2) {
			if (!(path[1] instanceof RegExp)) {
				if (path[1] in path[0]) indexes.push(path);
				continue;
			}
			const root = path[0];
			const pattern = path[1];
			indexes.push(...Reflect.ownKeys(root).filter((k) => k in root && pattern.test(typeof k == "string" ? k : `@${k.description}`)).map((k) => [root, k]));
			continue;
		}
		if (!(path[1] instanceof RegExp)) {
			const root = path.shift();
			if (path[0] === "__proto__") path[0] = Reflect.getPrototypeOf(root);
			else path[0] = root[path[0]];
			if (!path[0]) continue;
			pathes.push(path);
			continue;
		}
		const root = path.shift();
		const pattern = path.shift();
		const keys = Reflect.ownKeys(root).filter((k) => k in root && pattern.test(typeof k == "string" ? k : `@${k.description}`));
		if (!keys.length) continue;
		pathes.push(...keys.map((k) => [root[k], ...path]));
	}
	return indexes;
}
/**
* ```plain
* 全局变量映射表
*
* 在下表中标记的全局变量，
* 封送时将不使用代理封送，
* 而是直接映射成另一个运行域对应的全部变量
*
* 映射表项格式:
* string: 全局变量路径
* 例如: /Object/assign 指向 window.Object.assign
* 同时路径也是映射的键名
* array: [全局变量名称, 对应的获取代码]
* 例如: [/AsyncFunction, (async()=>{}).constructor]
* 指向异步函数的构造函数，使用/AsyncFunction作为映射键名
*
* 请注意，映射键名不得相同，不然会导致相互覆盖
* 全局变量映射表应该用于JavaScript的内建对象
* 因为只有内建对象才会在所有运行域同时都有
* ```
*/
var MAPPING_GLOBALS = Object.freeze([
	"/Object",
	"/Array",
	"/Promise",
	"/Date",
	"/String",
	"/Number",
	"/Boolean",
	"/BigInt",
	"/RegExp",
	"/Symbol",
	"/Error",
	"/TypeError",
	"/SyntaxError",
	"/RangeError",
	"/EvalError",
	"/ReferenceError",
	"/Map",
	"/Set",
	"/WeakRef",
	"/WeakMap",
	"/WeakSet",
	["/Object/Symbol(Symbol.hasInstance)", "Object[Symbol.hasInstance]"],
	"/Object/prototype",
	"/Array/prototype",
	"/Function/prototype",
	"/Promise/prototype",
	"/Date/prototype",
	"/String/prototype",
	"/Number/prototype",
	"/Boolean/prototype",
	"/BigInt/prototype",
	"/RegExp/prototype",
	"/Symbol/prototype",
	"/Error/prototype",
	"/TypeError/prototype",
	"/SyntaxError/prototype",
	"/RangeError/prototype",
	"/EvalError/prototype",
	"/ReferenceError/prototype",
	"/Map/prototype",
	"/Set/prototype",
	"/WeakRef/prototype",
	"/WeakMap/prototype",
	"/WeakSet/prototype",
	["/Generator", "(function*(){})().constructor"],
	["/AsyncGenerator", "(async function*(){})().constructor"],
	["/Generator/prototype", "(function*(){})().constructor.prototype"],
	["/AsyncGenerator/prototype", "(async function*(){})().constructor.prototype"],
	["/GeneratorFunction/prototype", "(function*(){}).constructor.prototype"],
	["/AsyncFunction/prototype", "(async()=>{}).constructor.prototype"],
	["/AsyncGeneratorFunction/prototype", "(async function*(){}).constructor.prototype"],
	"/JSON",
	"/Proxy",
	"/Math",
	"/Reflect",
	"/parseInt",
	"/parseFloat",
	"/isNaN",
	"/isFinite"
]);
/**
* ```plain
* 初始化内建对象时就需要封送的全局变量
*
* 这些函数的成功执行依赖于browser context
* 必须要顶级域来提供给其他运行域
*
* 补充:
* 对于需要异步执行函数的功能，沙盒本身的运行域因为被卸载了document，受限于浏览器规则不会被执行
* 这时候我们需要借助顶级域的对应功能，将它们包装（封送）到沙盒的运行域中，保证异步函数正常执行
*
* 另外需要判断原型链的类也需要从顶级域给出，否则会导致检查失败的问题
* ```
*/
var MARSHALLED_LIST = Object.freeze([
	"/setTimeout",
	"/clearTimeout",
	"/setInterval",
	"/clearInterval",
	"/setImmediate",
	"/clearImmediate",
	"/requestAnimationFrame",
	"/cancelAnimationFrame",
	"/requestIdleCallback",
	"/cancelIdleCallback",
	"/queueMicrotask",
	"/MutationObserver",
	...Object.keys(console).map((key) => `/console/${key}`),
	"/alert",
	"/confirm",
	...Reflect.ownKeys(globalThis).filter((key) => typeof key == "string").filter((key) => /^\w*?Event$/.test(key)).map((key) => `/${key}`)
]);
/**
* ```plain
* 为每个运行域的全局对象提供封送映射
*
* 非暴露类
* ```
*/
var Globals = class Globals {
	/**
	* ```plain
	* 判断是否是顶级域的内建对象
	* ```
	*
	* @param {string|symbol} key
	* @returns {boolean}
	*/
	static isBuiltinKey(key) {
		return key in _builtinKeys._;
	}
	/**
	* ```plain
	* 解析映射路径
	*
	* 如: /a/b/c => ["/a/b/c", window.a.b.c]
	* ```
	*
	* @param {string|string[]} path
	* @param {Window} window
	* @returns {[string, any]} [映射键名, 映射值]
	*/
	static parseFrom(path, window) {
		if (typeof path == "string") {
			const items = path.split("/").filter(Boolean);
			let obj = window;
			for (const item of items) if (!(obj = obj[item])) break;
			return [path, obj];
		} else return [path[0], window.eval(path[1])];
	}
	/**
	* ```plain
	* 解析映射路径为索引
	*
	* 如: /a/b/c => [window.a.b, "c"]
	* ```
	*
	* @param {string} path
	* @param {Window} window
	* @returns {[Object, string]} [索引对象, 索引键名]
	*/
	static parseIndex(path, window) {
		const items = path.split("/").filter(Boolean);
		const last = items.pop();
		let obj = window;
		for (const item of items) if (!(obj = obj[item])) break;
		return [obj, last];
	}
	/**
	* ```plain
	* 初始化运行域的全局对象映射
	* ```
	*
	* @param {Domain} domain
	*/
	static ensureDomainGlobals(domain) {
		if (!_globals._.has(domain)) {
			const window = domain[SandboxExposer](SandboxSignal_GetWindow);
			const globals = [/* @__PURE__ */ new WeakMap(), {}];
			_globals._.set(domain, globals);
			if (_topGlobals._) {
				const marshalleds = _topGlobals._[2];
				for (const path of MARSHALLED_LIST) {
					const [obj, key] = Globals.parseIndex(path, window);
					obj[key] = trapMarshal(Domain.topDomain, domain, marshalleds[path]);
				}
			} else {
				_topGlobals._ = globals;
				globals.push({});
				for (const path of MARSHALLED_LIST) {
					const [key, obj] = Globals.parseFrom(path, window);
					if (obj == null) continue;
					globals[2][key] = obj;
				}
				for (const key of Reflect.ownKeys(window)) _builtinKeys._[key] = true;
			}
			for (const path of MAPPING_GLOBALS) {
				const [key, obj] = Globals.parseFrom(path, window);
				if (obj == null) continue;
				globals[0].set(obj, key);
				globals[1][key] = obj;
			}
		}
	}
	/**
	* ```plain
	* 将一个对象映射为全局键
	* ```
	*
	* @param {Domain} domain
	* @param {Object} obj
	*/
	static findGlobalKey(domain, obj) {
		Globals.ensureDomainGlobals(domain);
		return _globals._.get(domain)[0].get(obj);
	}
	/**
	* ```plain
	* 将一个全局键映射为对象
	* ```
	*
	* @param {Domain} domain
	* @param {string} key
	*/
	static findGlobalObject(domain, key) {
		Globals.ensureDomainGlobals(domain);
		return _globals._.get(domain)[1][key];
	}
	/**
	* ```plain
	* 将一个运行域的全局对象映射为另一个运行域的全局对象
	* ```
	*
	* @param {Object} obj
	* @param {Domain} sourceDomain
	* @param {Domain} targetDomain
	*/
	static mapTo(obj, sourceDomain, targetDomain) {
		const key = Globals.findGlobalKey(sourceDomain, obj);
		if (!key) return;
		return Globals.findGlobalObject(targetDomain, key);
	}
};
var _topGlobals = { _: void 0 };
var _globals = { _: /* @__PURE__ */ new WeakMap() };
var _builtinKeys = { _: {} };
/**
* ```plain
* 需要封装传递ExecuteContext的函数
*
* 根据HTML现有函数设置
* 请不要改动下面的列表
*
* 补充:
* 对于需要执行回调函数的功能，沙盒本身的运行域因为被卸载了document，受限于浏览器规则不会被执行
* 这时候我们需要借助顶级域的执行上下文，将回调函数包装（封送）到顶级的运行域中，保证回调函数正常执行
* ```
*/
var WRAPPING_LIST = [
	"/setTimeout",
	"/setInterval",
	"/setImmediate",
	"/requestAnimationFrame",
	"/requestIdleCallback",
	"/queueMicrotask",
	"/EventTarget/prototype/addEventListener",
	"/EventTarget/prototype/removeEventListener",
	[
		/^HTML\w*?Element$/,
		"prototype",
		/^on[a-z0-9]+$/,
		"*"
	],
	[
		"IDBRequest",
		"prototype",
		/^on[a-z0-9]+$/,
		"*"
	],
	[
		"XMLHttpRequestEventTarget",
		"prototype",
		/^on[a-z0-9]+$/,
		"*"
	],
	"/MutationObserver",
	"/document/addEventListener",
	"/document/removeEventListener",
	"/window/addEventListener",
	"/window/removeEventListener"
];
/**
* ```plain
* 对于原生函数进行封装
*
* 非暴露类
* ```
*/
var NativeWrapper = class NativeWrapper {
	/**
	* ```plain
	* 初始化顶级运行域的Function
	* ```
	*
	* @param {Window} topGlobal
	*/
	static initTopDomain(topGlobal) {
		if (_topFunction._) throw new Error("NativeWrapper 已经初始化过了");
		_topFunction._ = topGlobal.Function;
	}
	/**
	* ```plain
	* 对某个域的原生函数进行封装
	* ```
	*
	* @param {Window} global
	*/
	static wrapInDomains(global) {
		_currentFunction._ = global.Function;
		for (const selector of WRAPPING_LIST) NativeWrapper.wrapFunctions(global, selector);
		_currentFunction._ = null;
	}
	/**
	* ```plain
	* 根据选择器对原生函数进行封装
	* ```
	*
	* @param {Window} global
	* @param {string|Array<string|symbol|RegExp>} selector
	*/
	static wrapFunctions(global, selector) {
		let flags = 2;
		if (Array.isArray(selector)) {
			if (selector.length > 1 && selector[selector.length - 1] === "*") {
				flags |= 1;
				selector.splice(selector.length - 1, 1);
			}
		} else if (selector.length > 2 && selector.slice(-2) === "/*") {
			flags |= 1;
			selector = selector.slice(0, -2);
		}
		const indexes = buildGlobalIndexes(global, selector);
		for (const index of indexes) NativeWrapper.wrapFunction(global, ...index, flags);
	}
	/**
	* ```plain
	* 对于具体的原生函数进行封装
	* ```
	*
	* @param {Window} global
	* @param {Object} parent
	* @param {string|symbol} name
	* @param {number} flags
	*/
	static wrapFunction(global, parent, name, flags) {
		if (flags & 1) {
			const descriptor = Reflect.getOwnPropertyDescriptor(parent, name);
			if (!descriptor || typeof descriptor.get != "function" || typeof descriptor.set != "function") throw new TypeError("不支持的HTML实现");
			descriptor.get = NativeWrapper.wrapGetter(descriptor.get);
			descriptor.set = NativeWrapper.wrapSetter(descriptor.set);
			Reflect.defineProperty(parent, name, descriptor);
		} else {
			const defaultFunction = parent[name];
			if (!defaultFunction) return;
			if (defaultFunction.prototype) {
				const wrappedApply = NativeWrapper.wrapApply(defaultFunction, flags);
				const wrappedConstruct = NativeWrapper.wrapConstruct(defaultFunction, flags);
				parent[name] = new Proxy(defaultFunction, {
					apply(target, thisArg, argArray) {
						return Reflect.apply(wrappedApply, thisArg, argArray);
					},
					construct(target, argArray, newTarget) {
						return Reflect.construct(wrappedConstruct, argArray, newTarget);
					}
				});
			} else parent[name] = NativeWrapper.wrapApply(global === parent ? defaultFunction.bind(null) : defaultFunction, flags);
		}
	}
	/**
	* ```plain
	* 将原生函数进行调用封装
	* ```
	*
	* @param {Function} func
	* @param {number} flags
	* @returns {Function}
	*/
	static wrapApply(func, flags = 0) {
		const prototype = _currentFunction._.prototype;
		const wrapped = flags & 2 ? function(/** @type {any[]} */ ...args) {
			const list = args.map((a) => NativeWrapper.boxCallback(a, prototype));
			return ContextInvoker1(func, this, list);
		} : function(/** @type {any[]} */ ...args) {
			return ContextInvoker1(func, this, args);
		};
		Reflect.setPrototypeOf(wrapped, prototype);
		return wrapped;
	}
	/**
	* ```plain
	* 将原生函数进行构造封装
	* ```
	*
	* @param {Function} func
	* @param {number} flags
	* @returns {Function}
	*/
	static wrapConstruct(func, flags = 0) {
		const prototype = _currentFunction._.prototype;
		const wrapped = flags & 2 ? function(/** @type {any[]} */ ...args) {
			return ContextInvoker2(func, args.map((a) => NativeWrapper.boxCallback(a, prototype)), new.target);
		} : function(/** @type {any[]} */ ...args) {
			return ContextInvoker2(func, args, new.target);
		};
		Reflect.setPrototypeOf(wrapped, prototype);
		return wrapped;
	}
	/**
	* ```plain
	* 将原生GETTER进行调用封装
	* ```
	*
	* @param {Function} func
	* @returns {(...args: any[]) => any}
	*/
	static wrapGetter(func) {
		const prototype = _currentFunction._.prototype;
		const wrapped = function() {
			return NativeWrapper.unboxCallback(ContextInvoker1(func, this, []));
		};
		Reflect.setPrototypeOf(wrapped, prototype);
		return wrapped;
	}
	/**
	* ```plain
	* 将原生SETTER进行调用封装
	* ```
	*
	* @param {Function} func
	* @returns {(...args: any[]) => any}
	*/
	static wrapSetter(func) {
		const prototype = _currentFunction._.prototype;
		const wrapped = function(/** @type {ProxyConstructor} */ value) {
			return ContextInvoker1(func, this, [NativeWrapper.boxCallback(value, prototype)]);
		};
		Reflect.setPrototypeOf(wrapped, prototype);
		return wrapped;
	}
	/**
	* ```plain
	* 将回调函数进行装箱
	* ```
	*
	* @param {Proxy} unboxed
	* @param {Function} prototype
	* @returns
	*/
	static boxCallback(unboxed, prototype) {
		if (typeof unboxed != "function") return unboxed;
		let wrapped = _boxedMap._.get(unboxed);
		if (!wrapped) {
			wrapped = ContextInvokerCreator({ unboxed }, function(/** @type {any} */ thiz, /** @type {readonly any[]} */ args, /** @type {(new (...args: any) => any) | undefined} */ newTarget) {
				return newTarget ? Reflect.construct(this.unboxed, args, newTarget) : Reflect.apply(this.unboxed, thiz, args);
			});
			wrapped[SandboxExposer] = (/** @type {symbol} */ signal) => {
				if (signal === _unboxedFunction._) return unboxed;
			};
			Reflect.setPrototypeOf(wrapped, prototype);
			_boxedMap._.set(unboxed, wrapped);
		}
		_boxedSet._.add(wrapped);
		return wrapped;
	}
	/**
	* ```plain
	* 将回调函数进行拆箱
	* ```
	*
	* @param {Function} boxed
	* @returns
	*/
	static unboxCallback(boxed) {
		if (!_boxedSet._.has(boxed)) return boxed;
		return boxed[SandboxExposer](_unboxedFunction._);
	}
};
var _unboxedFunction = { _: Symbol("NativeWrapper.unboxedFunction") };
var _boxedMap = { _: /* @__PURE__ */ new WeakMap() };
var _boxedSet = { _: /* @__PURE__ */ new WeakSet() };
var _topFunction = { _: null };
var _currentFunction = { _: null };
/** @type {(target: Function, thiz: Object, args: Array) => any} */
var ContextInvoker1 = window.replacedCI1;
/** @type {(target: Function, args: Array, newTarget: Function) => any} */
var ContextInvoker2 = window.replacedCI2;
/** @type {(closure: Object, target: Function) => ((...args: any[]) => any)} */
var ContextInvokerCreator = window.replacedCIC;
var _targetMonitorsMap = /* @__PURE__ */ new WeakMap();
var _monitorsMap = /* @__PURE__ */ new WeakMap();
/**
* ```plain
* 管理每个运行域对于其封送对象的 Monitor
*
* 非暴露类
* ```
*/
var DomainMonitors = class DomainMonitors {
	constructor() {
		_classPrivateFieldInitSpec(this, _targetMonitorsMap, /* @__PURE__ */ new WeakMap());
		_classPrivateFieldInitSpec(this, _monitorsMap, /* @__PURE__ */ new WeakMap());
	}
	/**
	* ```plain
	* 处理新的运行域
	* ```
	*
	* @param {Domain} newDomain
	*/
	static handleNewDomain(newDomain) {
		const totalDomains = new Set(Domain[SandboxExposer2](SandboxSignal_ListDomain));
		for (const domain of totalDomains) {
			const instance = _domainMonitors._.get(domain);
			if (!instance) continue;
			_handleNewDomain.call(DomainMonitors, instance, newDomain);
		}
	}
	/**
	* ```plain
	* 分发 Monitor 监听事件
	* ```
	*
	* @param {Domain} sourceDomain
	* @param {Domain} targetDomain
	* @param {number} action
	* @param {Array} args
	* @returns
	*/
	static dispatch(sourceDomain, targetDomain, action, args) {
		const nameds = {};
		let indexMap;
		switch (action) {
			case AccessAction.CALL:
				indexMap = {
					target: 0,
					thisArg: 1,
					arguments: 2
				};
				break;
			case AccessAction.NEW:
				indexMap = {
					target: 0,
					arguments: 1,
					newTarget: 2
				};
				break;
			case AccessAction.DEFINE:
				indexMap = {
					target: 0,
					property: 1,
					descriptor: 2
				};
				break;
			case AccessAction.DELETE:
			case AccessAction.DESCRIBE:
			case AccessAction.EXISTS:
				indexMap = {
					target: 0,
					property: 1
				};
				break;
			case AccessAction.READ:
				indexMap = {
					target: 0,
					property: 1,
					receiver: 2
				};
				break;
			case AccessAction.TRACE:
			case AccessAction.LIST:
			case AccessAction.SEAL:
				indexMap = { target: 0 };
				break;
			case AccessAction.WRITE:
				indexMap = {
					target: 0,
					property: 1,
					value: 2,
					receiver: 3
				};
				break;
			case AccessAction.META:
				indexMap = {
					target: 0,
					prototype: 1
				};
				break;
			default: throw new TypeError("不支持的访问操作");
		}
		for (const key in indexMap) nameds[key] = args[indexMap[key]];
		Object.freeze(indexMap);
		Object.freeze(nameds);
		const monitorMap = _getMonitorsBy.call(DomainMonitors, sourceDomain, targetDomain, action, args[0]);
		const result = {
			preventDefault: false,
			stopPropagation: false,
			returnValue: void 0
		};
		if (!monitorMap || !monitorMap.length) return result;
		const access = {
			domain: targetDomain,
			action
		};
		const control = Object.freeze({
			preventDefault() {
				result.preventDefault = true;
			},
			stopPropagation() {
				result.stopPropagation = true;
			},
			/**
			* @param {string} name
			* @param {any} value
			*/
			overrideParameter(name, value) {
				if (!(name in indexMap)) throw new TypeError(`参数 ${name} 没有找到`);
				args[indexMap[name]] = value;
			},
			/**
			* @param {undefined} value
			*/
			setReturnValue(value) {
				result.returnValue = value;
			},
			throwDenied(message = null) {
				throw new RangeError(message || "封送对象的源运行域禁止了此项操作");
			}
		});
		for (const monitor of monitorMap) {
			Monitor[SandboxExposer2](SandboxSignal_DiapatchMonitor, monitor, access, nameds, control);
			if (result.stopPropagation) break;
		}
		return result;
	}
	/**
	* ```plain
	* 安装一个 Monitor 监控
	* ```
	*
	* @param {Monitor} monitor
	*/
	static installMonitor(monitor) {
		const domain = monitor.domain;
		let instance = _domainMonitors._.get(domain);
		if (!instance) _domainMonitors._.set(domain, instance = new DomainMonitors());
		_installMonitor.call(DomainMonitors, instance, monitor);
	}
	/**
	* ```plain
	* 卸载一个 Monitor 监控
	* ```
	*
	* @param {Monitor} monitor
	*/
	static uninstallMonitor(monitor) {
		const domain = monitor.domain;
		const instance = _domainMonitors._.get(domain);
		if (instance) _uninstallMonitor.call(DomainMonitors, instance, monitor);
	}
};
function _installMonitor(thiz, monitor) {
	const [actions, allowDomains, disallowDomains, targets] = Monitor[SandboxExposer2](SandboxSignal_ExposeInfo, monitor);
	/**
	* @param {{ [x: number]: Set<Monitor>; }} actionMap
	*/
	function addToActionMap(actionMap) {
		for (const action of actions) {
			let monitorMap = actionMap[action];
			if (!monitorMap) monitorMap = actionMap[action] = /* @__PURE__ */ new Set();
			monitorMap.add(monitor);
		}
	}
	if (targets) {
		for (const target of targets) {
			let actionMap = _classPrivateFieldGet2(_targetMonitorsMap, thiz).get(target);
			if (!actionMap) _classPrivateFieldGet2(_targetMonitorsMap, thiz).set(target, actionMap = {});
			addToActionMap(actionMap);
		}
		return;
	}
	const domainList = [];
	if (!allowDomains) {
		const totalDomains = new Set(Domain[SandboxExposer2](SandboxSignal_ListDomain));
		totalDomains.delete(monitor.domain);
		if (disallowDomains) for (const domain of disallowDomains) totalDomains.delete(domain);
		domainList.push(...totalDomains);
	} else domainList.push(...allowDomains);
	for (const domain of domainList) {
		let actionMap = _classPrivateFieldGet2(_monitorsMap, thiz).get(domain);
		if (!actionMap) _classPrivateFieldGet2(_monitorsMap, thiz).set(domain, actionMap = {});
		addToActionMap(actionMap);
	}
}
function _uninstallMonitor(thiz, monitor) {
	const [actions, allowDomains, disallowDomains, targets] = Monitor[SandboxExposer2](SandboxSignal_ExposeInfo, monitor);
	/**
	* @param {{ [x: number]: Set<Monitor>; }} actionMap
	*/
	function removeFromActionMap(actionMap) {
		for (const action of actions) {
			const monitorMap = actionMap[action];
			if (!monitorMap) continue;
			monitorMap.delete(monitor);
		}
	}
	if (targets) {
		for (const target of targets) {
			const actionMap = _classPrivateFieldGet2(_targetMonitorsMap, thiz).get(target);
			if (!actionMap) continue;
			removeFromActionMap(actionMap);
		}
		return;
	}
	const domainList = [];
	if (!allowDomains) {
		const totalDomains = new Set(Domain[SandboxExposer2](SandboxSignal_ListDomain));
		if (disallowDomains) for (const domain of disallowDomains) totalDomains.delete(domain);
		domainList.push(...totalDomains);
	} else domainList.push(...allowDomains);
	for (const domain of domainList) {
		const actionMap = _classPrivateFieldGet2(_monitorsMap, thiz).get(domain);
		if (!actionMap) continue;
		removeFromActionMap(actionMap);
	}
}
function _getMonitorsBy(sourceDomain, targetDomain, action, target) {
	const instance = _domainMonitors._.get(sourceDomain);
	if (!instance) return null;
	const targetActionMap = _classPrivateFieldGet2(_targetMonitorsMap, instance).get(target);
	const targetMonitors = targetActionMap && targetActionMap[action];
	const actionMap = _classPrivateFieldGet2(_monitorsMap, instance).get(targetDomain);
	const actionMonitors = actionMap && actionMap[action];
	let array = null;
	if (targetMonitors) array = [...targetMonitors];
	if (actionMonitors) {
		if (!array) array = [...actionMonitors];
		else array.push(...actionMonitors);
	}
	return array;
}
function _handleNewDomain(thiz, domain) {
	let actionMap = _classPrivateFieldGet2(_monitorsMap, thiz).get(domain);
	for (const monitor of Monitor[SandboxExposer2](SandboxSignal_ListMonitor)) {
		if (monitor.domain === domain) continue;
		const [actions, allowDomains, disallowDomains, targets] = Monitor[SandboxExposer2](SandboxSignal_ExposeInfo, monitor);
		if (targets) continue;
		if (allowDomains && !allowDomains.has(domain)) continue;
		if (disallowDomains && disallowDomains.has(domain)) continue;
		if (!actionMap) _classPrivateFieldGet2(_monitorsMap, thiz).set(domain, actionMap = {});
		for (const action of actions) {
			let monitors = actionMap[action];
			if (!monitors) monitors = actionMap[action] = /* @__PURE__ */ new Set();
			monitors.add(monitor);
		}
	}
}
var _domainMonitors = { _: /* @__PURE__ */ new WeakMap() };
var _domain2 = /* @__PURE__ */ new WeakMap();
var _allowDomains = /* @__PURE__ */ new WeakMap();
var _disallowDomains = /* @__PURE__ */ new WeakMap();
var _actions = /* @__PURE__ */ new WeakMap();
var _checkInfo = /* @__PURE__ */ new WeakMap();
var _filter = /* @__PURE__ */ new WeakMap();
var _handler = /* @__PURE__ */ new WeakMap();
/**
* ```plain
* 提供封送对象的行为监控
*
* 可以对具体的行为、访问的属性进行监控并更改行为
*
* 例如监听 dummy 这个对象的 value 属性在运行域 domain 的修改行为:
* ```
* ```javascript
* const monitor = new Monitor();
* monitor.allow(domain); // 指定监听 domain 运行域
* monitor.action(AccessAction.WRITE); // 指定监听 Reflect.set 行为
* monitor.require("target", dummy); // 指定监听 dummy 对象
* monitor.require("property", "value"); // 指定监听 value 属性
* monitor.filter((access, nameds) => nameds.value >= 0); // 过滤掉大于等于 0 的修改
* monitor.then((access, nameds, control) => {
*     control.overrideParameter("value", 0); // 将要修改的新值改回 0
* });
* monitor.start(); // 启动Monitor
* ```
*/
var Monitor = class Monitor {
	constructor() {
		_classPrivateFieldInitSpec(this, _domain2, void 0);
		_classPrivateFieldInitSpec(this, _allowDomains, null);
		_classPrivateFieldInitSpec(this, _disallowDomains, null);
		_classPrivateFieldInitSpec(this, _actions, /* @__PURE__ */ new Set());
		_classPrivateFieldInitSpec(this, _checkInfo, {});
		_classPrivateFieldInitSpec(this, _filter, null);
		_classPrivateFieldInitSpec(this, _handler, null);
		_classPrivateFieldSet2(_domain2, this, Domain.current);
	}
	/**
	* ```plain
	* 获取 Monitor 所属的运行域
	* ```
	*/
	get domain() {
		return _classPrivateFieldGet2(_domain2, this);
	}
	/**
	* ```plain
	* 指定 Monitor 可以监听的运行域
	* 默认监听封送到的所有运行域
	* ```
	*
	* @param  {...Domain} domains
	* @returns {this}
	*/
	allow(...domains) {
		_assertOperator2.call(Monitor, this);
		if (this.isStarted) throw new Error("Monitor 在启动期间不能修改");
		if (!domains.length) throw new TypeError("运行域至少要有一个");
		for (const domain of domains) {
			if (!(domain instanceof Domain)) throw new TypeError("无效的运行域");
			if (domain === _classPrivateFieldGet2(_domain2, this)) throw new TypeError("Monitor 不能监听自己");
		}
		if (_classPrivateFieldGet2(_allowDomains, this)) for (const domain of domains) _classPrivateFieldGet2(_allowDomains, this).add(domain);
		else if (_classPrivateFieldGet2(_disallowDomains, this)) for (const domain of domains) _classPrivateFieldGet2(_disallowDomains, this).delete(domain);
		else _classPrivateFieldSet2(_allowDomains, this, new Set(domains));
		return this;
	}
	/**
	* ```plain
	* 指定 Monitor 不可监听的运行域
	* 默认监听封送到的所有运行域
	* ```
	*
	* @param  {...Domain} domains
	* @returns {this}
	*/
	disallow(...domains) {
		_assertOperator2.call(Monitor, this);
		if (this.isStarted) throw new Error("Monitor 在启动期间不能修改");
		if (!domains.length) throw new TypeError("运行域至少要有一个");
		for (const domain of domains) if (!(domain instanceof Domain)) throw new TypeError("无效的运行域");
		if (_classPrivateFieldGet2(_disallowDomains, this)) for (const domain of domains) _classPrivateFieldGet2(_disallowDomains, this).add(domain);
		else if (_classPrivateFieldGet2(_allowDomains, this)) for (const domain of domains) _classPrivateFieldGet2(_allowDomains, this).delete(domain);
		else _classPrivateFieldSet2(_disallowDomains, this, new Set(domains));
		return this;
	}
	/**
	* ```plain
	* 指定 Monitor 监听的访问动作
	* ```
	*
	* @param  {...number} action
	* @returns {this}
	*/
	action(...action) {
		_assertOperator2.call(Monitor, this);
		if (this.isStarted) throw new Error("Monitor 在启动期间不能修改");
		if (action.length == 0 || !action.every(AccessAction.isAccessAction)) throw new TypeError("无效的访问动作");
		for (const item of action) _classPrivateFieldGet2(_actions, this).add(item);
		return this;
	}
	/**
	*
	* @typedef {"target" | "thisArg" | "arguments"
	*     | "newTarget" | "property" | "descriptor"
	*     | "receiver" | "prototype" | "value"
	* } PropertyKey
	*
	* @typedef {{
	*     domain: Domain,
	*     action: number,
	* }} Access
	*
	* @typedef {{
	*     target: Object,
	*     thisArg?: Object,
	*     arguments?: Array<any>,
	*     newTarget?: Function,
	*     property?: string | symbol,
	*     descriptor?: {
	*         value?: any,
	*         writable?: boolean,
	*         get?: () => any,
	*         set?: (value: any) => void,
	*         enumerable?: boolean,
	*         configurable?: boolean,
	*     },
	*     receiver?: Object,
	*     prototype?: Object,
	*     value?: any,
	* }} Nameds
	*
	* @typedef {{
	*     preventDefault: () => void,
	*     stopPropagation: () => void,
	*     overrideParameter: (name: PropertyKey, value: any) => void,
	*     setReturnValue: (value: any) => void,
	*     throwDenied: (message?: string) => never,
	* }} Control
	*
	*/
	/**
	* ```plain
	* 指定 Monitor 监听的命名参数
	*
	* 命名参数可能如下:
	* target: 监听的对象，访问动作：所有
	* thisArg: 调用的this对象，访问动作：CALL
	* arguments: 调用的参数，访问动作：CALL, NEW
	* newTarget: 构造的new.target，访问动作：NEW
	* property: 访问的属性，访问动作：DEFINE, DELETE, DESCRIBE, EXISTS, READ, WRITE
	* descriptor: 定义的属性描述符，访问动作：DEFINE
	* receiver: 设置或读取的this对象，访问动作：READ, WRITE
	* prototype: 定义的原型，访问动作：META
	* value: 设置的新值，访问动作：WRITE
	* ```
	*
	* @param {PropertyKey} name 命名参数名称
	* @param  {...any} values 命名参数可能的值
	* @returns {this}
	*/
	require(name, ...values) {
		_assertOperator2.call(Monitor, this);
		if (this.isStarted) throw new Error("Monitor 在启动期间不能修改");
		if (typeof name != "string") throw new TypeError("无效的检查名称");
		if (!values.length) return this;
		let info = _classPrivateFieldGet2(_checkInfo, this)[name];
		if (!info) info = _classPrivateFieldGet2(_checkInfo, this)[name] = /* @__PURE__ */ new Set();
		for (const value of values) info.add(value);
		return this;
	}
	/**
	* ```plain
	* 指定 Monitor 监听的过滤器
	*
	* 回调参数 nameds 是一个对象，包含了 Monitor 监听的命名参数
	* ```
	*
	* @param {(access: Access, nameds: Nameds) => boolean} filter 要指定的过滤器
	* @returns {this}
	*/
	filter(filter) {
		_assertOperator2.call(Monitor, this);
		if (this.isStarted) throw new Error("Monitor 在启动期间不能修改");
		if (typeof filter != "function") throw new TypeError("无效的过滤器");
		_classPrivateFieldSet2(_filter, this, filter);
		return this;
	}
	/**
	* ```plain
	* 指定 Monitor 监听的回调函数
	*
	* 回调参数 nameds 是一个对象，包含了 Monitor 监听的命名参数
	* 回调参数 control 是一个对象，提供本次监听的控制函数
	* control.preventDefault(value) 阻止默认的行为，并将设定的返回值作为本次代理访问的返回值
	* control.stopPropagation() 阻断后续的监听器，但不会阻止默认行为
	* control.overrideParameter(name, value) 覆盖本次监听的命名参数
	* control.setReturnValue(value) 设置本次代理访问的返回值，可以覆盖之前监听器设置的返回值
	* ```
	*
	* @param {(access: Access, nameds: Nameds, control: Control) => void} handler
	* @returns {this}
	*/
	then(handler) {
		_assertOperator2.call(Monitor, this);
		if (this.isStarted) throw new Error("Monitor 在启动期间不能修改");
		if (typeof handler != "function") throw new TypeError("无效的回调");
		_classPrivateFieldSet2(_handler, this, handler);
		return this;
	}
	/**
	* ```plain
	* 判断 Monitor 是否已经启动
	* ```
	*
	* @type {boolean}
	*/
	get isStarted() {
		return _monitorSet._.has(this);
	}
	/**
	* ```plain
	* 启动 Monitor
	* ```
	*/
	start() {
		_assertOperator2.call(Monitor, this);
		if (this.isStarted) throw new Error("Monitor 已经启动");
		if (typeof _classPrivateFieldGet2(_handler, this) != "function") throw new Error("Monitor 未指定回调函数");
		_monitorSet._.add(this);
		DomainMonitors.installMonitor(this);
	}
	/**
	* ```plain
	* 停止 Monitor
	* ```
	*/
	stop() {
		_assertOperator2.call(Monitor, this);
		if (!this.isStarted) throw new Error("Monitor 还未启动");
		DomainMonitors.uninstallMonitor(this);
		_monitorSet._.delete(this);
	}
	/**
	* @param {Symbol} signal
	* @param  {...any} args
	*/
	static [SandboxExposer2](signal, ...args) {
		switch (signal) {
			case SandboxSignal_DiapatchMonitor: return _handle.call(Monitor, ...args);
			case SandboxSignal_ListMonitor: return _monitorSet._;
			case SandboxSignal_ExposeInfo: return _exposeInfo.call(Monitor, ...args);
		}
	}
};
_Monitor = Monitor;
function _assertOperator2(thiz) {
	if (_classPrivateFieldGet2(_domain2, thiz) !== Domain.current) throw new Error("当前不是 Monitor 所属的运行域");
}
function _exposeInfo(thiz) {
	return [
		_classPrivateFieldGet2(_actions, thiz),
		_classPrivateFieldGet2(_allowDomains, thiz),
		_classPrivateFieldGet2(_disallowDomains, thiz),
		_classPrivateFieldGet2(_checkInfo, thiz)["target"]
	];
}
function _check(nameds, checkInfo) {
	for (const [key, value] of Object.entries(nameds)) if (key in checkInfo) {
		if (!checkInfo[key].has(value)) return false;
	}
	return true;
}
function _handle(thiz, access, nameds, control) {
	if (!_check.call(_Monitor, nameds, _classPrivateFieldGet2(_checkInfo, thiz))) return;
	const filter = _classPrivateFieldGet2(_filter, thiz);
	if (typeof filter === "function" && !filter(access, nameds)) return;
	if (typeof _classPrivateFieldGet2(_handler, thiz) !== "function") throw new TypeError("Monitor 未指定回调函数");
	_classPrivateFieldGet2(_handler, thiz).call(thiz, access, nameds, control);
}
var _monitorSet = { _: /* @__PURE__ */ new Set() };
/**
* ```plain
* 提供运行域之间的对象封送
* ```
*/
var Marshal = class Marshal {
	constructor() {
		throw new TypeError("Marshal 类无法被构造");
	}
	/**
	* ```plain
	* 判断某个对象是否指定了封送规则
	* ```
	*
	* @param {Object} obj
	* @returns {boolean}
	*/
	static hasRule(obj) {
		return _marshalRules._.has(obj);
	}
	/**
	* ```plain
	* 指定某个对象的封送规则
	* ```
	*
	* @param {Object} obj
	* @param {Rule} rule
	*/
	static setRule(obj, rule) {
		if (_marshalledProxies._.has(obj)) throw new ReferenceError("无法为封送对象设置封送规则");
		const ref = _ensureRuleRef.call(Marshal, obj);
		if (ref.rule) throw new ReferenceError("对象的封送规则已经被设置");
		ref.rule = rule;
	}
	/**
	* ```plain
	* 判断某个对象是否是其他运行域被封送的对象
	* ```
	*
	* @param {Object} obj
	* @returns {boolean}
	*/
	static isMarshalled(obj) {
		return _marshalledProxies._.has(obj);
	}
	/**
	* ```plain
	* 获取封送对象的源运行域
	* ```
	*
	* @param {Object} obj
	* @returns {Domain?}
	*/
	static getMarshalledDomain(obj) {
		if (!_marshalledProxies._.has(obj)) return null;
		const [domain] = _revertProxy.call(Marshal, obj);
		return domain;
	}
	/**
	* ```plain
	* 对于封送或未封送的函数执行转字符串操作
	* ```
	*
	* @param {Function} func
	*/
	static decompileFunction(func) {
		if (typeof func !== "function") throw new TypeError("无效的函数对象");
		if (_marshalledProxies._.has(func)) [, func] = _revertProxy.call(Marshal, func);
		const refs = Sandbox[SandboxExposer2](SandboxSignal_TryFunctionRefs, func);
		if (refs) return refs;
		return Function.prototype.toString.call(func);
	}
	/**
	* ```plain
	* 判断给定的参数列表和函数体字符串是否可以构造一个合法的函数
	* ```
	*
	* @typedef {"async"|"generator"|"agenerator"|"any"|null} FunctionType
	*
	* @param {string|string[]} paramList
	* @param {string} funcBody
	* @param {FunctionType} [type = null]
	*/
	static canCreateFunction(paramList, funcBody, type = null) {
		if (Array.isArray(paramList)) paramList = paramList.join(",");
		if (type == "any") return [
			"async",
			"generator",
			"agenerator",
			null
		].some((t) => Marshal.canCreateFunction(t, paramList, funcBody));
		try {
			switch (type) {
				default:
					new Function(paramList, funcBody);
					break;
				case "generator":
					new GeneratorFunction(paramList, funcBody);
					break;
				case "async":
					new AsyncFunction(paramList, funcBody);
					break;
				case "agenerator": new AsyncGeneratorFunction(paramList, funcBody);
			}
		} catch (e) {
			return false;
		}
		return true;
	}
	/**
	* @param {Symbol} signal
	* @param {...any} args
	*/
	static [SandboxExposer2](signal, ...args) {
		switch (signal) {
			case SandboxSignal_Marshal: return _marshal.call(Marshal, ...args);
			case SandboxSignal_MarshalArray: return _marshalArray.call(Marshal, ...args);
			case SandboxSignal_UnpackProxy: return _revertProxy.call(Marshal, ...args);
			case SandboxSignal_TrapDomain: return _trapDomain.call(Marshal, ...args);
		}
	}
};
_Marshal = Marshal;
function _shouldMarshal(obj) {
	if (obj === _Marshal || obj === Rule || obj === AccessAction || obj === Domain || obj === Sandbox || obj instanceof Domain) return false;
	return true;
}
function _strictMarshal(obj) {
	return obj instanceof Sandbox || obj instanceof Rule || obj instanceof Monitor;
}
function _revertProxy(proxy) {
	return [proxy[_sourceDomain._], proxy[_revertTarget._]];
}
function _cacheProxy(obj, domain) {
	return domain[SandboxExposer](SandboxSignal_GetMarshalledProxy, obj);
}
function _ensureRuleRef(obj) {
	let rule = _marshalRules._.get(obj);
	if (!rule) _marshalRules._.set(obj, rule = { rule: null });
	return rule;
}
function _trapDomain(domain, action) {
	const prevDomain = Domain.current;
	if (prevDomain === domain) return console.warn("trapDomain 处于相同 domain"), action();
	Domain[SandboxExposer2](SandboxSignal_EnterDomain, domain);
	try {
		return action();
	} catch (e) {
		throw _marshal.call(_Marshal, e, prevDomain);
	} finally {
		Domain[SandboxExposer2](SandboxSignal_ExitDomain);
	}
}
function _marshalArray(array, targetDomain) {
	if (isPrimitive(array)) return array;
	const newArray = new (targetDomain[SandboxExposer](SandboxSignal_GetWindow)).Array(array.length);
	for (let i = 0; i < newArray.length; i++) newArray[i] = _marshal.call(_Marshal, array[i], targetDomain);
	return newArray;
}
function _marshalObject(object, targetDomain) {
	if (isPrimitive(object)) return object;
	const newObject = new (targetDomain[SandboxExposer](SandboxSignal_GetWindow)).Object();
	for (const key of Reflect.ownKeys(object)) newObject[key] = _marshal.call(_Marshal, object[key], targetDomain);
	return newObject;
}
function _clonePureObject(src) {
	let cloned;
	if (typeof src === "function") {
		const descriptor = Reflect.getOwnPropertyDescriptor(src, "prototype");
		if (descriptor && descriptor.value && !descriptor.enumerable && !descriptor.configurable) cloned = function() {};
		else cloned = () => {};
	} else if (Array.isArray(src)) cloned = [];
	else cloned = {};
	Reflect.setPrototypeOf(cloned, null);
	return cloned;
}
function _marshal(obj, targetDomain) {
	if (isPrimitive(obj)) return obj;
	let [sourceDomain, target] = _marshalledProxies._.has(obj) ? _revertProxy.call(_Marshal, obj) : [Domain.current, obj];
	if (sourceDomain === targetDomain) return target;
	if (_strictMarshal.call(_Marshal, target) || sourceDomain.isUnsafe(target)) throw new TypeError("对象无法封送");
	if (!_shouldMarshal.call(_Marshal, target)) return target;
	const mapped = Globals.mapTo(target, sourceDomain, targetDomain);
	if (mapped != null) return mapped;
	if (sourceDomain.isError(target)) {
		const errorCtor = target.constructor;
		const mappedCtor = Globals.mapTo(errorCtor, sourceDomain, targetDomain);
		if (mappedCtor) {
			const newError = new mappedCtor();
			const silentAccess = (o, p, d) => {
				try {
					if (typeof p == "function") return p(o);
					else return o[p];
				} catch (e) {
					return d;
				}
			};
			const pinValue = (o, p, v) => {
				Reflect.defineProperty(o, p, {
					get: () => v,
					set: () => {},
					configurable: false
				});
			};
			const name = String(silentAccess(target, "name", "#无法获取错误名#"));
			const message = String(silentAccess(target, "message", "#无法获取错误消息#"));
			const stack = String(silentAccess(target, "stack", "#无法获取调用栈#"));
			const string = silentAccess(target, String, "#无法获取错误信息#");
			pinValue(newError, "name", name);
			pinValue(newError, "message", message);
			pinValue(newError, "stack", stack);
			pinValue(newError, "toString", () => string);
			const errorReporter = ErrorManager.getErrorReporter(target);
			ErrorManager.setErrorReporter(newError, errorReporter || new ErrorReporter(target));
			return newError;
		}
	}
	const ruleRef = _ensureRuleRef.call(_Marshal, target);
	const rule = ruleRef.rule;
	if (rule && !rule.canMarshalTo(targetDomain)) throw new TypeError("无法将对象封送到目标运行域");
	const cached = _cacheProxy.call(_Marshal, target, targetDomain);
	if (cached) return cached;
	const pure = _clonePureObject.call(_Marshal, target);
	const proxy = new Proxy(pure, {
		$target: target,
		$sourceDomain: sourceDomain,
		$targetDomain: targetDomain,
		apply(_, thisArg, argArray) {
			const defaultApply = () => {
				const marshalledThis = _marshal.call(_Marshal, thisArg, sourceDomain);
				const marshalledArgs = _marshalArray.call(_Marshal, argArray, sourceDomain);
				return _trapDomain.call(_Marshal, sourceDomain, () => {
					const rule = ruleRef.rule;
					if (rule && !rule.canAccess(AccessAction.CALL, target, marshalledThis, marshalledArgs)) throw new ReferenceError("封送对象的源运行域禁止了此项操作");
					const args = [
						target,
						marshalledThis,
						marshalledArgs
					];
					const dispatched = DomainMonitors.dispatch(sourceDomain, targetDomain, AccessAction.CALL, args);
					if (dispatched.preventDefault) return _marshal.call(_Marshal, dispatched.returnValue, targetDomain);
					const result = Reflect.apply(...args);
					return _marshal.call(_Marshal, result, targetDomain);
				});
			};
			if (Domain.current !== targetDomain) return _trapDomain.call(_Marshal, targetDomain, defaultApply);
			return defaultApply();
		},
		construct(_, argArray, newTarget) {
			const marshalledArgs = _marshalArray.call(_Marshal, argArray, sourceDomain);
			const marshalledNewTarget = _marshal.call(_Marshal, newTarget, sourceDomain);
			return _trapDomain.call(_Marshal, sourceDomain, () => {
				const rule = ruleRef.rule;
				if (rule && !rule.canAccess(AccessAction.NEW, target, argArray, newTarget)) throw new ReferenceError("封送对象的源运行域禁止了此项操作");
				const args = [
					target,
					marshalledArgs,
					marshalledNewTarget
				];
				const dispatched = DomainMonitors.dispatch(sourceDomain, targetDomain, AccessAction.NEW, args);
				if (dispatched.preventDefault) return _marshal.call(_Marshal, dispatched.returnValue, targetDomain);
				const result = Reflect.construct(...args);
				return _marshal.call(_Marshal, result, targetDomain);
			});
		},
		defineProperty(_, property, attributes) {
			const isSourceDomain = sourceDomain === Domain.current;
			if (!isSourceDomain) {
				let getter = attributes.get;
				let setter = attributes.set;
				if (typeof getter == "function") getter = _marshal.call(_Marshal, getter, sourceDomain);
				if (typeof setter == "function") setter = _marshal.call(_Marshal, setter, sourceDomain);
				const descriptor = new (sourceDomain[SandboxExposer](SandboxSignal_GetWindow)).Object();
				if ("value" in attributes) descriptor.value = _marshal.call(_Marshal, attributes.value, sourceDomain);
				if ("get" in attributes) descriptor.get = getter;
				if ("set" in attributes) descriptor.set = setter;
				if ("writable" in attributes) descriptor.writable = !!attributes.writable;
				if ("enumerable" in attributes) descriptor.enumerable = !!attributes.enumerable;
				if ("configurable" in attributes) descriptor.configurable = !!attributes.configurable;
				attributes = descriptor;
			}
			const domainTrapAction = () => {
				const rule = ruleRef.rule;
				if (rule && !rule.canAccess(AccessAction.DEFINE, target, property, attributes)) throw new ReferenceError("封送对象的源运行域禁止了此项操作");
				const args = [
					target,
					property,
					attributes
				];
				const dispatched = DomainMonitors.dispatch(sourceDomain, targetDomain, AccessAction.DEFINE, args);
				if (dispatched.preventDefault) return !!dispatched.returnValue;
				const success = Reflect.defineProperty(...args);
				if (success && target === args[0]) {
					attributes = Reflect.getOwnPropertyDescriptor(...args);
					if (!attributes.configurable) Reflect.defineProperty(pure, args[1], attributes);
				}
				return success;
			};
			return isSourceDomain ? domainTrapAction() : _trapDomain.call(_Marshal, sourceDomain, domainTrapAction);
		},
		deleteProperty(_, p) {
			return _trapDomain.call(_Marshal, sourceDomain, () => {
				const rule = ruleRef.rule;
				if (rule && !rule.canAccess(AccessAction.DELETE, target, p)) throw new ReferenceError("封送对象的源运行域禁止了此项操作");
				const args = [target, p];
				const dispatched = DomainMonitors.dispatch(sourceDomain, targetDomain, AccessAction.DELETE, args);
				if (dispatched.preventDefault) return !!dispatched.returnValue;
				return Reflect.deleteProperty(...args);
			});
		},
		get(_, p, receiver) {
			switch (p) {
				case _revertTarget._: return target;
				case _sourceDomain._: return sourceDomain;
			}
			const marshalledReceiver = _marshal.call(_Marshal, receiver, sourceDomain);
			return _trapDomain.call(_Marshal, sourceDomain, () => {
				const rule = ruleRef.rule;
				if (rule && !rule.canAccess(AccessAction.READ, target, p, marshalledReceiver)) throw new ReferenceError("封送对象的源运行域禁止了此项操作");
				const args = [
					target,
					p,
					marshalledReceiver
				];
				const dispatched = DomainMonitors.dispatch(sourceDomain, targetDomain, AccessAction.READ, args);
				if (dispatched.preventDefault) return _marshal.call(_Marshal, dispatched.returnValue, targetDomain);
				const result = Reflect.get(...args);
				return _marshal.call(_Marshal, result, targetDomain);
			});
		},
		getOwnPropertyDescriptor(_, p) {
			const isSourceDomain = Domain.current === sourceDomain;
			const domainTrapAction = () => {
				const rule = ruleRef.rule;
				if (rule && !rule.canAccess(AccessAction.DESCRIBE, target, p)) throw new ReferenceError("封送对象的源运行域禁止了此项操作");
				const args = [target, p];
				const dispatched = DomainMonitors.dispatch(sourceDomain, targetDomain, AccessAction.DESCRIBE, args);
				if (dispatched.preventDefault) return dispatched.returnValue;
				return Reflect.getOwnPropertyDescriptor(...args);
			};
			if (isSourceDomain) return domainTrapAction();
			return _trapDomain.call(_Marshal, sourceDomain, () => {
				const descriptor = domainTrapAction();
				return _marshalObject.call(_Marshal, descriptor, targetDomain);
			});
		},
		getPrototypeOf(_) {
			return _trapDomain.call(_Marshal, sourceDomain, () => {
				const rule = ruleRef.rule;
				if (rule && !rule.canAccess(AccessAction.TRACE, target)) throw new ReferenceError("封送对象的源运行域禁止了此项操作");
				const args = [target];
				const dispatched = DomainMonitors.dispatch(sourceDomain, targetDomain, AccessAction.TRACE, args);
				if (dispatched.preventDefault) return _marshal.call(_Marshal, dispatched.returnValue, targetDomain);
				const result = Reflect.getPrototypeOf(...args);
				const marshalledResult = _marshal.call(_Marshal, result, targetDomain);
				if (_marshalledProxies._.has(marshalledResult)) return null;
				return marshalledResult;
			});
		},
		has(_, p) {
			const isSourceDomain = Domain.current === sourceDomain;
			const domainTrapAction = () => {
				const rule = ruleRef.rule;
				if (rule && !rule.canAccess(AccessAction.EXISTS, target, p)) throw new ReferenceError("封送对象的源运行域禁止了此项操作");
				const args = [target, p];
				const dispatched = DomainMonitors.dispatch(sourceDomain, targetDomain, AccessAction.EXISTS, args);
				if (dispatched.preventDefault) return !!dispatched.returnValue;
				return Reflect.has(...args);
			};
			if (isSourceDomain) return domainTrapAction();
			return _trapDomain.call(_Marshal, sourceDomain, domainTrapAction);
		},
		isExtensible(_) {
			return Reflect.isExtensible(target);
		},
		ownKeys(_) {
			return _trapDomain.call(_Marshal, sourceDomain, () => {
				const rule = ruleRef.rule;
				if (rule && !rule.canAccess(AccessAction.LIST, target)) throw new ReferenceError("封送对象的源运行域禁止了此项操作");
				const args = [target];
				const dispatched = DomainMonitors.dispatch(sourceDomain, targetDomain, AccessAction.LIST, args);
				/** @type {Array} */
				let keys;
				if (dispatched.preventDefault) {
					if (!Array.isArray(dispatched.returnValue)) throw new TypeError("`Reflect.ownKeys` 必须返回一个数组");
					keys = dispatched.returnValue;
				} else keys = Reflect.ownKeys(...args);
				return _marshalArray.call(_Marshal, keys, targetDomain);
			});
		},
		preventExtensions(_) {
			return _trapDomain.call(_Marshal, sourceDomain, () => {
				const rule = ruleRef.rule;
				if (rule && !rule.canAccess(AccessAction.SEAL, target)) throw new ReferenceError("封送对象的源运行域禁止了此项操作");
				const args = [target];
				const dispatched = DomainMonitors.dispatch(sourceDomain, targetDomain, AccessAction.SEAL, args);
				if (dispatched.preventDefault) return !!dispatched.returnValue;
				const success = Reflect.preventExtensions(...args);
				if (success && target === args[0]) {
					Reflect.ownKeys(target).forEach((key) => {
						pure[key] = void 0;
					});
					Reflect.preventExtensions(pure);
				}
				return success;
			});
		},
		set(_, p, newValue, receiver) {
			const marshalledNewValue = _marshal.call(_Marshal, newValue, sourceDomain);
			const marshalledReceiver = _marshal.call(_Marshal, receiver, sourceDomain);
			return _trapDomain.call(_Marshal, sourceDomain, () => {
				const rule = ruleRef.rule;
				if (rule && !rule.canAccess(AccessAction.WRITE, target, p, marshalledNewValue, marshalledReceiver)) throw new ReferenceError("封送对象的源运行域禁止了此项操作");
				const args = [
					target,
					p,
					marshalledNewValue,
					marshalledReceiver
				];
				const dispatched = DomainMonitors.dispatch(sourceDomain, targetDomain, AccessAction.WRITE, args);
				if (dispatched.preventDefault) return !!dispatched.returnValue;
				return Reflect.set(...args);
			});
		},
		setPrototypeOf(_, v) {
			const marshalledV = _marshal.call(_Marshal, v, sourceDomain);
			if (_marshalledProxies._.has(marshalledV)) return false;
			return _trapDomain.call(_Marshal, sourceDomain, () => {
				const rule = ruleRef.rule;
				if (rule && !rule.canAccess(AccessAction.META, target, marshalledV)) throw new ReferenceError("封送对象的源运行域禁止了此项操作");
				const args = [target, marshalledV];
				const dispatched = DomainMonitors.dispatch(sourceDomain, targetDomain, AccessAction.META, args);
				if (dispatched.preventDefault) return !!dispatched.returnValue;
				return Reflect.setPrototypeOf(...args);
			});
		}
	});
	_marshalledProxies._.add(proxy);
	targetDomain[SandboxExposer](SandboxSignal_SetMarshalledProxy, target, proxy);
	return proxy;
}
var _revertTarget = { _: Symbol("Marshal.revertTarget") };
var _sourceDomain = { _: Symbol("Marshal.sourceDomain") };
var _marshalRules = { _: /* @__PURE__ */ new WeakMap() };
var _marshalledProxies = { _: /* @__PURE__ */ new WeakSet() };
var _domainName = /* @__PURE__ */ new WeakMap();
var _domainObject = /* @__PURE__ */ new WeakMap();
var _domainError = /* @__PURE__ */ new WeakMap();
var _domainPromise = /* @__PURE__ */ new WeakMap();
var _domainIFrame = /* @__PURE__ */ new WeakMap();
var _domainNavigator = /* @__PURE__ */ new WeakMap();
var _domainServiceWorker = /* @__PURE__ */ new WeakMap();
var _domainLocation = /* @__PURE__ */ new WeakMap();
var _domainOpen = /* @__PURE__ */ new WeakMap();
var _domainClose = /* @__PURE__ */ new WeakMap();
var _domainWorker = /* @__PURE__ */ new WeakMap();
var _domainCSS = /* @__PURE__ */ new WeakMap();
var _domainSharedWorker = /* @__PURE__ */ new WeakMap();
var _domainRoot = /* @__PURE__ */ new WeakMap();
var _marshalledCached = /* @__PURE__ */ new WeakMap();
/**
* ```plain
* 运行域对象
*
* 提供运行域的创建以及周期管理
* ```
*/
var Domain = class Domain {
	/**
	* ```plain
	* 创建运行域
	*
	* 一般不直接使用，
	* 请考虑使用直接创建沙盒
	* ```
	*/
	constructor() {
		_classPrivateFieldInitSpec(this, _domainName, "top");
		_classPrivateFieldInitSpec(this, _domainObject, void 0);
		_classPrivateFieldInitSpec(this, _domainError, void 0);
		_classPrivateFieldInitSpec(this, _domainPromise, void 0);
		_classPrivateFieldInitSpec(this, _domainIFrame, void 0);
		_classPrivateFieldInitSpec(this, _domainNavigator, void 0);
		_classPrivateFieldInitSpec(this, _domainServiceWorker, void 0);
		_classPrivateFieldInitSpec(this, _domainLocation, void 0);
		_classPrivateFieldInitSpec(this, _domainOpen, void 0);
		_classPrivateFieldInitSpec(this, _domainClose, void 0);
		_classPrivateFieldInitSpec(this, _domainWorker, void 0);
		_classPrivateFieldInitSpec(this, _domainCSS, void 0);
		_classPrivateFieldInitSpec(this, _domainSharedWorker, void 0);
		_classPrivateFieldInitSpec(this, _domainRoot, void 0);
		_classPrivateFieldInitSpec(this, _marshalledCached, /* @__PURE__ */ new WeakMap());
		let global = window.replacedGlobal || window;
		if (_currentDomain._) {
			if (!window.createRealms) throw new ReferenceError("Sandbox 载入时处于不安全运行域");
			global = createRealms();
			_classPrivateFieldSet2(_domainName, this, Math.random().toString(36).slice(2));
		} else NativeWrapper.initTopDomain(global);
		_classPrivateFieldSet2(_domainRoot, this, global);
		_classPrivateFieldSet2(_domainObject, this, global.Object);
		_classPrivateFieldSet2(_domainError, this, global.Error);
		_classPrivateFieldSet2(_domainPromise, this, global.Promise);
		_classPrivateFieldSet2(_domainIFrame, this, global.HTMLIFrameElement);
		_classPrivateFieldSet2(_domainNavigator, this, global.navigator);
		_classPrivateFieldSet2(_domainServiceWorker, this, global.navigator.serviceWorker);
		_classPrivateFieldSet2(_domainLocation, this, global.location);
		_classPrivateFieldSet2(_domainOpen, this, global.open);
		_classPrivateFieldSet2(_domainClose, this, global.close);
		_classPrivateFieldSet2(_domainWorker, this, global.Worker);
		_classPrivateFieldSet2(_domainCSS, this, global.CSS);
		_classPrivateFieldSet2(_domainSharedWorker, this, global.SharedWorker);
		NativeWrapper.wrapInDomains(global);
		Globals.ensureDomainGlobals(this);
		DomainMonitors.handleNewDomain(this);
		_domainLinks._.push(new WeakRef(this));
		sealObjectTree(this);
	}
	/**
	* ```plain
	* 检查对象是否来自于当前的运行域
	* ```
	*
	* @param {Object?} obj
	* @returns {boolean}
	*/
	isFrom(obj) {
		if (Marshal.isMarshalled(obj)) {
			const [domain] = Marshal[SandboxExposer2](SandboxSignal_UnpackProxy, obj);
			return domain === this;
		}
		return _hasInstance._.call(_classPrivateFieldGet2(_domainObject, this), obj);
	}
	/**
	* ```plain
	* 检查对象是否来自于当前的运行域的Promise
	* ```
	*
	* @param {Promise?} promise
	* @returns {boolean}
	*/
	isPromise(promise) {
		if (Marshal.isMarshalled(promise)) [, promise] = Marshal[SandboxExposer2](SandboxSignal_UnpackProxy, promise);
		return _hasInstance._.call(_classPrivateFieldGet2(_domainPromise, this), promise);
	}
	/**
	* ```plain
	* 检查对象是否来自于当前的运行域的Error
	* ```
	*
	* @param {Error?} error
	* @returns {boolean}
	*/
	isError(error) {
		if (Marshal.isMarshalled(error)) [, error] = Marshal[SandboxExposer2](SandboxSignal_UnpackProxy, error);
		return _hasInstance._.call(_classPrivateFieldGet2(_domainError, this), error);
	}
	/**
	* ```plain
	* 检查对象是否来自于当前的运行域的危险对象
	* ```
	*
	* @param {Object?} obj
	* @returns {boolean}
	*/
	isUnsafe(obj) {
		if (Marshal.isMarshalled(obj)) [, obj] = Marshal[SandboxExposer2](SandboxSignal_UnpackProxy, obj);
		if (obj === _classPrivateFieldGet2(_domainRoot, this)) return true;
		if (_hasInstance._.call(_classPrivateFieldGet2(_domainIFrame, this), obj)) return true;
		if (obj === _classPrivateFieldGet2(_domainNavigator, this)) return true;
		if (obj === _classPrivateFieldGet2(_domainServiceWorker, this)) return true;
		if (obj === _classPrivateFieldGet2(_domainLocation, this)) return true;
		if (obj === _classPrivateFieldGet2(_domainOpen, this)) return true;
		if (obj === _classPrivateFieldGet2(_domainClose, this)) return true;
		if (_hasInstance._.call(_classPrivateFieldGet2(_domainWorker, this), obj)) return true;
		if (obj === _classPrivateFieldGet2(_domainCSS, this)) return true;
		if (_hasInstance._.call(_classPrivateFieldGet2(_domainSharedWorker, this), obj)) return true;
		return false;
	}
	toString() {
		return `[Domain ${_classPrivateFieldGet2(_domainName, this)}]`;
	}
	/**
	* ```plain
	* 检查对象是否是Promise对象
	* ```
	*
	* @param {Error?} error
	* @returns {boolean}
	*/
	static isError(error) {
		if (error instanceof Error) return true;
		if (!Marshal.isMarshalled(error)) return Domain.current.isError(error);
		const [domain, target] = Marshal[SandboxExposer2](SandboxSignal_UnpackProxy, error);
		return target instanceof Error || domain.isError(target);
	}
	/**
	* ```plain
	* 获取当前运行域
	* ```
	*
	* @type {Domain}
	*/
	static get current() {
		return _currentDomain._;
	}
	/**
	* ```plain
	* 获取调用链中上一个运行域
	* ```
	*
	* @type {Domain?}
	*/
	static get caller() {
		for (let i = _domainStack._.length; i >= 0; i--) {
			const domain = _domainStack._[i];
			if (domain !== _currentDomain._) return domain;
		}
		return null;
	}
	/**
	* ```plain
	* 获取顶级运行域
	* ```
	*
	* @type {Domain}
	*/
	static get topDomain() {
		return _topDomain._;
	}
	/**
	* ```plain
	* 检查当前的调用是否来自可信的运行域
	*
	* 如果检查顶级运行域，则要求没有进行任何其他运行域的陷入
	* 如果检查非顶级运行域，则要求只有顶级运行域与给定运行域的陷入
	* ```
	*
	* @param {Domain} domain
	*/
	static isBelievable(domain) {
		if (domain === _topDomain._) return !_domainStack._.length;
		return _domainStack._.concat([_currentDomain._]).every((d) => d === _topDomain._ || d === domain);
	}
	/**
	* @param {Symbol} signal
	* @param {...any} args
	*/
	[SandboxExposer](signal, ...args) {
		switch (signal) {
			case SandboxSignal_GetMarshalledProxy: return _classPrivateFieldGet2(_marshalledCached, this).get(...args);
			case SandboxSignal_SetMarshalledProxy:
				_classPrivateFieldGet2(_marshalledCached, this).set(...args);
				return;
			case SandboxSignal_GetWindow: return _classPrivateFieldGet2(_domainRoot, this);
			case SandboxSignal_GetPromise: return _classPrivateFieldGet2(_domainPromise, this);
		}
	}
	/**
	* @param {Symbol} signal
	* @param {...any} args
	*/
	static [SandboxExposer2](signal, ...args) {
		switch (signal) {
			case SandboxSignal_InitDomain:
				if (_currentDomain._) throw new TypeError("顶级运行域已经被初始化");
				_currentDomain._ = new Domain();
				_topDomain._ = _currentDomain._;
				return;
			case SandboxSignal_EnterDomain: return _enterDomain.call(Domain, ...args);
			case SandboxSignal_ExitDomain: return _exitDomain.call(Domain);
			case SandboxSignal_ListDomain: return _listDomain.call(Domain);
		}
	}
};
function _enterDomain(domain) {
	_domainStack._.push(_currentDomain._);
	_currentDomain._ = domain;
}
function _exitDomain() {
	if (_domainStack._.length < 1) throw new ReferenceError("无法弹出更多的运行域");
	_currentDomain._ = _domainStack._.pop();
}
function _listDomain() {
	const links = _domainLinks._;
	const list = [];
	for (let i = links.length - 1; i >= 0; i--) {
		const link = links[i].deref();
		if (!link) links.splice(i, 1);
		list.push(link);
	}
	return list;
}
var _hasInstance = { _: Object[Symbol.hasInstance] };
var _domainStack = { _: [] };
var _currentDomain = { _: void 0 };
var _topDomain = { _: void 0 };
var _domainLinks = { _: [] };
/**
* ```plain
* 将对象从源运行域封送到目标运行域
* ```
*
* @param {Domain} srcDomain
* @param {Domain} dstDomain
* @param {any} obj
* @returns
*/
function trapMarshal(srcDomain, dstDomain, obj) {
	if (srcDomain === dstDomain) return obj;
	if (Domain.current === srcDomain) return Marshal[SandboxExposer2](SandboxSignal_Marshal, obj, dstDomain);
	return Marshal[SandboxExposer2](SandboxSignal_TrapDomain, srcDomain, () => {
		return Marshal[SandboxExposer2](SandboxSignal_Marshal, obj, dstDomain);
	});
}
var _persistId = /* @__PURE__ */ new WeakMap();
var _proxyStorage = /* @__PURE__ */ new WeakMap();
var _scope = /* @__PURE__ */ new WeakMap();
var _scopeStack = /* @__PURE__ */ new WeakMap();
var _sourceDomain2 = /* @__PURE__ */ new WeakMap();
var _domain3 = /* @__PURE__ */ new WeakMap();
var _domainWindow = /* @__PURE__ */ new WeakMap();
var _domainDocument = /* @__PURE__ */ new WeakMap();
var _domainObject2 = /* @__PURE__ */ new WeakMap();
var _domainFunction = /* @__PURE__ */ new WeakMap();
var _freeAccess = /* @__PURE__ */ new WeakMap();
var _domAccess = /* @__PURE__ */ new WeakMap();
var _Sandbox_brand = /* @__PURE__ */ new WeakSet();
/**
* ```plain
* 向JavaScript提供类似于Python的exec的自带上下文的eval功能
* 同时自动排除原有作用域以沙盒方式来执行部分代码
* ```
*/
var Sandbox = class Sandbox {
	/**
	* ```plain
	* 创建一个新的沙盒
	*
	* 并指定沙盒使用的持久化ID
	* 当服务器需要使用`localStorage`时必须指定持久化ID来确保每次访问的持久化数据的一致性
	* ```
	*
	* @param {string} persistId
	*/
	constructor(persistId) {
		_classPrivateMethodInitSpec(this, _Sandbox_brand);
		_classPrivateFieldInitSpec(this, _persistId, void 0);
		_classPrivateFieldInitSpec(this, _proxyStorage, void 0);
		_classPrivateFieldInitSpec(this, _scope, void 0);
		_classPrivateFieldInitSpec(this, _scopeStack, []);
		_classPrivateFieldInitSpec(this, _sourceDomain2, void 0);
		_classPrivateFieldInitSpec(this, _domain3, void 0);
		_classPrivateFieldInitSpec(this, _domainWindow, void 0);
		_classPrivateFieldInitSpec(this, _domainDocument, void 0);
		_classPrivateFieldInitSpec(this, _domainObject2, void 0);
		_classPrivateFieldInitSpec(this, _domainFunction, void 0);
		_classPrivateFieldInitSpec(this, _freeAccess, false);
		_classPrivateFieldInitSpec(this, _domAccess, false);
		_classPrivateFieldSet2(_persistId, this, typeof persistId == "string" && persistId.length > 0 ? persistId : null);
		_classPrivateFieldSet2(_sourceDomain2, this, Domain.current);
		_classPrivateFieldSet2(_domain3, this, new Domain());
		_classPrivateFieldSet2(_domainWindow, this, _classPrivateFieldGet2(_domain3, this)[SandboxExposer](SandboxSignal_GetWindow));
		_classPrivateFieldSet2(_domainDocument, this, null);
		_classPrivateFieldSet2(_domainObject2, this, _classPrivateFieldGet2(_domainWindow, this).Object);
		_classPrivateFieldSet2(_domainFunction, this, _classPrivateFieldGet2(_domainWindow, this).Function);
		_domainMap._.set(_classPrivateFieldGet2(_domain3, this), this);
		_classPrivateFieldSet2(_proxyStorage, this, persistId ? _assertClassBrand(_Sandbox_brand, this, _createSandboxStorage).call(this) : null);
		_initDomainFunctions.call(Sandbox, this, _classPrivateFieldGet2(_domainWindow, this));
		_createScope.call(Sandbox, this);
	}
	/**
	* ```plain
	* 获取当前的scope
	* ```
	*
	* @type {Object}
	*/
	get scope() {
		_assertOperator3.call(Sandbox, this);
		return trapMarshal(_classPrivateFieldGet2(_domain3, this), Domain.current, _classPrivateFieldGet2(_scope, this));
	}
	/**
	* ```plain
	* 获取当前沙盒内的运行域
	* ```
	*
	* @type {Domain}
	*/
	get domain() {
		return _classPrivateFieldGet2(_domain3, this);
	}
	/**
	* ```plain
	* 获取当前沙盒内的document对象
	* ```
	*
	* @type {Document}
	*/
	get document() {
		_assertOperator3.call(Sandbox, this);
		return trapMarshal(_classPrivateFieldGet2(_domain3, this), Domain.current, _classPrivateFieldGet2(_domainDocument, this));
	}
	/**
	* ```plain
	* 设置当前沙盒内的document对象
	* ```
	*
	* @type {Document}
	*/
	set document(value) {
		_assertOperator3.call(Sandbox, this);
		_classPrivateFieldSet2(_domainDocument, this, Marshal[SandboxExposer2](SandboxSignal_Marshal, value, _classPrivateFieldGet2(_domain3, this)));
	}
	/**
	* ```plain
	* 当在当前scope中访问不到变量时，
	* 是否允许沙盒代码可以穿透到顶级域的全局变量域中
	* 去读取部分非内建的全局变量（仅读取）
	*
	* 此开关有风险，请谨慎使用
	* ```
	*
	* @type {boolean}
	*/
	get freeAccess() {
		_assertOperator3.call(Sandbox, this);
		return _classPrivateFieldGet2(_freeAccess, this);
	}
	/**
	* ```plain
	* 当在当前scope中访问不到变量时，
	* 是否允许沙盒代码可以穿透到顶级域的全局变量域中
	* 去读取部分非内建的全局变量（仅读取）
	*
	* 此开关有风险，请谨慎使用
	* ```
	*
	* @type {boolean}
	*/
	set freeAccess(value) {
		_assertOperator3.call(Sandbox, this);
		_classPrivateFieldSet2(_freeAccess, this, !!value);
	}
	/**
	* ```plain
	* 当在当前scope中访问不到变量时，
	* 是否允许沙盒代码可以穿透到顶级域的全局变量域中
	* 去读取DOM类型的构造函数（仅读取）
	* （包括Image、Audio等）
	*
	* 此开关有风险，请谨慎使用
	* ```
	*
	* @type {boolean}
	*/
	get domAccess() {
		_assertOperator3.call(Sandbox, this);
		return _classPrivateFieldGet2(_domAccess, this);
	}
	/**
	* ```plain
	* 当在当前scope中访问不到变量时，
	* 是否允许沙盒代码可以穿透到顶级域的全局变量域中
	* 去读取DOM类型的构造函数（仅读取）
	* （包括Image、Audio等）
	*
	* 此开关有风险，请谨慎使用
	* ```
	*
	* @type {boolean}
	*/
	set domAccess(value) {
		_assertOperator3.call(Sandbox, this);
		_classPrivateFieldSet2(_domAccess, this, !!value);
	}
	/**
	* ```plain
	* 向当前域注入内建对象
	*
	* 如果使用在使用了 `initBuiltins` 之后进行 `pushScope`，
	* 则将自动继承前面的内建对象，无需再次调用 `initBuiltins`
	* ```
	*/
	initBuiltins() {
		_assertOperator3.call(Sandbox, this);
		/**
		* ```plain
		* 如果要扩充沙盒的内建函数或类，请在此增加喵
		*
		* 沙盒中模拟window提供的全局变量全部在这里喵
		* ```
		*/
		const builtins = {
			Object: _classPrivateFieldGet2(_domainWindow, this).Object,
			Function: _classPrivateFieldGet2(_domainWindow, this).Function,
			Array: _classPrivateFieldGet2(_domainWindow, this).Array,
			Math: _classPrivateFieldGet2(_domainWindow, this).Math,
			Date: _classPrivateFieldGet2(_domainWindow, this).Date,
			String: _classPrivateFieldGet2(_domainWindow, this).String,
			Number: _classPrivateFieldGet2(_domainWindow, this).Number,
			Boolean: _classPrivateFieldGet2(_domainWindow, this).Boolean,
			RegExp: _classPrivateFieldGet2(_domainWindow, this).RegExp,
			Error: _classPrivateFieldGet2(_domainWindow, this).Error,
			TypeError: _classPrivateFieldGet2(_domainWindow, this).TypeError,
			RangeError: _classPrivateFieldGet2(_domainWindow, this).RangeError,
			SyntaxError: _classPrivateFieldGet2(_domainWindow, this).RangeError,
			EvalError: _classPrivateFieldGet2(_domainWindow, this).EvalError,
			ReferenceError: _classPrivateFieldGet2(_domainWindow, this).ReferenceError,
			Promise: _classPrivateFieldGet2(_domainWindow, this).Promise,
			Map: _classPrivateFieldGet2(_domainWindow, this).Map,
			Set: _classPrivateFieldGet2(_domainWindow, this).Set,
			WeakMap: _classPrivateFieldGet2(_domainWindow, this).WeakMap,
			WeakSet: _classPrivateFieldGet2(_domainWindow, this).WeakSet,
			WeakRef: _classPrivateFieldGet2(_domainWindow, this).WeakRef,
			Symbol: _classPrivateFieldGet2(_domainWindow, this).Symbol,
			Proxy: _classPrivateFieldGet2(_domainWindow, this).Proxy,
			Reflect: _classPrivateFieldGet2(_domainWindow, this).Reflect,
			BigInt: _classPrivateFieldGet2(_domainWindow, this).BigInt,
			JSON: _classPrivateFieldGet2(_domainWindow, this).JSON,
			setTimeout: _classPrivateFieldGet2(_domainWindow, this).setTimeout,
			clearTimeout: _classPrivateFieldGet2(_domainWindow, this).clearTimeout,
			setInterval: _classPrivateFieldGet2(_domainWindow, this).setInterval,
			clearInterval: _classPrivateFieldGet2(_domainWindow, this).clearInterval,
			setImmediate: _classPrivateFieldGet2(_domainWindow, this).setImmediate,
			clearImmediate: _classPrivateFieldGet2(_domainWindow, this).clearImmediate,
			requestAnimationFrame: _classPrivateFieldGet2(_domainWindow, this).requestAnimationFrame,
			cancelAnimationFrame: _classPrivateFieldGet2(_domainWindow, this).cancelAnimationFrame,
			requestIdleCallback: _classPrivateFieldGet2(_domainWindow, this).requestIdleCallback,
			cancelIdleCallback: _classPrivateFieldGet2(_domainWindow, this).cancelIdleCallback,
			queueMicrotask: _classPrivateFieldGet2(_domainWindow, this).queueMicrotask,
			MutationObserver: _classPrivateFieldGet2(_domainWindow, this).MutationObserver,
			alert: _classPrivateFieldGet2(_domainWindow, this).alert,
			confirm: _classPrivateFieldGet2(_domainWindow, this).confirm,
			console: _classPrivateFieldGet2(_domainWindow, this).console,
			parseInt: _classPrivateFieldGet2(_domainWindow, this).parseInt,
			parseFloat: _classPrivateFieldGet2(_domainWindow, this).parseFloat,
			isFinite: _classPrivateFieldGet2(_domainWindow, this).isFinite,
			isNaN: _classPrivateFieldGet2(_domainWindow, this).isNaN,
			ArrayBuffer: _classPrivateFieldGet2(_domainWindow, this).ArrayBuffer,
			performance: _classPrivateFieldGet2(_domainWindow, this).performance,
			localStorage: _assertClassBrand(_Sandbox_brand, this, _createSandboxStorageProxy).call(this),
			Domain
		};
		const patternBuiltins = [/^\w*?Event$/];
		const hardBuiltins = {
			NaN: NaN,
			Infinity: 1e400,
			undefined: void 0
		};
		const globalKeys = Reflect.ownKeys(_classPrivateFieldGet2(_domainWindow, this)).filter((key) => typeof key == "string");
		for (const key of globalKeys) for (const pattern of patternBuiltins) if (pattern.test(key)) {
			builtins[key] = _classPrivateFieldGet2(_domainWindow, this)[key];
			break;
		}
		Marshal[SandboxExposer2](SandboxSignal_TrapDomain, _classPrivateFieldGet2(_domain3, this), () => {
			for (const [k, v] of Object.entries(builtins)) {
				if (!v) delete builtins[k];
				if (typeof v == "function" && !("prototype" in v)) builtins[k] = v.bind(null);
			}
		});
		builtins.exports = void 0;
		builtins.define = void 0;
		Object.assign(_classPrivateFieldGet2(_scope, this), builtins);
		for (const [k, v] of Object.entries(hardBuiltins)) Reflect.defineProperty(_classPrivateFieldGet2(_scope, this), k, {
			value: v,
			writable: false,
			enumerable: false,
			configurable: false
		});
	}
	/**
	* ```plain
	* 基于当前的scope克隆一个新的scope
	* 然后将原本的scope压入栈中
	* ```
	*/
	pushScope() {
		_assertOperator3.call(Sandbox, this);
		_classPrivateFieldGet2(_scopeStack, this).push(_classPrivateFieldGet2(_scope, this));
		_createScope.call(Sandbox, this);
	}
	/**
	* ```plain
	* 丢弃当前的scope并从栈中弹出原本的scope
	* ```
	*/
	popScope() {
		_assertOperator3.call(Sandbox, this);
		if (!_classPrivateFieldGet2(_scopeStack, this)) throw new ReferenceError("没有更多的scope可以弹出");
		_classPrivateFieldSet2(_scope, this, _classPrivateFieldGet2(_scopeStack, this).pop());
	}
	/**
	* ```plain
	* 基于给定的代码与当前的scope来构造一个闭包函数
	*
	* 参数context指定临时上下文，类似与scope但是里面的变量优先级高于scope
	* 另外可以通过context.this属性来指定函数的this
	*
	* 请注意，当沙盒闭包函数构造后，scope将被闭包固定
	* 这意味着pushScope与popScope不会影响到构造好的函数
	* ```
	*
	* @param {string} code 沙盒闭包函数的代码
	* @param {Object?} context 临时上下文
	* @returns {(...args: any[]) => any} 构造的沙盒闭包函数
	*/
	compile(code, context = null) {
		return _compileCore.call(Sandbox, this, code, context);
	}
	/**
	* ```plain
	* 基于当前的scope在沙盒环境下执行给定的代码
	*
	* 参数context指定临时上下文，类似与scope但是里面的变量优先级高于scope
	* 另外可以通过context.this属性来指定函数的this
	* ```
	*
	* @param {string} code 沙盒闭包函数的代码
	* @param {Object?} context 临时上下文
	* @returns 执行代码的返回值
	*/
	exec(code, context = null) {
		return this.compile(code, context)();
	}
	/**
	* ```plain
	* 基于当前的scope在沙盒环境下执行给定的代码
	*
	* 参数context指定临时上下文，类似与scope但是里面的变量优先级高于scope
	* 另外可以通过context.this属性来指定函数的this
	*
	* 与exec的区别在于，此函数可以指定未定义变量赋值行为
	* 当 `readonly` 为false时，不存在的全局变量的赋值行为将被转移到context里面
	* 当 `readonly` 为true(默认)时，任何全局变量的赋值行为将被转移到context里面
	* ```
	*
	* @param {string} code 沙盒闭包函数的代码
	* @param {Object?} context 临时上下文(没有给出将自动创建)
	* @param {boolean} readonly 是否拦截所有全局变量的赋值
	* @returns {[any, Object]} [执行代码的返回值, 参数context]
	*/
	exec2(code, context = null, readonly = true) {
		if (isPrimitive(context)) context = {};
		return [_compileCore.call(Sandbox, this, code, context, null, false, readonly ? "all" : "extend")(), context];
	}
	/**
	* ```plain
	* 根据运行域获取沙盒对象
	* ```
	*
	* @param {Domain} domain
	* @returns {Sandbox?}
	*/
	static from(domain) {
		const sandbox = _domainMap._.get(domain);
		if (!sandbox) return null;
		if (_classPrivateFieldGet2(_sourceDomain2, sandbox) !== Domain.current) throw new TypeError("当前运行域不是沙盒的所有运行域");
		return sandbox;
	}
	/**
	* @param {Symbol} signal
	* @param  {...any} args
	* @returns
	*/
	static [SandboxExposer2](signal, ...args) {
		switch (signal) {
			case SandboxSignal_TryFunctionRefs: return _functionRefCodes._.get(args[0]);
		}
	}
};
_Sandbox = Sandbox;
function _assertOperator3(thiz) {
	if (_classPrivateFieldGet2(_sourceDomain2, thiz) !== Domain.current) throw new TypeError("当前运行域不是沙盒的所有运行域");
}
function _initDomainFunctions(thiz, global) {
	/** @type {typeof Function} */
	const defaultFunction = global.Function;
	/** @type {typeof Function} */
	const defaultGeneratorFunction = global.eval("(function*(){}).constructor");
	/** @type {typeof Function} */
	const defaultAsyncFunction = global.eval("(async function(){}).constructor");
	/** @type {typeof Function} */
	const defaultAsyncGeneratorFunction = global.eval("(async function*(){}).constructor");
	/**
	* @param {typeof Function} target
	* @param {Array} argArray
	* @returns
	*/
	function functionCtor(target, argArray) {
		if (!argArray.length) return new target();
		argArray = Array.from(argArray);
		const code = argArray.slice(-1)[0];
		const params = argArray.slice(0, -1);
		const compiled = _compileCore.call(_Sandbox, thiz, code, null, params, true);
		_functionRefCodes._.set(compiled, `function (${params.join(", ")}) {\n${code}\n}`);
		return compiled;
	}
	const handler = {
		/**
		* @param {FunctionConstructor} target
		* @param {any} thisArg
		* @param {any[]} argArray
		*/
		apply(target, thisArg, argArray) {
			return functionCtor(target, argArray);
		},
		/**
		* @param {FunctionConstructor} target
		* @param {any[]} argArray
		* @param {any} newTarget
		*/
		construct(target, argArray, newTarget) {
			return functionCtor(target, argArray);
		}
	};
	/**
	* @param {object} prototype
	* @param {any} newCtor
	*/
	function rewriteCtor(prototype, newCtor) {
		const descriptor = Object.getOwnPropertyDescriptor(prototype, "constructor") || {
			configurable: true,
			writable: true,
			enumerable: false
		};
		if (!descriptor.configurable) throw new TypeError("无法覆盖不可配置的构造函数");
		descriptor.value = newCtor;
		Reflect.defineProperty(prototype, "constructor", descriptor);
	}
	rewriteCtor(defaultFunction.prototype, global.Function = new Proxy(defaultFunction, handler));
	rewriteCtor(defaultGeneratorFunction.prototype, new Proxy(defaultGeneratorFunction, handler));
	rewriteCtor(defaultAsyncFunction.prototype, new Proxy(defaultAsyncFunction, handler));
	rewriteCtor(defaultAsyncGeneratorFunction.prototype, new Proxy(defaultAsyncGeneratorFunction, handler));
}
function _wrappedEval(thiz, x) {
	let code = String(x).trim();
	while (code.endsWith(";")) code = code.slice(0, -1);
	if (!/[;\n\r]$/.test(code)) {
		const newCode = `return (${code})`;
		try {
			new Function(newCode);
			code = newCode;
		} catch {}
	}
	return thiz.exec(code);
}
function _compileCore(thiz, code, context = null, paramList = null, inheritScope = false, writeContext = "exists") {
	if (typeof code != "string") throw new TypeError("代码需要是一个字符串");
	if (isPrimitive(context)) context = {};
	new (_classPrivateFieldGet2(_domainFunction, thiz))(code);
	const passThis = !("this" in context);
	const executingScope = _executingScope._[_executingScope._.length - 1];
	const scope = inheritScope && executingScope || _classPrivateFieldGet2(_scope, thiz);
	const contextName = _makeName.call(_Sandbox, "_", scope);
	const argsName = _makeName.call(_Sandbox, "_", scope);
	const applyName = _makeName.call(_Sandbox, "_", scope);
	const parameters = paramList ? paramList.join(", ") : "";
	const writeContextAction = {
		exists: 0,
		extend: 1,
		all: 2
	}[writeContext] || 0;
	let argumentList;
	let wrappedEval;
	const raw = new (_classPrivateFieldGet2(_domainFunction, thiz))("_", `with(_){with(window){with(${contextName}){return(${applyName}(function(${parameters}){"use strict";// 沙盒代码起始\n${code}\n// 沙盒代码结束\n},${contextName}.this,${argsName}))}}}`);
	const snippet = new CodeSnippet(code, 5);
	const domain = _classPrivateFieldGet2(_domain3, thiz);
	const domainWindow = _classPrivateFieldGet2(_domainWindow, thiz);
	const marshalledContext = Marshal[SandboxExposer2](SandboxSignal_Marshal, context, domain);
	const intercepter = new Proxy(scope, {
		has() {
			return true;
		},
		get(target, p) {
			switch (p) {
				case contextName: return marshalledContext;
				case argsName: return argumentList;
				case applyName: return Reflect.apply;
			}
			if (p === Symbol.unscopables) return;
			if (!(p in target)) {
				if (p === "eval") return wrappedEval;
				throw new domainWindow.ReferenceError(`${String(p)} is not defined`);
			}
			return target[p];
		},
		set(target, p, v) {
			if (writeContextAction == 2 || writeContextAction == 1 && !(p in target)) return Reflect.set(marshalledContext, p, v);
			return Reflect.set(target, p, v);
		}
	});
	wrappedEval = _wrappedEval.bind(null, thiz);
	return (/** @this {any} */ function(/** @type {any} */ ...args) {
		const prevDomain = Domain.current;
		const domainAction = () => {
			_executingScope._.push(scope);
			CodeSnippet.pushSnippet(snippet);
			try {
				if (passThis) context.this = Marshal[SandboxExposer2](SandboxSignal_Marshal, this, domain);
				argumentList = Marshal[SandboxExposer2](SandboxSignal_MarshalArray, args, domain);
				const result = raw.call(null, intercepter);
				return Marshal[SandboxExposer2](SandboxSignal_Marshal, result, prevDomain);
			} catch (e) {
				if (!Domain.isError(e)) throw e;
				ErrorManager.setErrorReporter(e);
				throw e;
			} finally {
				CodeSnippet.popSnippet();
				_executingScope._.pop();
			}
		};
		if (prevDomain === domain) return domainAction();
		return Marshal[SandboxExposer2](SandboxSignal_TrapDomain, domain, domainAction);
	});
}
function _createScope(thiz) {
	let baseScope = _classPrivateFieldGet2(_scope, thiz);
	const rawScope = new (_classPrivateFieldGet2(_domainObject2, thiz))();
	_classPrivateFieldSet2(_scope, thiz, new Proxy(rawScope, {
		get(target, p, receiver) {
			if (p in target) return Reflect.get(target, p, receiver);
			if (_classPrivateFieldGet2(_freeAccess, thiz) && !Globals.isBuiltinKey(p)) {
				const topWindow = _topWindow._;
				if (p in topWindow) return trapMarshal(Domain.topDomain, _classPrivateFieldGet2(_domain3, thiz), topWindow[p]);
			} else if (_classPrivateFieldGet2(_domAccess, thiz)) {
				const accessTarget = _topWindow._[p];
				if (typeof accessTarget == "function" && "prototype" in accessTarget && accessTarget.prototype instanceof _topWindowHTMLElement._) return trapMarshal(Domain.topDomain, _classPrivateFieldGet2(_domain3, thiz), accessTarget);
			}
		},
		has(target, p) {
			if (p in target) return true;
			if (_classPrivateFieldGet2(_freeAccess, thiz) && !Globals.isBuiltinKey(p)) return p in Domain.topDomain[SandboxExposer](SandboxSignal_GetWindow);
			else if (_classPrivateFieldGet2(_domAccess, thiz)) {
				const accessTarget = _topWindow._[p];
				if (typeof accessTarget == "function" && "prototype" in accessTarget && accessTarget.prototype instanceof _topWindowHTMLElement._) return true;
			}
			return false;
		}
	}));
	Reflect.defineProperty(rawScope, "window", {
		get: function() {
			return this;
		}.bind(_classPrivateFieldGet2(_scope, thiz)),
		enumerable: false,
		configurable: false
	});
	Reflect.defineProperty(rawScope, "self", {
		get: function() {
			return this;
		}.bind(_classPrivateFieldGet2(_scope, thiz)),
		enumerable: false,
		configurable: false
	});
	Reflect.defineProperty(rawScope, "document", {
		get: function() {
			return _classPrivateFieldGet2(_domainDocument, this);
		}.bind(thiz),
		enumerable: false,
		configurable: false
	});
	if (!baseScope) return;
	const descriptors = Object.getOwnPropertyDescriptors(baseScope);
	delete descriptors.window;
	delete descriptors.self;
	delete descriptors.document;
	Object.defineProperties(rawScope, descriptors);
}
function _makeName(/** @type {string} */ prefix, /** @type {any} */ conflict) {
	let builtName;
	do
		builtName = prefix + Math.random().toString(36).slice(2);
	while (builtName in conflict);
	return builtName;
}
function _createSandboxStorage() {
	/** @type {Storage} */
	const prototype = new (_classPrivateFieldGet2(_domainObject2, this))();
	const prefix = `SANDBOX[${_classPrivateFieldGet2(_persistId, this)}]_`;
	/** @type {Storage} */
	const localStorage = _topWindow._.localStorage;
	/** @type {Array<string>} */
	const keys = Object.keys(localStorage).filter((key) => key.startsWith(prefix));
	_topWindow._.addEventListener("storage", function(e) {
		if (e.storageArea !== localStorage) return;
		if (e.key == null) {
			keys.length = 0;
			return;
		}
		if (!e.key.startsWith(prefix)) return;
		const adding = e.oldValue == null;
		if (adding === (e.newValue == null)) return;
		if (adding) keys.push(e.key);
		else delete keys[keys.indexOf(e.key)];
	});
	prototype.clear = function() {
		const removingKeys = Object.assign([], keys);
		keys.length = 0;
		for (const key of removingKeys) delete localStorage[key];
	};
	prototype.getItem = function(key) {
		return localStorage[prefix + key];
	};
	prototype.key = function(index) {
		return keys[index] || null;
	};
	prototype.removeItem = function(key) {
		delete localStorage[prefix + key];
	};
	prototype.setItem = function(key, value) {
		localStorage[prefix + key] = value;
	};
	Object.defineProperty(prototype, "length", {
		get() {
			return keys.length;
		},
		enumerable: false
	});
	Object.freeze(prototype);
	return prototype;
}
function _createSandboxStorageProxy() {
	const prototype = _classPrivateFieldGet2(_proxyStorage, this);
	if (prototype == null) return null;
	const storage = _classPrivateFieldGet2(_domainObject2, this).create(prototype);
	return new Proxy(storage, {
		get(target, p, receiver) {
			if (typeof p != "string") return;
			if (p in prototype) return prototype[p];
			return prototype.getItem(p);
		},
		set(target, p, newValue, receiver) {
			if (typeof p != "string") return true;
			if (p in prototype) return true;
			prototype.setItem(p, String(newValue));
			return true;
		},
		deleteProperty(target, p) {
			if (typeof p != "string") return true;
			prototype.removeItem(p);
			return true;
		}
	});
}
var _topWindow = { _: window.replacedGlobal || window };
var _topWindowHTMLElement = { _: (window.replacedGlobal || window).HTMLElement };
var _domainMap = { _: /* @__PURE__ */ new WeakMap() };
var _executingScope = { _: [] };
var _functionRefCodes = { _: /* @__PURE__ */ new WeakMap() };
/**
* @param {any} clazz
*/
function sealClass(clazz) {
	sealObjectTree(clazz);
	if (typeof clazz == "function") sealObjectTree(clazz.prototype);
	else if (clazz.constructor) sealObjectTree(clazz.constructor);
}
/**
* @param {any} obj
*/
function sealObjectTree(obj) {
	sealObject(obj, (/** @type {object} */ o) => {
		if (!Reflect.isExtensible(o)) return;
		if (o === obj) {
			Object.freeze(o);
			return;
		}
		sealObjectTree(o);
	});
}
/**
* @param {any} obj
*/
function sealObject(obj, freeze = Object.freeze) {
	if (isPrimitive(obj)) return;
	const descriptors = Object.getOwnPropertyDescriptors(obj);
	freeze(obj);
	for (const [key, descriptor] of Object.entries(descriptors)) {
		if (descriptor.get) freeze(descriptor.get);
		if (descriptor.set) freeze(descriptor.set);
		if (!isPrimitive(descriptor.value)) freeze(descriptor.value);
	}
}
if (SANDBOX_ENABLED) {
	if (window.top === window) ({AccessAction, Rule, Monitor, Marshal, Domain, Sandbox} = SANDBOX_EXPORT);
	else {
		sealClass(AccessAction);
		sealClass(Rule);
		sealClass(Globals);
		sealClass(DomainMonitors);
		sealClass(Monitor);
		sealClass(Marshal);
		sealClass(Domain);
		sealClass(Sandbox);
		sealClass(Object);
		sealClass(Array);
		sealClass(Function);
		sealClass(Promise);
		sealClass(RegExp);
		sealClass(String);
		sealClass(Number);
		sealClass(Boolean);
		sealClass(Symbol);
		sealClass(Reflect);
		sealClass(Proxy);
		sealClass(Date);
		sealClass(Math);
		sealClass(Error);
		sealClass(TypeError);
		sealClass(ReferenceError);
		sealClass(RangeError);
		sealClass(EvalError);
		sealClass(SyntaxError);
		sealClass(function* () {}.constructor);
		sealClass(async function() {}.constructor);
		sealClass(async function* () {}.constructor);
		Domain[SandboxExposer2](SandboxSignal_InitDomain);
		({CodeSnippet, ErrorReporter, ErrorManager} = window.replacedErrors);
		window.SANDBOX_EXPORT = {
			AccessAction,
			Rule,
			Monitor,
			Marshal,
			Domain,
			Sandbox
		};
	}
}
export { AccessAction, Domain, Marshal, Monitor, Rule, SANDBOX_ENABLED, Sandbox };
