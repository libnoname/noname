import type { InstallableFileSystemAdapter } from "./adapter.js";
import { FileSystemError, FileSystemErrorCode } from "./errors.js";
import { FileSystem } from "./file-system.js";
import { installLegacyFileSystemAPI, type LegacyFileSystemCompatibility, type LegacyFileSystemGameTarget } from "./legacy.js";

const REQUIRED_ADAPTER_METHODS = ["read", "write", "stat", "list", "createDir", "remove"] as const;

/** 读写 `lib.fs` 的回调接口，由核心注入（避免 fs 模块直接依赖 `lib`） */
export interface FileSystemBootstrapHost {
	getFileSystem(): FileSystem;

	setFileSystem(fileSystem: FileSystem): void;
}

/**
 * 交给平台 preload 的一次性安装入口。
 *
 * `FileSystemError` 类定义与 `lib.fs` 的替换权留在核心：平台只提供适配器，不直接修改 `lib.fs`；
 * 旧版 `game.*` 回调由宿主自行决定是否通过 `installLegacyFileSystemAPI` 安装。
 */
export interface FileSystemBootstrap {
	readonly ErrorCode: typeof FileSystemErrorCode;

	/**
	 * 创建核心定义的 {@link FileSystemError} 实例，供宿主适配器抛出标准文件系统错误。
	 *
	 * @param code 标准错误码（来自 {@link ErrorCode}）。
	 * @param path 触发错误的文件或目录路径。
	 * @param detail 可选的补充错误说明，会附加在错误消息末尾。
	 * @param cause 可选的底层原始错误，写入 `Error.cause`。
	 * @returns 构造好的 `FileSystemError` 实例。
	 */
	createError(code: FileSystemErrorCode, path: string, detail?: string, cause?: unknown): FileSystemError;

	/**
	 * 判断给定值是否为核心定义的 {@link FileSystemError} 实例。
	 *
	 * @param error 待检查的错误或任意值。
	 * @returns 若为 `FileSystemError` 实例则返回 `true`。
	 */
	isError(error: unknown): error is FileSystemError;

	/**
	 * 在 preload 结束前安装文件系统。只能成功安装一次。校验失败或恢复了旧实例后可以重试。
	 * @param adapter 提供 `basic` 或 `full` 档文件操作的宿主适配器。
	 * @returns 安装到 `lib.fs` 的文件系统实例。
	 */
	install(adapter: InstallableFileSystemAdapter): FileSystem;

	/** 旧版 `game.*` 安装器，供需要旧回调的宿主自行调用；签名与 `legacy.ts` 完全一致 */
	installLegacyFileSystemAPI(game: LegacyFileSystemGameTarget, fileSystem: FileSystem, compatibility?: LegacyFileSystemCompatibility): void;
}

export class CoreFileSystemBootstrap implements FileSystemBootstrap {
	readonly ErrorCode = FileSystemErrorCode;

	// 直接引用不包一层：语义与 legacy.ts 一致
	readonly installLegacyFileSystemAPI = installLegacyFileSystemAPI;

	private installationState: "ready" | "installing" | "installed" | "rollbackFailed" = "ready";

	constructor(private readonly host: FileSystemBootstrapHost) {}

	createError(code: FileSystemErrorCode, path: string, detail?: string, cause?: unknown) {
		return new FileSystemError(code, path, { detail, cause });
	}

	isError(error: unknown): error is FileSystemError {
		return error instanceof FileSystemError;
	}

	/** @see FileSystemBootstrap.install */
	install(adapter: InstallableFileSystemAdapter) {
		if (this.installationState === "rollbackFailed") {
			throw new Error("Cannot install a file system adapter after a failed rollback");
		}
		if (this.installationState !== "ready") {
			throw new Error("The file system adapter has already been installed");
		}
		// 先加锁再读取适配器属性：防止 supportMode 是 getter 时在内部同步重入 install()
		this.installationState = "installing";
		let previousFileSystem: FileSystem | undefined;
		try {
			const fileSystem = new FileSystem(adapter);
			const supportMode = fileSystem.supportMode;
			if (supportMode !== "basic" && supportMode !== "full") {
				throw new TypeError(`Cannot install a file system adapter with supportMode ${String(supportMode)}`);
			}
			const missingMethods = REQUIRED_ADAPTER_METHODS.filter(name => typeof adapter[name] !== "function");
			if (missingMethods.length > 0) {
				throw new TypeError(`File system adapter is missing ${missingMethods.join(", ")}`);
			}

			previousFileSystem = this.host.getFileSystem();
			this.host.setFileSystem(fileSystem);
			this.installationState = "installed";
			return fileSystem;
		} catch (error) {
			// 回滚仍在锁内完成，避免宿主 setFileSystem 在恢复旧实例时重入 install()
			if (previousFileSystem !== undefined) {
				try {
					this.host.setFileSystem(previousFileSystem);
				} catch (rollbackError) {
					this.installationState = "rollbackFailed";
					console.error("Failed to restore the previous file system", rollbackError);
				}
			}
			throw error;
		} finally {
			if (this.installationState === "installing") {
				this.installationState = "ready";
			}
		}
	}
}
