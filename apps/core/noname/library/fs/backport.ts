import type { FileSystemAdapter } from "./adapter.js";
import type { FileSystemBootstrap } from "./bootstrap.js";
import { FileSystemError, FileSystemErrorCode } from "./errors.js";
import type { FileSystem } from "./file-system.js";
import type { LegacyFileSystemGameTarget } from "./legacy.js";
import type { CreateDirOptions, DirEntry, FileInfo, RemoveOptions } from "./types.js";

const REQUIRED_METHODS = ["readFile", "writeFile", "checkFile", "checkDir", "getFileList", "createDir", "removeFile", "removeDir"] as const;
type LegacyBackend = Required<Pick<LegacyFileSystemGameTarget, (typeof REQUIRED_METHODS)[number]>>;

/** 仅在宿主尚未安装文件系统、且旧文件回调齐备时，补装 basic 档 lib.fs。 */
export function installLegacyFileSystemBackport(lib: { fs: FileSystem }, game: LegacyFileSystemGameTarget, bootstrap: FileSystemBootstrap): void {
	if (lib.fs.supportMode !== "none" || REQUIRED_METHODS.some(name => typeof game[name] !== "function")) {
		return;
	}
	bootstrap.install(new LegacyFileSystemAdapter(game as LegacyBackend));
}

/** 使用旧 game.* 作为后端；不会反向覆写 game.*，避免与正向兼容层形成循环。 */
class LegacyFileSystemAdapter implements FileSystemAdapter {
	readonly supportMode = "basic";

	constructor(private readonly game: LegacyBackend) {}

	async read(path: string): Promise<Uint8Array> {
		const normalized = normalizePath(path);
		const info = await this.stat(path);
		if (!info) throw new FileSystemError(FileSystemErrorCode.NotFound, path);
		if (info.type !== "file") throw new FileSystemError(FileSystemErrorCode.NotFile, path);
		const data = await this.call<ArrayBuffer | ArrayBufferView>(path, (resolve, reject) => this.game.readFile(normalized, resolve, reject));
		return ArrayBuffer.isView(data) ? new Uint8Array(data.buffer, data.byteOffset, data.byteLength) : new Uint8Array(data);
	}

	async write(path: string, data: Uint8Array): Promise<void> {
		const normalized = normalizePath(path);
		const separator = normalized.lastIndexOf("/");
		const directory = separator < 0 ? "." : normalized.slice(0, separator);
		const name = normalized.slice(separator + 1);
		await this.requireDirectory(directory, path);
		const info = await this.stat(path);
		if (info && info.type !== "file") throw new FileSystemError(FileSystemErrorCode.NotFile, path);
		// 精确复制视图范围，兼容只接受 ArrayBuffer 的旧宿主。
		const buffer = new Uint8Array(data).buffer;
		await this.call<void>(path, (resolve, reject) => this.game.writeFile(buffer, directory, name, error => (error ? reject(error) : resolve())));
	}

	async stat(path: string): Promise<FileInfo | null> {
		const normalized = normalizePath(path);
		const file = await this.call<-1 | 0 | 1>(path, (resolve, reject) => this.game.checkFile(normalized, resolve, reject));
		if (file === -1) return null;
		if (file === 1) return { type: "file" };
		const directory = await this.call<-1 | 0 | 1>(path, (resolve, reject) => this.game.checkDir(normalized, resolve, reject));
		return directory === -1 ? null : { type: directory === 1 ? "directory" : "other" };
	}

	async list(path: string): Promise<DirEntry[]> {
		const normalized = normalizePath(path);
		await this.requireDirectory(path, path);
		return this.call(path, (resolve, reject) => {
			this.game.getFileList(normalized, (folders, files) => resolve([...folders.map(name => ({ name, type: "directory" as const })), ...files.map(name => ({ name, type: "file" as const }))]), reject);
		});
	}

	async createDir(path: string, options: CreateDirOptions = {}): Promise<void> {
		const normalized = normalizePath(path);
		const info = await this.stat(path);
		if (info) {
			if (options.recursive && info.type === "directory") return;
			throw new FileSystemError(FileSystemErrorCode.AlreadyExists, path);
		}
		if (!options.recursive) {
			const separator = normalized.lastIndexOf("/");
			await this.requireDirectory(separator < 0 ? "." : normalized.slice(0, separator), path);
		}
		await this.call<void>(path, (resolve, reject) => this.game.createDir(normalized, resolve, reject));
	}

	async remove(path: string, options: RemoveOptions = {}): Promise<void> {
		const normalized = normalizePath(path);
		if (normalized === ".") throw new FileSystemError(FileSystemErrorCode.InvalidPath, path);
		const info = await this.stat(path);
		if (!info) throw new FileSystemError(FileSystemErrorCode.NotFound, path);
		if (info.type === "directory") {
			// shortcut: 旧列表可能隐藏条目且只有递归删除；宿主升级后才支持安全的非递归删除。
			if (!options.recursive) throw new FileSystemError(FileSystemErrorCode.NotSupported, path, { detail: "Legacy directory removal requires recursive: true" });
			await this.call<void>(path, (resolve, reject) => this.game.removeDir(normalized, resolve, reject));
		} else {
			await this.call<void>(path, (resolve, reject) => this.game.removeFile(normalized, error => (error ? reject(error) : resolve()), reject));
		}
	}

	private async requireDirectory(directory: string, path: string): Promise<void> {
		const info = await this.stat(directory);
		if (!info) throw new FileSystemError(FileSystemErrorCode.NotFound, path);
		if (info.type !== "directory") throw new FileSystemError(FileSystemErrorCode.NotDirectory, path);
	}

	private call<T>(path: string, operation: (resolve: (value: T) => void, reject: (error: unknown) => void) => void): Promise<T> {
		return new Promise<T>(operation).catch(error => {
			if (error instanceof FileSystemError) throw error;
			const mapped = ERROR_CODES[error?.code] ?? FileSystemErrorCode.IoError;
			throw new FileSystemError(mapped, path, { cause: error, detail: error instanceof Error ? error.message : String(error) });
		});
	}
}

const ERROR_CODES: Record<string | number, FileSystemErrorCode> = {
	ENOENT: FileSystemErrorCode.NotFound,
	EEXIST: FileSystemErrorCode.AlreadyExists,
	EISDIR: FileSystemErrorCode.NotFile,
	ENOTDIR: FileSystemErrorCode.NotDirectory,
	EACCES: FileSystemErrorCode.PermissionDenied,
	EPERM: FileSystemErrorCode.PermissionDenied,
	// Cordova FileError 的数值错误码。
	1: FileSystemErrorCode.NotFound,
	2: FileSystemErrorCode.PermissionDenied,
	6: FileSystemErrorCode.PermissionDenied,
	8: FileSystemErrorCode.InvalidPath,
	9: FileSystemErrorCode.PermissionDenied,
	12: FileSystemErrorCode.AlreadyExists,
};

function normalizePath(path: string): string {
	if (path.startsWith("/") || /^[a-zA-Z][a-zA-Z\d+.-]*:/.test(path) || path.includes("\\") || path.includes("\0")) {
		throw new FileSystemError(FileSystemErrorCode.InvalidPath, path);
	}
	const segments: string[] = [];
	for (const segment of path.split("/")) {
		if (segment === "" || segment === ".") continue;
		if (segment === "..") {
			if (!segments.length) throw new FileSystemError(FileSystemErrorCode.InvalidPath, path);
			segments.pop();
		} else {
			segments.push(segment);
		}
	}
	return segments.join("/") || ".";
}
