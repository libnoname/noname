import { game, get, lib, ui, _status } from "noname";
import { security } from "@/util/sandbox.js";
import { clearReconnectState, decideReconnect, finishConnectCallback } from "./reconnect.js";

const timeout = 10000;

export function isCurrentSocket(socket) {
	return !!socket && socket === game.ws && socket.readyState === 1 && !_status.reloading;
}

export function finishHandshake(socket) {
	clearTimeout(socket._handshakeTimeout);
	delete socket._handshakeTimeout;
}

export function openClientSocket(ip, url, callback) {
	clearTimeout(_status.reconnectTimer);
	delete _status.reconnectTimer;
	if (game.ws) {
		clearTimeout(game.ws._connectTimeout);
		finishHandshake(game.ws);
		game.ws._nocallback = true;
		game.ws.close();
		game.ws = null;
		game.sandbox = null;
	}
	_status.connectCallback = callback;
	let socket;
	try {
		socket = new WebSocket(url);
	} catch {
		const retrying = _status.reconnecting;
		if (!retrying) alert("错误：无效联机地址");
		finishConnectCallback(_status, false);
		if (retrying && !game.ws && !_status.reloading) handleDisconnect(false);
		return;
	}
	game.ws = socket;
	_status.ip = ip;
	game.sandbox = security.createSandbox(ip);
	const handlers = lib.element.ws;
	socket.onopen = handlers.onopen;
	socket.onmessage = handlers.onmessage;
	socket.onerror = handlers.onerror;
	socket.onclose = handlers.onclose;
	socket._connectTimeout = setTimeout(() => {
		if (socket === game.ws && socket.readyState === 0) socket.close();
	}, timeout);
}

export function socketOpened() {
	clearTimeout(this._connectTimeout);
	if (!isCurrentSocket(this)) return;
	waitForHandshake(this);
	finishConnectCallback(_status, true);
}

export function waitForHandshake(socket) {
	finishHandshake(socket);
	socket._handshakeTimeout = setTimeout(() => {
		if (!isCurrentSocket(socket)) return;
		if (!_status.reconnecting) alert("联机握手超时，请重新连接");
		socket.close();
	}, timeout);
}

export function sendClientMessage(...args) {
	const socket = game.ws;
	// opened 要求所有客户端发送 init，包括上一条连接上的旁观者。
	if (socket?._handshakeTimeout != null) {
		if (args[0] !== "init") return;
	} else if (game.observe && args[0] !== "reinited") {
		return;
	}
	if (!socket || socket.readyState !== 1) {
		console.warn("联机消息未发送：WebSocket 未连接", { readyState: socket?.readyState });
		return;
	}
	if (typeof args[0] === "function") args.unshift("exec");
	socket.send(JSON.stringify(get.stringifiedResult(args)));
}

export function socketError() {
	if (this !== game.ws || this._nocallback || _status.reloading) return;
	if (!finishConnectCallback(_status, false) && !_status.reconnecting) alert("连接失败");
}

export function socketClosed() {
	clearTimeout(this._connectTimeout);
	finishHandshake(this);
	if (this !== game.ws || this._nocallback || _status.reloading) return;
	finishConnectCallback(_status, false);
	if (this !== game.ws) return;
	game.ws = null;
	game.sandbox = null;
	const wasOnline = game.online || game.onlineroom;
	if (_status.imchoosing && game.online) {
		game.stopCountChoose();
		game.uncheck();
	}
	let previousLoop;
	if (game.online && game.roomId && !_status.over) {
		const stack = _status.eventManager.eventStack;
		if (stack.length) {
			// startOnline 会一直等待下一次输入。退出旧循环后才可安装新根事件。
			for (const event of stack) {
				event.next.length = 0;
				event.after.length = 0;
				event.finish();
			}
			previousLoop = stack[0].start();
			game.resume();
		}
	}
	game.online = false;
	handleDisconnect(wasOnline, previousLoop);
}

function handleDisconnect(wasOnline, previousLoop) {
	const decision = decideReconnect({
		wasOnline,
		wasGameOver: (game.servermode || game.onlinehall) && _status.over,
		noReconnect: !!_status.noReconnect,
		reconnecting: !!_status.reconnecting,
		hasIp: !!_status.ip,
		attempts: _status.reconnectAttempts,
	});
	delete _status.noReconnect;
	if (decision.action === "none") return;
	if (decision.action === "reload") {
		clearReconnectState(_status);
		localStorage.setItem(lib.configprefix + "directstart", true);
		game.reload();
		return;
	}
	_status.reconnectAttempts = decision.nextAttempts;
	_status.reconnecting = true;
	ui.create.connecting();
	const timer = setTimeout(async () => {
		if (previousLoop) await previousLoop;
		if (_status.reconnectTimer !== timer || _status.reloading) return;
		delete _status.reconnectTimer;
		game.connect(_status.ip, () => {});
	}, decision.delay);
	_status.reconnectTimer = timer;
}

// loadModeAsync 导入后会取走共享的模式数据。同一模式并发恢复时共用一次加载。
const loadingModes = new Map();

export function loadConnectedMode(socket, name, restore) {
	if (!isCurrentSocket(socket)) return;
	let loading = loadingModes.get(name);
	if (!loading) {
		loading = game.loadModeAsync(name).finally(() => loadingModes.delete(name));
		loadingModes.set(name, loading);
	}
	return loading
		.then(mode => {
			if (isCurrentSocket(socket)) restore(mode);
		})
		.catch(error => {
			if (isCurrentSocket(socket)) {
				console.error(error);
				socket.close();
			}
		});
}
