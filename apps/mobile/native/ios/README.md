# Noname iOS

## File System Model

The iOS client uses the app's Documents directory as a writable overlay over bundled resources:

- The app bundle's `public/` directory is the read-only base layer.
- The Documents directory is the writable overlay layer.
- Reads and static resource requests check Documents first, then fall back to bundled resources.
- Writes, creates, deletes, exports, and downloaded/modified user files target Documents, except that symlinks inside Documents are followed to targets outside Documents (as long as they are not inside the read-only bundle).

This avoids copying the full game directory on startup. If a file exists in both layers, the Documents file wins. Removing it reveals the bundled asset again. Directory listings merge both layers, with Documents entries taking precedence for matching names.

## Startup and File Access

On startup, [`src/preload.ts`](../../src/preload.ts) initializes the iOS file system and checks that `noname.js` is available. The app uses its own Documents directory without a directory picker or external storage permission prompt.

Initialization creates `image/character`, `audio/skill`, `audio/die`, and `extension` under Documents for imported resources. The directory does not need to contain a full Noname installation; bundled resources remain available as the base layer.

File sharing is enabled in `Info.plist`, allowing users to copy files into the app's Documents directory through the Files app or Finder/iTunes. Preserve game-relative paths when importing resources. Files exported through `game.export` are written to `Documents/export`.

## Native Bridge

The core compatibility layer forwards `game.*` file calls to `lib.fs`. The [iOS adapter](../../src/platform/ios.ts) connects `lib.fs` to the `BundledFileSystem` native plugin, registered by `NonameBridgeViewController`.

The plugin provides six file operations:

- `fsStat`
- `fsList`
- `fsReadFile`
- `fsWriteFile`
- `fsCreateDir`
- `fsRemoveEntry`

Read APIs use overlay semantics. Mutating APIs operate through Documents, except that symlinks inside Documents may resolve to targets outside Documents for writes, directory creation, and deletions under linked directories (deleting a symlink itself unlinks only the link). Mutations resolving into the bundle, deleting bundle-only resources, and deleting the writable root directory (or an ancestor containing either root) are rejected.

`NonameRouter`, installed by `NonameBridgeViewController`, applies the same overlay behavior to `capacitor://localhost/...` WebView requests, so imported scripts, images, audio, and extension files can override bundled resources by path.
