import { registerPlugin } from "@capacitor/core";
import type { FileSystemAdapter, FileSystemBootstrap } from "../../../core/noname/library/fs/index.js";
import { joinFilePath, dataToBase64, base64ToArrayBuffer, bytesToBase64, toTriState, callbackError, type EntryType, type MinimalFileSystem } from "./general";

interface AccessResult {
	granted: boolean;
	rootUri?: string;
}
interface SafFsPlugin extends MinimalFileSystem {
	statEntry(options: { entryName: string; libFs?: true }): Promise<{ type: EntryType }>;
	readFile(options: { fileName: string; libFs?: true }): Promise<{ data: string }>;
	readFileAsText(options: { fileName: string }): Promise<{ data: string }>;
	writeFile(options: { path: string; data: string; libFs?: true }): Promise<void>;
	removeFile(options: { fileName: string }): Promise<void>;
	getFileList(options: { dir: string; libFs?: true }): Promise<{
		folders: string[];
		files: string[];
	}>;
	createDir(options: { dir: string; libFs?: true; recursive?: boolean }): Promise<void>;
	removeDir(options: { dir: string }): Promise<void>;
	fsRemoveEntry(options: { path: string; recursive?: boolean }): Promise<void>;

	hasAccess(): Promise<AccessResult>;
	requestAccess(): Promise<AccessResult>;
}

let fs: SafFsPlugin;

export async function initializeAndroid(fsBootstrap: FileSystemBootstrap): Promise<{ fs: MinimalFileSystem; adapter: FileSystemAdapter }> {
	fs = registerPlugin<SafFsPlugin>("SafFs");
	if (!(await fs.hasAccess()).granted && !(await fs.requestAccess()).granted) {
		throw new Error("未选择游戏目录。请重新启动游戏并授权目录。");
	}
	return { fs, adapter: createAndroidAdapter(fs, fsBootstrap) };
}

function createAndroidAdapter(plugin: SafFsPlugin, fsBootstrap: FileSystemBootstrap): FileSystemAdapter {
	async function callFs<T>(path: string, operation: () => Promise<T>) {
		try {
			return await operation();
		} catch (error) {
			const code = typeof error === "object" && error !== null && "code" in error ? error.code : undefined;
			const errorCode = Object.values(fsBootstrap.ErrorCode).find(value => value === code) ?? fsBootstrap.ErrorCode.IoError;
			throw fsBootstrap.createError(errorCode, String(path), error instanceof Error ? error.message : undefined, error);
		}
	}

	return {
		supportMode: "basic",
		async read(path) {
			const { data } = await callFs(path, () => plugin.readFile({ fileName: path, libFs: true }));
			return new Uint8Array(base64ToArrayBuffer(data));
		},
		write(path, data) {
			return callFs(path, () => plugin.writeFile({ path, data: bytesToBase64(data), libFs: true }));
		},
		async stat(path) {
			const { type } = await callFs(path, () => plugin.statEntry({ entryName: path, libFs: true }));
			return type === "none" ? null : { type };
		},
		async list(path) {
			const { folders, files } = await callFs(path, () => plugin.getFileList({ dir: path, libFs: true }));
			return [...folders.map(name => ({ name, type: "directory" as const })), ...files.map(name => ({ name, type: "file" as const }))];
		},
		createDir(path, options) {
			return callFs(path, () => plugin.createDir({ dir: path, libFs: true, recursive: options?.recursive }));
		},
		remove(path, options) {
			return callFs(path, () => plugin.fsRemoveEntry({ path, recursive: options?.recursive }));
		},
	};
}

export function attachAndroidFileSystem(game: any): void {
	game.checkFile = function checkFile(fileName, callback, onerror) {
		fs
			.statEntry({ entryName: fileName })
			.then(result => callback?.(toTriState(result.type, "file")))
			.catch(error => callbackError(onerror, error));
	};

	game.checkDir = function checkDir(dir, callback, onerror) {
		fs
			.statEntry({ entryName: dir })
			.then(result => callback?.(toTriState(result.type, "directory")))
			.catch(error => callbackError(onerror, error));
	};

	game.readFile = function readFile(fileName, callback = (_: any) => {}, onerror = () => {}) {
		fs
			.readFile({ fileName })
			.then(result => callback(base64ToArrayBuffer(result.data)))
			.catch(error => callbackError(onerror, error));
	};

	game.readFileAsText = function readFileAsText(fileName, callback = (_: any) => {}, onerror = () => {}) {
		fs
			.readFileAsText({ fileName })
			.then(result => callback(result.data))
			.catch(error => callbackError(onerror, error));
	};

	game.writeFile = function writeFile(data, path, name, callback = () => {}) {
		fs
			.createDir({ dir: path })
			.then(async () => {
				await fs.writeFile({
					path: joinFilePath(path, name),
					data: await dataToBase64(data),
				});
			})
			.then(() => callback(), callback);
	};

	game.removeFile = function removeFile(fileName, callback = (_?: any) => {}, onerror = () => {}) {
		fs
			.removeFile({ fileName })
			.then(() => callback())
			.catch(error => {
				callback(error);
				callbackError(onerror, error);
			});
	};

	game.getFileList = function getFileList(dir, callback = (_folders: any, _files: any) => {}, onerror) {
		fs
			.getFileList({ dir })
			.then(result => callback(result.folders, result.files))
			.catch(error => callbackError(onerror, error));
	};

	game.ensureDirectory = function ensureDirectory(list, callback = () => {}, file = false) {
		let pathArray = typeof list == "string" ? list.split("/") : list;
		if (file) {
			pathArray = pathArray.slice(0, -1);
		}
		game.createDir?.(pathArray.join("/"), callback, console.error);
	};

	game.createDir = function createDir(directory, successCallback = () => {}, errorCallback = console.error) {
		fs
			.createDir({ dir: directory })
			.then(() => successCallback())
			.catch(error => callbackError(errorCallback, error));
	};

	game.removeDir = function removeDir(directory, successCallback = () => {}, errorCallback = console.error) {
		fs
			.removeDir({ dir: directory })
			.then(() => successCallback())
			.catch(error => callbackError(errorCallback, error));
	};
}
