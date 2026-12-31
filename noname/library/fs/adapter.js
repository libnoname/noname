import { FileSystemError, FileSystemErrorCode } from "./errors.js";
// noname/library/fs/adapter.ts
/**
* 在运行环境尚未提供文件系统实现时使用的默认适配器。
*/
var DefaultFileSystemAdapter = class {
	async open(path, _options) {
		throw this.createError(path);
	}
	async read(path) {
		throw this.createError(path);
	}
	async write(path, _data) {
		throw this.createError(path);
	}
	async stat(path) {
		throw this.createError(path);
	}
	async list(path) {
		throw this.createError(path);
	}
	async createDir(path, _options) {
		throw this.createError(path);
	}
	async remove(path, _options) {
		throw this.createError(path);
	}
	createError(path) {
		return new FileSystemError(FileSystemErrorCode.IoError, path, { cause: /* @__PURE__ */ new Error("File system adapter has not been initialized, or platform doesn't support file system") });
	}
};
export { DefaultFileSystemAdapter };
