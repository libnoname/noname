import { registerPlugin } from "@capacitor/core";
import type { DirEntry, FileSystemAdapter, FileSystemBootstrap, FileType } from "../../../core/noname/library/fs/index.js";
import { base64ToArrayBuffer, bytesToBase64 } from "./general";

interface BundledFileSystem {
	fsStat(options: { path: string }): Promise<{ type: FileType | "none" }>;
	fsList(options: { path: string }): Promise<{ entries: DirEntry[] }>;
	fsReadFile(options: { path: string }): Promise<{ data: string }>;
	fsWriteFile(options: { path: string; data: string }): Promise<void>;
	fsCreateDir(options: { path: string; recursive?: boolean }): Promise<void>;
	fsRemoveEntry(options: { path: string; recursive?: boolean }): Promise<void>;
}

export function initializeIos(fsBootstrap: FileSystemBootstrap): FileSystemAdapter {
	const PREBUILD_DIRECTORIES = ["image/character", "audio/skill", "audio/die", "extension"];

	const bundleFs = registerPlugin<BundledFileSystem>("BundledFileSystem");
	const adapter = createIosAdapter(bundleFs, fsBootstrap);
	for (const folder of PREBUILD_DIRECTORIES) {
		adapter.createDir(folder, { recursive: true }).catch(console.error);
	}
	return adapter;
}

function createIosAdapter(plugin: BundledFileSystem, fsBootstrap: FileSystemBootstrap): FileSystemAdapter {
	return {
		supportMode: "basic",
		async read(path) {
			const { data } = await callFs(path, () => plugin.fsReadFile({ path }));
			return new Uint8Array(base64ToArrayBuffer(data));
		},
		write(path, data) {
			return callFs(path, () => {
				if (!(data instanceof Uint8Array)) {
					throw fsBootstrap.createError(fsBootstrap.ErrorCode.IoError, path, "文件数据必须为 Uint8Array");
				}
				return plugin.fsWriteFile({ path, data: bytesToBase64(data) });
			});
		},
		async stat(path) {
			const { type } = await callFs(path, () => plugin.fsStat({ path }));
			return type === "none" ? null : { type };
		},
		async list(path) {
			const { entries } = await callFs(path, () => plugin.fsList({ path }));
			return entries;
		},
		createDir(path, options) {
			return callFs(path, () => plugin.fsCreateDir({ path, recursive: options?.recursive }));
		},
		remove(path, options) {
			return callFs(path, () => plugin.fsRemoveEntry({ path, recursive: options?.recursive }));
		},
	};

	async function callFs<T>(path: string, operation: () => Promise<T>) {
		if (typeof path !== "string") {
			throw fsBootstrap.createError(fsBootstrap.ErrorCode.InvalidPath, String(path), "路径必须为字符串");
		}
		try {
			return await operation();
		} catch (error) {
			if (fsBootstrap.isError(error)) {
				throw error;
			}
			const code = typeof error === "object" && error !== null && "code" in error ? error.code : undefined;
			const errorCode = Object.values(fsBootstrap.ErrorCode).find(value => value === code) ?? fsBootstrap.ErrorCode.IoError;
			throw fsBootstrap.createError(errorCode, String(path), error instanceof Error ? error.message : undefined, error);
		}
	}
}
