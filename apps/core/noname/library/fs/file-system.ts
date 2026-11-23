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
		if (!this.openFile) {
			throw new FileSystemError(FileSystemErrorCode.NotSupported, path, {
				detail: "File handle requires the full support mode",
			});
		}
		return this.openFile(path, options);
	}

	read(path: string) {
		return this.adapter.read(path);
	}

	async readText(path: string) {
		const data = await this.read(path);
		return new TextDecoder().decode(data);
	}

	write(path: string, data: Uint8Array) {
		return this.adapter.write(path, data);
	}

	writeText(path: string, text: string) {
		return this.write(path, new TextEncoder().encode(text));
	}

	async exists(path: string) {
		return (await this.stat(path)) !== null;
	}

	stat(path: string) {
		return this.adapter.stat(path);
	}

	async isFile(path: string) {
		return (await this.stat(path))?.type === "file";
	}

	async isDirectory(path: string) {
		return (await this.stat(path))?.type === "directory";
	}

	list(path: string) {
		return this.adapter.list(path);
	}

	createDir(path: string, options?: CreateDirOptions) {
		return this.adapter.createDir(path, options);
	}

	remove(path: string, options?: RemoveOptions) {
		return this.adapter.remove(path, options);
	}
}
