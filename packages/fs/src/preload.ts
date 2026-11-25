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

interface FileSystemBootstrapLike {
	readonly ErrorCode: ErrorCodeMap;
	createError(code: string, path: string, detail?: string, cause?: unknown): Error;
	install(adapter: BasicFileSystemAdapter): void;
}

interface PreloadContext {
	lib: object;
	game: object;
	fsBootstrap?: FileSystemBootstrapLike;
}

interface FsJsonResponse<T> {
	success?: boolean;
	code?: unknown;
	errorMsg?: string;
	data?: T;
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
	// @ts-ignore
	const { default: legacyPreload } = await import("/noname/init/browser.js");
	await legacyPreload({ lib, game });
	fsBootstrap?.install(createBrowserFileSystemAdapter(fsBootstrap));
}
