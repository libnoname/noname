import type { AnyFileSystemAdapter, FullFileSystemAdapter } from "./adapter.js";
import { FileSystemError, FileSystemErrorCode } from "./errors.js";
import type { CreateDirOptions, FileSystemSupportMode, OpenOptions, RemoveOptions } from "./types.js";

export class FileSystem {
	private readonly mode: FileSystemSupportMode;
	private readonly openFile?: FullFileSystemAdapter["open"];

	constructor(private readonly adapter: AnyFileSystemAdapter) {
		const supportMode = adapter.supportMode;
		this.mode = supportMode;
		if (supportMode === "full") {
			const open = adapter.open;
			if (typeof open !== "function") {
				throw new TypeError("File system adapter is missing open");
			}
			this.openFile = open.bind(adapter);
		}
	}

	/** 当前适配器提供的能力档位 */
	get supportMode(): FileSystemSupportMode {
		return this.mode;
	}

	async open(path: string, options?: OpenOptions) {
		assertValidPath(path);
		if (!this.openFile) {
			throw new FileSystemError(FileSystemErrorCode.NotSupported, path, {
				detail: "File handle requires the full support mode",
			});
		}
		return this.openFile(path, options);
	}

	async read(path: string) {
		assertValidPath(path);
		return this.adapter.read(path);
	}

	async readText(path: string) {
		const data = await this.read(path);
		return new TextDecoder().decode(data);
	}

	async write(path: string, data: Uint8Array) {
		assertValidPath(path);
		return this.adapter.write(path, data);
	}

	async writeText(path: string, text: string) {
		assertValidPath(path);
		return this.adapter.write(path, new TextEncoder().encode(text));
	}

	async exists(path: string) {
		return (await this.stat(path)) !== null;
	}

	async stat(path: string) {
		assertValidPath(path);
		return this.adapter.stat(path);
	}

	async isFile(path: string) {
		return (await this.stat(path))?.type === "file";
	}

	async isDirectory(path: string) {
		return (await this.stat(path))?.type === "directory";
	}

	async list(path: string) {
		assertValidPath(path);
		return this.adapter.list(path);
	}

	async createDir(path: string, options?: CreateDirOptions) {
		assertValidPath(path);
		return this.adapter.createDir(path, options);
	}

	async remove(path: string, options?: RemoveOptions) {
		assertValidPath(path);
		return this.adapter.remove(path, options);
	}
}

function assertValidPath(path: unknown): void {
	if (typeof path !== "string") {
		let displayPath = "";
		try {
			displayPath = String(path);
		} catch {}
		throw new FileSystemError(FileSystemErrorCode.InvalidPath, displayPath, { detail: "Path must be a string" });
	}
	if (path.includes("\0")) {
		throw new FileSystemError(FileSystemErrorCode.InvalidPath, path, { detail: "Path must not contain a null byte" });
	}
	if (path.includes("\\")) {
		throw new FileSystemError(FileSystemErrorCode.InvalidPath, path, { detail: "Path must not contain backslashes" });
	}
}
