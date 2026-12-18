import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer as createTcpServer, type AddressInfo } from "node:net";
import { test, type TestContext } from "node:test";
import { WebSocket } from "ws";
import { createServer } from "../src/server/createServer";

async function lobby(t: TestContext) {
	const probe = createTcpServer().listen(0, "127.0.0.1");
	await once(probe, "listening");
	const { port } = probe.address() as AddressInfo;
	await new Promise<void>(resolve => probe.close(() => resolve()));
	const server = createServer({ port });
	await server.start();
	t.after(() => server.stop());

	async function connect(key: string, canResume = true) {
		const socket = new WebSocket(`ws://127.0.0.1:${port}`);
		const messages: unknown[][] = [];
		const next = async (name: string) => {
			while (!messages.some(message => message[0] === name)) await once(socket, "message");
			return messages.splice(messages.findIndex(message => message[0] === name), 1)[0];
		};
		socket.on("message", data => messages.push(JSON.parse(data.toString())));
		const send = (...args: unknown[]) => socket.send(JSON.stringify(["server", ...args]));
		await next("roomlist");
		send("key", [key, "test", canResume ? "room-resume" : undefined]);
		return { socket, send, next };
	}

	return connect;
}

test("a live host resumes its existing match and members can rejoin with observation disabled", { timeout: 10000 }, async t => {
	const connect = await lobby(t);
	const owner = await connect("host");
	owner.send("create", "host", "房主", "avatar");
	const [, , , , token] = await owner.next("createroom");
	assert.equal(typeof token, "string");
	owner.send("config", { gameStarted: false });
	const member = await connect("member");
	member.send("enter", "host", "玩家", "avatar");
	const [, , ticket] = await member.next("roomticket");
	await owner.next("onconnection");
	owner.send("config", { gameStarted: true, observe: false });
	const lost = once(owner.socket, "close");
	owner.socket.terminate();
	await lost;

	const stranger = await connect("other");
	stranger.send("enter", "host", "旁观", "avatar");
	await stranger.next("enterroomfailed");
	const parked = await connect("member");
	parked.send("enter", "host", "玩家", "avatar", ticket);
	await parked.next("roomticket");
	const resumed = await connect("host");
	resumed.send("resume", "host", token, "房主", "avatar");
	await resumed.next("roomresumed");
	await resumed.next("onconnection"); // 等待房主的入场请求在恢复后才转发
	const parkedClosed = once(parked.socket, "close");
	parked.socket.close();
	await parkedClosed;
	if (member.socket.readyState !== WebSocket.CLOSED) await once(member.socket, "close");

	const returning = await connect("member");
	returning.send("enter", "host", "玩家", "avatar", ticket);
	const [, wsid] = await resumed.next("onconnection");
	returning.socket.send(JSON.stringify(["init"]));
	assert.deepEqual(await resumed.next("onmessage"), ["onmessage", wsid, '["init"]']);
	resumed.send("send", wsid, JSON.stringify(["reinit"]));
	await returning.next("reinit");

	resumed.send("leave");
	await returning.next("selfclose");
});

test("expired reservations and legacy hosts release the room and notify members", { timeout: 10000 }, async t => {
	const connect = await lobby(t);
	for (const canResume of [true, false]) {
		const owner = await connect("host", canResume);
		owner.send("create", "host", "房主", "avatar");
		await owner.next("createroom");
		owner.send("config", {});
		const member = await connect("member");
		member.send("enter", "host", "玩家", "avatar");
		await owner.next("onconnection");
		// 大厅用户收到房间列表变化时，服务端已执行 close 处理。
		const lobbyUser = await connect("visitor");
		if (canResume) t.mock.timers.enable({ apis: ["setTimeout"] });
		owner.socket.terminate();
		await lobbyUser.next("updaterooms");
		if (canResume) {
			t.mock.timers.tick(90_000);
			t.mock.timers.reset();
		}
		await member.next("selfclose");
	}
});
