import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { game, get, lib, ui, _status } from "noname";
import { lib as library } from "../library/index.js";
import { Client } from "../library/element/client.js";
import { Get, setGet } from "../get/index.js";
import { Game, setGame } from "../game/index.js";
vi.mock("../game/dynamic-style/index.js", () => ({ DynamicStyle: class {} }));

// 加载实际的消息分发及恢复入口，只替换浏览器 UI、模式资源和网络。
vi.mock("noname", () => ({ game: {}, lib: {}, ui: {}, _status: {}, get: {}, ai: {} }));
vi.mock("@/util/sandbox.js", () => ({ security: { createSandbox: () => null }, ErrorManager: {} }));
vi.mock("@/util/index.js", () => ({ assetURL: "", userAgentLowerCase: "", characterDefaultPicturePath: "", isClass: vi.fn(), delay: vi.fn(), GeneratorFunction: Function, AsyncFunction: Function }));
vi.mock("../library/element/index.js", () => Object.fromEntries(["Player", "Card", "VCard", "Button", "GameEvent", "Dialog", "Control", "Client", "NodeWS", "Character", "Content"].map(key => [key, class {}])));
vi.mock("../library/init/index.js", () => ({ LibInit: class {} }));
vi.mock("../library/announce/index.js", () => ({ Announce: class {} }));
vi.mock("../library/experimental/index.js", () => ({ experimental: {} }));
vi.mock("../library/hooks/index.js", () => ({ defaultHooks: {} }));
vi.mock("@/init/onload/index.js", () => ({ defaultSplashs: [] }));
vi.mock("../library/poptip.js", () => ({ PoptipManager: class {}, HTMLPoptipElement: class {} }));
vi.mock("../library/zhanfa.js", () => ({ ZhanfaManager: class {} }));
vi.mock("../library/skill.js", () => ({ default: {} }));
vi.mock("../library/fs/index.js", () => ({ DefaultFileSystemAdapter: class {}, FileSystem: class {} }));
vi.mock("../library/help", () => ({ default: {} }));

class Socket {
	readyState = 0;
	send = vi.fn();
	open() {
		this.readyState = 1;
		this.onopen();
	}
	message(...args) {
		this.onmessage({ data: JSON.stringify(args) });
	}
	close() {
		this.readyState = 3;
		this.onclose();
	}
}

const address = "ws://localhost:8080";
function connect() {
	game.connect(address, vi.fn());
	return game.ws;
}

beforeEach(() => {
	vi.useFakeTimers();
	vi.stubGlobal("WebSocket", Socket);
	vi.stubGlobal("alert", vi.fn());
	vi.stubGlobal("localStorage", { setItem: vi.fn() });
	for (const obj of [game, _status, ui]) for (const key of Object.keys(obj)) delete obj[key];
	_status.eventManager = { eventStack: [] };
	Object.assign(game, { connect: vi.fn(Game.prototype.connect), send: Game.prototype.send, reload: vi.fn(), clearConnect: vi.fn(), saveConfig: vi.fn(), loop: vi.fn() });
	Object.assign(get, { stringifiedResult: value => value, parsedResult: value => value, connectNickname: () => "test" });
	lib.element = library.element;
	lib.config = {};
	setGame(game);
	library.config = { extensions: [], recentIP: Object.assign([], { remove: vi.fn() }) };
	ui.create = { connecting: vi.fn() };
	ui.auto = ui.pause = { show: vi.fn(), hide: vi.fn() };
});
afterEach(() => {
	vi.restoreAllMocks();
	vi.useRealTimers();
	vi.unstubAllGlobals();
});

describe("客户端 WebSocket 生命周期", () => {
	it("旁观者重连可发送握手，仍拦截玩家操作", () => {
		const old = connect();
		old.open();
		game.online = game.observe = true;
		old.close();
		vi.advanceTimersByTime(1000);
		const socket = game.ws;
		socket.open();
		socket.message("opened");
		game.send("result", {});
		expect(socket.send.mock.calls.map(([wire]) => JSON.parse(wire)[0])).toEqual(["init"]);
	});

	it("五次传输成功但协议未响应，按退避时间重试并刷新一次", () => {
		connect().open();
		game.online = true;
		game.ws.close();
		for (const delay of [1000, 2000, 4000, 8000, 15000]) {
			vi.advanceTimersByTime(delay - 1);
			expect(game.ws).toBeNull();
			vi.advanceTimersByTime(1);
			const socket = game.ws;
			socket.open();
			vi.advanceTimersByTime(9999);
			expect(socket.readyState).toBe(1);
			vi.advanceTimersByTime(1);
			expect(socket.readyState).toBe(3);
		}
		expect(game.reload).toHaveBeenCalledTimes(1);
		expect(vi.getTimerCount()).toBe(0);
	});

	it("构造函数连续抛错也耗尽五次重试", () => {
		const socket = connect();
		socket.open();
		game.online = true;
		socket.close();
		vi.stubGlobal(
			"WebSocket",
			class {
				constructor() {
					throw new Error("unavailable");
				}
			}
		);
		vi.runAllTimers();
		expect(game.connect).toHaveBeenCalledTimes(6);
		expect(game.reload).toHaveBeenCalledTimes(1);
		expect(alert).not.toHaveBeenCalled();
	});

	it("异步 reinit 期间断线，旧回调和旧消息不能污染新连接", async () => {
		const first = connect();
		first.open();
		let finish;
		game.loadModeAsync = vi.fn(
			() =>
				new Promise(resolve => {
					finish = resolve;
				})
		);
		first.message("reinit", { mode: "identity" }, {}, {}, address, false);
		first.close();
		vi.advanceTimersByTime(1000);
		const second = game.ws;
		second.open();
		first.message("denied", "version");
		first.onerror();
		first.onopen();
		first.onclose();
		finish({ onreinit: vi.fn() });
		await vi.advanceTimersByTimeAsync(0);
		expect(game.ws).toBe(second);
		expect(second.send).not.toHaveBeenCalled();
		expect(game.loop).not.toHaveBeenCalled();
		expect(alert).not.toHaveBeenCalled();
	});
});

function setupLobby() {
	game.clearArena = vi.fn();
	ui.create.connectRooms = () => {
		ui.rooms = [];
	};
	ui.create.system = vi.fn();
	get.trimip = value => value;
	_status.event = {};
	vi.spyOn(library.message.client, "updaterooms").mockImplementation(() => {});
	library.init.onfree = vi.fn();
}

it.each([
	["旧版大厅的房主", "my-key", "create"],
	["普通玩家", "other-room", "enter"],
])("%s 经过大厅握手后恢复对应的房间操作", (_, roomId, action) => {
	const old = connect();
	old.open();
	game.onlineKey = "my-key";
	game.roomId = roomId;
	game.onlineroom = action === "create";
	game.online = !game.onlineroom;
	old.close();
	vi.advanceTimersByTime(1000);
	const socket = game.ws;
	socket.open();
	setupLobby();
	socket.message("roomlist", [], null, [], "new-id");
	expect(socket.send.mock.calls.map(([wire]) => JSON.parse(wire).slice(0, 2))).toEqual([
		["server", "key"],
		["server", "changeAvatar"],
		["server", action],
	]);
	expect(_status.reconnecting).toBe(action === "enter");
	vi.advanceTimersByTime(11000);
	expect(socket.readyState).toBe(action === "enter" ? 3 : 1);
});

it("纯大厅恢复立即结束重试", () => {
	setupLobby();
	const first = connect();
	game.online = true;
	first.close();
	vi.advanceTimersByTime(1000);
	const socket = game.ws;
	socket.open();
	socket.message("roomlist", [], null, [], "id");
	vi.advanceTimersByTime(11000);
	expect(socket.readyState).toBe(1);
	expect(_status.reconnectAttempts).toBe(0);
});

it("五次收到大厅列表但回房失败，仍耗尽同一条重试链", () => {
	setupLobby();
	const first = connect();
	game.roomId = "match";
	game.online = true;
	first.close();
	for (const delay of [1000, 2000, 4000, 8000, 15000]) {
		vi.advanceTimersByTime(delay);
		const socket = game.ws;
		socket.open();
		socket.message("roomlist", [], null, [], "id");
		socket.message("opened");
		expect(socket.send.mock.calls.map(([wire]) => JSON.parse(wire)[0])).toContain("init");
		vi.advanceTimersByTime(10000);
		expect(socket.readyState).toBe(3);
	}
	expect(game.reload).toHaveBeenCalledOnce();
});

it("房主等待原大厅确认恢复，保留事件和席位并清理旧成员连接", () => {
	const old = connect();
	old.open();
	game.onlineKey = game.roomId = "room";
	game.onlineroom = true;
	const root = { finish: vi.fn() };
	_status.eventManager.eventStack.push(root);
	_status.hostRoom = { roomId: game.roomId, ip: address, token: "private" };
	const arena = (game.players = [{}]);
	library.node = { clients: [{ ws: { wsid: "old-member" } }] };
	const close = vi.fn();
	library.wsOL = { "old-member": { onclose: close } };
	old.close();
	vi.advanceTimersByTime(1000);
	const socket = game.ws;
	socket.open();
	socket.message("roomlist", [], null, [], "id");
	expect(_status.reconnecting).toBe(true);
	expect(socket.send.mock.calls.map(([wire]) => JSON.parse(wire)[1])).toEqual(["key", "resume"]);
	socket.message("roomresumed", "room");
	expect(_status.reconnecting).toBe(false);
	expect(root.finish).not.toHaveBeenCalled();
	expect(game.clearConnect).not.toHaveBeenCalled();
	expect(game.players).toBe(arena);
	expect(close).toHaveBeenCalledOnce();
	vi.advanceTimersByTime(11000);
	expect(socket.readyState).toBe(1);
});

it.each([
	["协议版本不符", true, false, "denied"],
	["房主要求本体版本一致", false, true, "denied"],
	["允许不同小版本", false, false, "reinit"],
])("已入座玩家重连也遵守版本设置：%s", (_, badProtocol, strictVersion, reply) => {
	const client = { send: vi.fn() };
	const player = { setNickname: vi.fn() };
	library.node = { banned: [], clients: { remove: vi.fn() } };
	library.playerOL = { seat: player };
	get.config = () => strictVersion;
	get.arenaState = () => ({});
	game.broadcast = vi.fn();
	library.message.server.init.call(client, badProtocol ? "other-protocol" : library.versionOL, { id: "seat", versionLocal: "other-build" });
	expect(client.send.mock.calls[0][0]).toBe(reply);
	if (reply === "denied") {
		expect(client.send).toHaveBeenCalledWith("denied", "version");
		expect(player.ws).toBeUndefined();
	} else {
		expect(player.ws).toBe(client);
	}
});

it("房主在发送快照后继续出牌，恢复中的成员确认后按顺序收到变更", () => {
	const ws = { wsid: "member", send: vi.fn(), close: vi.fn() };
	const member = new Client(ws, true);
	lib.node = { clients: [member] };
	member.send("reinit", { turn: 1 });
	const move = { card: "sha", owner: "p1" };
	Game.prototype.broadcast("move", move);
	move.owner = "p2";
	Game.prototype.broadcast("move", move);
	expect(ws.send).toHaveBeenCalledTimes(1);
	library.message.server.reinited.call(member);
	expect(ws.send.mock.calls.map(([wire]) => JSON.parse(wire))).toEqual([
		["reinit", { turn: 1 }],
		["move", { card: "sha", owner: "p1" }],
		["move", { card: "sha", owner: "p2" }],
	]);
});

it("成员未确认快照时超时关闭，旧连接不再重放消息", () => {
	const ws = { wsid: "member", send: vi.fn(), close: vi.fn() };
	const member = new Client(ws, true);
	lib.node = { clients: { remove: vi.fn() }, observing: { remove: vi.fn() } };
	lib.playerOL = {};
	ws.close.mockImplementation(() => member.close());
	member.send("reinit", {});
	member.send("updateWaiting", []);
	vi.advanceTimersByTime(10000);
	expect(ws.close).toHaveBeenCalledOnce();
	library.message.server.reinited.call(member);
	expect(member.pendingUpdates).toBeUndefined();
	expect(ws.send).toHaveBeenCalledTimes(1);
});

function receiveInit(socket, mode, roomId) {
	Object.assign(ui.create, { roomInfo: vi.fn(), chat: vi.fn(), connectPlayers: vi.fn() });
	Object.assign(game, { clearArena: vi.fn(), finishCards: vi.fn(), createEvent: () => ({ setContent: vi.fn() }) });
	library.element.GameEvent.initialGameEvent = () => ({});
	_status.event = {};
	socket.message("init", "player", { mode }, address, false, roomId);
}

it("自动回房被拒后重试，直到客机完成初始化才清零", async () => {
	setupLobby();
	const first = connect();
	game.online = true;
	game.roomId = "match";
	first.close();
	vi.advanceTimersByTime(1000);
	const refused = game.ws;
	refused.open();
	refused.message("roomlist", [], null, [], "id1");
	refused.message("enterroomfailed");
	expect(refused.readyState).toBe(3);
	expect(alert).not.toHaveBeenCalled();
	vi.advanceTimersByTime(2000);
	const current = game.ws;
	current.open();
	current.message("roomlist", [], null, [], "id2");
	current.message("opened");
	let finish;
	game.loadModeAsync = () => new Promise(resolve => (finish = resolve));
	receiveInit(current, "identity", "match");
	expect(_status.reconnectAttempts).toBe(2);
	finish({});
	await vi.advanceTimersByTimeAsync(0);
	expect(current.send.mock.calls.map(([wire]) => JSON.parse(wire)[0]).at(-1)).toBe("inited");
	expect(_status.reconnectAttempts).toBe(0);
	vi.advanceTimersByTime(11000);
	expect(current.readyState).toBe(1);
});

it.each(["init", "reinit"])("%s 模式加载未返回时，客户端自行超时", async message => {
	const socket = connect();
	socket.open();
	let resolve;
	game.loadModeAsync = () => new Promise(done => (resolve = done));
	if (message === "init") receiveInit(socket, message);
	else socket.message("reinit", { mode: message }, {}, {}, address, "seat");
	vi.advanceTimersByTime(10000);
	expect(socket.readyState).toBe(3);
	resolve({});
	await vi.advanceTimersByTimeAsync(0);
	expect(game.loop).not.toHaveBeenCalled();
});

it.each([
	["大厅房间", "room"],
	["IP 直连", undefined],
])("%s 客机等待旧事件栈退出后才重新连接", async (_, roomId) => {
	const socket = connect();
	socket.open();
	let finish;
	const root = { finish: vi.fn(), next: [{}], after: [{}], start: () => new Promise(resolve => (finish = resolve)) };
	game.loop = vi.fn(() => {
		_status.eventManager.eventStack.push(root);
		return root.start();
	});
	game.resume = vi.fn();
	game.loadModeAsync = () => Promise.resolve({});
	receiveInit(socket, "identity", roomId);
	await vi.advanceTimersByTimeAsync(0);
	socket.close();
	vi.advanceTimersByTime(1000);
	expect(root.finish).toHaveBeenCalledOnce();
	expect(game.resume).toHaveBeenCalledOnce();
	expect(game.ws).toBeNull();
	finish();
	await vi.advanceTimersByTimeAsync(0);
	expect(game.ws).toBeInstanceOf(Socket);
});

it.each(["reject", "hang"])("旧事件循环 %s 时只刷新一次，不启动新循环", async failure => {
	const socket = connect();
	socket.open();
	let rejectLoop;
	const running = new Promise((_, reject) => (rejectLoop = reject));
	const root = { finish: vi.fn(), next: [], after: [], start: () => running };
	game.loop = () => {
		_status.eventManager.eventStack.push(root);
		return running;
	};
	game.resume = vi.fn();
	game.loadModeAsync = () => Promise.resolve({});
	receiveInit(socket, "identity", "room");
	await vi.advanceTimersByTimeAsync(0);
	socket.close();
	vi.spyOn(console, "error").mockImplementation(() => {});
	if (failure === "reject") rejectLoop(new Error("old loop failed"));
	await vi.advanceTimersByTimeAsync(12000);
	expect(game.reload).toHaveBeenCalledOnce();
	expect(game.connect).toHaveBeenCalledTimes(1);
});

it.each(["card", "target"])("选择 %s 时断线会清掉旧选择和倒计时，重连时不会提交旧结果", kind => {
	const socket = connect();
	socket.open();
	const card = { classList: { remove: vi.fn() }, updateTransform: vi.fn() };
	const player = { node: { equips: { classList: { remove: vi.fn() } } }, getCards: () => [card], classList: { remove: vi.fn() }, unprompt: vi.fn() };
	Object.assign(ui, { selected: { cards: kind === "card" ? [card] : [], targets: kind === "target" ? [player] : [] }, arena: { classList: { remove: vi.fn() } }, timer: { hide: vi.fn() }, touchlines: [], canvas: {} });
	Object.assign(game, { online: true, players: [player], dead: [], callHook: vi.fn(), stopCountChoose: Game.prototype.stopCountChoose, uncheck: Game.prototype.uncheck });
	const submit = vi.fn(() => game.send("result", {}));
	Object.assign(_status, { event: { player }, imchoosing: true, countDown: setInterval(submit, 1500), lastdragchange: [], dragline: [] });
	socket.close();
	vi.advanceTimersByTime(1000);
	game.ws.open();
	vi.advanceTimersByTime(1500);
	expect(ui.selected.cards).toEqual([]);
	expect(ui.selected.targets).toEqual([]);
	expect(_status.imchoosing).toBe(false);
	expect(submit).not.toHaveBeenCalled();
	expect(game.ws.send).not.toHaveBeenCalled();
});
it.each([true, false])("重叠的 reinit 只用新连接解码真实手牌和座位引用（旁观 %s）", async observe => {
	const old = connect();
	old.open();
	game.observe = true;
	let resolveMode;
	game.loadModeAsync = vi.fn(
		() =>
			new Promise(resolve => {
				resolveMode = resolve;
			})
	);
	const player = {
		addTempClass() {
			return this;
		},
		dataset: {},
		node: { name: { dataset: {} } },
		classList: { remove: vi.fn() },
		storage: {},
		setModeState: vi.fn(),
		isUnseen: () => false,
		setNickname: vi.fn(),
		$syncDisable: vi.fn(),
		directgain: vi.fn(),
		update: vi.fn(),
	};
	Object.assign(ui.create, { player: () => player, me: vi.fn(), system: vi.fn() });
	Object.assign(ui, { arena: { classList: { add: vi.fn() }, setNumber: vi.fn() }, updatej: vi.fn(), updatehl: vi.fn() });
	Object.assign(game, { finishCards: vi.fn(), clearArena: vi.fn(), arrangePlayers: vi.fn(), showHistory: vi.fn(), createEvent: () => ({ setContent: vi.fn(), custom: { replace: {} } }) });
	library.element.GameEvent.initialGameEvent = () => ({});
	get.groupnature = () => "";
	const card = { addGaintag: vi.fn(), owner: player };
	player.handcard = card;
	Object.assign(get, {
		parsedResult: Get.prototype.parsedResult,
		infoCardOL: vi.fn(() => card),
		infoPlayerOL: id => library.playerOL?.[id.slice(15)] || id,
	});
	setGet(get);
	game.onlineID = observe ? null : "p1";
	game.me = player;
	player.isDead = () => false;
	ui.create.chat = vi.fn();
	const snapshot = { roomId: "room", dying: ["_noname_player:p1"], number: 1, players: { p1: { position: 0, hp: 3, equips: [], judges: [], handcards: ["_noname_card:card1"], gaintag: [[]], specials: [], expansions: [] } } };
	old.message("reinit", { mode: "identity" }, snapshot, {}, address, observe ? "p1" : null);
	old.close();
	vi.advanceTimersByTime(1000);
	const current = game.ws;
	current.open();
	snapshot.players.p1.hp = 2;
	current.message("reinit", { mode: "identity" }, snapshot, {}, address, observe ? "p1" : null);
	resolveMode({});
	await vi.advanceTimersByTimeAsync(0);
	expect(game.loadModeAsync).toHaveBeenCalledTimes(1);
	expect(game.loop).toHaveBeenCalledTimes(1);
	expect(game.me.hp).toBe(2);
	expect(game.roomId).toBe("room");
	expect(get.infoCardOL).toHaveBeenCalledTimes(1);
	expect(player.directgain).toHaveBeenCalledWith([card]);
	expect(_status.dying[0]).toBe(player);
	if (observe) game.send("result", {});
	expect(current.send.mock.calls.map(([wire]) => JSON.parse(wire))).toEqual([["reinited"]]);
	expect(old.send).not.toHaveBeenCalled();
	expect(_status.reconnectAttempts).toBe(0);
});
