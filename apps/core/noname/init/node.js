//@ts-nocheck
import { checkVersion } from "../library/update.js";
import { installLegacyFileSystemBackport } from "../library/fs/backport.js";

export default function nodeReady({ lib, game, get, _status, ui, fsBootstrap }) {
	// 处理Node环境下的http情况
	if (typeof window.process == "object" && typeof window.__dirname == "string") {
		// 在http环境下修改__dirname和require的逻辑
		if (window.__dirname.endsWith("electron.asar\\renderer") || window.__dirname.endsWith("electron.asar/renderer")) {
			const path = require("path");
			if (window.process.platform === "darwin") {
				//@ts-ignore
				window.__dirname = path.join(window.process.resourcesPath, "app");
			} else {
				window.__dirname = path.join(path.resolve(), "resources/app");
			}
			const oldRequire = window.require;
			// @ts-expect-error ignore
			window.require = function (moduleId) {
				try {
					return oldRequire(moduleId);
				} catch {
					return oldRequire(path.join(window.__dirname, moduleId));
				}
			};
			Object.entries(oldRequire).forEach(([key, value]) => {
				window.require[key] = value;
			});
		}
		// 	// 增加导入ts的逻辑
		// 	window.require.extensions[".ts"] = function (module, filename) {
		// 		// @ts-expect-error ignore
		// 		const _compile = module._compile;
		// 		// @ts-expect-error ignore
		// 		module._compile = function (code, fileName) {
		// 			/**
		// 			 *
		// 			 * @type { import("typescript") }
		// 			 */
		// 			// @ts-expect-error ignore
		// 			const ts = require("typescript");
		// 			// 使用ts compiler对ts文件进行编译
		// 			const result = ts.transpile(
		// 				code,
		// 				{
		// 					module: ts.ModuleKind.CommonJS,
		// 					target: ts.ScriptTarget.ES2020,
		// 					inlineSourceMap: true,
		// 					resolveJsonModule: true,
		// 					esModuleInterop: true,
		// 				},
		// 				fileName
		// 			);
		// 			// 使用默认的js编译函数获取返回值
		// 			return _compile.call(this, result, fileName);
		// 		};
		// 		// @ts-expect-error ignore
		// 		module._compile(require("fs").readFileSync(filename, "utf8"), filename);
		// 	};
	}
	const versions = window.process.versions;
	// @ts-expect-error ignore
	const electronVersion = parseFloat(versions.electron);
	lib.node = {
		fs: require("fs"),
		path: require("path"),
		debug() {
			let remote;
			if (electronVersion >= 14) {
				// @ts-expect-error ignore
				remote = require("@electron/remote");
			} else {
				// @ts-expect-error ignore
				remote = require("electron").remote;
			}
			remote.getCurrentWindow().toggleDevTools();
		},
	};
	lib.path = lib.node.path;

	game.download = function (url, folder, onsuccess, onerror, dev, onprogress) {
		if (!url.startsWith("http")) {
			url = get.url(dev) + url;
		}
		game.ensureDirectory(
			folder,
			function () {
				try {
					var file = lib.node.fs.createWriteStream(__dirname + "/" + folder);
				} catch (e) {
					onerror();
				}
				lib.config.brokenFile.add(folder);
				game.saveConfigValue("brokenFile");
				if (!lib.node.http) {
					lib.node.http = require("http");
				}
				if (!lib.node.https) {
					lib.node.https = require("https");
				}
				var opts = require("url").parse(encodeURI(url));
				opts.headers = { "User-Agent": "AppleWebkit" };
				(url.startsWith("https") ? lib.node.https : lib.node.http).get(opts, function (response) {
					var stream = response.pipe(file);
					stream.on("finish", function () {
						lib.config.brokenFile.remove(folder);
						game.saveConfigValue("brokenFile");
						if (onsuccess) {
							onsuccess();
						}
					});
					stream.on("error", onerror);
					if (onprogress) {
						var streamInterval = setInterval(function () {
							if (stream.closed) {
								clearInterval(streamInterval);
							} else {
								onprogress(stream.bytesWritten);
							}
						}, 200);
					}
				});
			},
			true
		);
	};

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
		var versions = window.process.versions;
		var electronVersion = parseFloat(versions.electron);
		var remote;
		if (electronVersion >= 14) {
			remote = require("@electron/remote");
		} else {
			remote = require("electron").remote;
		}
		var thisWindow = remote.getCurrentWindow();
		thisWindow.destroy();
		window.process.exit();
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
	game.checkFile = function (fileName, callback, onerror) {
		let filePath = __dirname + "/" + fileName;

		// 如果路径不存在，则无需再尝试获取信息
		if (!lib.node.fs.existsSync(filePath)) {
			callback?.(-1);
			return;
		}

		lib.node.fs.stat(filePath, (err, stat) => {
			if (err) {
				// 如果是无法访问的情况，则按照函数需求返回-1
				if (err.code === "EACCES") {
					callback?.(-1);
				}
				// 反之则直接将err传入onerror
				else {
					onerror?.(err);
				}
				return;
			}

			callback?.(stat.isFile() ? 1 : 0);
		});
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
	game.checkDir = function (dir, callback, onerror) {
		let dirPath = __dirname + "/" + dir;

		// 如果路径不存在，则无需再尝试获取信息
		if (!lib.node.fs.existsSync(dirPath)) {
			callback?.(-1);
			return;
		}

		lib.node.fs.stat(dirPath, (err, stat) => {
			if (err) {
				// 如果是无法访问的情况，则按照函数需求返回-1
				if (err.code === "EACCES") {
					callback?.(-1);
				}
				// 反之则直接将err传入onerror
				else {
					onerror?.(err);
				}
				return;
			}

			callback?.(stat.isDirectory() ? 1 : 0);
		});
	};

	game.readFile = function (filename, callback, onerror) {
		lib.node.fs.readFile(__dirname + "/" + filename, function (err, data) {
			if (err) {
				onerror(err);
			} else {
				callback(data);
			}
		});
	};
	game.readFileAsText = function (filename, callback, onerror) {
		lib.node.fs.readFile(__dirname + "/" + filename, "utf-8", function (err, data) {
			if (err) {
				onerror(err);
			} else {
				callback(data);
			}
		});
	};
	game.writeFile = function (data, path, name, callback) {
		game.ensureDirectory(
			path || ".",
			function () {
				if (Object.prototype.toString.call(data) == "[object File]") {
					var fileReader = new FileReader();
					fileReader.onload = function (e) {
						game.writeFile(e.target.result, path, name, callback);
					};
					fileReader.readAsArrayBuffer(data, "UTF-8");
				} else {
					lib.node.fs.writeFile(__dirname + "/" + path + "/" + name, typeof data == "string" ? data : new Uint8Array(data), null, callback);
				}
			},
			false,
			callback
		);
	};
	game.removeFile = function (filename, callback) {
		lib.node.fs.unlink(__dirname + "/" + filename, callback || function () {});
	};
	game.getFileList = (dir, success, failure) => {
		var files = [],
			folders = [];
		dir = __dirname + "/" + dir;
		if (typeof failure == "undefined") {
			failure = err => {
				throw err;
			};
		} else if (failure == null) {
			failure = () => {};
		}
		try {
			lib.node.fs.readdir(dir, (err, filelist) => {
				if (err) {
					failure(err);
					return;
				}
				for (var i = 0; i < filelist.length; i++) {
					if (filelist[i][0] != "." && filelist[i][0] != "_") {
						if (lib.node.fs.statSync(dir + "/" + filelist[i]).isDirectory()) {
							folders.push(filelist[i]);
						} else {
							files.push(filelist[i]);
						}
					}
				}
				success(folders, files);
			});
		} catch (e) {
			failure(e);
		}
	};
	game.ensureDirectory = (list, callback, file, onerror = console.error) => {
		const directoryList = typeof list == "string" ? [list] : list.slice().reverse(),
			number = file ? 1 : 0,
			access = (path, directory, createDirectory) => {
				if (directory.length <= number) {
					return Promise.resolve(createDirectory());
				}
				path += `/${directory.pop()}`;
				const fullPath = `${__dirname}${path}`;
				return new Promise((resolve, reject) =>
					lib.node.fs.access(fullPath, errnoException => {
						if (errnoException) {
							reject();
						} else {
							resolve();
						}
					})
				)
					.catch(
						() =>
							new Promise((resolve, reject) =>
								lib.node.fs.mkdir(fullPath, errnoException => {
									if (errnoException) {
										reject(errnoException);
									} else {
										resolve();
									}
								})
							)
					)
					.then(() => access(path, directory, createDirectory));
			};
		new Promise((resolve, reject) => {
			const createDirectory = () => {
				if (directoryList.length) {
					access("", directoryList.pop().split("/").reverse(), createDirectory).catch(reject);
				} else {
					resolve();
				}
			};
			createDirectory();
		}).then(() => {
			if (typeof callback == "function") callback();
		}, onerror);
	};
	game.createDir = (directory, successCallback, errorCallback) => {
		const target = lib.node.path.join(__dirname, directory);
		if (lib.node.fs.existsSync(target)) {
			// 修改逻辑，路径存在且是文件才会报错
			if (!lib.node.fs.lstatSync(target).isDirectory()) {
				if (typeof errorCallback == "function") {
					errorCallback(new Error(`${target}文件已存在`));
				} else if (typeof successCallback == "function") {
					successCallback();
				}
			} else if (typeof successCallback == "function") {
				successCallback();
			}
		} else if (checkVersion(process.versions.node, "10.12.0") > -1) {
			lib.node.fs.mkdir(target, { recursive: true }, e => {
				if (e) {
					if (typeof errorCallback == "function") {
						errorCallback(e);
					} else {
						throw e;
					}
				} else {
					if (typeof successCallback == "function") {
						successCallback();
					}
				}
			});
		} else {
			const paths = directory.split("/").reverse();
			let path = __dirname;
			const redo = () => {
				path = lib.node.path.join(path, paths.pop());
				const exists = lib.node.fs.existsSync(path);
				const callback = e => {
					if (e) {
						if (typeof errorCallback != "function") {
							throw e;
						}
						errorCallback(e);
						return;
					}
					if (paths.length) {
						return redo();
					}
					if (typeof successCallback == "function") {
						successCallback();
					}
				};
				if (!exists) {
					lib.node.fs.mkdir(path, callback);
				} else {
					callback();
				}
			};
			redo();
		}
	};
	game.removeDir = (directory, successCallback, errorCallback) => {
		const target = lib.node.path.join(__dirname, directory);
		if (!lib.node.fs.existsSync(target)) {
			if (typeof errorCallback == "function") {
				errorCallback(new Error(`${target}不存在`));
			}
		} else if (!lib.node.fs.lstatSync(target).isDirectory()) {
			if (typeof errorCallback == "function") {
				errorCallback(new Error(`${target}不是文件夹`));
			}
		} else if (checkVersion(process.versions.node, "12.10.0") > -1) {
			lib.node.fs.rmdir(target, { recursive: true }, e => {
				if (e) {
					if (typeof errorCallback == "function") {
						errorCallback(e);
					} else {
						throw e;
					}
				} else {
					if (typeof successCallback == "function") {
						successCallback();
					}
				}
			});
		} else {
			const deleteFolderRecursive = path => {
				if (!lib.node.fs.existsSync(path)) {
					return;
				}
				lib.node.fs.readdirSync(path).forEach(file => {
					const currentPath = `${path}/${file}`;
					if (lib.node.fs.lstatSync(currentPath).isDirectory()) {
						deleteFolderRecursive(currentPath);
					} else {
						lib.node.fs.unlinkSync(currentPath);
					}
				});
				lib.node.fs.rmdirSync(path);
				if (path === target && typeof successCallback == "function") {
					successCallback();
				}
			};
			try {
				deleteFolderRecursive(target);
			} catch (e) {
				if (typeof errorCallback == "function") {
					errorCallback(e);
				} else {
					throw e;
				}
			}
		}
	};
	installLegacyFileSystemBackport(lib, game, fsBootstrap);
	if (ui.updateUpdate) {
		ui.updateUpdate();
	}
}
