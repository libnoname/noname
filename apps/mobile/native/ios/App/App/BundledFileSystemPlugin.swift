import Capacitor
import Darwin
import Foundation

struct LocalResourceEntry {
    enum EntryType: String {
        case file
        case directory
        case other
    }

    let url: URL
    let metadata: stat?

    var type: EntryType? {
        guard let metadata else { return nil }
        switch metadata.st_mode & mode_t(S_IFMT) {
        case mode_t(S_IFDIR): return .directory
        case mode_t(S_IFREG): return .file
        default: return .other
        }
    }

    static func inspect(_ url: URL, followLinks: Bool = true, listing: Bool = false) throws -> Self? {
        guard let item = try readMetadata(url.path, followLinks: false) else { return nil }
        guard followLinks, isLink(item) else { return Self(url: url, metadata: item) }
        do {
            return Self(url: url, metadata: try readMetadata(url.path, followLinks: true))
        } catch let error as NSError where error.domain == NSPOSIXErrorDomain &&
            (error.code == Int(ENOTDIR) || (listing && error.code == Int(ELOOP))) {
            return Self(url: url, metadata: nil)
        }
    }

    static func readMetadata(_ path: String, followLinks: Bool) throws -> stat? {
        var item = stat()
        let flags = followLinks ? 0 : AT_SYMLINK_NOFOLLOW
        if fstatat(AT_FDCWD, path, &item, flags) == 0 { return item }
        let code = errno
        if code == ENOENT { return nil }
        throw NSError(domain: NSPOSIXErrorDomain, code: Int(code))
    }

    static func isLink(_ item: stat) -> Bool {
        item.st_mode & mode_t(S_IFMT) == mode_t(S_IFLNK)
    }
}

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

    private struct OverlayEntry {
        let primary: LocalResourceEntry
        let writableURL: URL?
        let bundleURL: URL?

        var type: LocalResourceEntry.EntryType? { primary.type }
    }

    private struct IosFileSystemError: LocalizedError {
        let code: String
        let message: String

        var errorDescription: String? { message }
    }

    @objc func fsStat(_ call: CAPPluginCall) {
        wrap(call) {
            let parts = try fsPath(call.getString("path"))
            guard let entry = try resolve(parts)?.primary, let metadata = entry.metadata else {
                return ["type": "none"]
            }
            return [
                "type": entry.type?.rawValue ?? "other",
                "size": metadata.st_size,
                "createdAt": milliseconds(metadata.st_birthtimespec),
                "modifiedAt": milliseconds(metadata.st_mtimespec),
                "accessedAt": milliseconds(metadata.st_atimespec)
            ]
        }
    }

    @objc func fsList(_ call: CAPPluginCall) {
        wrap(call) {
            let parts = try fsPath(call.getString("path"))
            let directory = try requireDirectory(try resolve(parts))
            var entries: [String: URL] = [:]
            var orderedNames: [String] = []

            for url in [directory.bundleURL, directory.writableURL].compactMap({ $0 }) {
                let names = try FileManager.default.contentsOfDirectory(atPath: url.path).sorted()
                for name in names {
                    if entries[name] == nil {
                        orderedNames.append(name)
                    }
                    entries[name] = url.appendingPathComponent(name, isDirectory: false)
                }
            }

            let list: [[String: String]] = try orderedNames.compactMap { name in
                guard let url = entries[name], let entry = try LocalResourceEntry.inspect(url, listing: true) else { return nil }
                return ["name": name, "type": entry.type?.rawValue ?? "other"]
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
            let data = try Data(contentsOf: entry.primary.url)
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
            if let type = try resolve(parts)?.type, type != .file {
                throw IosFileSystemError(code: "NOT_FILE", message: "路径不是文件")
            }

            let parentWritableURL = try ensureWritableDirectory(parentParts)
            let path = parentWritableURL.appendingPathComponent(fileName, isDirectory: false).path
            let fileURL = try writableFileURL(path)
            try data.write(to: fileURL, options: .atomic)
            return ["success": true]
        }
    }

    @objc func fsCreateDir(_ call: CAPPluginCall) {
        wrap(call) {
            let parts = try fsPath(call.getString("path"))
            let recursive = call.getBool("recursive") == true
            if recursive {
                if let existing = try resolve(parts), try requireEntry(existing).type != .directory {
                    throw IosFileSystemError(code: "ALREADY_EXISTS", message: "路径已存在")
                }
            } else {
                guard let name = parts.last else {
                    throw IosFileSystemError(code: "ALREADY_EXISTS", message: "路径已存在")
                }
                let parent = try requireDirectory(try resolve(Array(parts.dropLast())))
                let occupied = try [parent.writableURL, parent.bundleURL].compactMap { $0 }.contains {
                    try inspectChild(in: $0, name: name, followLinks: false) != nil
                }
                if occupied {
                    throw IosFileSystemError(code: "ALREADY_EXISTS", message: "路径已存在")
                }
            }
            try ensureWritableDirectory(parts)
            return ["success": true]
        }
    }

    @objc func fsRemoveEntry(_ call: CAPPluginCall) {
        wrap(call) {
            let parts = try fsPath(call.getString("path"))
            guard let name = parts.last else {
                throw IosFileSystemError(code: "INVALID_PATH", message: "不能删除游戏根目录")
            }
            let root = try documentsRoot()
            let bundle = try bundleRoot()
            let parent = try requireDirectory(try resolve(Array(parts.dropLast())))
            guard let writable = try parent.writableURL.flatMap({ try inspectChild(in: $0, name: name, followLinks: false) }) else {
                if try parent.bundleURL.flatMap({ try inspectChild(in: $0, name: name, followLinks: false) }) != nil {
                    throw IosFileSystemError(code: "PERMISSION_DENIED", message: "内置资源只读")
                }
                throw IosFileSystemError(code: "NOT_FOUND", message: "路径不存在")
            }

            let isDirectory = writable.type == .directory
            let recursive = call.getBool("recursive") == true
            let path = writable.url.path
            if isDirectory {
                let target = try realPath(path)
                if target == root.url.path || (recursive && containsPath(root.url.path, in: target)) {
                    throw IosFileSystemError(code: "INVALID_PATH", message: "不能删除游戏根目录")
                }
                try requireWritablePath(target, bundlePath: bundle.url.path)
                if recursive {
                    if containsPath(bundle.url.path, in: target) {
                        throw IosFileSystemError(code: "INVALID_PATH", message: "不能删除游戏根目录")
                    }
                    try FileManager.default.removeItem(at: writable.url)
                    return ["success": true]
                }
            } else {
                // 只解析父目录，末级链接由 unlink 删除。
                let parentPath = try realPath(writable.url.deletingLastPathComponent().path)
                try requireWritablePath(parentPath, bundlePath: bundle.url.path)
            }

            let result = isDirectory ? rmdir(path) : unlink(path)
            if result != 0 {
                let code = errno
                if isDirectory && (code == ENOTEMPTY || code == EEXIST) {
                    throw IosFileSystemError(code: "IO_ERROR", message: "目录非空")
                }
                throw NSError(domain: NSPOSIXErrorDomain, code: Int(code))
            }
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

    private func documentsRoot() throws -> LocalResourceEntry {
        guard let root = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask).first else {
            throw IosFileSystemError(code: "IO_ERROR", message: "无法获取 Documents 目录")
        }
        if !FileManager.default.fileExists(atPath: root.path) {
            try FileManager.default.createDirectory(at: root, withIntermediateDirectories: true)
        }
        let resolved = URL(fileURLWithPath: try realPath(root.path), isDirectory: true)
        guard let item = try LocalResourceEntry.inspect(resolved), item.type == .directory else {
            throw IosFileSystemError(code: "NOT_DIRECTORY", message: "Documents 根路径不是目录")
        }
        return item
    }

    private func bundleRoot() throws -> LocalResourceEntry {
        guard let resources = Bundle.main.resourceURL else {
            throw IosFileSystemError(code: "IO_ERROR", message: "无法获取内置资源目录")
        }
        let path = resources.appendingPathComponent("public", isDirectory: true).path
        let resolved = URL(fileURLWithPath: try realPath(path), isDirectory: true)
        guard let item = try LocalResourceEntry.inspect(resolved), item.type == .directory else {
            throw IosFileSystemError(code: "NOT_DIRECTORY", message: "内置资源根路径不是目录")
        }
        return item
    }

    private func realPath(_ path: String) throws -> String {
        guard let resolved = realpath(path, nil) else {
            throw NSError(domain: NSPOSIXErrorDomain, code: Int(errno))
        }
        defer { free(resolved) }
        return String(cString: resolved)
    }

    private func containsPath(_ path: String, in directory: String) -> Bool {
        let prefix = directory == "/" ? directory : directory + "/"
        return path == directory || path.unicodeScalars.starts(with: prefix.unicodeScalars)
    }

    private func requireWritablePath(_ path: String, bundlePath: String) throws {
        if containsPath(path, in: bundlePath) {
            throw IosFileSystemError(code: "PERMISSION_DENIED", message: "内置资源只读")
        }
    }

    private func writableFileURL(_ initialPath: String) throws -> URL {
        var path = initialPath
        var visited = Set<String>()
        // 原子写入会替换末级目录项，需追踪链接至目标，即使目标尚未创建。
        while true {
            let scalars = path.unicodeScalars
            let separator = scalars.lastIndex(of: "/")!
            let parent = try realPath(separator == scalars.startIndex ? "/" : String(scalars[..<separator]))
            let prefix = parent == "/" ? parent : parent + "/"
            let entryPath = prefix + String(scalars[scalars.index(after: separator)...])
            guard let item = try LocalResourceEntry.readMetadata(entryPath, followLinks: false), LocalResourceEntry.isLink(item) else {
                try requireWritablePath(entryPath, bundlePath: bundleRoot().url.path)
                return URL(fileURLWithPath: entryPath, isDirectory: false)
            }
            guard visited.insert(entryPath).inserted else {
                throw NSError(domain: NSPOSIXErrorDomain, code: Int(ELOOP))
            }
            let target = try FileManager.default.destinationOfSymbolicLink(atPath: entryPath)
            path = target.unicodeScalars.first == "/" ? target : prefix + target
        }
    }

    private func milliseconds(_ timestamp: timespec) -> Double {
        Double(timestamp.tv_sec) * 1000 + Double(timestamp.tv_nsec) / 1_000_000
    }

    private func inspectChild(in directoryURL: URL, name: String, followLinks: Bool = true) throws -> LocalResourceEntry? {
        try LocalResourceEntry.inspect(directoryURL.appendingPathComponent(name, isDirectory: false), followLinks: followLinks)
    }

    private func resolve(_ parts: [String]) throws -> OverlayEntry? {
        let root = try documentsRoot()
        var current = OverlayEntry(primary: root, writableURL: root.url, bundleURL: try bundleRoot().url)
        for part in parts {
            if current.type == nil { return nil }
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
            return OverlayEntry(primary: writable, writableURL: writable.url, bundleURL: nil)
        }

        let bundled = try parent.bundleURL.flatMap { try inspectChild(in: $0, name: name) }
        if let writable {
            let bundledDirURL = bundled?.type == .directory ? bundled?.url : nil
            return OverlayEntry(primary: writable, writableURL: writable.url, bundleURL: bundledDirURL)
        }
        if let bundled {
            return OverlayEntry(primary: bundled, writableURL: nil, bundleURL: bundled.url)
        }
        return nil
    }

    @discardableResult
    private func ensureWritableDirectory(_ parts: [String]) throws -> URL {
        var currentURL = try documentsRoot().url
        for part in parts {
            let nextURL = currentURL.appendingPathComponent(part, isDirectory: true)
            if let existing = try inspectChild(in: currentURL, name: part) {
                guard let type = existing.type else {
                    throw IosFileSystemError(code: "NOT_FOUND", message: "路径不存在")
                }
                guard type == .directory else {
                    throw IosFileSystemError(code: "NOT_DIRECTORY", message: "路径不是目录")
                }
            } else {
                try requireWritablePath(realPath(currentURL.path), bundlePath: bundleRoot().url.path)
                try FileManager.default.createDirectory(at: nextURL, withIntermediateDirectories: false)
            }
            currentURL = nextURL
        }
        return currentURL
    }

    private func requireEntry(_ entry: OverlayEntry?) throws -> OverlayEntry {
        guard let entry, entry.type != nil else {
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
