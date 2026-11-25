package com.libnoname.noname

import android.content.Context
import android.database.Cursor
import android.net.Uri
import android.provider.DocumentsContract
import android.provider.DocumentsContract.Document
import androidx.documentfile.provider.DocumentFile
import java.io.FileNotFoundException
import java.io.IOException
import java.io.InputStream
import java.io.OutputStream

class SafOverlayStore(private val context: Context) {
    companion object {
        private const val PREFS_NAME = "SafFs"
        private const val ROOT_URI_KEY = "rootUri"
        private val DRIVE_PREFIX = Regex("^[A-Za-z]:")
        const val ASSET_BASE_PATH = "public"
    }

    val rootUri: Uri?
        get() = context
            .getSharedPreferences(PREFS_NAME, 0)
            .getString(ROOT_URI_KEY, null)
            ?.let(Uri::parse)

    fun saveRootUri(uri: Uri) {
        context
            .getSharedPreferences(PREFS_NAME, 0)
            .edit()
            .putString(ROOT_URI_KEY, uri.toString())
            .apply()
    }

    fun hasPersistedAccess(): Boolean {
        val uri = rootUri ?: return false
        return context.contentResolver.persistedUriPermissions.any { permission ->
            permission.uri == uri && permission.isReadPermission && permission.isWritePermission
        }
    }

    fun root(): DocumentFile {
        val uri = rootUri ?: throw IllegalStateException("尚未授权游戏目录")
        if (!hasPersistedAccess()) throw IllegalStateException("游戏目录授权已失效")
        return DocumentFile.fromTreeUri(context, uri)
            ?: throw IllegalStateException("无法打开游戏目录")
    }

    fun segments(path: String): List<String> {
        val normalized = path.replace('\\', '/').trim('/')
        if (normalized.isEmpty()) return emptyList()

        return normalized
            .split("/")
            .filter { it.isNotEmpty() && it != "." }
            .map {
                if (it == "..") throw IllegalArgumentException("路径不能包含 ..")
                it
            }
    }

    fun normalize(path: String): String {
        return segments(path).joinToString("/")
    }

    fun findSaf(path: String, pnpmCompat: Boolean = false): DocumentFile? {
        val exact = findSafExact(path)
        if (exact != null || !pnpmCompat || !path.contains(".pnpm")) return exact
        return findSafExact(path.replace(".pnpm", "_pnpm"))
    }

    fun findSafExact(path: String): DocumentFile? {
        val parts = segments(path)
        if (!hasPersistedAccess()) return null
        return try {
            parts.fold(root() as DocumentFile?) { current, name ->
                current?.findFile(name)
            }
        } catch (_: Exception) {
            null
        }
    }

    fun openSafInput(file: DocumentFile): InputStream? {
        return context.contentResolver.openInputStream(file.uri)
    }

    fun fsPath(path: String?): List<String> {
        if (path == null || path.startsWith('/') || path.startsWith('\\') || DRIVE_PREFIX.containsMatchIn(path) || '\u0000' in path) {
            throw SafFileSystemError("INVALID_PATH", "路径必须相对于游戏目录")
        }
        val parts = mutableListOf<String>()
        for (part in path.replace('\\', '/').split('/')) {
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
        val saf = directory.safUri?.let(::safChildren).orEmpty()
        val entries = linkedMapOf<String, Boolean>()
        directory.assetPath?.let { assetDirectory ->
            for (name in assetNames(assetDirectory)) {
                if (name !in saf) entries[name] = assetTypeAt("$assetDirectory/$name") == EntryType.DIRECTORY
            }
        }
        for ((name, entry) in saf) entries[name] = entry.type == EntryType.DIRECTORY
        return entries
    }

    fun fsOpenInput(path: List<String>): InputStream {
        val entry = requireEntry(resolve(fsRoot(), path))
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
        val uri = existing?.safUri ?: DocumentsContract.createDocument(
            resolver,
            parent.safUri ?: ensureSafDirectory(root, parentPath),
            "application/octet-stream",
            path.last()
        ) ?: throw IOException("无法创建 SAF 文件")
        return resolver.openOutputStream(uri, "rwt") ?: throw IOException("无法写入 SAF 文件")
    }

    fun fsCreateDirectory(path: List<String>, recursive: Boolean) {
        val root = fsRoot()
        val existing = resolve(root, path)
        if (recursive && existing?.type == EntryType.DIRECTORY) return
        if (existing != null) throw SafFileSystemError("ALREADY_EXISTS", "路径已存在")

        if (!recursive) requireDirectory(resolve(root, path.dropLast(1)))
        ensureSafDirectory(root, path)
    }

    fun fsRemoveEntry(path: List<String>, recursive: Boolean) {
        if (path.isEmpty()) throw SafFileSystemError("INVALID_PATH", "不能删除游戏根目录")
        val entry = requireEntry(resolve(fsRoot(), path))
        val uri = entry.safUri ?: throw SafFileSystemError("PERMISSION_DENIED", "内置资源只读")
        if (entry.type == EntryType.DIRECTORY && !recursive && safChildren(uri).isNotEmpty()) {
            throw IOException("SAF 目录非空")
        }
        if (!DocumentsContract.deleteDocument(context.contentResolver, uri)) throw IOException("无法删除 SAF 条目")
    }

    private fun fsRoot(): Uri {
        val tree = rootUri ?: throw SafFileSystemError("PERMISSION_DENIED", "尚未授权游戏目录")
        if (!hasPersistedAccess()) throw SafFileSystemError("PERMISSION_DENIED", "游戏目录授权已失效")
        val uri = DocumentsContract.buildDocumentUriUsingTree(tree, DocumentsContract.getTreeDocumentId(tree))
        querySaf(uri, arrayOf(Document.COLUMN_MIME_TYPE)) { cursor ->
            if (!cursor.moveToFirst() || cursor.getString(0) != Document.MIME_TYPE_DIR) {
                throw IOException("无法打开 SAF 游戏目录")
            }
        }
        return uri
    }

    private fun resolve(root: Uri, path: List<String>): OverlayEntry? {
        val exact = resolveExact(root, path)
        if (exact?.safUri != null || path.size < 2 || path[0] != "node_modules" || path[1] != ".pnpm") return exact
        val compatible = resolveExact(root, listOf("node_modules", "_pnpm") + path.drop(2))
        return compatible?.takeIf { it.safUri != null } ?: exact
    }

    private fun resolveExact(root: Uri, path: List<String>): OverlayEntry? {
        var entry = OverlayEntry(EntryType.DIRECTORY, root, ASSET_BASE_PATH)
        for (part in path) {
            entry = resolveChild(requireDirectory(entry), part) ?: return null
        }
        return entry
    }

    private fun resolveChild(parent: OverlayEntry, name: String): OverlayEntry? {
        val saf = parent.safUri?.let { safChildren(it)[name] }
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

    private fun assetNames(directory: String): Array<String> =
        context.assets.list(directory) ?: throw IOException("无法列出内置资源: $directory")

    private fun assetTypeAt(path: String): EntryType {
        try {
            context.assets.open(path).close()
            return EntryType.FILE
        } catch (error: FileNotFoundException) {
            // 调用方已在父目录确认名称存在，打不开的文件不能当成缺失。
            if (assetNames(path).isNotEmpty()) return EntryType.DIRECTORY
            throw error
        }
    }

    private fun safChildren(directory: Uri): Map<String, OverlayEntry> {
        val uri = DocumentsContract.buildChildDocumentsUriUsingTree(directory, DocumentsContract.getDocumentId(directory))
        val columns = arrayOf(Document.COLUMN_DOCUMENT_ID, Document.COLUMN_DISPLAY_NAME, Document.COLUMN_MIME_TYPE)
        return querySaf(uri, columns) { cursor ->
            buildMap {
                while (cursor.moveToNext()) {
                    val child = DocumentsContract.buildDocumentUriUsingTree(directory, cursor.getString(0))
                    val type = if (cursor.getString(2) == Document.MIME_TYPE_DIR) EntryType.DIRECTORY else EntryType.FILE
                    put(cursor.getString(1), OverlayEntry(type, child))
                }
            }
        }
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
        return path.fold(root) { parent, name ->
            val existing = safChildren(parent)[name]
            if (existing != null) return@fold checkNotNull(requireDirectory(existing).safUri)
            DocumentsContract.createDocument(context.contentResolver, parent, Document.MIME_TYPE_DIR, name)
                ?: throw IOException("无法创建 SAF 目录: $name")
        }
    }

    private fun requireEntry(entry: OverlayEntry?): OverlayEntry =
        entry ?: throw SafFileSystemError("NOT_FOUND", "路径不存在")

    private fun requireDirectory(entry: OverlayEntry?): OverlayEntry {
        val directory = requireEntry(entry)
        if (directory.type != EntryType.DIRECTORY) throw SafFileSystemError("NOT_DIRECTORY", "路径不是目录")
        return directory
    }

    fun assetPath(path: String, basePath: String? = ASSET_BASE_PATH): String {
        val normalized = normalize(path).replace(".pnpm", "_pnpm")
        return listOfNotNull(basePath?.trim('/'), normalized)
            .filter { it.isNotEmpty() }
            .joinToString("/")
    }

    fun openAsset(path: String, basePath: String? = ASSET_BASE_PATH): InputStream? {
        return try {
            context.assets.open(assetPath(path, basePath))
        } catch (_: IOException) {
            null
        }
    }

    fun assetType(path: String, basePath: String? = ASSET_BASE_PATH): EntryType {
        val assetPath = assetPath(path, basePath)

        try {
            context.assets.open(assetPath).close()
            return EntryType.FILE
        } catch (_: IOException) {
        }

        return try {
            val entries = context.assets.list(assetPath)
            if (entries != null && entries.isNotEmpty()) EntryType.DIRECTORY else EntryType.NONE
        } catch (_: IOException) {
            EntryType.NONE
        }
    }

    fun listAsset(path: String, basePath: String? = ASSET_BASE_PATH): List<AssetEntry> {
        val dir = assetPath(path, basePath)
        val entries = try {
            context.assets.list(dir)?.toList().orEmpty()
        } catch (_: IOException) {
            emptyList()
        }

        return entries.mapNotNull { name ->
            val child = if (path.trim('/').isEmpty()) name else "${path.trimEnd('/')}/$name"
            when (assetType(child, basePath)) {
                EntryType.FILE -> AssetEntry(name, false)
                EntryType.DIRECTORY -> AssetEntry(name, true)
                EntryType.NONE -> null
            }
        }
    }
}

enum class EntryType {
    NONE,
    FILE,
    DIRECTORY,
}

data class AssetEntry(
    val name: String,
    val isDirectory: Boolean,
)

private data class OverlayEntry(
    val type: EntryType,
    val safUri: Uri? = null,
    val assetPath: String? = null,
)

class SafFileSystemError(val code: String, message: String) : IOException(message)
