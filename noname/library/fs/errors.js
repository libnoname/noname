import _defineProperty from "../../../_virtual/_@oxc-project_runtime@0.164.0/helpers/esm/defineProperty.js";
// noname/library/fs/errors.ts
var FileSystemErrorCode = /* @__PURE__ */ function(FileSystemErrorCode) {
	FileSystemErrorCode["NotFound"] = "NOT_FOUND";
	FileSystemErrorCode["AlreadyExists"] = "ALREADY_EXISTS";
	FileSystemErrorCode["NotFile"] = "NOT_FILE";
	FileSystemErrorCode["NotDirectory"] = "NOT_DIRECTORY";
	FileSystemErrorCode["PermissionDenied"] = "PERMISSION_DENIED";
	FileSystemErrorCode["InvalidPath"] = "INVALID_PATH";
	FileSystemErrorCode["IoError"] = "IO_ERROR";
	return FileSystemErrorCode;
}({});
var FileSystemError = class extends Error {
	constructor(code, path, options) {
		super(options?.detail ? `${code}: ${path}: ${options.detail}` : `${code}: ${path}`, options);
		_defineProperty(this, "code", void 0);
		_defineProperty(this, "path", void 0);
		this.code = code;
		this.path = path;
	}
};
export { FileSystemError, FileSystemErrorCode };
