import { registerPlugin } from "@capacitor/core";
import type { CreateDirOptions, DirEntry, FileInfo, FileSystemAdapter, FileSystemBootstrap, FileType, RemoveOptions } from "../../../core/noname/library/fs/index.js";
import { base64ToArrayBuffer, bytesToBase64 } from "./general";

export interface BundledFileSystem {
	fsStat(options: { path: string }): Promise<{ type: FileType | "none"; size?: number; createdAt?: number; modifiedAt?: number; accessedAt?: number }>;
	fsList(options: { path: string }): Promise<{ entries: DirEntry[] }>;
	fsReadFile(options: { path: string }): Promise<{ data: string }>;
	fsWriteFile(options: { path: string; data: string }): Promise<void>;
	fsCreateDir(options: { path: string; recursive?: boolean }): Promise<void>;
	fsRemoveEntry(options: { path: string; recursive?: boolean }): Promise<void>;
}

export function initializeIos(fsBootstrap: FileSystemBootstrap): FileSystemAdapter {
	const PREBUILD_DIRECTORIES = ["image/character", "audio/skill", "audio/die", "extension"];

	const bundleFs = registerPlugin<BundledFileSystem>("BundledFileSystem");
	const adapter = new IosFileSystemAdapter(bundleFs, fsBootstrap);
	for (const folder of PREBUILD_DIRECTORIES) {
		adapter.createDir(folder, { recursive: true }).catch(console.error);
	}
	return adapter;
}

export class IosFileSystemAdapter implements FileSystemAdapter {
	readonly supportMode = "basic";

	constructor(
		private readonly plugin: BundledFileSystem,
		private readonly fsBootstrap: FileSystemBootstrap
	) {}

	async read(path: string): Promise<Uint8Array> {
		const { data } = await this.callFs(path, () => this.plugin.fsReadFile({ path }));
		return new Uint8Array(base64ToArrayBuffer(data));
	}

	write(path: string, data: Uint8Array): Promise<void> {
		return this.callFs(path, () => {
			if (!(data instanceof Uint8Array)) {
				throw this.fsBootstrap.createError(this.fsBootstrap.ErrorCode.IoError, path, "文件数据必须为 Uint8Array");
			}
			return this.plugin.fsWriteFile({ path, data: bytesToBase64(data) });
		});
	}

	async stat(path: string): Promise<FileInfo | null> {
		const { type, size, createdAt, modifiedAt, accessedAt } = await this.callFs(path, () => this.plugin.fsStat({ path }));
		return type === "none"
			? null
			: {
					type,
					size,
					createdAt: createdAt === undefined ? undefined : new Date(createdAt),
					modifiedAt: modifiedAt === undefined ? undefined : new Date(modifiedAt),
					accessedAt: accessedAt === undefined ? undefined : new Date(accessedAt),
				};
	}

	async list(path: string): Promise<DirEntry[]> {
		const { entries } = await this.callFs(path, () => this.plugin.fsList({ path }));
		return entries;
	}

	createDir(path: string, options?: CreateDirOptions): Promise<void> {
		return this.callFs(path, () => this.plugin.fsCreateDir({ path, recursive: options?.recursive }));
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
