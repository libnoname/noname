import { createHmac, randomUUID } from "node:crypto";
import type { IncomingMessage } from "node:http";
import { WebSocket, WebSocketServer } from "ws";

import type { ServerInstance, ServerOptions } from "../types";

interface Client extends WebSocket {
	wsid: string;
	nickname: string;
	avatar: string;
	clientIp: string;
	onlineKey?: string;
	canResume?: boolean;
	status?: string;
	owner?: Client;
	room?: Room;
	servermode?: boolean;
	beat?: boolean;
	keyCheck?: NodeJS.Timeout;
	heartbeat?: NodeJS.Timeout;
}

interface Room {
	key: string;
	resumeToken?: string;
	expiry?: NodeJS.Timeout;
	owner?: Client;
	config?: any;
	servermode?: boolean;
}

interface EventItem {
	id: string;
	creator: string;
	nickname: string;
	avatar: string;
	utc: number;
	day: number;
	hour: number;
	content: string;
	members: string[];
}

export function createServer(options: ServerOptions = {}): ServerInstance {
	const port = options.port ?? 8082;

	const clients = new Map<string, Client>();
	const rooms = new Map<string, Room>();
	const events: EventItem[] = [];

	const bannedKeys = new Set<string>();
	const bannedIps = new Set<string>();
	const bannedKeyWords: string[] = [];

	let wss: WebSocketServer | undefined;

	const clearClientTimers = (client: Client) => {
		clearTimeout(client.keyCheck);
		clearInterval(client.heartbeat);
	};

	const util = {
		nickname(str: any): string {
			return typeof str === "string" ? str.slice(0, 12) : "无名玩家";
		},

		isBanned(str: string): boolean {
			return bannedKeyWords.some(k => str.includes(k));
		},

		sendl(client: Client, ...args: any[]) {
			try {
				client.send(JSON.stringify(args));
			} catch {
				client.close();
			}
		},

		newId(): string {
			return Math.floor(1e9 + Math.random() * 9e9).toString();
		},

		buildRoomList(): any[] {
			const roomList: any[] = [];
			const clientCount = new Map<string, number>();

			// init counter
			rooms.forEach((room, key) => clientCount.set(key, 0));

			// count clients per room
			clients.forEach(c => {
				if (c.room && !c.servermode) {
					const key = c.room.key;
					clientCount.set(key, (clientCount.get(key) || 0) + 1);
				}
			});

			// build output list
			rooms.forEach((room, key) => {
				const count = clientCount.get(key) || 0;
				if (room.servermode) {
					roomList.push("server");
				} else if (room.owner && room.config) {
					if (count === 0) {
						util.sendl(room.owner, "reloadroom");
					}
					roomList.push([room.owner.nickname, room.owner.avatar, room.config, count, room.key]);
				}
			});

			return roomList;
		},

		buildClientList(): any[] {
			const out: any[] = [];
			clients.forEach(c => {
				out.push([c.nickname, c.avatar, !c.room, c.status, c.wsid, c.onlineKey]);
			});
			return out;
		},

		updateRooms() {
			const roomList = util.buildRoomList();
			const clientList = util.buildClientList();
			clients.forEach(c => {
				if (!c.room) util.sendl(c, "updaterooms", roomList, clientList);
			});
		},

		updateClients() {
			const list = util.buildClientList();
			clients.forEach(c => {
				if (!c.room) util.sendl(c, "updateclients", list);
			});
		},

		checkEvents() {
			const now = Date.now();
			for (let i = 0; i < events.length; i++) {
				if (events[i].utc <= now) {
					events.splice(i--, 1);
				}
			}
			return events;
		},

		updateEvents() {
			util.checkEvents();
			clients.forEach(c => {
				if (!c.room) util.sendl(c, "updateevents", events);
			});
		},
	};

	// 房号和 onlineKey 都对大厅可见。恢复主机和重新入场分别使用私有凭据。
	function entryTicket(room: Room, client: Client) {
		if (room.resumeToken && client.onlineKey) {
			return createHmac("sha256", room.resumeToken).update(client.onlineKey).digest("hex");
		}
	}

	function closeRoom(room: Room) {
		clearTimeout(room.expiry);
		rooms.delete(room.key);
		for (const member of clients.values()) {
			if (member.room !== room) continue;
			if (member !== room.owner) util.sendl(member, "selfclose");
			delete member.room;
			delete member.owner;
		}
	}

	const handlers: Record<string, (client: Client, ...args: any[]) => void> = {
		create(client: Client, key: string, nickname: string, avatar: string, config: any, mode: string) {
			if (typeof key !== "string" || client.onlineKey !== key || client.room) return;
			if (rooms.has(key)) return util.sendl(client, "enterroomfailed");

			client.nickname = util.nickname(nickname);
			client.avatar = avatar;

			const room: Room = { key, owner: client, resumeToken: client.canResume ? randomUUID() : undefined };
			rooms.set(key, room);

			client.room = room;
			delete client.status;

			util.sendl(client, "createroom", key, null, null, room.resumeToken);
			util.updateRooms();
		},

		resume(client: Client, key: string, token: string, nickname: string, avatar: string) {
			const room = rooms.get(key);
			if (client.room || !room?.resumeToken || room.resumeToken !== token || client.onlineKey !== key) {
				return util.sendl(client, "selfclose");
			}
			clearTimeout(room.expiry);
			delete room.expiry;
			client.nickname = util.nickname(nickname);
			client.avatar = avatar;
			const previous = room.owner;
			room.owner = client;
			client.room = room;
			previous?.close();
			util.sendl(client, "roomresumed", key);
			for (const member of clients.values()) {
				if (member.room !== room || member === client || member === previous) continue;
				if (member.owner) {
					// 断线期间可能漏过广播或选牌结果。让成员重新取得房主的权威快照。
					member.close();
				} else {
					member.owner = client;
					util.sendl(client, "onconnection", member.wsid);
				}
			}
			util.updateRooms();
		},

		leave(client: Client) {
			if (client.room?.owner === client) {
				closeRoom(client.room);
				util.updateRooms();
			}
		},

		enter(client: Client, key: string, nickname: string, avatar: string, ticket?: string) {
			const room = rooms.get(key);
			if (client.room || !room?.config) return util.sendl(client, "enterroomfailed");
			const expected = entryTicket(room, client);
			const returning = !!expected && expected === ticket;
			if (!returning && (!room.owner || (room.config.gameStarted && (!room.config.observe || !room.config.observeReady)))) {
				return util.sendl(client, "enterroomfailed");
			}
			client.nickname = util.nickname(nickname);
			client.avatar = avatar;
			client.room = room;
			delete client.status;
			if (expected && client.canResume) util.sendl(client, "roomticket", key, expected);
			if (room.owner) {
				client.owner = room.owner;
				util.sendl(room.owner, "onconnection", client.wsid);
			}
			util.updateRooms();
		},

		changeAvatar(client: Client, nickname: string, avatar: string) {
			client.nickname = util.nickname(nickname);
			client.avatar = avatar;
			util.updateClients();
		},

		key(client: Client, id: any) {
			if (!id || typeof id !== "object") {
				util.sendl(client, "denied", "key");
				return client.close();
			}
			if (bannedKeys.has(id[0])) {
				bannedIps.add(client.clientIp);
				return client.close();
			}
			client.onlineKey = typeof id[0] === "string" ? id[0] : undefined;
			client.canResume = id[2] === "room-resume";
			clearTimeout(client.keyCheck);
		},

		events(client: Client, cfg: any, id: string, type: string) {
			if (bannedKeys.has(id) || typeof id !== "string" || client.onlineKey !== id) {
				bannedIps.add(client.clientIp);
				client.close();
				return;
			}

			let changed = false;
			const now = Date.now();

			if (typeof cfg === "string") {
				// join / leave existing event
				for (let ev of events) {
					if (ev.id === cfg) {
						if (type === "join" && !ev.members.includes(id)) {
							ev.members.push(id);
							changed = true;
						}
						if (type === "leave") {
							const idx = ev.members.indexOf(id);
							if (idx !== -1) {
								ev.members.splice(idx, 1);
								if (ev.members.length === 0) {
									const index = events.indexOf(ev);
									events.splice(index, 1);
								}
								changed = true;
							}
						}
					}
				}
			} else if (cfg && typeof cfg === "object" && "utc" in cfg && "day" in cfg && "hour" in cfg && "content" in cfg) {
				if (events.length >= 20) util.sendl(client, "eventsdenied", "total");
				else if (cfg.utc <= now) util.sendl(client, "eventsdenied", "time");
				else if (util.isBanned(cfg.content)) util.sendl(client, "eventsdenied", "ban");
				else {
					const item: EventItem = {
						...cfg,
						nickname: util.nickname(cfg.nickname),
						avatar: cfg.avatar || "caocao",
						creator: id,
						id: util.newId(),
						members: [id],
					};
					events.unshift(item);
					changed = true;
				}
			}

			if (changed) util.updateEvents();
		},

		config(client: Client, config: any) {
			const room = client.room;
			if (!room || room.owner !== client) return;

			if (room.servermode) {
				room.servermode = false;
			}
			room.config = config;
			util.updateRooms();
		},

		status(client: Client, str: any) {
			if (typeof str === "string") client.status = str;
			else delete client.status;
			util.updateClients();
		},

		send(client: Client, id: string, message: string) {
			const target = clients.get(id);
			if (target && target.owner === client) {
				try {
					target.send(message);
				} catch {
					target.close();
				}
			}
		},

		close(client: Client, id: string) {
			const target = clients.get(id);
			if (target && target.owner === client) target.close();
		},
	};

	const handleConnection = (ws: WebSocket, req: IncomingMessage) => {
		const client = ws as Client;
		const ip = req.socket.remoteAddress ?? "";

		// ban check
		if (bannedIps.has(ip)) {
			util.sendl(client, "denied", "banned");
			return setTimeout(() => ws.close(), 500);
		}

		client.wsid = util.newId();
		client.clientIp = ip;
		clients.set(client.wsid, client);

		client.keyCheck = setTimeout(() => {
			util.sendl(client, "denied", "key");
			setTimeout(() => client.close(), 500);
		}, 2000);

		util.sendl(client, "roomlist", util.buildRoomList(), util.checkEvents(), util.buildClientList(), client.wsid);

		// heartbeat
		client.heartbeat = setInterval(() => {
			if (client.beat) {
				client.close();
				clearInterval(client.heartbeat);
				return;
			}
			client.beat = true;
			try {
				client.send("heartbeat");
			} catch {
				client.close();
			}
		}, 60000);

		// message handler
		client.on("message", msg => {
			const raw = msg.toString();
			if (raw === "heartbeat") {
				client.beat = false;
				return;
			}

			// forward from slave to owner
			if (client.owner) {
				if (client.room?.owner === client.owner) util.sendl(client.owner, "onmessage", client.wsid, raw);
				return;
			}

			if (client.room && client.room.owner !== client) return;

			let arr: any[];
			try {
				arr = JSON.parse(raw);
				if (!Array.isArray(arr)) throw new Error();
			} catch {
				util.sendl(client, "denied", "banned");
				return;
			}

			if (arr.shift() !== "server") return;

			const type = arr.shift();
			const handler = handlers[type];
			if (!handler) return;

			handler(client, ...arr);
		});

		// disconnect handler
		client.on("close", code => {
			clearClientTimers(client);
			const room = client.room;
			if (room?.owner === client) {
				if (room.resumeToken && wss && code !== 1000 && code !== 1001) {
					delete room.owner;
					room.expiry = setTimeout(() => {
						closeRoom(room);
						util.updateRooms();
					}, 90_000);
				} else {
					closeRoom(room);
				}
			}
			if (client.owner && room?.owner === client.owner) util.sendl(client.owner, "onclose", client.wsid);

			clients.delete(client.wsid);

			if (room) util.updateRooms();
			else util.updateClients();
		});
	};

	return {
		start() {
			if (wss) return Promise.resolve();

			return new Promise<void>((resolve, reject) => {
				const server = new WebSocketServer({ port });

				const handleError = (error: Error) => {
					server.off("listening", handleListening);
					server.off("connection", handleConnection);
					wss = undefined;
					reject(error);
				};
				const handleListening = () => {
					server.off("error", handleError);
					resolve();
				};

				server.once("error", handleError);
				server.once("listening", handleListening);
				server.on("connection", handleConnection);
				wss = server;
			});
		},

		stop() {
			if (!wss) return Promise.resolve();

			const server = wss;
			wss = undefined;

			for (const room of rooms.values()) closeRoom(room);
			const curClients = [...clients];
			for (const [_, client] of curClients) {
				clearClientTimers(client);
				client.close();
			}

			return new Promise<void>((resolve, reject) => {
				server.close(error => {
					if (error) reject(error);
					else resolve();
				});
			});
		},
	};
}
