package com.libnoname.noname

import android.content.Context
import android.content.Intent
import android.database.Cursor
import android.net.Uri
import android.os.SystemClock
import android.provider.DocumentsContract
import android.provider.DocumentsContract.Document
import java.io.FileNotFoundException
import java.io.IOException
import java.io.InputStream
import java.io.OutputStream
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.atomic.AtomicLong

class SafOverlayStore(private val context: Context) {
    companion object {
        private const val PREFS_NAME = "SafFs"
        private const val ROOT_URI_KEY = "rootUri"
        private val DRIVE_PREFIX = Regex("^[A-Za-z]:")
        private const val ASSET_BASE_PATH = "public"
        private const val SAF_CACHE_TTL_MS = 1_500L

        // APK 内置资源在进程生命周期内只读不变，全局缓存避免高频 WebView 请求重复 list/open。
        private val assetListCache = ConcurrentHashMap<String, Set<String>>()
        private val assetTypeCache = ConcurrentHashMap<String, EntryType>()
        private val safChildrenCache = ConcurrentHashMap<Uri, CachedSafChildren>()
        private val safCacheVersion = AtomicLong()

        fun invalidateSafCache() {
            safCacheVersion.incrementAndGet()
            safChildrenCache.clear()
        }
    }

    private data class CachedSafChildren(
        val version: Long,
        val expiresAtMs: Long,
        val entries: Map<String, OverlayEntry>,
    )

    val rootUri: Uri?
        get() = context
            .getSharedPreferences(PREFS_NAME, 0)
            .getString(ROOT_URI_KEY, null)
            ?.let(Uri::parse)

    fun saveRootUri(uri: Uri) {
        invalidateSafCache()
        context
            .getSharedPreferences(PREFS_NAME, 0)
            .edit()
            .putString(ROOT_URI_KEY, uri.toString())
            .apply()
    }

    fun clearRootUri() {
        val uri = rootUri
        invalidateSafCache()
        context
            .getSharedPreferences(PREFS_NAME, 0)
            .edit()
            .remove(ROOT_URI_KEY)
            .apply()
        if (uri != null) {
            try {
                context.contentResolver.releasePersistableUriPermission(
                    uri,
                    Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION
                )
            } catch (_: Exception) {
            }
        }
    }

    fun hasPersistedAccess(): Boolean {
        val uri = rootUri ?: return false
        val hasPermission = context.contentResolver.persistedUriPermissions.any { permission ->
            permission.uri == uri && permission.isReadPermission && permission.isWritePermission
        }
        return hasPermission && resolveValidRootUri(uri) != null
    }

    fun fsPath(path: String?): List<String> {
        if (path == null || path.startsWith('/') || '\\' in path || DRIVE_PREFIX.containsMatchIn(path) || '\u0000' in path) {
            throw SafFileSystemError("INVALID_PATH", "路径必须相对于游戏目录")
        }
        val parts = mutableListOf<String>()
        for (part in path.split('/')) {
            when (part) {
                "", "." -> continue
                ".." -> if (parts.removeLastOrNull() == null) {
                    throw SafFileSystemError("INVALID_PATH", "路径超出游戏目录")
                }
                else -> parts.add(part)
            }
        }
        return parts
    }

    fun fsStat(path: List<String>): EntryType = resolve(fsRoot(), path)?.type ?: EntryType.NONE

    fun fsList(path: List<String>): Map<String, Boolean> {
        val directory = requireDirectory(resolve(fsRoot(), path))
        val saf = directory.safUri?.let { safChildren(it, useCache = false) }.orEmpty()
        val entries = linkedMapOf<String, Boolean>()
        directory.assetPath?.let { assetDirectory ->
            for (name in assetNames(assetDirectory)) {
                if (name !in saf) entries[name] = assetTypeAt("$assetDirectory/$name") == EntryType.DIRECTORY
            }
        }
        for ((name, entry) in saf) entries[name] = entry.type == EntryType.DIRECTORY
        return entries
    }

    fun fsOpenInput(path: List<String>): InputStream =
        openInput(requireEntry(resolve(fsRoot(), path)))

    internal fun openWebInput(path: List<String>): InputStream? {
        // 首次启动或原授权目录已被删除时回退内置资源，确保授权恢复流程可正常加载。
        val root = rootUri?.takeIf { hasPersistedPermissionOnly(it) }?.let(::resolveValidRootUri)
        return resolve(root, path, useSafCache = true)?.let(::openInput)
    }

    private fun openInput(entry: OverlayEntry): InputStream {
        if (entry.type != EntryType.FILE) throw SafFileSystemError("NOT_FILE", "路径不是文件")
        val uri = entry.safUri ?: return context.assets.open(checkNotNull(entry.assetPath))
        return context.contentResolver.openInputStream(uri) ?: throw IOException("无法读取 SAF 文件")
    }

    fun fsOpenOutput(path: List<String>): OutputStream {
        if (path.isEmpty()) throw SafFileSystemError("NOT_FILE", "路径不是文件")
        val root = fsRoot()
        val parentPath = path.dropLast(1)
        val parent = requireDirectory(resolve(root, parentPath))
        val existing = resolve(root, path)
        if (existing?.type == EntryType.DIRECTORY) throw SafFileSystemError("NOT_FILE", "路径不是文件")

        val resolver = context.contentResolver
        val parentUri = parent.safUri ?: ensureSafDirectory(root, parentPath)
        val uri = existing?.safUri ?: DocumentsContract.createDocument(
            resolver,
            parentUri,
            "application/octet-stream",
            path.last()
        )?.also { invalidateSafCache() } ?: throw IOException("无法创建 SAF 文件")
        return resolver.openOutputStream(uri, "rwt") ?: throw IOException("无法写入 SAF 文件")
    }

    fun fsCreateDirectory(path: List<String>, recursive: Boolean) {
        val root = fsRoot()
        val existing = resolve(root, path)
        if (recursive) {
            if (existing != null && existing.type != EntryType.DIRECTORY) {
                throw SafFileSystemError("ALREADY_EXISTS", "路径已存在")
            }
            // 与旧 game.createDir 及 iOS 保持一致：即便该目录已存在于只读安装包层，也在 SAF 可写层补建物理目录。
            if (existing?.safUri == null) {
                ensureSafDirectory(root, path)
            }
            return
        }
        if (existing != null) throw SafFileSystemError("ALREADY_EXISTS", "路径已存在")

        requireDirectory(resolve(root, path.dropLast(1)))
        ensureSafDirectory(root, path)
    }

    fun fsRemoveEntry(path: List<String>, recursive: Boolean) {
        if (path.isEmpty()) throw SafFileSystemError("INVALID_PATH", "不能删除游戏根目录")
        val entry = requireEntry(resolve(fsRoot(), path))
        val uri = entry.safUri ?: throw SafFileSystemError("PERMISSION_DENIED", "内置资源只读")
        if (entry.type == EntryType.DIRECTORY && !recursive && safChildren(uri, useCache = false).isNotEmpty()) {
            throw IOException("SAF 目录非空")
        }
        if (!DocumentsContract.deleteDocument(context.contentResolver, uri)) {
            throw IOException("无法删除 SAF 条目")
        }
        invalidateSafCache()
    }

    private fun hasPersistedPermissionOnly(uri: Uri): Boolean {
        return context.contentResolver.persistedUriPermissions.any { permission ->
            permission.uri == uri && permission.isReadPermission && permission.isWritePermission
        }
    }

    private fun resolveValidRootUri(tree: Uri): Uri? {
        return try {
            val uri = DocumentsContract.buildDocumentUriUsingTree(tree, DocumentsContract.getTreeDocumentId(tree))
            querySaf(uri, arrayOf(Document.COLUMN_MIME_TYPE)) { cursor ->
                if (cursor.moveToFirst() && cursor.getString(0) == Document.MIME_TYPE_DIR) uri else null
            }
        } catch (_: Exception) {
            null
        }
    }

    private fun fsRoot(): Uri {
        val tree = rootUri ?: throw SafFileSystemError("PERMISSION_DENIED", "尚未授权游戏目录")
        if (!hasPersistedPermissionOnly(tree)) throw SafFileSystemError("PERMISSION_DENIED", "游戏目录授权已失效")
        return resolveValidRootUri(tree) ?: throw SafFileSystemError("PERMISSION_DENIED", "无法打开 SAF 游戏目录，原目录可能已被移动或删除")
    }

    private fun resolve(root: Uri?, path: List<String>, useSafCache: Boolean = false): OverlayEntry? {
        val exact = resolveExact(root, path, useSafCache)
        if (root == null || exact?.safUri != null || path.size < 2 || path[0] != "node_modules" || path[1] != ".pnpm") return exact
        val compatible = resolveExact(root, listOf("node_modules", "_pnpm") + path.drop(2), useSafCache)
        return compatible?.takeIf { it.safUri != null } ?: exact
    }

    private fun resolveExact(root: Uri?, path: List<String>, useSafCache: Boolean): OverlayEntry? {
        var entry = OverlayEntry(EntryType.DIRECTORY, root, ASSET_BASE_PATH)
        for (part in path) {
            entry = resolveChild(requireDirectory(entry), part, useSafCache) ?: return null
        }
        return entry
    }

    private fun resolveChild(parent: OverlayEntry, name: String, useSafCache: Boolean): OverlayEntry? {
        val saf = parent.safUri?.let { safChildren(it, useCache = useSafCache)[name] }
        if (saf?.type == EntryType.FILE) return saf

        val asset = parent.assetPath?.let { assetDirectory ->
            val names = assetNames(assetDirectory)
            when {
                name in names -> "$assetDirectory/$name"
                assetDirectory == "$ASSET_BASE_PATH/node_modules" && name == ".pnpm" && "_pnpm" in names -> "$assetDirectory/_pnpm"
                else -> null
            }
        }
        if (saf != null) {
            return saf.copy(assetPath = asset?.takeIf { assetTypeAt(it) == EntryType.DIRECTORY })
        }
        return asset?.let { OverlayEntry(assetTypeAt(it), assetPath = it) }
    }

    private fun assetNames(directory: String): Set<String> {
        assetListCache[directory]?.let { return it }
        val names = (context.assets.list(directory) ?: throw IOException("无法列出内置资源: $directory")).toSet()
        assetListCache.putIfAbsent(directory, names)
        return names
    }

    private fun assetTypeAt(path: String): EntryType {
        assetTypeCache[path]?.let { return it }
        val detected = try {
            context.assets.open(path).close()
            EntryType.FILE
        } catch (error: FileNotFoundException) {
            // 调用方已在父目录确认名称存在，打不开的文件不能当成缺失。
            if (assetNames(path).isNotEmpty()) EntryType.DIRECTORY else throw error
        }
        assetTypeCache.putIfAbsent(path, detected)
        return detected
    }

    private fun safChildren(directory: Uri, useCache: Boolean = false): Map<String, OverlayEntry> {
        val queryVersion = safCacheVersion.get()
        val now = SystemClock.elapsedRealtime()
        if (useCache) {
            safChildrenCache[directory]
                ?.takeIf { it.version == queryVersion && it.expiresAtMs > now }
                ?.let { return it.entries }
        }
        val uri = DocumentsContract.buildChildDocumentsUriUsingTree(directory, DocumentsContract.getDocumentId(directory))
        val columns = arrayOf(Document.COLUMN_DOCUMENT_ID, Document.COLUMN_DISPLAY_NAME, Document.COLUMN_MIME_TYPE)
        val entries = querySaf(uri, columns) { cursor ->
            buildMap {
                while (cursor.moveToNext()) {
                    val child = DocumentsContract.buildDocumentUriUsingTree(directory, cursor.getString(0))
                    val type = if (cursor.getString(2) == Document.MIME_TYPE_DIR) EntryType.DIRECTORY else EntryType.FILE
                    put(cursor.getString(1), OverlayEntry(type, child))
                }
            }
        }
        if (safCacheVersion.get() == queryVersion) {
            val expiresAtMs = SystemClock.elapsedRealtime() + SAF_CACHE_TTL_MS
            safChildrenCache.compute(directory) { _, current ->
                when {
                    current != null && current.version > queryVersion -> current
                    safCacheVersion.get() != queryVersion -> null
                    else -> CachedSafChildren(queryVersion, expiresAtMs, entries)
                }
            }
        }
        return entries
    }

    private fun <T> querySaf(uri: Uri, columns: Array<String>, read: (Cursor) -> T): T {
        val cursor = context.contentResolver.query(uri, columns, null, null, null)
            ?: throw IOException("无法查询 SAF 条目")
        return cursor.use {
            val extras = it.extras
            extras.getString(DocumentsContract.EXTRA_ERROR)?.let { detail -> throw IOException(detail) }
            if (extras.getBoolean(DocumentsContract.EXTRA_LOADING)) throw IOException("SAF 条目仍在加载")
            read(it)
        }
    }

    private fun ensureSafDirectory(root: Uri, path: List<String>): Uri {
        var created = false
        return try {
            path.fold(root) { parent, name ->
                val existing = safChildren(parent, useCache = false)[name]
                if (existing != null) return@fold checkNotNull(requireDirectory(existing).safUri)
                created = true
                DocumentsContract.createDocument(context.contentResolver, parent, Document.MIME_TYPE_DIR, name)
                    ?: throw IOException("无法创建 SAF 目录: $name")
            }
        } finally {
            if (created) invalidateSafCache()
        }
    }

    private fun requireEntry(entry: OverlayEntry?): OverlayEntry =
        entry ?: throw SafFileSystemError("NOT_FOUND", "路径不存在")

    private fun requireDirectory(entry: OverlayEntry?): OverlayEntry {
        val directory = requireEntry(entry)
        if (directory.type != EntryType.DIRECTORY) throw SafFileSystemError("NOT_DIRECTORY", "路径不是目录")
        return directory
    }
}

enum class EntryType {
    NONE,
    FILE,
    DIRECTORY,
}

private data class OverlayEntry(
    val type: EntryType,
    val safUri: Uri? = null,
    val assetPath: String? = null,
)

class SafFileSystemError(val code: String, message: String) : IOException(message)
