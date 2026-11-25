import { spawn } from "node:child_process";
import { createInterface } from "node:readline";

const fileServer = spawn("pnpm -F @noname/fs dev --debug --dirname=../../apps/core", {
	shell: true,
	stdio: ["inherit", "pipe", "inherit"],
});

await new Promise<void>((resolve, reject) => {
	createInterface({ input: fileServer.stdout }).on("line", line => {
		if (line === "Server listening on port 8089") {
			resolve();
		}
	});
	fileServer.once("error", reject);
	fileServer.once("close", (code, signal) => reject(new Error(`文件服务未就绪（${signal ?? code}）`)));
});

spawn("pnpm -F ./packages/extension/** build:watch", { shell: true });
spawn("pnpm -F noname dev --open", { shell: true });
