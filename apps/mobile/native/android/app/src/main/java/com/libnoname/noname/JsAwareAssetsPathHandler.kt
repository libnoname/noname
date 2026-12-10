package com.libnoname.noname

import android.content.Context
import android.util.Log
import android.webkit.MimeTypeMap
import android.webkit.WebResourceResponse
import androidx.webkit.WebViewAssetLoader
import java.io.ByteArrayInputStream


class JsAwarePathHandler(context: Context) : WebViewAssetLoader.PathHandler {
    private val store = SafOverlayStore(context)

    override fun handle(path: String): WebResourceResponse? {
        return try {
            val parts = store.fsPath(path)
            if (parts.isEmpty()) return null
            val mime = guessMime(parts.last())
            val stream = store.openWebInput(parts) ?: return null
            WebResourceResponse(mime, "UTF-8", stream)
        } catch (e: Exception) {
            Log.e("NonameFileServer", "Failed to fetch $path ${e.toString()}")
            // 返回 null 会让 Capacitor 继续尝试内置资源。
            WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", emptyMap(), ByteArrayInputStream(ByteArray(0)))
        }
    }

    private fun guessMime(name: String): String {
        val ext = MimeTypeMap.getFileExtensionFromUrl(name)
        return MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext)
            ?: when (ext) {
                "js" -> "application/javascript"
                "mjs" -> "application/javascript"
                "json" -> "application/json"
                "css" -> "text/css"
                "html" -> "text/html"
                "map" -> "application/json"
                else -> "application/octet-stream"
            }
    }
}
