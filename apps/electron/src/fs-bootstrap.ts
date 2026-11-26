import type { FileSystem, FileSystemBootstrap, LegacyFileSystemGameTarget } from "../../core/noname/library/fs/index.js";
import { ElectronFileSystemAdapter, type ElectronFileSystemDependencies } from "./fs.js";

export interface ElectronNodeRequire {
	(moduleName: "fs"): typeof import("node:fs");
	(moduleName: "path"): typeof import("node:path");
}

/**
 * Install the Electron adapter with Node's actual filesystem dependencies,
 * then bind legacy `game.*` file callbacks with Electron-specific behavior.
 */
export function installElectronFileSystem(rootDir: string, bootstrap: FileSystemBootstrap | undefined, game: LegacyFileSystemGameTarget, nodeRequire: ElectronNodeRequire): FileSystem {
	if (!bootstrap) {
		throw new Error("Electron preload requires the Core file system bootstrap");
	}

	const nodeFs = nodeRequire("fs");
	const nodePath = nodeRequire("path");
	const dependencies: ElectronFileSystemDependencies = {
		fs: nodeFs.promises,
		path: nodePath,
		constants: nodeFs.constants,
	};
	const fileSystem = bootstrap.install(new ElectronFileSystemAdapter(rootDir, dependencies, bootstrap));

	bootstrap.installLegacyFileSystemAPI(game, fileSystem, {
		convertReadResult: data => Buffer.from(data.buffer, data.byteOffset, data.byteLength),
		ensureDirectoryArrayMode: "paths",
		rethrowFileListError: true,
	});

	return fileSystem;
}
