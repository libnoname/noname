package com.libnoname.noname

import android.app.Activity
import android.content.Intent
import android.util.Base64
import androidx.activity.result.ActivityResult
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.ActivityCallback
import com.getcapacitor.annotation.CapacitorPlugin

@CapacitorPlugin(name = "SafFs")
class SafFsPlugin : Plugin() {
    private val store: SafOverlayStore
        get() = SafOverlayStore(getContext())

    @PluginMethod
    fun hasAccess(call: PluginCall) {
        call.resolve(accessResult())
    }

    @PluginMethod
    fun requestAccess(call: PluginCall) {
        if (store.hasPersistedAccess()) {
            call.resolve(accessResult())
            return
        }
        // 原授权目录失效或已被删除时清理残留记录，确保能重新拉起目录授权。
        if (store.rootUri != null) {
            store.clearRootUri()
        }

        val intent = Intent(Intent.ACTION_OPEN_DOCUMENT_TREE).apply {
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION)
            addFlags(Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION)
            addFlags(Intent.FLAG_GRANT_PREFIX_URI_PERMISSION)
        }
        startActivityForResult(call, intent, "handleOpenDocumentTree")
    }

    @ActivityCallback
    fun handleOpenDocumentTree(call: PluginCall, result: ActivityResult) {
        if (result.resultCode != Activity.RESULT_OK) {
            call.resolve(JSObject().put("granted", false))
            return
        }

        val uri = result.data?.data
        if (uri == null) {
            call.reject("未获取到目录授权")
            return
        }

        val grantFlags =
            Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION
        val flags = result.data?.flags ?: 0
        if (flags and grantFlags != grantFlags) {
            call.reject("未取得游戏目录的读写授权")
            return
        }

        try {
            getContext().contentResolver.takePersistableUriPermission(uri, grantFlags)
            store.saveRootUri(uri)
            call.resolve(accessResult())
        } catch (e: Exception) {
            call.reject("保存目录授权失败: ${e.message}", e)
        }
    }

    @PluginMethod
    fun statEntry(call: PluginCall) {
        wrap(call) {
            val type = store.fsStat(store.fsPath(call.getString("entryName")))
            JSObject().put("type", type.name.lowercase())
        }
    }

    @PluginMethod
    fun readFile(call: PluginCall) {
        wrap(call) {
            val fileName = call.getString("fileName")
            val input = store.fsOpenInput(store.fsPath(fileName))
            val bytes = input.use { it.readBytes() }
            JSObject().put("data", Base64.encodeToString(bytes, Base64.NO_WRAP))
        }
    }

    @PluginMethod
    fun writeFile(call: PluginCall) {
        wrap(call) {
            val path = call.getString("path")
            val data = call.getString("data") ?: throw IllegalArgumentException("缺少 data")
            val bytes = Base64.decode(data, Base64.DEFAULT)
            val output = store.fsOpenOutput(store.fsPath(path))
            output.use { it.write(bytes) }
            JSObject().put("success", true)
        }
    }

    @PluginMethod
    fun getFileList(call: PluginCall) {
        wrap(call) {
            val dir = call.getString("dir")
            val entries = store.fsList(store.fsPath(dir))

            val folders = JSArray()
            val files = JSArray()
            entries.forEach { (name, isDirectory) ->
                if (isDirectory) folders.put(name) else files.put(name)
            }

            JSObject()
                .put("folders", folders)
                .put("files", files)
        }
    }

    @PluginMethod
    fun createDir(call: PluginCall) {
        wrap(call) {
            val dir = call.getString("dir")
            store.fsCreateDirectory(store.fsPath(dir), call.getBoolean("recursive") == true)
            JSObject().put("success", true)
        }
    }

    @PluginMethod
    fun fsRemoveEntry(call: PluginCall) {
        wrap(call) {
            store.fsRemoveEntry(store.fsPath(call.getString("path")), call.getBoolean("recursive") == true)
            JSObject().put("success", true)
        }
    }

    private fun wrap(call: PluginCall, block: () -> JSObject) {
        try {
            call.resolve(block())
        } catch (e: Exception) {
            val code = when (e) {
                is SafFileSystemError -> e.code
                is SecurityException -> "PERMISSION_DENIED"
                else -> "IO_ERROR"
            }
            call.reject(e.message ?: e.toString(), code, e)
        }
    }

    private fun accessResult(): JSObject {
        val granted = store.hasPersistedAccess()
        val uri = if (granted) store.rootUri else null
        return JSObject()
            .put("granted", granted)
            .put("rootUri", uri?.toString())
    }
}
