import { App } from "@capacitor/app";
import { Capacitor, SystemBars } from "@capacitor/core";
import type { FileSystemAdapter, FileSystemBootstrap } from "../../core/noname/library/fs/index.js";

import { sanitizeExportName } from "./platform/general";
import { initializeAndroid } from "./platform/android";
import { initializeIos } from "./platform/ios";

export default async function preload({ lib, game, fsBootstrap }) {
	lib.path = (await import("path-browserify-esm")).default;

	await hideSystemBars();
	App.addListener("resume", hideSystemBars).catch(() => {});

	if (!fsBootstrap) {
		throw new Error("缺少核心文件系统引导，无法初始化文件访问");
	}

	const platform = Capacitor.getPlatform();
	const adapter = await resolveFileSystem(platform, fsBootstrap);
	const rootCheck = await adapter.stat("noname.js");
	if (rootCheck === null || rootCheck.type !== "file") {
		throw new Error("游戏资源缺失: noname.js");
	}
	const fileSystem = fsBootstrap.install(adapter);
	fsBootstrap.installLegacyFileSystemAPI(game, fileSystem);

	game.export = function (data: string | Blob, name?: string) {
		const fileName = sanitizeExportName(name);
		const blob = typeof data === "string" ? new Blob([data], { type: "text/plain" }) : data;

		game.writeFile(blob, "export", fileName, (error?: unknown) => {
			if (error) {
				alert(`文件导出失败: ${error instanceof Error ? error.message : String(error)}`);
			} else {
				alert(`文件已导出至游戏目录/export/${fileName}`);
			}
		});
	};

	game.exit = function () {
		// iOS 不允许程序内退出应用，Capacitor 的 iOS 实现会以 "not implemented" 拒绝；
		// 这里清掉模式信息后重载回主菜单，否则 reload 会自动进入当前模式。
		if (platform === "ios") {
			game.promises.saveConfig("mode").then(() => game.reload());
			return;
		}
		App.exitApp().catch(error => {
			console.warn("退出应用失败", error);
		});
	};

	game.open = function (url: string) {
		if (platform === "ios") {
			window.location.href = url;
			return;
		}
		window.open(url);
	};
}

async function hideSystemBars() {
	try {
		await SystemBars.hide();
	} catch {}
}

async function resolveFileSystem(platform: string, fsBootstrap: FileSystemBootstrap): Promise<FileSystemAdapter> {
	switch (platform) {
		case "android":
			return initializeAndroid(fsBootstrap);

		case "ios":
			return initializeIos(fsBootstrap);

		default:
			throw new Error(`暂不支持的平台: ${platform}`);
	}
}
