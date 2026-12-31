import "../../noname.js";
import _defineProperty from "../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/defineProperty.js";
import _classPrivateFieldInitSpec from "../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/classPrivateFieldInitSpec.js";
import _classPrivateFieldGet2 from "../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/classPrivateFieldGet2.js";
import { lib } from "../library/index.js";
import _classPrivateFieldSet2 from "../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/classPrivateFieldSet2.js";
import { _status } from "../status/index.js";
import _toSetter from "../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/toSetter.js";
// noname/game/PauseManager.ts
var _delayList = /* @__PURE__ */ new WeakMap();
var PauseManager = class {
	constructor() {
		_defineProperty(this, "pause", new Deferred());
		_defineProperty(this, "pause2", new Deferred());
		_defineProperty(this, "pause3", new Deferred());
		_defineProperty(this, "over", new Deferred());
		_defineProperty(this, "delay", new Deferred());
		_classPrivateFieldInitSpec(this, _delayList, []);
	}
	setDelay(promise) {
		if (!this.delay.isStarted) this.delay.start();
		const newValue = promise.then(() => {
			if (!_classPrivateFieldGet2(_delayList, this).includes(newValue)) return;
			_classPrivateFieldGet2(_delayList, this).remove(newValue);
			if (_classPrivateFieldGet2(_delayList, this).length === 0) this.delay.resolve();
		});
		_classPrivateFieldGet2(_delayList, this).push(newValue);
		return newValue;
	}
	async waitPause() {
		if (_status.paused2 || _status.imchoosing) {
			if (!lib.status.dateDelaying) lib.status.dateDelaying = /* @__PURE__ */ new Date();
		}
		await Promise.all([
			this.pause,
			this.pause2,
			this.pause3,
			this.over,
			this.delay
		].filter((i) => i.isStarted));
		if (lib.status.dateDelaying) {
			lib.status.dateDelayed += lib.getUTC(/* @__PURE__ */ new Date()) - lib.getUTC(lib.status.dateDelaying);
			delete lib.status.dateDelaying;
		}
	}
};
var _promise = /* @__PURE__ */ new WeakMap();
var _resolver = /* @__PURE__ */ new WeakMap();
var Deferred = class {
	constructor() {
		_classPrivateFieldInitSpec(this, _promise, void 0);
		_classPrivateFieldInitSpec(this, _resolver, void 0);
	}
	get isStarted() {
		return !!_classPrivateFieldGet2(_promise, this);
	}
	start() {
		if (this.isStarted) return;
		({promise: _toSetter(_classPrivateFieldSet2, [_promise, this])._, resolve: _toSetter(_classPrivateFieldSet2, [_resolver, this])._} = Promise.withResolvers());
	}
	resolve() {
		if (!this.isStarted) return;
		Promise.resolve().then(() => _classPrivateFieldGet2(_resolver, this) && _classPrivateFieldGet2(_resolver, this).call(this)).then(() => {
			_classPrivateFieldSet2(_promise, this, null);
			_classPrivateFieldSet2(_resolver, this, null);
		});
	}
	then(onfulfilled, onrejected) {
		if (!_classPrivateFieldGet2(_promise, this)) return Promise.resolve().then(onfulfilled, onrejected);
		return _classPrivateFieldGet2(_promise, this).then(onfulfilled, onrejected);
	}
};
export { PauseManager as default };
