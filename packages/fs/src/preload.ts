import pathBrowserify from "path-browserify-esm";

type FileType = "file" | "directory" | "other";

interface FileInfo {
	type: FileType;
	size?: number;
	createdAt?: Date;
	modifiedAt?: Date;
	accessedAt?: Date;
}

interface SerializedFileInfo {
	type: FileType;
	size?: number;
	createdAt?: string;
	modifiedAt?: string;
	accessedAt?: string;
}

interface DirEntry {
	name: string;
	type: FileType;
}

interface CreateDirOptions {
	recursive?: boolean;
}

interface RemoveOptions {
	recursive?: boolean;
}

interface BasicFileSystemAdapter {
	readonly supportMode: "basic";
	read(path: string): Promise<Uint8Array>;
	write(path: string, data: Uint8Array): Promise<void>;
	stat(path: string): Promise<FileInfo | null>;
	list(path: string): Promise<DirEntry[]>;
	createDir(path: string, options?: CreateDirOptions): Promise<void>;
	remove(path: string, options?: RemoveOptions): Promise<void>;
}

/** 核心安装适配器后返回的 `lib.fs` 实例，仅声明 preload 与旧接口安装器实际使用的操作 */
interface FileSystemLike {
	read(path: string): Promise<Uint8Array>;
	readText(path: string): Promise<string>;
	write(path: string, data: Uint8Array): Promise<void>;
	stat(path: string): Promise<FileInfo | null>;
	list(path: string): Promise<DirEntry[]>;
	createDir(path: string, options?: CreateDirOptions): Promise<void>;
	remove(path: string, options?: RemoveOptions): Promise<void>;
}

interface ErrorCodeMap {
	readonly NotSupported: string;
	readonly NotFound: string;
	readonly AlreadyExists: string;
	readonly NotFile: string;
	readonly NotDirectory: string;
	readonly PermissionDenied: string;
	readonly InvalidPath: string;
	readonly IoError: string;
}

type LegacyWriteData = string | Blob | ArrayBuffer | ArrayBufferView;

interface LegacyFileSystemGameTarget {
	checkFile?: (fileName: string, callback?: (result: -1 | 0 | 1) => void, onerror?: (error: Error) => void) => void;
	checkDir?: (directory: string, callback?: (result: -1 | 0 | 1) => void, onerror?: (error: Error) => void) => void;
	readFile?: (fileName: string, callback?: (data: ArrayBuffer | ArrayBufferView) => unknown, onerror?: (error: Error) => void) => void;
	readFileAsText?: (fileName: string, callback?: (data: string) => unknown, onerror?: (error: Error) => void) => void;
	writeFile?: (data: LegacyWriteData, path: string, name: string, callback?: (error?: unknown) => void) => void;
	removeFile?: (fileName: string, callback?: (error?: unknown) => void, onerror?: (error: Error) => void) => void;
	getFileList?: (directory: string, callback: (folders: string[], files: string[]) => unknown, onerror?: (error: Error) => void) => void;
	ensureDirectory?: (paths: string | string[], callback: () => void, file?: boolean) => void;
	createDir?: (directory: string, successCallback?: () => void, errorCallback?: (error: Error) => void) => void;
	removeDir?: (directory: string, successCallback?: () => void, errorCallback?: (error: Error) => void) => void;
	export?: (data: string | Blob, name?: string) => void;
	exit?: () => void;
	open?: (url: string) => void;
}

/** 宿主间的历史行为差异，由安装参数表达；缺省值与核心安装器保持一致 */
interface LegacyFileSystemCompatibility {
	convertReadResult?: (data: Uint8Array) => ArrayBuffer | ArrayBufferView;
	filterHiddenEntries?: boolean;
	ensureDirectoryArrayMode?: "segments" | "paths";
}

interface FileSystemBootstrapLike {
	readonly ErrorCode: ErrorCodeMap;
	createError(code: string, path: string, detail?: string, cause?: unknown): Error;
	install(adapter: BasicFileSystemAdapter): FileSystemLike;
	installLegacyFileSystemAPI(game: LegacyFileSystemGameTarget, fileSystem: FileSystemLike, compatibility?: LegacyFileSystemCompatibility): void;
}

interface PreloadContext {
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

function assertStringPath(fsBootstrap: FileSystemBootstrapLike, inputPath: unknown): asserts inputPath is string {
	if (typeof inputPath !== "string") {
		throw fsBootstrap.createError(fsBootstrap.ErrorCode.InvalidPath, toDisplayPath(inputPath), "Path must be a string");
	}
}

function normalizeErrorCode(errorCode: ErrorCodeMap, rawCode: unknown): string {
	if (typeof rawCode === "string" && Object.values(errorCode).includes(rawCode)) {
		return rawCode;
	}
	return errorCode.IoError;
}

function parseOptionalDate(value: string | undefined): Date | undefined {
	if (typeof value !== "string") {
		return undefined;
	}
	const parsed = new Date(value);
	return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

async function requestFs<T>(fsBootstrap: FileSystemBootstrapLike, displayPath: string, url: string, init?: RequestInit): Promise<T> {
	let response: Response;
	try {
		response = await fetch(url, init);
	} catch (error) {
		const detail = error instanceof Error ? error.message : String(error);
		throw fsBootstrap.createError(fsBootstrap.ErrorCode.IoError, displayPath, detail, error);
	}

	let result: FsJsonResponse<T>;
	try {
		result = (await response.json()) as FsJsonResponse<T>;
	} catch (error) {
		throw fsBootstrap.createError(fsBootstrap.ErrorCode.IoError, displayPath, `Invalid server response (HTTP ${response.status})`, error);
	}

	if (!result || result.success !== true) {
		const code = normalizeErrorCode(fsBootstrap.ErrorCode, result?.code);
		throw fsBootstrap.createError(code, displayPath, result?.errorMsg);
	}

	return result.data as T;
}

interface FsJsonResponse<T> {
	success?: boolean;
	code?: unknown;
	errorMsg?: string;
	data?: T;
}

function backendURL(route: string, params: Record<string, string>): string {
	return `${route}?${new URLSearchParams(params)}`;
}

function createBrowserFileSystemAdapter(fsBootstrap: FileSystemBootstrapLike): BasicFileSystemAdapter {
	return {
		supportMode: "basic",

		async read(path: string): Promise<Uint8Array> {
			assertStringPath(fsBootstrap, path);
			const bytes = await requestFs<number[]>(fsBootstrap, path, backendURL("/fs/read", { path }));
			return Uint8Array.from(bytes);
		},

		async write(path: string, data: Uint8Array): Promise<void> {
			assertStringPath(fsBootstrap, path);
			if (!(data instanceof Uint8Array)) {
				throw fsBootstrap.createError(fsBootstrap.ErrorCode.IoError, path, "File data must be a Uint8Array");
			}
			await requestFs<boolean>(fsBootstrap, path, "/fs/write", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					path,
					data: Array.from(data),
				}),
			});
		},

		async stat(path: string): Promise<FileInfo | null> {
			assertStringPath(fsBootstrap, path);
			const info = await requestFs<SerializedFileInfo | null>(fsBootstrap, path, backendURL("/fs/stat", { path }));
			if (info === null) {
				return null;
			}
			return {
				type: info.type,
				size: info.size,
				createdAt: parseOptionalDate(info.createdAt),
				modifiedAt: parseOptionalDate(info.modifiedAt),
				accessedAt: parseOptionalDate(info.accessedAt),
			};
		},

		async list(path: string): Promise<DirEntry[]> {
			assertStringPath(fsBootstrap, path);
			return requestFs<DirEntry[]>(fsBootstrap, path, backendURL("/fs/list", { path }));
		},

		async createDir(path: string, options?: CreateDirOptions): Promise<void> {
			assertStringPath(fsBootstrap, path);
			await requestFs<boolean>(fsBootstrap, path, "/fs/createDir", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					path,
					recursive: options?.recursive === true,
				}),
			});
		},

		async remove(path: string, options?: RemoveOptions): Promise<void> {
			assertStringPath(fsBootstrap, path);
			await requestFs<boolean>(fsBootstrap, path, "/fs/remove", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					path,
					recursive: options?.recursive === true,
				}),
			});
		},
	};
}

export default async function preload({ lib, game, fsBootstrap }: PreloadContext) {
	if (!fsBootstrap) {
		throw new Error("缺少核心文件系统引导，无法初始化文件访问");
	}
	lib.path = pathBrowserify;

	const fileSystem = fsBootstrap.install(createBrowserFileSystemAdapter(fsBootstrap));
	try {
		const rootCheck = await fileSystem.stat("noname.js");
		if (rootCheck === null || rootCheck.type !== "file") {
			throw fsBootstrap.createError(fsBootstrap.ErrorCode.NotFound, "noname.js", "游戏资源缺失: noname.js");
		}
	} catch (error) {
		console.error("文件读写函数初始化失败:", error);
		return;
	}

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
