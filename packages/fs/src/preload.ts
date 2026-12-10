import pathBrowserify from "path-browserify-esm";

const FS_TOKEN_HEADER = "x-noname-fs-token";
const FS_ACCESS_TOKEN = "__NONAME_FS_ACCESS_TOKEN__";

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

export interface CreateDirOptions {
	recursive?: boolean;
}

export interface RemoveOptions {
	recursive?: boolean;
}

export interface BasicFileSystemAdapter {
	readonly supportMode: "basic";
	read(path: string): Promise<Uint8Array>;
	write(path: string, data: Uint8Array): Promise<void>;
	stat(path: string): Promise<FileInfo | null>;
	list(path: string): Promise<DirEntry[]>;
	createDir(path: string, options?: CreateDirOptions): Promise<void>;
	remove(path: string, options?: RemoveOptions): Promise<void>;
}

/** 核心安装适配器后返回的 `lib.fs` 实例，仅声明 preload 与旧接口安装器实际使用的操作 */
export interface FileSystemLike {
	read(path: string): Promise<Uint8Array>;
	readText(path: string): Promise<string>;
	write(path: string, data: Uint8Array): Promise<void>;
	stat(path: string): Promise<FileInfo | null>;
	list(path: string): Promise<DirEntry[]>;
	createDir(path: string, options?: CreateDirOptions): Promise<void>;
	remove(path: string, options?: RemoveOptions): Promise<void>;
}

export interface ErrorCodeMap {
	readonly NotSupported: string;
	readonly NotFound: string;
	readonly AlreadyExists: string;
	readonly NotFile: string;
	readonly NotDirectory: string;
	readonly PermissionDenied: string;
	readonly InvalidPath: string;
	readonly IoError: string;
}

export type LegacyWriteData = string | Blob | ArrayBuffer | ArrayBufferView;

export interface LegacyFileSystemGameTarget {
	checkFile?: (fileName: string, callback?: (result: -1 | 0 | 1) => void, onerror?: (error: Error) => void) => void;
	checkDir?: (directory: string, callback?: (result: -1 | 0 | 1) => void, onerror?: (error: Error) => void) => void;
	readFile?: (fileName: string, callback?: (data: ArrayBuffer | ArrayBufferView) => unknown, onerror?: (error: Error) => void) => void;
	readFileAsText?: (fileName: string, callback?: (data: string) => unknown, onerror?: (error: Error) => void) => void;
	writeFile?: (data: LegacyWriteData, path: string, name: string, callback?: (error?: unknown) => void) => void;
	removeFile?: (fileName: string, callback?: (error?: unknown) => void, onerror?: (error: Error) => void) => void;
	getFileList?: (directory: string, callback: (folders: string[], files: string[]) => unknown, onerror?: (error: Error) => void) => void;
	ensureDirectory?: (paths: string | string[], callback: () => void, file?: boolean, onerror?: (error: Error) => void) => void;
	createDir?: (directory: string, successCallback?: () => void, errorCallback?: (error: Error) => void) => void;
	removeDir?: (directory: string, successCallback?: () => void, errorCallback?: (error: Error) => void) => void;
	export?: (data: string | Blob, name?: string) => void;
	exit?: () => void;
	open?: (url: string) => void;
}

/** 宿主间的历史行为差异，由安装参数表达；缺省值与核心安装器保持一致 */
export interface LegacyFileSystemCompatibility {
	convertReadResult?: (data: Uint8Array) => ArrayBuffer | ArrayBufferView;
	filterHiddenEntries?: boolean;
	ensureDirectoryArrayMode?: "segments" | "paths";
}

export interface FileSystemBootstrapLike {
	readonly ErrorCode: ErrorCodeMap;
	createError(code: string, path: string, detail?: string, cause?: unknown): Error;
	install(adapter: BasicFileSystemAdapter): FileSystemLike;
	installLegacyFileSystemAPI(game: LegacyFileSystemGameTarget, fileSystem: FileSystemLike, compatibility?: LegacyFileSystemCompatibility): void;
}

export interface PreloadContext {
	lib: { path?: unknown };
	game: LegacyFileSystemGameTarget;
	fsBootstrap?: FileSystemBootstrapLike;
}

function toDisplayPath(inputPath: unknown): string {
	try {
		return typeof inputPath === "string" ? inputPath : String(inputPath);
	} catch {
		return "";
	}
}

function normalizeErrorCode(errorCode: ErrorCodeMap, rawCode: unknown): string {
	if (typeof rawCode === "string" && Object.values(errorCode).includes(rawCode)) {
		return rawCode;
	}
	return errorCode.IoError;
}

function parseOptionalDate(value: unknown): Date | undefined {
	if (typeof value !== "string") {
		return undefined;
	}
	const parsed = new Date(value);
	return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

function isJsonObject(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFileType(value: unknown): value is FileType {
	return value === "file" || value === "directory" || value === "other";
}

function backendURL(route: string, params: Record<string, string>): string {
	return `${route}?${new URLSearchParams(params)}`;
}

export class BrowserFileSystemAdapter implements BasicFileSystemAdapter {
	readonly supportMode = "basic";

	constructor(private readonly fsBootstrap: FileSystemBootstrapLike) {}

	async read(path: string): Promise<Uint8Array> {
		this.assertStringPath(path);
		const bytes = await this.requestFs(path, backendURL("/fs/read", { path }));
		if (!Array.isArray(bytes) || !bytes.every((byte: unknown) => typeof byte === "number" && Number.isInteger(byte) && byte >= 0 && byte <= 255)) {
			throw this.fsBootstrap.createError(this.fsBootstrap.ErrorCode.IoError, path, "Invalid file byte array");
		}
		return Uint8Array.from(bytes);
	}

	async write(path: string, data: Uint8Array): Promise<void> {
		this.assertStringPath(path);
		if (!(data instanceof Uint8Array)) {
			throw this.fsBootstrap.createError(this.fsBootstrap.ErrorCode.IoError, path, "File data must be a Uint8Array");
		}
		const result = await this.requestFs(path, "/fs/write", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				path,
				data: Array.from(data),
			}),
		});
		this.assertTrueResponse(path, result);
	}

	async stat(path: string): Promise<FileInfo | null> {
		this.assertStringPath(path);
		const info = await this.requestFs(path, backendURL("/fs/stat", { path }));
		if (info === null) {
			return null;
		}
		if (!isJsonObject(info) || !isFileType(info.type) || (info.size !== undefined && typeof info.size !== "number")) {
			throw this.fsBootstrap.createError(this.fsBootstrap.ErrorCode.IoError, path, "Invalid file information");
		}
		return {
			type: info.type,
			size: info.size,
			createdAt: parseOptionalDate(info.createdAt),
			modifiedAt: parseOptionalDate(info.modifiedAt),
			accessedAt: parseOptionalDate(info.accessedAt),
		};
	}

	async list(path: string): Promise<DirEntry[]> {
		this.assertStringPath(path);
		const entries = await this.requestFs(path, backendURL("/fs/list", { path }));
		if (!Array.isArray(entries) || !entries.every((entry: unknown): entry is DirEntry => isJsonObject(entry) && typeof entry.name === "string" && isFileType(entry.type))) {
			throw this.fsBootstrap.createError(this.fsBootstrap.ErrorCode.IoError, path, "Invalid directory entries");
		}
		return entries;
	}

	async createDir(path: string, options?: CreateDirOptions): Promise<void> {
		this.assertStringPath(path);
		const result = await this.requestFs(path, "/fs/createDir", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				path,
				recursive: options?.recursive === true,
			}),
		});
		this.assertTrueResponse(path, result);
	}

	async remove(path: string, options?: RemoveOptions): Promise<void> {
		this.assertStringPath(path);
		const result = await this.requestFs(path, "/fs/remove", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				path,
				recursive: options?.recursive === true,
			}),
		});
		this.assertTrueResponse(path, result);
	}

	private assertTrueResponse(path: string, value: unknown): void {
		if (value !== true) {
			throw this.fsBootstrap.createError(this.fsBootstrap.ErrorCode.IoError, path, "Invalid mutation response");
		}
	}

	private assertStringPath(inputPath: unknown): void {
		if (typeof inputPath !== "string") {
			throw this.fsBootstrap.createError(this.fsBootstrap.ErrorCode.InvalidPath, toDisplayPath(inputPath), "Path must be a string");
		}
		if (inputPath.includes("\0")) {
			throw this.fsBootstrap.createError(this.fsBootstrap.ErrorCode.InvalidPath, inputPath, "Path must not contain a null byte");
		}
		if (inputPath.includes("\\")) {
			throw this.fsBootstrap.createError(this.fsBootstrap.ErrorCode.InvalidPath, inputPath, "Path must not contain backslashes");
		}
	}

	private async requestFs(displayPath: string, url: string, init?: RequestInit): Promise<unknown> {
		const headers = new Headers(init?.headers);
		headers.set(FS_TOKEN_HEADER, FS_ACCESS_TOKEN);
		let response: Response;
		try {
			response = await fetch(url, { ...init, headers });
		} catch (error) {
			const detail = error instanceof Error ? error.message : String(error);
			throw this.fsBootstrap.createError(this.fsBootstrap.ErrorCode.IoError, displayPath, detail, error);
		}

		let result: unknown;
		try {
			result = await response.json();
		} catch (error) {
			throw this.fsBootstrap.createError(this.fsBootstrap.ErrorCode.IoError, displayPath, `Invalid server response (HTTP ${response.status})`, error);
		}

		if (isJsonObject(result)) {
			if (result.success === false) {
				const code = normalizeErrorCode(this.fsBootstrap.ErrorCode, result.code);
				const detail = typeof result.errorMsg === "string" ? result.errorMsg : undefined;
				throw this.fsBootstrap.createError(code, displayPath, detail);
			}
			if (response.ok && result.success === true) {
				return result.data;
			}
		}

		throw this.fsBootstrap.createError(this.fsBootstrap.ErrorCode.IoError, displayPath, `Invalid server response (HTTP ${response.status})`);
	}
}

export default async function preload({ lib, game, fsBootstrap }: PreloadContext) {
	if (!fsBootstrap) {
		throw new Error("缺少核心文件系统引导，无法初始化文件访问");
	}
	lib.path = pathBrowserify;

	const adapter = new BrowserFileSystemAdapter(fsBootstrap);
	let rootCheck: FileInfo | null;
	try {
		rootCheck = await adapter.stat("noname.js");
	} catch (error) {
		console.error("文件读写函数初始化失败:", error);
		throw error;
	}
	if (rootCheck === null || rootCheck.type !== "file") {
		const error = fsBootstrap.createError(fsBootstrap.ErrorCode.NotFound, "noname.js", "游戏资源缺失: noname.js");
		console.error("文件读写函数初始化失败:", error);
		throw error;
	}

	const fileSystem = fsBootstrap.install(adapter);
	fsBootstrap.installLegacyFileSystemAPI(game, fileSystem);

	game.export = function (data: string | Blob, name?: string) {
		const blob = typeof data === "string" ? new Blob([data], { type: "text/plain" }) : data;
		const fileNameToSaveAs = (name || "noname").replace(/\\|\/|:|\?|"|\*|<|>|\|/g, "-");

		const downloadLink = document.createElement("a");
		downloadLink.download = fileNameToSaveAs;
		downloadLink.innerHTML = "Download File";
		downloadLink.href = window.URL.createObjectURL(blob);
		downloadLink.click();
	};

	game.exit = function () {
		window.onbeforeunload = null;
		window.close();
	};

	game.open = function (url: string) {
		window.open(url);
	};
}
