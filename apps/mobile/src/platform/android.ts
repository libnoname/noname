import { registerPlugin } from "@capacitor/core";
import type { CreateDirOptions, DirEntry, FileInfo, FileSystemAdapter, FileSystemBootstrap, RemoveOptions } from "../../../core/noname/library/fs/index.js";
import { base64ToArrayBuffer, bytesToBase64, type EntryType } from "./general";

export interface AccessResult {
	granted: boolean;
	rootUri?: string;
}
export interface SafFsPlugin {
	statEntry(options: { entryName: string }): Promise<{ type: EntryType }>;
	readFile(options: { fileName: string }): Promise<{ data: string }>;
	writeFile(options: { path: string; data: string }): Promise<void>;
	getFileList(options: { dir: string }): Promise<{
		folders: string[];
		files: string[];
	}>;
	createDir(options: { dir: string; recursive?: boolean }): Promise<void>;
	fsRemoveEntry(options: { path: string; recursive?: boolean }): Promise<void>;

	hasAccess(): Promise<AccessResult>;
	requestAccess(): Promise<AccessResult>;
}

export async function initializeAndroid(fsBootstrap: FileSystemBootstrap): Promise<FileSystemAdapter> {
	const fs = registerPlugin<SafFsPlugin>("SafFs");
	if (!(await fs.hasAccess()).granted && !(await fs.requestAccess()).granted) {
		throw new Error("未选择游戏目录。请重新启动游戏并授权目录。");
	}
	return new AndroidFileSystemAdapter(fs, fsBootstrap);
}

export class AndroidFileSystemAdapter implements FileSystemAdapter {
	readonly supportMode = "basic";

	constructor(
		private readonly plugin: SafFsPlugin,
		private readonly fsBootstrap: FileSystemBootstrap
	) {}

	async read(path: string): Promise<Uint8Array> {
		const { data } = await this.callFs(path, () => this.plugin.readFile({ fileName: path }));
		return new Uint8Array(base64ToArrayBuffer(data));
	}

	write(path: string, data: Uint8Array): Promise<void> {
		return this.callFs(path, () => {
			if (!(data instanceof Uint8Array)) {
				throw this.fsBootstrap.createError(this.fsBootstrap.ErrorCode.IoError, path, "文件数据必须为 Uint8Array");
			}
			return this.plugin.writeFile({ path, data: bytesToBase64(data) });
		});
	}

	async stat(path: string): Promise<FileInfo | null> {
		const { type } = await this.callFs(path, () => this.plugin.statEntry({ entryName: path }));
		return type === "none" ? null : { type };
	}

	async list(path: string): Promise<DirEntry[]> {
		const { folders, files } = await this.callFs(path, () => this.plugin.getFileList({ dir: path }));
		return [...folders.map(name => ({ name, type: "directory" as const })), ...files.map(name => ({ name, type: "file" as const }))];
	}

	createDir(path: string, options?: CreateDirOptions): Promise<void> {
		return this.callFs(path, () => this.plugin.createDir({ dir: path, recursive: options?.recursive }));
	}

	remove(path: string, options?: RemoveOptions): Promise<void> {
		return this.callFs(path, () => this.plugin.fsRemoveEntry({ path, recursive: options?.recursive }));
	}

	private async callFs<T>(path: string, operation: () => Promise<T>): Promise<T> {
		if (typeof path !== "string") {
			throw this.fsBootstrap.createError(this.fsBootstrap.ErrorCode.InvalidPath, String(path), "路径必须为字符串");
		}
		if (path.includes("\0") || path.includes("\\")) {
			throw this.fsBootstrap.createError(this.fsBootstrap.ErrorCode.InvalidPath, path, "路径包含非法字符");
		}
		try {
			return await operation();
		} catch (error) {
			if (this.fsBootstrap.isError(error)) {
				throw error;
			}
			const code = typeof error === "object" && error !== null && "code" in error ? error.code : undefined;
			const errorCode = Object.values(this.fsBootstrap.ErrorCode).find(value => value === code) ?? this.fsBootstrap.ErrorCode.IoError;
			throw this.fsBootstrap.createError(errorCode, String(path), error instanceof Error ? error.message : undefined, error);
		}
	}
}
