import { FileSystemError, FileSystemErrorCode } from "./errors.js";
import type { FileHandle } from "./handle.js";
import type { CreateDirOptions, DirEntry, FileInfo, OpenOptions, RemoveOptions } from "./types.js";

/**
 * `basic` 与 `full` 共用的 6 个操作。
 *
 * 路径解析、根目录越界检查与平台错误映射由适配器负责；`readText` 等内置便捷方法由核心提供。
 */
export interface FileSystemAdapterOperations {
	read(path: string): Promise<Uint8Array>;

	write(path: string, data: Uint8Array): Promise<void>;

	stat(path: string): Promise<FileInfo | null>;

	list(path: string): Promise<DirEntry[]>;

	createDir(path: string, options?: CreateDirOptions): Promise<void>;

	remove(path: string, options?: RemoveOptions): Promise<void>;
}

/**
 * `basic` 档适配器接口：仅包含与旧版 `game.*` 对应的基础文件操作（不含 `open()`）。
 */
export interface FileSystemAdapter extends FileSystemAdapterOperations {
	readonly supportMode: "basic";
}

/**
 * `full` 档适配器接口：在 `basic` 之上提供文件句柄。
 */
export interface FullFileSystemAdapter extends FileSystemAdapterOperations {
	readonly supportMode: "full";

	open(path: string, options?: OpenOptions): Promise<FileHandle>;
}

/**
 * 宿主可安装的适配器联合类型；核心根据 `supportMode` 区分档位，无需类型断言。
 */
export type InstallableFileSystemAdapter = FileSystemAdapter | FullFileSystemAdapter;

/**
 * 未安装适配器时的占位实现：仅作核心默认值，不能传给 `install()`。
 */
export interface UnsupportedFileSystemAdapter extends FileSystemAdapterOperations {
	readonly supportMode: "none";
}

/**
 * `FileSystem` 能持有的适配器：可安装的两个档位，加上 `none` 档的默认实现。
 */
export type AnyFileSystemAdapter = InstallableFileSystemAdapter | UnsupportedFileSystemAdapter;

/**
 * 在运行环境尚未提供文件系统实现时使用的默认适配器。
 */
export class DefaultFileSystemAdapter implements UnsupportedFileSystemAdapter {
	readonly supportMode = "none";

	async read(path: string): Promise<Uint8Array> {
		throw this.createError(path);
	}

	async write(path: string, _data: Uint8Array): Promise<void> {
		throw this.createError(path);
	}

	async stat(path: string): Promise<FileInfo | null> {
		throw this.createError(path);
	}

	async list(path: string): Promise<DirEntry[]> {
		throw this.createError(path);
	}

	async createDir(path: string, _options?: CreateDirOptions): Promise<void> {
		throw this.createError(path);
	}

	async remove(path: string, _options?: RemoveOptions): Promise<void> {
		throw this.createError(path);
	}

	private createError(path: string): FileSystemError {
		return new FileSystemError(FileSystemErrorCode.NotSupported, path, {
			cause: new Error("File system adapter has not been initialized, or platform doesn't support file system"),
		});
	}
}
