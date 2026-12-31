// \0@oxc-project+runtime@0.164.0/helpers/esm/toSetter.js
function _toSetter(t, e, n) {
	e || (e = []);
	var r = e.length++;
	return Object.defineProperty({}, "_", { set: function set(o) {
		e[r] = o, t.apply(n, e);
	} });
}
export { _toSetter as default };
