// noname/util/utils.ts
var NO_RETURN = Symbol("no return");
/**
* 防抖函数喵
*
* @param sourceFunction
* @param options 配置防抖函数选项，如果未配置失败结果默认将在被防抖淘汰时不返回结果
* @returns
*/
function debounce(sourceFunction, options = 500) {
	let lastTimerId = null;
	let lastResolve = null;
	let delay = typeof options === "number" ? options : options?.delay;
	if (!delay || !Number.isInteger(delay) || delay <= 0) delay = 500;
	let failResult = typeof options === "number" ? NO_RETURN : options?.failResult;
	return function(...args) {
		if (lastTimerId != null) {
			if (failResult !== NO_RETURN) lastResolve?.(failResult);
			clearTimeout(lastTimerId);
		}
		return new Promise((resolve) => {
			lastResolve = resolve;
			lastTimerId = setTimeout(() => {
				lastTimerId = null;
				resolve(sourceFunction.apply(this, args));
			}, delay);
		});
	};
}
export { debounce };
