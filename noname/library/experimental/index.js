import { lib } from "../index.js";
import * as symbol_exports from "./symbol.js";
import _defineProperty from "../../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/defineProperty.js";
// noname/library/experimental/index.js
var Experimental = class {
	constructor() {
		_defineProperty(this, "symbol", symbol_exports);
		_defineProperty(this, "symbols", symbol_exports);
	}
	/**
	* @type {boolean}
	*/
	get enable() {
		return Reflect.get(lib.config, "experimental_enable");
	}
};
var experimental = new Experimental();
export { Experimental, experimental };
