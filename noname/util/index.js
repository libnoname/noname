// noname/util/index.js
/** @type { string } */
var nonameInitialized = localStorage.getItem("noname_inited");
/** @type {typeof Function} */
var GeneratorFunction = function* () {}.constructor;
/** @type {typeof Function} */
var AsyncFunction = async function() {}.constructor;
/** @type {typeof Function} */
var AsyncGeneratorFunction = async function* () {}.constructor;
var userAgent = navigator.userAgent;
var userAgentLowerCase = userAgent.toLowerCase();
var characterDefaultPicturePath = "image/character/default_silhouette_";
var isIPadOSMasqueradingAsMac = userAgentLowerCase.includes("macintosh") && typeof navigator != "undefined" && Number(navigator.maxTouchPoints) > 1;
var device = nonameInitialized !== "nodejs" ? userAgentLowerCase.includes("android") ? "android" : userAgentLowerCase.includes("iphone") || userAgentLowerCase.includes("ipad") || isIPadOSMasqueradingAsMac ? "ios" : void 0 : void 0;
/**
* 暂停x毫秒
* @param { number } ms
* @returns { Promise<void> }
*/
function delay(ms) {
	return new Promise((resolve) => {
		let timeout = setTimeout(() => {
			clearTimeout(timeout);
			resolve();
		}, ms);
	});
}
/**
*
* @return {boolean}
* @param {function} func
*/
function isClass(func) {
	if (typeof func !== "function") return false;
	const fnStr = Function.prototype.toString.call(func);
	return /^class\s/.test(fnStr);
}
export { AsyncFunction, AsyncGeneratorFunction, GeneratorFunction, characterDefaultPicturePath, delay, device, isClass, nonameInitialized, userAgent, userAgentLowerCase };
