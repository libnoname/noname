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

	bootstrap.installLegacyFileSystemAPI(game, fileSystem);

	game.readFile = function readFile(fileName, callback = () => {}, onerror = () => {}) {
		fileSystem.read(fileName).then(data => callback(Buffer.from(data.buffer, data.byteOffset, data.byteLength)), onerror);
	};

	game.getFileList = function getFileList(dir, callback = () => {}, onerror) {
		const failure =
			typeof onerror === "undefined"
				? (error: Error) => {
						throw error;
					}
				: (onerror ?? (() => {}));
		fileSystem.list(dir).then(entries => {
			const folders: string[] = [];
			const files: string[] = [];
			for (const entry of entries) {
				if (entry.name[0] === "." || entry.name[0] === "_") {
					continue;
				}
				if (entry.type === "directory") {
					folders.push(entry.name);
				} else if (entry.type === "file") {
					files.push(entry.name);
				}
			}
			callback(folders, files);
		}, failure);
	};

	game.ensureDirectory = function ensureDirectory(list, callback = () => {}, file = false) {
		const directoryList = typeof list === "string" ? [list] : list.slice();
		Promise.all(
			directoryList.map(directory => {
				let pathArray = directory.split("/");
				if (file) {
					pathArray = pathArray.slice(0, -1);
				}
				return fileSystem.createDir(pathArray.join("/"), { recursive: true });
			})
		).then(() => {
			if (typeof callback === "function") {
				callback();
			}
		}, console.error);
	};

	return fileSystem;
}
