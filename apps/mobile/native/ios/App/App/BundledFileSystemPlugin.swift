import Capacitor
import Foundation

/// 提供以 Documents 为可写覆盖层、App 内 public/ 为只读底层的文件操作。
@objc(BundledFileSystemPlugin)
public class BundledFileSystemPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "BundledFileSystemPlugin"
    public let jsName = "BundledFileSystem"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "fsStat", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "fsList", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "fsReadFile", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "fsWriteFile", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "fsCreateDir", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "fsRemoveEntry", returnType: CAPPluginReturnPromise)
    ]

    private enum OverlayEntryType: String {
        case file
        case directory
        case other
    }

    private struct LocalEntry {
        let type: OverlayEntryType
        let url: URL
    }

    private struct OverlayEntry {
        let type: OverlayEntryType
        let writableURL: URL?
        let bundleURL: URL?
    }

    private struct IosFileSystemError: LocalizedError {
        let code: String
        let message: String

        var errorDescription: String? { message }
    }

    @objc func fsStat(_ call: CAPPluginCall) {
        wrap(call) {
            let parts = try fsPath(call.getString("path"))
            let type = try resolve(parts)?.type.rawValue ?? "none"
            return ["type": type]
        }
    }

    @objc func fsList(_ call: CAPPluginCall) {
        wrap(call) {
            let parts = try fsPath(call.getString("path"))
            let directory = try requireDirectory(try resolve(parts))
            var entries: [String: OverlayEntryType] = [:]
            var orderedNames: [String] = []

            if let bundleURL = directory.bundleURL {
                let names = try FileManager.default.contentsOfDirectory(atPath: bundleURL.path).sorted()
                for name in names {
                    if let child = try inspectChild(in: bundleURL, name: name) {
                        entries[name] = child.type
                        orderedNames.append(name)
                    }
                }
            }

            if let writableURL = directory.writableURL {
                let names = try FileManager.default.contentsOfDirectory(atPath: writableURL.path).sorted()
                for name in names {
                    if let child = try inspectChild(in: writableURL, name: name) {
                        if entries[name] == nil {
                            orderedNames.append(name)
                        }
                        entries[name] = child.type
                    }
                }
            }

            let list: [[String: String]] = orderedNames.compactMap { name in
                guard let type = entries[name] else { return nil }
                return ["name": name, "type": type.rawValue]
            }
            return ["entries": list]
        }
    }

    @objc func fsReadFile(_ call: CAPPluginCall) {
        wrap(call) {
            let parts = try fsPath(call.getString("path"))
            let entry = try requireEntry(try resolve(parts))
            guard entry.type == .file else {
                throw IosFileSystemError(code: "NOT_FILE", message: "路径不是文件")
            }
            guard let targetURL = entry.writableURL ?? entry.bundleURL else {
                throw IosFileSystemError(code: "NOT_FOUND", message: "路径不存在")
            }
            let data = try Data(contentsOf: targetURL)
            return ["data": data.base64EncodedString()]
        }
    }

    @objc func fsWriteFile(_ call: CAPPluginCall) {
        wrap(call) {
            let parts = try fsPath(call.getString("path"))
            guard let fileName = parts.last else {
                throw IosFileSystemError(code: "NOT_FILE", message: "路径不是文件")
            }
            guard let base64 = call.getString("data"),
                  let data = Data(base64Encoded: base64) else {
                throw IosFileSystemError(code: "IO_ERROR", message: "缺少有效的文件数据")
            }

            let parentParts = Array(parts.dropLast())
            _ = try requireDirectory(try resolve(parentParts))
            if let existing = try resolve(parts), existing.type != .file {
                throw IosFileSystemError(code: "NOT_FILE", message: "路径不是文件")
            }

            let parentWritableURL = try ensureWritableDirectory(parentParts)
            let fileURL = parentWritableURL.appendingPathComponent(fileName, isDirectory: false)
            try data.write(to: fileURL, options: .atomic)
            return ["success": true]
        }
    }

    @objc func fsCreateDir(_ call: CAPPluginCall) {
        wrap(call) {
            let parts = try fsPath(call.getString("path"))
            let recursive = call.getBool("recursive") == true
            let existing = try resolve(parts)
            if recursive, existing?.type == .directory {
                try ensureWritableDirectory(parts)
                return ["success": true]
            }
            if existing != nil {
                throw IosFileSystemError(code: "ALREADY_EXISTS", message: "路径已存在")
            }
            if !recursive {
                _ = try requireDirectory(try resolve(Array(parts.dropLast())))
            }
            try ensureWritableDirectory(parts)
            return ["success": true]
        }
    }

    @objc func fsRemoveEntry(_ call: CAPPluginCall) {
        wrap(call) {
            let parts = try fsPath(call.getString("path"))
            guard !parts.isEmpty else {
                throw IosFileSystemError(code: "INVALID_PATH", message: "不能删除游戏根目录")
            }
            let entry = try requireEntry(try resolve(parts))
            guard let writableURL = entry.writableURL else {
                throw IosFileSystemError(code: "PERMISSION_DENIED", message: "内置资源只读")
            }
            if call.getBool("recursive") != true {
                let isDirectory = entry.type == .directory
                let result = writableURL.withUnsafeFileSystemRepresentation { path -> Int32 in
                    guard let path else {
                        errno = EINVAL
                        return -1
                    }
                    return isDirectory ? rmdir(path) : unlink(path)
                }
                if result != 0 {
                    let code = errno
                    if isDirectory && (code == ENOTEMPTY || code == EEXIST) {
                        throw IosFileSystemError(code: "IO_ERROR", message: "目录非空")
                    }
                    throw NSError(domain: NSPOSIXErrorDomain, code: Int(code))
                }
                return ["success": true]
            }
            try FileManager.default.removeItem(at: writableURL)
            return ["success": true]
        }
    }

    private func fsPath(_ rawPath: String?) throws -> [String] {
        guard let rawPath else {
            throw IosFileSystemError(code: "INVALID_PATH", message: "路径必须相对于游戏目录")
        }
        let scalars = rawPath.unicodeScalars
        let firstScalar = scalars.first
        let hasDrivePrefix: Bool = {
            guard let first = firstScalar else { return false }
            let secondIndex = scalars.index(after: scalars.startIndex)
            guard secondIndex < scalars.endIndex else { return false }
            let isAsciiLetter = (first >= "A" && first <= "Z") || (first >= "a" && first <= "z")
            return isAsciiLetter && scalars[secondIndex] == ":"
        }()
        // 按 Unicode 标量校验与分段，避免 "/" + 组合标记形成单字素簇绕过分隔符切分。
        guard !scalars.contains("\0"),
              firstScalar != "/",
              firstScalar != "\\",
              !hasDrivePrefix else {
            throw IosFileSystemError(code: "INVALID_PATH", message: "路径必须相对于游戏目录")
        }
        var parts: [String] = []
        for scalarSlice in scalars.split(omittingEmptySubsequences: false, whereSeparator: { $0 == "/" || $0 == "\\" }) {
            let part = String(scalarSlice)
            switch part {
            case "", ".":
                continue
            case "..":
                guard parts.popLast() != nil else {
                    throw IosFileSystemError(code: "INVALID_PATH", message: "路径超出游戏目录")
                }
            default:
                parts.append(part)
            }
        }
        return parts
    }

    private func documentsRoot() throws -> URL {
        guard let root = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask).first else {
            throw IosFileSystemError(code: "IO_ERROR", message: "无法获取 Documents 目录")
        }
        if !FileManager.default.fileExists(atPath: root.path) {
            try FileManager.default.createDirectory(at: root, withIntermediateDirectories: true)
        }
        let resolved = root.resolvingSymlinksInPath()
        let item = try inspectURL(resolved, allowSymlink: true)
        guard let item, item.type == .directory else {
            throw IosFileSystemError(code: "NOT_DIRECTORY", message: "Documents 根路径不是目录")
        }
        return resolved
    }

    private func bundleRoot() throws -> URL {
        guard let resources = Bundle.main.resourceURL else {
            throw IosFileSystemError(code: "IO_ERROR", message: "无法获取内置资源目录")
        }
        let resolved = resources.appendingPathComponent("public", isDirectory: true).resolvingSymlinksInPath()
        let item = try inspectURL(resolved, allowSymlink: true)
        guard let item, item.type == .directory else {
            throw IosFileSystemError(code: "NOT_DIRECTORY", message: "内置资源根路径不是目录")
        }
        return resolved
    }

    private func inspectURL(_ url: URL, allowSymlink: Bool = false) throws -> LocalEntry? {
        do {
            let attrs = try FileManager.default.attributesOfItem(atPath: url.path)
            let fileType = attrs[.type] as? FileAttributeType
            if fileType == .typeSymbolicLink && !allowSymlink {
                throw IosFileSystemError(code: "INVALID_PATH", message: "不支持符号链接")
            }
            let type: OverlayEntryType = switch fileType {
            case .typeDirectory:
                .directory
            case .typeRegular:
                .file
            default:
                .other
            }
            return LocalEntry(type: type, url: url)
        } catch let error as IosFileSystemError {
            throw error
        } catch {
            if mapErrorCode(error) == "NOT_FOUND" {
                return nil
            }
            throw error
        }
    }

    private func inspectChild(in directoryURL: URL, name: String) throws -> LocalEntry? {
        return try inspectURL(directoryURL.appendingPathComponent(name, isDirectory: false))
    }

    private func resolve(_ parts: [String]) throws -> OverlayEntry? {
        var current = OverlayEntry(
            type: .directory,
            writableURL: try documentsRoot(),
            bundleURL: try bundleRoot()
        )
        for part in parts {
            current = try requireDirectory(current)
            guard let next = try resolveChild(parent: current, name: part) else {
                return nil
            }
            current = next
        }
        return current
    }

    private func resolveChild(parent: OverlayEntry, name: String) throws -> OverlayEntry? {
        let writable = try parent.writableURL.flatMap { try inspectChild(in: $0, name: name) }
        if let writable, writable.type != .directory {
            return OverlayEntry(type: writable.type, writableURL: writable.url, bundleURL: nil)
        }

        let bundled = try parent.bundleURL.flatMap { try inspectChild(in: $0, name: name) }
        if let writable {
            let bundledDirURL = bundled?.type == .directory ? bundled?.url : nil
            return OverlayEntry(type: .directory, writableURL: writable.url, bundleURL: bundledDirURL)
        }
        if let bundled {
            return OverlayEntry(type: bundled.type, writableURL: nil, bundleURL: bundled.url)
        }
        return nil
    }

    @discardableResult
    private func ensureWritableDirectory(_ parts: [String]) throws -> URL {
        var currentURL = try documentsRoot()
        for part in parts {
            let nextURL = currentURL.appendingPathComponent(part, isDirectory: true)
            if let existing = try inspectChild(in: currentURL, name: part) {
                guard existing.type == .directory else {
                    throw IosFileSystemError(code: "NOT_DIRECTORY", message: "路径不是目录")
                }
            } else {
                try FileManager.default.createDirectory(at: nextURL, withIntermediateDirectories: false)
            }
            currentURL = nextURL
        }
        return currentURL
    }

    private func requireEntry(_ entry: OverlayEntry?) throws -> OverlayEntry {
        guard let entry else {
            throw IosFileSystemError(code: "NOT_FOUND", message: "路径不存在")
        }
        return entry
    }

    private func requireDirectory(_ entry: OverlayEntry?) throws -> OverlayEntry {
        let directory = try requireEntry(entry)
        guard directory.type == .directory else {
            throw IosFileSystemError(code: "NOT_DIRECTORY", message: "路径不是目录")
        }
        return directory
    }

    private func wrap(_ call: CAPPluginCall, _ block: () throws -> PluginCallResultData) {
        do {
            call.resolve(try block())
        } catch let error as IosFileSystemError {
            call.reject(error.message, error.code, error)
        } catch {
            call.reject(error.localizedDescription, mapErrorCode(error), error)
        }
    }

    private func mapErrorCode(_ error: Error) -> String {
        let nsError = error as NSError
        if let underlying = nsError.userInfo[NSUnderlyingErrorKey] as? NSError,
           let posixCode = mapPosixErrorCode(underlying) {
            return posixCode
        }
        if let posixCode = mapPosixErrorCode(nsError) {
            return posixCode
        }
        if nsError.domain == NSCocoaErrorDomain {
            switch nsError.code {
            case NSFileNoSuchFileError, NSFileReadNoSuchFileError:
                return "NOT_FOUND"
            case NSFileWriteFileExistsError:
                return "ALREADY_EXISTS"
            case NSFileReadNoPermissionError, NSFileWriteNoPermissionError, NSFileWriteVolumeReadOnlyError:
                return "PERMISSION_DENIED"
            case NSFileReadInvalidFileNameError, NSFileWriteInvalidFileNameError:
                return "INVALID_PATH"
            default:
                break
            }
        }
        return "IO_ERROR"
    }

    private func mapPosixErrorCode(_ error: NSError) -> String? {
        guard error.domain == NSPOSIXErrorDomain else { return nil }
        switch Int32(error.code) {
        case ENOENT:
            return "NOT_FOUND"
        case EEXIST:
            return "ALREADY_EXISTS"
        case ENOTDIR:
            return "NOT_DIRECTORY"
        case EISDIR:
            return "NOT_FILE"
        case EACCES, EPERM, EROFS:
            return "PERMISSION_DENIED"
        case EINVAL, ENAMETOOLONG, ELOOP:
            return "INVALID_PATH"
        default:
            return nil
        }
    }
}
