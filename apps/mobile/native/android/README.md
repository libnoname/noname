# Noname Android

## File System Model

The Android client uses SAF as a writable overlay over packaged APK assets:

- APK assets are the read-only base layer.
- The SAF directory is the writable overlay layer.
- Reads and static resource requests check SAF first, then fall back to APK assets.
- Writes, creates, deletes, exports, and downloaded/modified user files only affect SAF.

This avoids copying the full game directory during installation. An empty SAF directory is valid; core files such as `noname.js` can still be loaded from packaged assets.

## Startup Permission

On startup, [`src/preload.ts`](../../src/preload.ts) requests SAF directory access before booting the game. The selected directory is stored with persistable read/write URI permission.

The selected directory does not need to contain a full Noname installation. It is used for user-writable data and file overrides.

If a file exists in both layers, the SAF file wins. Removing the SAF file reveals the packaged asset again.

## Native Bridge

The core compatibility layer forwards `game.*` file calls to `lib.fs`. The [Android adapter](../../src/platform/android.ts) connects `lib.fs` to the `SafFs` native plugin.

The plugin provides six file operations:

- `statEntry`
- `readFile`
- `writeFile`
- `getFileList`
- `createDir`
- `fsRemoveEntry`

The adapter uses the separate `hasAccess` and `requestAccess` methods to check and request SAF directory permission. The mobile `preload.js` must be paired with the matching Android app build.

Reads check SAF before APK assets. Writes affect the SAF directory, and deleting resources that exist only in APK assets is rejected. `game.export` writes to `export/` in the selected SAF directory.

`JsAwarePathHandler` applies the same overlay behavior to `https://localhost/...` WebView requests, so external files can override packaged resources by path.
