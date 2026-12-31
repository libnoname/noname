import { game } from "../game/index.js";
import "./index.js";
import "../ui/index.js";
import "../../noname.js";
// noname/library/update.js
/**
* HTTP响应头中的Rate Limit相关信息：
* X-RateLimit-Limit: 请求总量限制
* X-RateLimit-Remaining: 剩余请求次数
* X-RateLimit-Reset: 限制重置时间（UTC时间戳）
*/
/** @type { HeadersInit } */
var defaultHeaders = { Accept: "application/vnd.github.v3+json" };
if (localStorage.getItem("noname_authorization")) defaultHeaders["Authorization"] = `token ${localStorage.getItem("noname_authorization")}`;
/**
* 获取github授权的token
*/
async function gainAuthorization() {
	if (!localStorage.getItem("noname_authorization") && !sessionStorage.getItem("noname_authorization")) {
		const result = await game.promises.prompt("请输入您github的token以解除访问每小时60次的限制(可不输入)");
		if (typeof result == "string") {
			localStorage.setItem("noname_authorization", result);
			defaultHeaders["Authorization"] = `token ${localStorage.getItem("noname_authorization")}`;
		} else sessionStorage.setItem("noname_authorization", "false");
	}
}
var defaultResponse = async (/** @type {Response} */ response) => {
	const limit = response.headers.get("X-RateLimit-Limit");
	const remaining = response.headers.get("X-RateLimit-Remaining");
	const reset = response.headers.get("X-RateLimit-Reset");
	console.log(`请求总量限制`, limit);
	console.log(`剩余请求次数`, remaining);
	console.log(`限制重置时间`, (/* @__PURE__ */ new Date(reset * 1e3)).toLocaleString());
	if (Number(remaining) === 0 && !sessionStorage.getItem("noname_authorization") && confirm(`您达到了每小时${limit}次的访问限制，是否输入您github账号的token以获取更高的请求总量限制`) || response.status === 401 && (localStorage.removeItem("noname_authorization"), true) && (alert(`身份验证凭证错误，是否重新输入您github账号的token以获取更高的请求总量限制`), true)) return gainAuthorization();
};
/**
* 字节转换
* @param { number } limit
*/
function parseSize(limit) {
	let size = "";
	if (limit < 1024) size = limit.toFixed(2) + "B";
	else if (limit < 1048576) size = (limit / 1024).toFixed(2) + "KB";
	else if (limit < 0x40000000) size = (limit / 1048576).toFixed(2) + "MB";
	else size = (limit / 0x40000000).toFixed(2) + "GB";
	let sizeStr = size + "";
	let index = sizeStr.indexOf(".");
	if (sizeStr.slice(index + 1, 2) == "00") return sizeStr.slice(0, index) + sizeStr.slice(index + 3, 2);
	return size;
}
/**
* 对比版本号
* @param { string } ver1 版本号1
* @param { string } ver2 版本号2
* @returns { -1 | 0 | 1 } -1为ver1 < ver2, 0为ver1 == ver2, 1为ver1 > ver2
* @throws {Error}
*/
function checkVersion(ver1, ver2) {
	if (typeof ver1 !== "string") ver1 = String(ver1);
	if (typeof ver2 !== "string") ver2 = String(ver2);
	if (ver1.startsWith("v")) ver1 = ver1.slice(1);
	if (ver2.startsWith("v")) ver2 = ver2.slice(1);
	if (/[^0-9.-]/i.test(ver1) || /[^0-9.-]/i.test(ver2)) throw new Error("Invalid characters found in the version numbers");
	/** @param { string } str */
	function* walk(str) {
		let part = "";
		for (const char of str) if (char === "." || char === "-") {
			if (part) yield Number(part);
			part = "";
		} else part += char;
		if (part) yield Number(part);
	}
	const iterator1 = walk(ver1);
	const iterator2 = walk(ver2);
	while (true) {
		const iter1 = iterator1.next();
		const iter2 = iterator2.next();
		let { value: item1 } = iter1;
		let { value: item2 } = iter2;
		item1 = item1 === void 0 ? 0 : item1;
		item2 = item2 === void 0 ? 0 : item2;
		if (isNaN(item1) || isNaN(item2)) throw new Error("Non-numeric part found in the version numbers");
		else if (item1 > item2) return 1;
		else if (item1 < item2) return -1;
		else if (iter1.done && iter2.done) break;
	}
	return 0;
}
/**
*
* 获取指定仓库的tags
* @param { Object } options
* @param { string } [options.username = 'libnoname'] 仓库拥有者
* @param { string } [options.repository = 'noname'] 仓库名称
* @param { string } [options.accessToken] 身份令牌
* @returns { Promise<{ commit: { sha: string, url: string }, name: string, node_id: string, tarball_url: string, zipball_url: string }[]> }
*
* @example
* ```js
* getRepoTags().then(tags => {
* 	console.log("All tags:", tags.map(tag => tag.name));
* 	// 获取最新tag（假设按时间顺序排列，最新tag在数组首位）
* 	const latestTag = tags[0].name;
* 	console.log("Latest tag:", latestTag);
* });
* ```
*/
async function getRepoTags(options = {
	username: "libnoname",
	repository: "noname"
}) {
	const { username = "libnoname", repository = "noname", accessToken } = options;
	const headers = Object.assign({}, defaultHeaders);
	if (accessToken) headers["Authorization"] = `token ${accessToken}`;
	const url = `https://api.github.com/repos/${username}/${repository}/tags`;
	const response = await fetch(url, { headers });
	await defaultResponse(response);
	if (response.ok) return await response.json();
	else throw new Error(`Error fetching tags: ${response.statusText}`);
}
/**
*
* 获取仓库指定分支和指定(单个)目录内的所有文件和目录
* @param { string } [path = ''] 路径名称(可放参数)
* @param { string } [branch = ''] 仓库分支名称
* @param { Object } options
* @param { string } [options.username = 'libnoname'] 仓库拥有者
* @param { string } [options.repository = 'noname'] 仓库名称
* @param { string } [options.accessToken] 身份令牌
* @returns { Promise<({ download_url: string, name: string, path: string, sha: string, size: number, type: 'file' } | { download_url: null, name: string, path: string, sha: string, size: 0, type: 'dir' })[]> }
* @example
* ```js
* getRepoFilesList()
* 	.then(files => console.log(files))
* 	.catch(error => console.error('Failed to fetch files:', error));
* ```
*/
async function getRepoFilesList(path = "", branch, options = {
	username: "libnoname",
	repository: "noname"
}) {
	const { username = "libnoname", repository = "noname", accessToken } = options;
	const headers = Object.assign({}, defaultHeaders);
	if (accessToken) headers["Authorization"] = `token ${accessToken}`;
	let url = `https://api.github.com/repos/${username}/${repository}/contents/${path}`;
	if (typeof branch == "string" && branch.length > 0) {
		const pathURL = new URL(url);
		const searchParams = new URLSearchParams(pathURL.search.slice(1));
		if (searchParams.has("ref")) throw new TypeError(`设置了branch参数后，不应在path参数内拼接ref`);
		searchParams.append("ref", branch);
		url = pathURL.origin + pathURL.pathname + "?" + searchParams.toString();
	}
	const response = await fetch(url, { headers });
	await defaultResponse(response);
	if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
	return (await response.json()).map(({ download_url, name, path, sha, size, type }) => ({
		download_url,
		name,
		path,
		sha,
		size,
		type
	}));
}
export { checkVersion, gainAuthorization, getRepoFilesList, getRepoTags, parseSize };
