import { get } from "./index.js";
// noname/get/promises.ts
var Promises = class {
	zip() {
		return new Promise((resolve) => get.zip(resolve));
	}
};
export { Promises };
