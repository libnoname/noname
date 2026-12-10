import type { CreateDirOptions, DirEntry, FileHandle, FileInfo, FileSystemBootstrap, FullFileSystemAdapter, OpenOptions, RemoveOptions } from "../../core/noname/library/fs/index.js";

type NodeStats = import("node:fs").Stats;
type NodeFileHandle = import("node:fs/promises").FileHandle;
type NodeFsPromises = typeof import("node:fs/promises");
type NodePath = typeof import("node:path");
type NodeFsConstants = typeof import("node:fs").constants;

export interface ElectronFileSystemDependencies {
	readonly fs: NodeFsPromises;
	readonly path: NodePath;
	readonly constants: NodeFsConstants;
}

export class ElectronFileSystemAdapter implements FullFileSystemAdapter {
	readonly supportMode = "full";

	private readonly rootDir: string;

	private readonly fs: NodeFsPromises;

	private readonly path: NodePath;

	private readonly constants: NodeFsConstants;

	private directoryMutation: Promise<void> = Promise.resolve();

	constructor(
		rootDir: string,
		dependencies: ElectronFileSystemDependencies,
		private readonly bootstrap: FileSystemBootstrap
	) {
		this.path = dependencies.path;
		this.fs = dependencies.fs;
		this.constants = dependencies.constants;
		this.rootDir = this.path.resolve(rootDir);
	}

	async open(inputPath: string, options: OpenOptions = {}): Promise<FileHandle> {
		const resolvedPath = this.resolvePath(inputPath);
		const append = options.append === true;
		const write = (options.write ?? append) === true;
		const read = options.read !== false;
		const create = options.create === true;
		const createNew = options.createNew === true;
		const truncate = options.truncate === true;

		if (!read && !write) {
			throw this.createOperationError(inputPath, "At least one access mode is required");
		}
		if ((create || createNew || truncate || append) && !write) {
			throw this.createOperationError(inputPath, "Creating, truncating, or appending to a file requires write access");
		}

		try {
			const stats = await (createNew ? this.fs.lstat(resolvedPath) : this.statPath(resolvedPath));
			if (createNew && stats.isSymbolicLink()) {
				throw this.createAlreadyExistsError(inputPath);
			}
			if (!stats.isFile()) {
				throw this.createNotFileError(inputPath);
			}
		} catch (error) {
			if ((!create && !createNew) || !isNodeErrorCode(error, "ENOENT")) {
				throw this.mapError(error, inputPath);
			}
		}

		let flags = read && write ? this.constants.O_RDWR : write ? this.constants.O_WRONLY : this.constants.O_RDONLY;
		if (createNew) {
			flags |= this.constants.O_CREAT | this.constants.O_EXCL;
		} else if (create) {
			flags |= this.constants.O_CREAT;
		}
		if (truncate) {
			flags |= this.constants.O_TRUNC;
		}
		if (append) {
			flags |= this.constants.O_APPEND;
		}
		let handle: NodeFileHandle | undefined;
		try {
			handle = await this.fs.open(resolvedPath, flags);
			const stats = await handle.stat();
			if (!stats.isFile()) {
				throw this.createNotFileError(inputPath);
			}
			return new ElectronFileHandle(handle, inputPath, this.bootstrap, read, write, append);
		} catch (error) {
			if (handle) {
				await handle.close().catch(() => {});
			}
			throw this.mapError(error, inputPath);
		}
	}

	async read(inputPath: string): Promise<Uint8Array> {
		let handle: FileHandle | undefined;
		try {
			handle = await this.open(inputPath, { read: true, write: false });
			return await handle.readAll();
		} finally {
			if (handle) {
				await handle.close();
			}
		}
	}

	async write(inputPath: string, data: Uint8Array): Promise<void> {
		if (!(data instanceof Uint8Array)) {
			throw this.createOperationError(inputPath, "File data must be a Uint8Array");
		}

		let handle: FileHandle | undefined;
		try {
			handle = await this.open(inputPath, { read: false, write: true, create: true });
			await handle.write(data);
		} finally {
			if (handle) {
				await handle.close();
			}
		}
	}

	async stat(inputPath: string): Promise<FileInfo | null> {
		const resolvedPath = this.resolvePath(inputPath);
		try {
			return toFileInfo(await this.statPath(resolvedPath));
		} catch (error) {
			if (isNodeErrorCode(error, "ENOENT")) {
				return null;
			}
			throw this.mapError(error, inputPath);
		}
	}

	async list(inputPath: string): Promise<DirEntry[]> {
		const resolvedPath = this.resolvePath(inputPath);
		try {
			const stats = await this.statPath(resolvedPath);
			if (!stats.isDirectory()) {
				throw this.createNotDirectoryError(inputPath);
			}
			const entries = await this.fs.readdir(resolvedPath, { withFileTypes: true });
			return await Promise.all(
				entries.map(async entry => {
					let type: DirEntry["type"] = entry.isFile() ? "file" : entry.isDirectory() ? "directory" : "other";
					if (entry.isSymbolicLink()) {
						try {
							const target = await this.fs.stat(this.path.join(resolvedPath, entry.name));
							type = target.isFile() ? "file" : target.isDirectory() ? "directory" : "other";
						} catch (error) {
							if (!["ENOENT", "ENOTDIR", "ELOOP"].includes(getNodeErrorCode(error) ?? "")) {
								throw error;
							}
						}
					}
					return { name: entry.name, type };
				})
			);
		} catch (error) {
			throw this.mapError(error, inputPath);
		}
	}

	createDir(inputPath: string, options: CreateDirOptions = {}): Promise<void> {
		return this.withDirectoryMutation(() => this.createDirInternal(inputPath, options));
	}

	private async createDirInternal(inputPath: string, options: CreateDirOptions): Promise<void> {
		const resolvedPath = this.resolvePath(inputPath);
		if (options.recursive !== true) {
			try {
				await this.fs.mkdir(resolvedPath);
			} catch (error) {
				throw this.mapError(error, inputPath);
			}
			return;
		}

		const relativePath = this.path.relative(this.rootDir, resolvedPath);
		if (relativePath === "") {
			try {
				await this.createRootDirectory(inputPath);
			} catch (error) {
				throw this.mapError(error, inputPath);
			}
			return;
		}

		const parts = relativePath.split(this.path.sep);
		let currentPath = this.rootDir;
		for (const part of parts) {
			currentPath = this.path.join(currentPath, part);
			let stats: NodeStats | undefined;
			try {
				stats = await this.fs.stat(currentPath);
			} catch (error) {
				if (!isNodeErrorCode(error, "ENOENT")) {
					throw this.mapError(error, inputPath);
				}
			}

			if (stats) {
				if (stats.isDirectory()) {
					continue;
				}
				if (currentPath === resolvedPath) {
					throw this.createAlreadyExistsError(inputPath);
				}
				throw this.createNotDirectoryError(inputPath);
			}

			try {
				await this.fs.mkdir(currentPath);
			} catch (error) {
				if (!isNodeErrorCode(error, "EEXIST")) {
					throw this.mapError(error, inputPath);
				}
				const racedStats = await this.fs.stat(currentPath).catch(raceError => {
					throw this.mapError(raceError, inputPath);
				});
				if (!racedStats.isDirectory()) {
					if (currentPath === resolvedPath) {
						throw this.createAlreadyExistsError(inputPath);
					}
					throw this.createNotDirectoryError(inputPath);
				}
			}
		}
	}

	remove(inputPath: string, options: RemoveOptions = {}): Promise<void> {
		return this.withDirectoryMutation(() => this.removeInternal(inputPath, options));
	}

	private async removeInternal(inputPath: string, options: RemoveOptions): Promise<void> {
		const resolvedPath = this.resolvePath(inputPath);
		if (this.path.relative(this.rootDir, resolvedPath) === "") {
			throw this.createInvalidPathError(inputPath, "The adapter root directory cannot be removed");
		}
		let stats: NodeStats;
		try {
			stats = await this.fs.lstat(resolvedPath);
		} catch (error) {
			throw this.mapError(error, inputPath);
		}

		try {
			if (!stats.isDirectory()) {
				await this.fs.unlink(resolvedPath).catch(error => {
					if (process.platform !== "win32" || !stats.isSymbolicLink() || !isNodeErrorCode(error, "EPERM")) {
						throw error;
					}
					return this.fs.rmdir(resolvedPath).catch(() => {
						throw error;
					});
				});
				return;
			}
			const [target, root] = await Promise.all([this.fs.realpath(resolvedPath), this.fs.realpath(this.rootDir)]);
			const rootFromTarget = this.path.relative(target, root);
			if (rootFromTarget === "" || (options.recursive === true && rootFromTarget !== ".." && !rootFromTarget.startsWith(`..${this.path.sep}`) && !this.path.isAbsolute(rootFromTarget))) {
				throw this.createInvalidPathError(inputPath, "The adapter root directory cannot be removed");
			}
			if (options.recursive === true) {
				await this.fs.rm(resolvedPath, { recursive: true, force: false });
				return;
			}
			await this.fs.rmdir(resolvedPath);
		} catch (error) {
			throw this.mapError(error, inputPath);
		}
	}

	private withDirectoryMutation<T>(operation: () => Promise<T>): Promise<T> {
		const previous = this.directoryMutation;
		let release!: () => void;
		this.directoryMutation = new Promise<void>(resolve => {
			release = resolve;
		});

		return previous.then(operation).finally(() => release());
	}

	private async createRootDirectory(inputPath: string) {
		try {
			const stats = await this.fs.stat(this.rootDir);
			if (!stats.isDirectory()) {
				throw this.createNotDirectoryError(inputPath);
			}
			return;
		} catch (error) {
			if (!isNodeErrorCode(error, "ENOENT")) {
				throw error;
			}
		}

		try {
			await this.fs.mkdir(this.rootDir);
		} catch (error) {
			if (!isNodeErrorCode(error, "EEXIST")) {
				throw error;
			}
			if (!(await this.fs.stat(this.rootDir)).isDirectory()) {
				throw this.createNotDirectoryError(inputPath);
			}
		}
	}

	private async statPath(resolvedPath: string) {
		try {
			return await this.fs.stat(resolvedPath);
		} catch (error) {
			if (isNodeErrorCode(error, "ENOTDIR") && (await this.fs.lstat(resolvedPath)).isSymbolicLink()) {
				throw Object.assign(new Error("Symbolic link target does not exist", { cause: error }), { code: "ENOENT" });
			}
			throw error;
		}
	}

	private resolvePath(inputPath: string): string {
		const displayPath = toDisplayPath(inputPath);
		if (typeof inputPath !== "string") {
			throw this.createInvalidPathError(displayPath, "Path must be a string");
		}
		if (inputPath.includes("\0")) {
			throw this.createInvalidPathError(inputPath, "Path must not contain a null byte");
		}
		if (inputPath.includes("\\")) {
			throw this.createInvalidPathError(inputPath, "Path must not contain backslashes");
		}
		if (this.path.isAbsolute(inputPath) || this.path.win32.isAbsolute(inputPath) || /^[A-Za-z]:/.test(inputPath)) {
			throw this.createInvalidPathError(inputPath, "Path must be relative to the adapter root");
		}

		const resolvedPath = this.path.resolve(this.rootDir, inputPath);
		const relativePath = this.path.relative(this.rootDir, resolvedPath);
		if (relativePath === ".." || relativePath.startsWith(`..${this.path.sep}`) || this.path.isAbsolute(relativePath)) {
			throw this.createInvalidPathError(inputPath, "Path escapes the adapter root");
		}
		return resolvedPath;
	}

	private createOperationError(inputPath: string, detail: string) {
		return this.bootstrap.createError(this.bootstrap.ErrorCode.IoError, toDisplayPath(inputPath), detail, new Error(detail));
	}

	private createInvalidPathError(inputPath: string, detail: string) {
		return this.bootstrap.createError(this.bootstrap.ErrorCode.InvalidPath, toDisplayPath(inputPath), detail, new Error(detail));
	}

	private createAlreadyExistsError(inputPath: string) {
		return this.bootstrap.createError(this.bootstrap.ErrorCode.AlreadyExists, toDisplayPath(inputPath), "A file or directory already exists", new Error("A file or directory already exists"));
	}

	private createNotFileError(inputPath: string) {
		return this.bootstrap.createError(this.bootstrap.ErrorCode.NotFile, toDisplayPath(inputPath), "Path is not a file", new Error("Path is not a file"));
	}

	private createNotDirectoryError(inputPath: string) {
		return this.bootstrap.createError(this.bootstrap.ErrorCode.NotDirectory, toDisplayPath(inputPath), "Path is not a directory", new Error("Path is not a directory"));
	}

	private mapError(error: unknown, inputPath: string) {
		if (this.bootstrap.isError(error)) {
			return error;
		}
		return createMappedError(this.bootstrap, inputPath, error);
	}
}

export class ElectronFileHandle implements FileHandle {
	private closed = false;

	constructor(
		private readonly handle: NodeFileHandle,
		private readonly inputPath: string,
		private readonly bootstrap: FileSystemBootstrap,
		private readonly canRead: boolean,
		private readonly canWrite: boolean,
		private readonly append: boolean
	) {}

	async readAll(): Promise<Uint8Array> {
		this.assertOpen();
		if (!this.canRead) {
			throw this.createIoError("File handle was not opened for reading");
		}

		try {
			const stats = await this.handle.stat();
			if (!Number.isSafeInteger(stats.size) || stats.size < 0) {
				throw new Error("File size is not supported");
			}
			const buffer = new Uint8Array(stats.size);
			if (buffer.byteLength === 0) {
				return buffer;
			}
			let offset = 0;
			while (offset < buffer.byteLength) {
				const result = await this.handle.read(buffer, offset, buffer.byteLength - offset, offset);
				if (result.bytesRead === 0) {
					break;
				}
				if (result.bytesRead < 0 || result.bytesRead > buffer.byteLength - offset) {
					throw new Error("File handle returned an invalid read length");
				}
				offset += result.bytesRead;
			}
			return offset === buffer.byteLength ? buffer : buffer.subarray(0, offset);
		} catch (error) {
			throw this.mapError(error);
		}
	}

	async write(data: Uint8Array): Promise<void> {
		this.assertOpen();
		if (!this.canWrite) {
			throw this.createIoError("File handle was not opened for writing");
		}
		if (!(data instanceof Uint8Array)) {
			throw this.createIoError("File data must be a Uint8Array");
		}

		try {
			if (this.append) {
				await this.writeAll(data, null);
				return;
			}
			await this.handle.truncate(0);
			await this.writeAll(data, 0);
		} catch (error) {
			throw this.mapError(error);
		}
	}

	async stat(): Promise<FileInfo> {
		this.assertOpen();
		try {
			return toFileInfo(await this.handle.stat());
		} catch (error) {
			throw this.mapError(error);
		}
	}

	async truncate(size = 0): Promise<void> {
		this.assertOpen();
		if (!this.canWrite) {
			throw this.createIoError("File handle was not opened for writing");
		}
		if (!Number.isSafeInteger(size) || size < 0) {
			throw this.createIoError("Truncate size must be a non-negative safe integer");
		}

		try {
			await this.handle.truncate(size);
		} catch (error) {
			throw this.mapError(error);
		}
	}

	async close(): Promise<void> {
		if (this.closed) {
			return;
		}
		this.closed = true;
		try {
			await this.handle.close();
		} catch (error) {
			throw this.mapError(error);
		}
	}

	private async writeAll(data: Uint8Array, position: number | null): Promise<void> {
		let offset = 0;
		while (offset < data.byteLength) {
			const result = await this.handle.write(data, offset, data.byteLength - offset, position === null ? null : position + offset);
			if (result.bytesWritten <= 0) {
				throw new Error("File handle made no write progress");
			}
			offset += result.bytesWritten;
		}
	}

	private assertOpen() {
		if (this.closed) {
			throw this.createIoError("File handle is closed");
		}
	}

	private createIoError(detail: string) {
		return this.bootstrap.createError(this.bootstrap.ErrorCode.IoError, this.inputPath, detail, new Error(detail));
	}

	private mapError(error: unknown) {
		if (this.bootstrap.isError(error)) {
			return error;
		}
		return createMappedError(this.bootstrap, this.inputPath, error);
	}
}

function toFileInfo(stats: NodeStats): FileInfo {
	return {
		type: stats.isFile() ? "file" : stats.isDirectory() ? "directory" : "other",
		size: stats.size,
		createdAt: stats.birthtime,
		modifiedAt: stats.mtime,
		accessedAt: stats.atime,
	};
}

function createMappedError(bootstrap: FileSystemBootstrap, inputPath: string, error: unknown) {
	const nodeCode = getNodeErrorCode(error);
	let code = bootstrap.ErrorCode.IoError;
	if (nodeCode === "ENOENT") {
		code = bootstrap.ErrorCode.NotFound;
	} else if (nodeCode === "EEXIST") {
		code = bootstrap.ErrorCode.AlreadyExists;
	} else if (nodeCode === "ENOTDIR") {
		code = bootstrap.ErrorCode.NotDirectory;
	} else if (nodeCode === "EISDIR") {
		code = bootstrap.ErrorCode.NotFile;
	} else if (nodeCode === "EACCES" || nodeCode === "EPERM" || nodeCode === "EROFS") {
		code = bootstrap.ErrorCode.PermissionDenied;
	} else if (nodeCode === "EINVAL" || nodeCode === "ENAMETOOLONG" || nodeCode === "ELOOP") {
		code = bootstrap.ErrorCode.InvalidPath;
	}

	const detail = error instanceof Error ? error.message : String(error);
	return bootstrap.createError(code, toDisplayPath(inputPath), detail, error);
}

function getNodeErrorCode(error: unknown): string | undefined {
	if (typeof error !== "object" || error === null || !("code" in error)) {
		return undefined;
	}
	const code = error.code;
	return typeof code === "string" ? code : undefined;
}

function isNodeErrorCode(error: unknown, code: string): boolean {
	return getNodeErrorCode(error) === code;
}

function toDisplayPath(inputPath: unknown): string {
	try {
		return typeof inputPath === "string" ? inputPath : String(inputPath);
	} catch {
		return "";
	}
}
