const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./sandbox.js","./initRealms.js","./error.js","../../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/classPrivateFieldInitSpec.js","../../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/checkPrivateRedeclaration.js","../../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/classPrivateFieldSet2.js","../../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/assertClassBrand.js","../../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/classPrivateFieldGet2.js","../../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/defineProperty.js","../../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/toPropertyKey.js","../../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/typeof.js","../../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/toPrimitive.js","../../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/classPrivateMethodInitSpec.js"])))=>i.map(i=>d[i]);
import { require_crypto_js } from "../../../node_modules/.pnpm/crypto-js@4.2.0/node_modules/crypto-js/index.js";
import { __vitePreload } from "../../../_virtual/_vite/preload-helper.js";
// noname/util/sandbox/security.js
var import_crypto_js = require_crypto_js();
var SANDBOX_FORCED = false;
/** @type {readonly string[]} */
var TRUSTED_IPS = Object.freeze([]);
/** @type {readonly string[]} */
var TRUSTED_IP_MD5 = Object.freeze([]);
/** @type {boolean} */
var SANDBOX_ENABLED = true;
/** @type {typeof import("./sandbox.js").AccessAction} */
var AccessAction;
/** @type {typeof import("./sandbox.js").Domain} */
var Domain;
/** @type {typeof import("./sandbox.js").Marshal} */
var Marshal;
/** @type {typeof import("./sandbox.js").Monitor} */
var Monitor;
/** @type {typeof import("./sandbox.js").Rule} */
var Rule;
/** @type {typeof import("./sandbox.js").Sandbox} */
var Sandbox;
/** @typedef {import("./sandbox.js").AccessAction} AccessAction */
/** @typedef {import("./sandbox.js").Domain} Domain */
/** @typedef {import("./sandbox.js").Marshal} Marshal */
/** @typedef {import("./sandbox.js").Monitor} Monitor */
/** @typedef {import("./sandbox.js").Rule} Rule */
/** @typedef {import("./sandbox.js").Sandbox} Sandbox */
/** @type {boolean} */
var initialized = false;
/** @type {Sandbox} */
var defaultSandbox;
/** @type {Array<Sandbox>} */
var sandboxStack = [];
/** @type {WeakMap<Sandbox, Array<typeof Function>>} */
var isolatedsMap = /* @__PURE__ */ new WeakMap();
/** @type {Object<string|symbol, any>} */
var topVariables = {
	lib: null,
	game: null,
	ui: null,
	get: null,
	ai: null,
	_status: null
};
var defaultEval = window.eval;
var initStartParsed = false;
var sandBoxRequired = SANDBOX_FORCED;
var pfPrototypes = [
	"Object",
	"Array",
	"String",
	"Map"
];
var pfNamespaces = [
	"Object",
	"Array",
	"Reflect",
	"Math",
	"Promise"
];
var polyfills = {
	prototypes: {},
	namespaces: {}
};
/** @type {typeof Function} */
var ModFunction;
/** @type {typeof Function} */
var ModGeneratorFunction;
/** @type {typeof Function} */
var ModAsyncFunction;
/** @type {typeof Function} */
var ModAsyncGeneratorFunction;
/**
* ```plain
* 将一个沙盒作为当前联网传输的运行沙盒
* ```
*
* @param {Sandbox} box
*/
function enterSandbox(box) {
	if (!SANDBOX_ENABLED) return;
	if (!(box instanceof Sandbox)) throw new TypeError("无效的沙盒对象");
	if (!Domain.isBelievable(Domain.topDomain)) throw new Error("无法在沙盒里面访问");
	sandboxStack.push(box);
}
/**
* ```plain
* 退出当前联网传输的运行沙盒
* ```
*/
function exitSandbox() {
	if (!SANDBOX_ENABLED) return;
	if (!Domain.isBelievable(Domain.topDomain)) throw new Error("无法在沙盒里面访问");
	if (!sandboxStack.length) throw new ReferenceError("无法弹出更多的沙盒");
	sandboxStack.pop();
}
/**
* ```plain
* 判断对象是否是安全对象
* ```
*
* @param {Object?} obj 要检查的对象
* @param {string?} prop 指定要检查的属性描述符
*/
function isUnsafeObject(obj, prop = null) {
	if (!SANDBOX_ENABLED) return true;
	if (prop != null) {
		const descriptor = Object.getOwnPropertyDescriptor(obj, prop);
		if (descriptor) {
			if (descriptor.get && isUnsafeObject(descriptor.get)) return true;
			if (descriptor.set && isUnsafeObject(descriptor.set)) return true;
			if (isUnsafeObject(descriptor.value)) return true;
		}
	}
	if (isPrimitive(obj)) return false;
	return !Domain.topDomain.isFrom(obj);
}
/**
* ```plain
* 确保对象是安全对象
* ```
*
* @param {Object?} obj 要检查的对象
* @param {string?} prop 指定要检查的属性描述符
*/
function assertSafeObject(obj, prop = null) {
	if (isUnsafeObject(obj, prop)) throw new Error("unsafe object denied");
}
/**
* @param {Object?} obj
*/
function isPrimitive(obj) {
	return Object(obj) !== obj;
}
/**
* ```plain
* 获取当前指定的联网传输运行沙盒
* ```
*
* @returns {Sandbox?}
*/
function currentSandbox() {
	if (!SANDBOX_ENABLED) return null;
	return sandboxStack[sandboxStack.length - 1] || defaultSandbox;
}
/**
* ```plain
* 进入沙盒运行模式
* ```
*/
function requireSandbox() {
	sandBoxRequired = true;
}
var GRANTED_LIST_KEY = "security_grantedServers";
/**
* @param {string} key
* @returns {Record<string,boolean>}
*/
function readStorage(key) {
	const value = localStorage.getItem(key);
	if (!value) return {};
	const mayArray = JSON.parse(value);
	if (!mayArray || typeof mayArray != "object") return {};
	return mayArray;
}
/**
* 重置受信任的服务器列表
*/
function resetGrantedServers() {
	localStorage.removeItem(GRANTED_LIST_KEY);
}
/**
* @param {string} ip
* @returns {boolean}
*/
function alertForServer(ip) {
	const grantedList = readStorage(GRANTED_LIST_KEY);
	const granted = grantedList[ip];
	if (granted != null) return !!granted;
	const newResult = alertForNewServer();
	grantedList[ip] = newResult;
	localStorage.setItem(GRANTED_LIST_KEY, JSON.stringify(grantedList));
	return newResult;
}
/**
* @returns {boolean}
*/
function alertForNewServer() {
	return confirm([
		"您登录的服务器不在受信任的列表中，是否要信任来自服务器的代码?",
		"\n如果您信任此服务器则可以选择“确定”，否则您应该选择“取消”来启动隔离沙盒。",
		"请注意：开启隔离沙盒可能会让服务器部分功能受限，以此换取更安全的执行环境。",
		"\n另外，您无论如何选择都可以随时通过点击“联机模式选项-更多-重置受信任的服务器列表”来重置您的选择。"
	].join("\n"));
}
/**
* ```plain
* 检查服务器地址并请求进入沙盒运行模式
* ```
*
* @param {string} ip
*/
function requireSandboxOn(ip) {
	let isTrusted = false;
	if (ip) {
		isTrusted = TRUSTED_IPS.includes(ip);
		if (!isTrusted && TRUSTED_IP_MD5.length > 0) {
			const md5 = (0, import_crypto_js.MD5)("noname_server" + ip).toString();
			isTrusted = TRUSTED_IP_MD5.includes(md5);
		}
		if (!isTrusted) isTrusted = alertForServer(ip);
	}
	if (!isTrusted) {
		sandBoxRequired = true;
		return;
	}
}
/**
* ```plain
* 判断是否是沙盒运行模式
* ```
*
* @returns {boolean}
*/
function isSandboxRequired() {
	return SANDBOX_ENABLED && sandBoxRequired;
}
/**
* ```plain
* 是否可以跳过沙盒进行编译
* ```
*
* @param {any} item
* @returns {boolean}
*/
function canSkipSandbox(item) {
	if (!topVariables.lib) return false;
	if (item === topVariables.lib.init.start) {
		if (!initStartParsed) {
			initStartParsed = true;
			return true;
		}
	}
	return false;
}
/**
* ```plain
* 简单的、不带上下文的模拟eval函数
*
* 自动根据沙盒的启用状态使用不同的实现
* ```
*
* @param {any} x
* @returns {any}
*/
function _eval(x) {
	if (!SANDBOX_ENABLED || !sandBoxRequired) {
		new Function(x);
		const topVars = Object.assign({}, topVariables);
		const vars = "_" + Math.random().toString(36).slice(2);
		return new Function(vars, `with(${vars}){${x}}`)(topVars);
	}
	return defaultSandbox.exec(x);
}
/**
* ```plain
* 携带简单上下文的eval函数
*
* 自动根据沙盒的启用状态使用不同的实现
* ```
*
* @param {any} x
* @param {Object} scope
* @returns {any}
*/
function _exec(x, scope = {}) {
	if (isPrimitive(scope)) scope = {};
	if (!SANDBOX_ENABLED || !sandBoxRequired) {
		new Function(x);
		const topVars = Object.assign({}, topVariables);
		const vars = "__vars_" + Math.random().toString(36).slice(2);
		const name = "__scope_" + Math.random().toString(36).slice(2);
		return new Function(vars, name, `with(${vars}){with(${name}){${x}}}`)(topVars, scope);
	}
	return defaultSandbox.exec(x, scope);
}
/**
* ```plain
* 携带简单上下文的eval函数，并返回scope
* eval代码的返回值将覆盖 `scope.return` 这个属性
* 另外任意因对未定义变量赋值导致全局变量赋值的行为将被转移到scope里面
* （替代eval的对策函数，具体看下面的例子）
*
* 自动根据沙盒的启用状态使用不同的实现
*
* 下面是 `security.exec2` 的使用示例:
* ```
* @example
* ```javascript
* // 执行一段代码并获取赋值的多个变量
* let { return: skill, filter, content } = security.exec2(`
*     filter = (e, p) => e.source && e.source == p;
*     content = async (e, t, p) => t.cancel();
*     return { filter, content };
* `, { content: () => {}, lib, game, ui, get, ai, _status, }); // 提供默认的content，提供六个变量
* ```
*
* @param {any} x
* @param {Object|"window"} scope 传入一个对象作为上下文，或者传入 "window" 来生成一个包含指向自身的 `window` 属性的对象
* @returns {Object}
*/
function _exec2(x, scope = {}) {
	if (scope == "window") {
		scope = {};
		scope.window = scope;
	} else if (isPrimitive(scope)) scope = {};
	if (!SANDBOX_ENABLED || !sandBoxRequired) {
		new Function(x);
		const intercepter = new Proxy(scope, {
			get(target, prop, receiver) {
				if (prop === Symbol.unscopables) return;
				if (!Reflect.has(target, prop) && !Reflect.has(window, prop)) throw new ReferenceError(`"${String(prop)}" is not defined`);
				return Reflect.get(target, prop, receiver) || topVariables[prop] || window[prop];
			},
			has(target, prop) {
				return true;
			}
		});
		const result = new Function("_", `with(_){return(()=>{"use strict";\n${x}})()}`)(intercepter);
		scope.return = result;
		return scope;
	}
	const [result] = defaultSandbox.exec2(x, scope);
	scope.return = result;
	return scope;
}
/**
* ```plain
* 初始化模块
* ```
*/
async function initSecurity({ lib, game, ui, get, ai, _status }) {
	if (initialized) throw new Error("security 已经被初始化过了");
	const sandbox = await __vitePreload(() => import("./sandbox.js"), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12]), import.meta.url);
	SANDBOX_ENABLED = sandbox.SANDBOX_ENABLED;
	if (SANDBOX_ENABLED) {
		AccessAction = sandbox.AccessAction;
		Domain = sandbox.Domain;
		Marshal = sandbox.Marshal;
		Monitor = sandbox.Monitor;
		Rule = sandbox.Rule;
		Sandbox = sandbox.Sandbox;
	}
	topVariables.lib = lib;
	topVariables.game = game;
	topVariables.ui = ui;
	topVariables.get = get;
	topVariables.ai = ai;
	topVariables._status = _status;
	if (!SANDBOX_ENABLED) return;
	loadPolyfills();
	initSerializeNeeded();
	initIsolatedEnvironment();
	const ioFuncs = [
		"download",
		"readFile",
		"readFileAsText",
		"writeFile",
		"removeFile",
		"getFileList",
		"ensureDirectory",
		"createDir",
		"removeDir",
		"checkForUpdate",
		"checkForAssetUpdate",
		"importExtension",
		"export",
		"multiDownload2",
		"multiDownload",
		"fetch"
	];
	const accessDenieds = [
		...ioFuncs.map((n) => game[n]).filter(Boolean),
		...Object.values(game.promises),
		defaultEval,
		localStorage.setItem,
		window.require,
		window.define
	];
	const callRule = new Rule();
	callRule.canMarshal = false;
	callRule.setGranted(AccessAction.CALL, false);
	callRule.setGranted(AccessAction.NEW, false);
	accessDenieds.filter(Boolean).forEach((o) => {
		Marshal.setRule(o, callRule);
	});
	const exposedClassRule = new Rule();
	exposedClassRule.canMarshal = true;
	exposedClassRule.setGranted(AccessAction.NEW, false);
	exposedClassRule.setGranted(AccessAction.WRITE, false);
	exposedClassRule.setGranted(AccessAction.DELETE, false);
	exposedClassRule.setGranted(AccessAction.DEFINE, false);
	exposedClassRule.setGranted(AccessAction.DESCRIBE, false);
	exposedClassRule.setGranted(AccessAction.TRACE, false);
	exposedClassRule.setGranted(AccessAction.META, false);
	Reflect.ownKeys(globalThis).filter((key) => typeof key == "string").filter((key) => /^\w*?Event$/.test(key)).map((key) => globalThis[key]).forEach((o) => Marshal.setRule(o, exposedClassRule));
	const bannedRule = new Rule();
	bannedRule.canMarshal = false;
	bannedRule.setGranted(AccessAction.READ, false);
	bannedRule.setGranted(AccessAction.WRITE, false);
	bannedRule.setGranted(AccessAction.DELETE, false);
	bannedRule.setGranted(AccessAction.DEFINE, false);
	bannedRule.setGranted(AccessAction.DESCRIBE, false);
	bannedRule.setGranted(AccessAction.TRACE, false);
	bannedRule.setGranted(AccessAction.META, false);
	[
		lib.cheat,
		lib.node,
		lib.message,
		lib.fs,
		window.process,
		window.module,
		window.exports,
		window.cordova,
		window.NonameAndroidBridge,
		window.noname_shijianInterfaces,
		window
	].filter(Boolean).forEach((o) => Marshal.setRule(o, bannedRule));
	const writeRule = new Rule();
	writeRule.setGranted(AccessAction.WRITE, false);
	writeRule.setGranted(AccessAction.DEFINE, false);
	Marshal.setRule(game.promises, writeRule);
	Marshal.setRule(localStorage, writeRule);
	new Monitor().action(AccessAction.WRITE).action(AccessAction.DEFINE).require("target", game).require("property", ...ioFuncs).require("property", "ws", "sandbox").then((access, nameds, control) => {
		throw new Error(`有不信任的代码修改 \`game.${String(nameds.property)}\` 属性`);
	}).start();
	new Monitor().action(AccessAction.READ).action(AccessAction.WRITE).action(AccessAction.DEFINE).action(AccessAction.DELETE).require("target", lib).require("property", "fs").then(() => {
		throw new Error("不允许不受信任的代码访问 `lib.fs`");
	}).start();
	const toStringTag = Symbol.toStringTag;
	new Monitor().action(AccessAction.WRITE).action(AccessAction.DEFINE).action(AccessAction.META).require("property", toStringTag).then((access, nameds, control) => {
		control.preventDefault();
		control.stopPropagation();
		control.setReturnValue(false);
	}).start();
	initialized = true;
}
/**
* ```plain
* 创建一个新的沙盒
* ```
*
* @param {string} persistId
* @returns {Sandbox?}
*/
function createSandbox(persistId) {
	if (!SANDBOX_ENABLED) return null;
	const box = new Sandbox(persistId);
	box.freeAccess = true;
	box.domAccess = true;
	box.initBuiltins();
	box.document = document;
	Object.assign(box.scope, topVariables);
	setupPolyfills(box);
	box.pushScope();
	return box;
}
/**
* ```plain
* 导出当前沙盒的Function类型
* ```
*
* @param {Sandbox} sandbox
* @returns {Array<typeof Function>}
*/
function getIsolateds(sandbox) {
	let isolateds = isolatedsMap.get(sandbox);
	if (isolateds) return isolateds.slice();
	isolateds = Array.from(sandbox.exec(`
		return [
			(function(){}).constructor,
			(function*(){}).constructor,
			(async function(){}).constructor,
			(async function*(){}).constructor,
		];
	`));
	isolatedsMap.set(sandbox, isolateds);
	return isolateds.slice();
}
/**
* ```plain
* 根据传入对象的运行域获取对应的Function类型
* ```
*
* @param {Object} item
* @returns {Array<typeof Function>}
*/
function getIsolatedsFrom(item) {
	if (canSkipSandbox(item) || !SANDBOX_ENABLED) return [
		defaultFunction,
		defaultGeneratorFunction,
		defaultAsyncFunction,
		defaultAsyncGeneratorFunction
	];
	const domain = Marshal.getMarshalledDomain(item) || Domain.caller;
	if (domain && domain !== Domain.topDomain) {
		const box = Sandbox.from(domain);
		if (!box) throw new Error("意外的运行域: 运行域没有绑定沙盒");
		return getIsolateds(box);
	}
	return [
		ModFunction,
		ModGeneratorFunction,
		ModAsyncFunction,
		ModAsyncGeneratorFunction
	];
}
/**
* ```plain
* 导入 `sandbox.js` 的相关类
*
* 请注意，这需要先判断 `security.isSandboxRequired()`
* ```
*
* @returns {{
*     AccessAction: typeof import("./sandbox.js").AccessAction,
*     Domain: typeof import("./sandbox.js").Domain,
*     Marshal: typeof import("./sandbox.js").Marshal,
*     Monitor: typeof import("./sandbox.js").Monitor,
*     Rule: typeof import("./sandbox.js").Rule,
*     Sandbox: typeof import("./sandbox.js").Sandbox,
* }}
*/
function importSandbox() {
	if (!AccessAction) throw new ReferenceError("sandbox.js 还没有被载入");
	return {
		AccessAction,
		Domain,
		Marshal,
		Monitor,
		Rule,
		Sandbox
	};
}
/** @type {typeof Function} */
var defaultFunction = function() {}.constructor;
/** @type {typeof Function} */
var defaultGeneratorFunction = function* () {}.constructor;
/** @type {typeof Function} */
var defaultAsyncFunction = async function() {}.constructor;
/** @type {typeof Function} */
var defaultAsyncGeneratorFunction = async function* () {}.constructor;
/**
* ```plain
* 初始化顶级域的Funcion类型封装
* ```
*/
function initIsolatedEnvironment() {
	defaultSandbox = createSandbox();
	defaultSandbox.scope.localStorage = localStorage;
	/** @type {Array<typeof Function>} */
	const [IsolatedFunction, IsolatedGeneratorFunction, IsolatedAsyncFunction, IsolatedAsyncGeneratorFunction] = getIsolateds(defaultSandbox);
	ModFunction = new Proxy(defaultFunction, {
		apply(target, thisArg, argumentsList) {
			if (!sandBoxRequired) return new target(...argumentsList);
			return new IsolatedFunction(...argumentsList);
		},
		construct(target, argumentsList, newTarget) {
			if (!sandBoxRequired) return new target(...argumentsList);
			return new IsolatedFunction(...argumentsList);
		}
	});
	/** @type {typeof Function} */
	ModGeneratorFunction = new Proxy(defaultGeneratorFunction, {
		apply(target, thisArg, argumentsList) {
			if (!sandBoxRequired) return new target(...argumentsList);
			return new IsolatedGeneratorFunction(...argumentsList);
		},
		construct(target, argumentsList, newTarget) {
			if (!sandBoxRequired) return new target(...argumentsList);
			return new IsolatedGeneratorFunction(...argumentsList);
		}
	});
	/** @type {typeof Function} */
	ModAsyncFunction = new Proxy(defaultAsyncFunction, {
		apply(target, thisArg, argumentsList) {
			if (!sandBoxRequired) return new target(...argumentsList);
			return new IsolatedAsyncFunction(...argumentsList);
		},
		construct(target, argumentsList, newTarget) {
			if (!sandBoxRequired) return new target(...argumentsList);
			return new IsolatedAsyncFunction(...argumentsList);
		}
	});
	/** @type {typeof Function} */
	ModAsyncGeneratorFunction = new Proxy(defaultAsyncGeneratorFunction, {
		apply(target, thisArg, argumentsList) {
			if (!sandBoxRequired) return new target(...argumentsList);
			return new IsolatedAsyncGeneratorFunction(...argumentsList);
		},
		construct(target, argumentsList, newTarget) {
			if (!sandBoxRequired) return new target(...argumentsList);
			return new IsolatedAsyncGeneratorFunction(...argumentsList);
		}
	});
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
	window.Function = ModFunction;
	rewriteCtor(defaultFunction.prototype, ModFunction);
	rewriteCtor(defaultGeneratorFunction.prototype, ModGeneratorFunction);
	rewriteCtor(defaultAsyncFunction.prototype, ModAsyncFunction);
	rewriteCtor(defaultAsyncGeneratorFunction.prototype, ModAsyncGeneratorFunction);
}
/**
* ```plain
* 初始化需要额外序列化的函数
*
* 适配扩展，当在skillcontent里面调用皮切的playEffect时会报错
* ```
*/
function initSerializeNeeded() {
	const structuredClone = window.structuredClone;
	const deepClone = (/** @type {any} */ obj) => {
		try {
			return structuredClone(obj);
		} catch (e) {
			return obj;
		}
	};
	for (const [funcCode, argIndexes] of [["Worker.prototype.postMessage", [0]]]) {
		const originalFunc = new Function(`return ${funcCode}`)();
		const newFunc = /** @this {any} */ function(/** @type {any[]} */ ...args) {
			for (const index of argIndexes) args[index] = deepClone(args[index]);
			return originalFunc.apply(this, args);
		};
		new Function("_", `${funcCode} = _;`)(newFunc);
	}
}
/**
* ```plain
* 加载当前的垫片函数
* ```
*/
function loadPolyfills() {
	function copyDescriptors(top, box) {
		for (const key of Reflect.ownKeys(top)) box[key] = Reflect.getOwnPropertyDescriptor(top, key);
	}
	for (const key of pfPrototypes) {
		const top = window[key];
		if (!top || !top.prototype) continue;
		copyDescriptors(top.prototype, polyfills.prototypes[key] = {});
	}
	for (const key of pfNamespaces) {
		const top = window[key];
		if (!top) continue;
		copyDescriptors(top, polyfills.namespaces[key] = {});
	}
}
/**
* ```plain
* 初始化沙盒的垫片
* ```
*
* @param {Sandbox} sandbox
*/
function setupPolyfills(sandbox) {
	const context = {
		pfPrototypes,
		pfNamespaces,
		prototypes: polyfills.prototypes,
		namespaces: polyfills.namespaces
	};
	sandbox.exec(`
	function definePolyfills(top, box) {
		for (const key in top)
			if (!(key in box))
				Reflect.defineProperty(box, key, top[key]);
	}

	for (const key of pfPrototypes) {
		if (key in prototypes)
			definePolyfills(
				prototypes[key],
				window[key].prototype
			);
	}

	for (const key of pfNamespaces) {
		if (key in namespaces)
			definePolyfills(
				namespaces[key],
				window[key]
			);
	}
	`, context);
}
var security = {
	enterSandbox,
	exitSandbox,
	currentSandbox,
	createSandbox,
	isUnsafeObject,
	assertSafeObject,
	getIsolateds,
	getIsolatedsFrom,
	importSandbox,
	requireSandbox,
	requireSandboxOn,
	resetGrantedServers,
	isSandboxRequired,
	initSecurity,
	eval: _eval,
	exec: _exec,
	exec2: _exec2,
	SANDBOX_ENABLED
};
Object.freeze(security);
export { security };
