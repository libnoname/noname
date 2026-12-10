/**
 * 文件系统能力档位。
 *
 * - `none`：未安装适配器，调用任何文件操作都会抛出 `NOT_SUPPORTED` 错误
 * - `basic`：与历史 `game.*` 文件管理能力一致，无法 `open()`
 * - `full`：额外提供可读写的文件句柄
 */
export type FileSystemSupportMode = "none" | "basic" | "full";

export interface OpenOptions {
	read?: boolean;
	write?: boolean;
	create?: boolean;
	createNew?: boolean;
	truncate?: boolean;
	append?: boolean;
}

export interface RemoveOptions {
	recursive?: boolean;
}

export interface CreateDirOptions {
	recursive?: boolean;
}

export type FileType = "file" | "directory" | "other";

export interface FileInfo {
	type: FileType;
	size?: number;
	createdAt?: Date;
	modifiedAt?: Date;
	accessedAt?: Date;
}

export interface DirEntry {
	name: string;
	type: FileType;
}
