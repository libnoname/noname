import type { FastifyInstance, FastifyRequest } from "fastify";
import type { Stats } from "fs";
import fs from "fs/promises";
import path from "path";
import { getAsset, isSea } from "node:sea";
import { fileURLToPath } from "url";

const moduleDir = typeof __dirname === "string" ? __dirname : path.dirname(fileURLToPath(import.meta.url));
const preloadFilePath = path.basename(moduleDir) === "src" ? path.resolve(moduleDir, "../dist/preload.js") : path.resolve(moduleDir, "preload.js");

export const FS_TOKEN_HEADER = "x-noname-fs-token";
export const FS_TOKEN_PLACEHOLDER = "__NONAME_FS_ACCESS_TOKEN__";

type FsErrorCode = "NOT_SUPPORTED" | "NOT_FOUND" | "ALREADY_EXISTS" | "NOT_FILE" | "NOT_DIRECTORY" | "PERMISSION_DENIED" | "INVALID_PATH" | "IO_ERROR";

type FsFileType = "file" | "directory" | "other";

interface SerializedFileInfo {
	type: FsFileType;
	size?: number;
	createdAt?: string;
	modifiedAt?: string;
	accessedAt?: string;
}

interface DirEntry {
	name: string;
	type: FsFileType;
}

class FsServiceError extends Error {
	constructor(
		public readonly code: FsErrorCode,
		message: string
	) {
		super(message);
	}
}

const nodeErrorCodes = new Map<string, FsErrorCode>([
	["ENOENT", "NOT_FOUND"],
	["EEXIST", "ALREADY_EXISTS"],
	["ENOTDIR", "NOT_DIRECTORY"],
	["EISDIR", "NOT_FILE"],
	["EACCES", "PERMISSION_DENIED"],
	["EPERM", "PERMISSION_DENIED"],
	["EROFS", "PERMISSION_DENIED"],
	["EINVAL", "INVALID_PATH"],
	["ENAMETOOLONG", "INVALID_PATH"],
	["ELOOP", "INVALID_PATH"],
]);

function getNodeErrorCode(error: unknown): string | undefined {
	if (typeof error !== "object" || error === null || !("code" in error)) {
		return undefined;
	}
	return typeof error.code === "string" ? error.code : undefined;
}

function failedFsJson(error: unknown) {
	if (error instanceof FsServiceError) {
		return { success: false, code: error.code, errorMsg: error.message };
	}
	const nodeCode = getNodeErrorCode(error);
	const code = nodeCode && nodeErrorCodes.get(nodeCode);
	return { success: false, code: code || "IO_ERROR", errorMsg: error instanceof Error ? error.message : String(error) };
}

function toIsoTimestamp(value: Date | undefined): string | undefined {
	return value instanceof Date && !Number.isNaN(value.getTime()) ? value.toISOString() : undefined;
}

function toSerializedFileInfo(stats: Stats): SerializedFileInfo {
	return {
		type: stats.isFile() ? "file" : stats.isDirectory() ? "directory" : "other",
		size: stats.size,
		createdAt: toIsoTimestamp(stats.birthtime),
		modifiedAt: toIsoTimestamp(stats.mtime),
		accessedAt: toIsoTimestamp(stats.atime),
	};
}

function isByteArray(value: unknown): value is number[] {
	if (!Array.isArray(value)) {
		return false;
	}
	for (let i = 0; i < value.length; i++) {
		const byte = value[i];
		if (typeof byte !== "number" || !Number.isInteger(byte) || byte < 0 || byte > 255) {
			return false;
		}
	}
	return true;
}

function registerFsRoutes(app: FastifyInstance, dirname: string, writeBodyLimit: number) {
	app.setErrorHandler((error, _request, reply) => reply.send(failedFsJson(error)));

	const rootDir = path.resolve(dirname);
	let directoryMutation: Promise<void> = Promise.resolve();

	const withDirectoryMutation = <T>(operation: () => Promise<T>): Promise<T> => {
		const previous = directoryMutation;
		let release!: () => void;
		directoryMutation = new Promise<void>(resolve => {
			release = resolve;
		});
		return previous.then(operation).finally(() => release());
	};

	const resolvePath = (inputPath: unknown): string => {
		if (typeof inputPath !== "string") {
			throw new FsServiceError("INVALID_PATH", "Path must be a string");
		}
		if (inputPath.includes("\0")) {
			throw new FsServiceError("INVALID_PATH", "Path must not contain a null byte");
		}
		if (inputPath.includes("\\")) {
			throw new FsServiceError("INVALID_PATH", "Path must not contain backslashes");
		}
		if (path.isAbsolute(inputPath) || path.win32.isAbsolute(inputPath) || /^[A-Za-z]:/.test(inputPath)) {
			throw new FsServiceError("INVALID_PATH", "Path must be relative to the resource root");
		}
		const resolvedPath = path.resolve(rootDir, inputPath);
		const relativePath = path.relative(rootDir, resolvedPath);
		if (relativePath === ".." || relativePath.startsWith(`..${path.sep}`) || path.isAbsolute(relativePath)) {
			throw new FsServiceError("INVALID_PATH", "Path escapes the resource root");
		}
		return resolvedPath;
	};

	const statPath = async (resolvedPath: string) => {
		try {
			return await fs.stat(resolvedPath);
		} catch (error) {
			if (getNodeErrorCode(error) === "ENOTDIR" && (await fs.lstat(resolvedPath)).isSymbolicLink()) {
				throw new FsServiceError("NOT_FOUND", "Symbolic link target does not exist");
			}
			throw error;
		}
	};

	const ensureRootDirectory = async () => {
		try {
			const stats = await fs.stat(rootDir);
			if (!stats.isDirectory()) {
				throw new FsServiceError("NOT_DIRECTORY", "Path is not a directory");
			}
			return;
		} catch (error) {
			if (getNodeErrorCode(error) !== "ENOENT") {
				throw error;
			}
		}
		try {
			await fs.mkdir(rootDir);
		} catch (error) {
			if (getNodeErrorCode(error) !== "EEXIST") {
				throw error;
			}
			if (!(await fs.stat(rootDir)).isDirectory()) {
				throw new FsServiceError("NOT_DIRECTORY", "Path is not a directory");
			}
		}
	};

	const wrapFs = <P, R>(fn: (payload: P) => Promise<R>) => {
		return async (req: FastifyRequest) => {
			try {
				const payload = (req.method === "POST" ? req.body : req.query) ?? {};
				return { success: true, code: 200, data: await fn(payload as P) };
			} catch (error) {
				return failedFsJson(error);
			}
		};
	};

	app.get(
		"/stat",
		wrapFs(async ({ path: inputPath }: { path?: unknown }) => {
			const resolvedPath = resolvePath(inputPath);
			try {
				return toSerializedFileInfo(await statPath(resolvedPath));
			} catch (error) {
				if (getNodeErrorCode(error) === "ENOENT" || (error instanceof FsServiceError && error.code === "NOT_FOUND")) {
					return null;
				}
				throw error;
			}
		})
	);

	app.get(
		"/list",
		wrapFs(async ({ path: inputPath }: { path?: unknown }): Promise<DirEntry[]> => {
			const resolvedPath = resolvePath(inputPath);
			const stats = await statPath(resolvedPath);
			if (!stats.isDirectory()) {
				throw new FsServiceError("NOT_DIRECTORY", "Path is not a directory");
			}
			const entries = await fs.readdir(resolvedPath, { withFileTypes: true });
			return Promise.all(
				entries.map(async entry => {
					let type: FsFileType = entry.isFile() ? "file" : entry.isDirectory() ? "directory" : "other";
					if (entry.isSymbolicLink()) {
						try {
							const target = await fs.stat(path.join(resolvedPath, entry.name));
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
		})
	);

	app.get(
		"/read",
		wrapFs(async ({ path: inputPath }: { path?: unknown }) => {
			const resolvedPath = resolvePath(inputPath);
			const stats = await statPath(resolvedPath);
			if (!stats.isFile()) {
				throw new FsServiceError("NOT_FILE", "Path is not a file");
			}
			const data = await fs.readFile(resolvedPath);
			return Array.from(data);
		})
	);

	app.post(
		"/write",
		{ bodyLimit: writeBodyLimit },
		wrapFs(async ({ path: inputPath, data }: { path?: unknown; data?: unknown }) => {
			const resolvedPath = resolvePath(inputPath);
			if (!isByteArray(data)) {
				throw new FsServiceError("IO_ERROR", "File data must be a byte array");
			}
			try {
				const stats = await fs.stat(resolvedPath);
				if (!stats.isFile()) {
					throw new FsServiceError("NOT_FILE", "Path is not a file");
				}
			} catch (error) {
				if (getNodeErrorCode(error) !== "ENOENT") {
					throw error;
				}
			}
			await fs.writeFile(resolvedPath, Buffer.from(data));
			return true;
		})
	);

	app.post(
		"/createDir",
		wrapFs(({ path: inputPath, recursive }: { path?: unknown; recursive?: unknown }) =>
			withDirectoryMutation(async () => {
				const resolvedPath = resolvePath(inputPath);
				if (recursive !== true) {
					await fs.mkdir(resolvedPath);
					return true;
				}

				const relativePath = path.relative(rootDir, resolvedPath);
				if (relativePath === "") {
					await ensureRootDirectory();
					return true;
				}

				const parts = relativePath.split(path.sep);
				let currentPath = rootDir;
				for (const part of parts) {
					currentPath = path.join(currentPath, part);
					let stats: Stats | undefined;
					try {
						stats = await fs.stat(currentPath);
					} catch (error) {
						if (getNodeErrorCode(error) !== "ENOENT") {
							throw error;
						}
					}
					if (stats) {
						if (stats.isDirectory()) {
							continue;
						}
						throw new FsServiceError(currentPath === resolvedPath ? "ALREADY_EXISTS" : "NOT_DIRECTORY", currentPath === resolvedPath ? "A file or directory already exists" : "Path is not a directory");
					}

					try {
						await fs.mkdir(currentPath);
					} catch (error) {
						if (getNodeErrorCode(error) !== "EEXIST") {
							throw error;
						}
						const racedStats = await fs.stat(currentPath);
						if (!racedStats.isDirectory()) {
							throw new FsServiceError(currentPath === resolvedPath ? "ALREADY_EXISTS" : "NOT_DIRECTORY", currentPath === resolvedPath ? "A file or directory already exists" : "Path is not a directory");
						}
					}
				}
				return true;
			})
		)
	);

	app.post(
		"/remove",
		wrapFs(({ path: inputPath, recursive }: { path?: unknown; recursive?: unknown }) =>
			withDirectoryMutation(async () => {
				const resolvedPath = resolvePath(inputPath);
				if (path.relative(rootDir, resolvedPath) === "") {
					throw new FsServiceError("INVALID_PATH", "The root directory cannot be removed");
				}
				const stats = await fs.lstat(resolvedPath);
				if (!stats.isDirectory()) {
					await fs.unlink(resolvedPath).catch(error => {
						if (process.platform !== "win32" || !stats.isSymbolicLink() || getNodeErrorCode(error) !== "EPERM") {
							throw error;
						}
						return fs.rmdir(resolvedPath).catch(() => {
							throw error;
						});
					});
					return true;
				}
				const [target, root] = await Promise.all([fs.realpath(resolvedPath), fs.realpath(rootDir)]);
				const rootFromTarget = path.relative(target, root);
				if (rootFromTarget === "" || (recursive === true && rootFromTarget !== ".." && !rootFromTarget.startsWith(`..${path.sep}`) && !path.isAbsolute(rootFromTarget))) {
					throw new FsServiceError("INVALID_PATH", "The root directory cannot be removed");
				}
				if (recursive === true) {
					await fs.rm(resolvedPath, { recursive: true, force: false });
					return true;
				}
				await fs.rmdir(resolvedPath);
				return true;
			})
		)
	);
}

export function registerBrowserFileService(app: FastifyInstance, dirname: string, writeBodyLimit: number, accessToken: string) {
	app.get("/preload.js", async (req, reply) => {
		if (req.headers["sec-fetch-site"] === "cross-site") {
			return reply.code(403).send("Cross-site access to preload.js is not allowed");
		}
		try {
			const rawContent = isSea() ? getAsset("preload.js", "utf8") : await fs.readFile(preloadFilePath, "utf-8");
			const content = rawContent.replaceAll(FS_TOKEN_PLACEHOLDER, accessToken);
			return reply.header("Content-Type", "application/javascript; charset=utf-8").header("Cache-Control", "no-store").header("Vary", "Host, Sec-Fetch-Site").send(content);
		} catch (error) {
			if (getNodeErrorCode(error) === "ENOENT") {
				return reply.callNotFound();
			}
			throw error;
		}
	});

	app.register(
		(files, _options, done) => {
			registerFsRoutes(files, dirname, writeBodyLimit);
			done();
		},
		{ prefix: "/fs" }
	);
}
