//@ts-nocheck
import { installLegacyFileSystemBackport } from "../library/fs/backport.js";

export default async function browserReady({ lib, game, fsBootstrap }) {
	lib.path = (await import("path-browserify-esm")).default;

	try {
		await fetch(backendURL("/checkFile", { fileName: "noname.js" }))
			.then(response => response.json())
			.then(result => {
				if (!result?.success) throw new Error(result.errorMsg);
			});
	} catch (e) {
		console.error("文件读写函数初始化失败:", e);
		return;
	}

	game.export = function (data, name) {
		if (typeof data === "string") {
			data = new Blob([data], { type: "text/plain" });
		}
		let fileNameToSaveAs = name || "noname";
		fileNameToSaveAs = fileNameToSaveAs.replace(/\\|\/|:|\?|"|\*|<|>|\|/g, "-");

		const downloadLink = document.createElement("a");
		downloadLink.download = fileNameToSaveAs;
		downloadLink.innerHTML = "Download File";
		downloadLink.href = window.URL.createObjectURL(data);
		downloadLink.click();
	};

	game.exit = function () {
		window.onbeforeunload = null;
		window.close();
	};

	game.open = function (url) {
		window.open(url);
	};

	/**
	 * 检查指定的路径是否是一个文件
	 *
	 * @param {string} fileName - 需要查询的路径
	 * @param {(result: -1 | 0 | 1) => void} [callback] - 回调函数；接受的参数意义如下:
	 *  - `-1`: 路径不存在或无法访问
	 *  - `0`: 路径的内容不是文件
	 *  - `1`: 路径的内容是文件
	 * @param {(err: Error) => void} [onerror] - 接收错误的回调函数
	 * @return {void} - 由于三端的异步需求和历史原因，文件管理必须为回调异步函数
	 */
	game.checkFile = function checkFile(fileName, callback, onerror) {
		fetch(backendURL("/checkFile", { fileName }))
			.then(response => response.json())
			.then(result => {
				if (result) {
					if (result.success) {
						switch (result.data) {
							case "file":
								callback?.(1);
								return;
							case "directory":
								callback?.(0);
								return;
							default:
								callback?.(-1);
								return;
						}
					}
				}

				onerror?.(result?.errorMsg);
			})
			.catch(onerror);
	};

	/**
	 * 检查指定的路径是否是一个目录
	 *
	 * @param {string} dir - 需要查询的路径
	 * @param {(result: -1 | 0 | 1) => void} [callback] - 回调函数；接受的参数意义如下:
	 *  - `-1`: 路径不存在或无法访问
	 *  - `0`: 路径的内容不是目录
	 *  - `1`: 路径的内容是目录
	 * @param {(err: Error) => void} [onerror] - 接收错误的回调函数
	 * @return {void} - 由于三端的异步需求和历史原因，文件管理必须为回调异步函数
	 */
	game.checkDir = function checkDir(dir, callback, onerror) {
		fetch(backendURL("/checkDir", { dir }))
			.then(response => response.json())
			.then(result => {
				if (result) {
					if (result.success) {
						switch (result.data) {
							case "file":
								callback?.(0);
								return;
							case "directory":
								callback?.(1);
								return;
							default:
								callback?.(-1);
								return;
						}
					}
				}

				onerror?.(result?.errorMsg);
			})
			.catch(onerror);
	};

	game.readFile = function readFile(fileName, callback = () => {}, error = () => {}) {
		fetch(backendURL("/readFile", { fileName }))
			.then(response => response.json())
			.then(result => {
				if (result?.success) {
					const data = result.data;

					/** @type {Uint8Array} */
					let buffer;
					if (typeof data == "string") {
						buffer = Uint8Array.fromBase64(data);
					} else if (Array.isArray(data)) {
						buffer = new Uint8Array(data);
					}

					callback(buffer.buffer);
				} else {
					error(result?.errorMsg);
				}
			})
			.catch(error);
	};

	game.readFileAsText = function readFileAsText(fileName, callback = () => {}, error = () => {}) {
		fetch(backendURL("/readFileAsText", { fileName }))
			.then(response => response.json())
			.then(result => {
				if (result?.success) {
					callback(result.data);
				} else {
					error(result?.errorMsg);
				}
			})
			.catch(error);
	};

	game.writeFile = function writeFile(data, path, name, callback = () => {}) {
		const fail = error => callback(toFileOperationError(error, "写入文件失败"));
		new Promise((resolve, reject) => {
			game.ensureDirectory(path || ".", resolve, false, reject);
		})
			.then(async () => {
				const contents = isBlob(data) ? await data.arrayBuffer() : data;
				const filePath = path === "" || path.endsWith("/") ? path + name : `${path}/${name}`;
				const response = await fetch("/writeFile", {
					method: "post",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						data: toWritePayload(contents),
						path: filePath,
					}),
				});
				return response.json();
			})
			.then(result => {
				if (result?.success) {
					callback();
				} else {
					fail(result?.errorMsg);
				}
			}, fail);
	};

	game.removeFile = function removeFile(fileName, callback, onerror = () => {}) {
		const done = typeof callback === "function" ? callback : undefined;
		const fail = error => (done ?? onerror)(toFileOperationError(error, "删除文件失败"));
		fetch(backendURL("/removeFile", { fileName }))
			.then(response => response.json())
			.then(result => {
				if (result?.success) {
					done?.();
				} else {
					fail(result?.errorMsg);
				}
			}, fail);
	};

	game.getFileList = function getFileList(dir, callback = () => {}, onerror) {
		fetch(backendURL("/getFileList", { dir }))
			.then(async response => {
				const result = await response.json();
				if (!response.ok || result?.success !== true) {
					throw toFileOperationError(result?.errorMsg, "Cannot get available resource.");
				}

				const { data } = result;
				if (!Array.isArray(data?.folders) || !Array.isArray(data?.files) || !data.folders.every(name => typeof name === "string") || !data.files.every(name => typeof name === "string")) {
					throw new Error("Invalid file list response.");
				}
				return data;
			})
			.then(
				({ folders, files }) => callback(folders, files),
				error => onerror?.(toFileOperationError(error, "Cannot get available resource."))
			);
	};

	game.ensureDirectory = function ensureDirectory(list, callback = () => {}, file = false, onerror = console.error) {
		let pathArray = typeof list == "string" ? list.split("/") : list;
		if (file) {
			pathArray = pathArray.slice(0, -1);
		}
		game.createDir(pathArray.join("/"), callback, onerror);
	};

	game.createDir = function createDir(directory, successCallback = () => {}, errorCallback = () => {}) {
		fetch(backendURL("/createDir", { dir: directory }))
			.then(response => response.json())
			.then(result => {
				if (result?.success) {
					successCallback();
				} else {
					errorCallback(new Error("创建文件夹失败"));
				}
			})
			.catch(errorCallback);
	};
	game.removeDir = function removeDir(directory, successCallback = () => {}, errorCallback = () => {}) {
		fetch(backendURL("/removeDir", { dir: directory }))
			.then(response => response.json())
			.then(result => {
				if (result?.success) {
					successCallback();
				} else {
					errorCallback(new Error("删除文件夹失败"));
				}
			})
			.catch(errorCallback);
	};
	installLegacyFileSystemBackport(lib, game, fsBootstrap);
}

/** 后端接口通过查询字符串接收路径，需要编码，避免 `&`、`#` 等字符破坏请求 */
function backendURL(route, params) {
	return `${route}?${new URLSearchParams(params)}`;
}

function toFileOperationError(error, fallback) {
	if (error instanceof Error) return error;
	return new Error(typeof error === "string" && error ? error : fallback);
}

function isBlob(data) {
	const tag = Object.prototype.toString.call(data);
	return (tag == "[object Blob]" || tag == "[object File]") && typeof data.arrayBuffer == "function";
}

/** 二进制视图只取自身 `byteOffset`/`byteLength` 覆盖的字节 */
function toWritePayload(data) {
	if (typeof data == "string") return data;
	if (ArrayBuffer.isView(data)) return Array.from(new Uint8Array(data.buffer, data.byteOffset, data.byteLength));
	return Array.from(new Uint8Array(data));
}
