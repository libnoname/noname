import { registerPlugin } from "@capacitor/core";
import type { FileSystemAdapter, FileSystemBootstrap } from "../../../core/noname/library/fs/index.js";
import { base64ToArrayBuffer, bytesToBase64, type EntryType } from "./general";

interface AccessResult {
	granted: boolean;
	rootUri?: string;
}
interface SafFsPlugin {
	statEntry(options: { entryName: string; libFs?: true }): Promise<{ type: EntryType }>;
	readFile(options: { fileName: string; libFs?: true }): Promise<{ data: string }>;
	writeFile(options: { path: string; data: string; libFs?: true }): Promise<void>;
	getFileList(options: { dir: string; libFs?: true }): Promise<{
		folders: string[];
		files: string[];
	}>;
	createDir(options: { dir: string; libFs?: true; recursive?: boolean }): Promise<void>;
	fsRemoveEntry(options: { path: string; recursive?: boolean }): Promise<void>;

	hasAccess(): Promise<AccessResult>;
	requestAccess(): Promise<AccessResult>;
}

export async function initializeAndroid(fsBootstrap: FileSystemBootstrap): Promise<FileSystemAdapter> {
	const fs = registerPlugin<SafFsPlugin>("SafFs");
	if (!(await fs.hasAccess()).granted && !(await fs.requestAccess()).granted) {
		throw new Error("未选择游戏目录。请重新启动游戏并授权目录。");
	}
	return createAndroidAdapter(fs, fsBootstrap);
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
