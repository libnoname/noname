import _typeof from "./typeof.js";
import toPrimitive from "./toPrimitive.js";
// \0@oxc-project+runtime@0.164.0/helpers/esm/toPropertyKey.js
function toPropertyKey(t) {
	var i = toPrimitive(t, "string");
	return "symbol" == _typeof(i) ? i : i + "";
}
export { toPropertyKey as default };
