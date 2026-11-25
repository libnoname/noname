import Capacitor
import Foundation

/// 沙盒覆盖层（writable overlay）路由器。
///
/// 与安卓端 `JsAwareAssetsPathHandler` 等价的 iOS 实现：
/// 安卓通过 `WebViewAssetLoader` 拦截 `https://localhost/*` 的**所有**资源请求
/// （包括普通 `fetch`、`<script src>`、`<img src>` 等），先查 SAF 目录命中则返回
/// 用户文件，否则回退内置 assets。
///
/// iOS 侧 Capacitor 用的是 `WKURLSchemeHandler`（`WebViewAssetHandler`），它把请求
/// 交给 `Router.route(for:)`，并把**返回值直接当作磁盘绝对路径**去读取：
///
/// ```swift
/// // @capacitor/ios WebViewAssetHandler.swift
/// startPath = router.route(for: stringToLoad)
/// let fileUrl = URL(fileURLWithPath: startPath)
/// data = try Data(contentsOf: fileUrl)
/// ```
///
/// 因此只要在这里先查沙盒、命中时返回沙盒文件的绝对路径，就能让普通 fetch 请求
/// 也走可写覆盖层，从而支持从 Documents 目录加载扩展。
class NonameRouter: NSObject, Router {
    /// Capacitor 的内置资源根目录（`native/ios/App/App/public`）。
    var basePath: String = ""

    private lazy var documentsURL: URL? = {
        FileManager.default.urls(for: .documentDirectory, in: .userDomainMask).first
    }()

    func route(for path: String) -> String {
        let fallback = path.isEmpty || path == "/" ? basePath + "/index.html" : basePath + path
        guard let segments = Self.normalizeSegments(path), !segments.isEmpty else { return fallback }
        if let overlayURL = overlayRouteURL(for: segments) {
            return overlayURL.path
        }
        return fallback
    }

    private func overlayRouteURL(for segments: [String]) -> URL? {
        guard let documentsURL else { return nil }

        var current = documentsURL
        for (index, segment) in segments.enumerated() {
            current = current.appendingPathComponent(segment, isDirectory: false)
            let fileType: FileAttributeType?
            do {
                let attrs = try FileManager.default.attributesOfItem(atPath: current.path)
                fileType = attrs[.type] as? FileAttributeType
            } catch {
                if Self.isNotFoundError(error) {
                    return nil
                }
                // 无法确认可写层状态时，不回退到可能被遮蔽的内置资源。
                return blockedURL(in: documentsURL)
            }

            let isLast = index == segments.count - 1
            if fileType == .typeDirectory {
                if isLast {
                    // 可写层同名目录遮蔽内置文件，返回不存在路径阻止 WebView 回退或拼 index.html。
                    return blockedURL(in: documentsURL)
                }
                continue
            }
            if fileType == .typeRegular && isLast {
                return current
            }
            // 可写层非目录项遮蔽内置目录及子路径，符号链接也不跟随。
            return blockedURL(in: documentsURL)
        }

        return nil
    }

    private func blockedURL(in documentsURL: URL) -> URL {
        documentsURL.appendingPathComponent(".noname-overlay-blocked-\(UUID().uuidString)", isDirectory: false)
    }

    private static func isNotFoundError(_ error: Error) -> Bool {
        let nsError = error as NSError
        if nsError.domain == NSCocoaErrorDomain &&
            (nsError.code == NSFileReadNoSuchFileError || nsError.code == NSFileNoSuchFileError) {
            return true
        }
        if nsError.domain == NSPOSIXErrorDomain && Int32(nsError.code) == ENOENT {
            return true
        }
        if let underlying = nsError.userInfo[NSUnderlyingErrorKey] as? NSError,
           underlying.domain == NSPOSIXErrorDomain && Int32(underlying.code) == ENOENT {
            return true
        }
        return false
    }

    static func normalize(_ path: String) -> String? {
        normalizeSegments(path)?.joined(separator: "/")
    }

    static func normalizeSegments(_ path: String) -> [String]? {
        let scalars = path.unicodeScalars
        guard !scalars.contains("\0") else { return nil }

        var segments: [String] = []
        for scalarSlice in scalars.split(omittingEmptySubsequences: true, whereSeparator: { $0 == "/" || $0 == "\\" }) {
            let segment = String(scalarSlice)
            if segment == "." { continue }
            if segment == ".." { return nil }
            segments.append(segment)
        }

        return segments
    }
}
