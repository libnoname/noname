import { lib, game, ui, get, ai, _status } from "noname";
import yingbian from "./character/yingbian.js";

const qunlangRevisions = {
	gz_caocao: "gz_jiubian_caocao",
	gz_caoren: "gz_jiubian_caoren",
	gz_yuejin: "gz_jiubian_yuejin",
	gz_bianfuren: "gz_jiubian_bianfuren",
	gz_menghuo: "gz_jiubian_menghuo",
	gz_ganning: "gz_jiubian_ganning",
	gz_yanwen: "gz_jiubian_yanwen",
	gz_zhangren: "gz_jiubian_zhangren",
	gz_jiling: "gz_jiubian_jiling",
	gz_jin_simashi: "gz_jiubian_simashi",
	gz_jin_yanghuiyu: "gz_jiubian_yanghuiyu",
	gz_xusheng: "gz_jiubian_xusheng",
	gz_chendong: "gz_jiubian_chendong",
	gz_lingtong: "gz_jiubian_lingtong",
	gz_lukang: "gz_jiubian_lukang",
	gz_caohong: "gz_jiubian_caohong",
	gz_ganfuren: "gz_jiubian_ganfuren",
};

const getQunlangConfig = () => {
	const enabled = _status.connectMode ? lib.configOL.qunlangCharacters : get.config("qunlangCharacters");
	// 应变武将优先于群狼修订，重连时也要按最终房间配置读取对应的晋将版本。
	const overrides = {};
	if (_status.connectMode && (!enabled || lib.configOL.guozhan_mode === "yingbian")) {
		for (const name of Object.keys(qunlangRevisions)) {
			if (name in yingbian) overrides[name] = yingbian[name];
		}
	}
	return { enabled, revisions: qunlangRevisions, overrides };
};

const applyQunlangRevisions = (pack, { enabled, revisions, overrides }) => {
	for (const [origin, revision] of Object.entries(revisions)) {
		if (overrides[origin]) {
			pack[origin] = new lib.element.Character(overrides[origin]);
		} else if (enabled && pack[origin] && pack[revision]) {
			pack[origin] = new lib.element.Character(pack[revision]);
		}
		delete pack[revision];
	}
};

/**
 * @type {ContentFuncByAll}
 */
export const start = async (event, trigger, player) => {
	// 首先检查是否在播放录像
	const playback = localStorage.getItem(lib.configprefix + "playback");

	// 如果有录像信息，则尝试播放录像
	if (playback) {
		ui.create.me();
		ui.arena.style.display = "none";
		ui.system.style.display = "none";

		_status.playback = playback;
		localStorage.removeItem(lib.configprefix + "playback");

		// 读取录像信息
		// @ts-expect-error type error
		const store = lib.db.transaction(["video"], "readwrite").objectStore("video");
		store.get(parseInt(playback)).onsuccess = function (e) {
			if (e.target.result) {
				game.playVideoContent(e.target.result.video);
			} else {
				alert("播放失败：找不到录像");
				game.reload();
			}
		};

		// 录像或许需要对乱斗模式进行特殊的处理
		_status.mode = get.config("guozhan_mode");
		if (_status.brawl && _status.brawl.submode) {
			_status.mode = _status.brawl.submode;
		}
		if (get.config("separatism")) {
			// @ts-expect-error 祖宗之法就是这么写的
			_status.separatism = true;
		}

		return;
	}

	// 如果没有录像信息，则根据是否在联机模式进行不同的处理
	if (_status.connectMode) {
		// 等待玩家加入
		// @ts-expect-error 祖宗之法就是这么写的
		await game.waitForPlayer();

		// 获取当前模式的配置
		let mode = lib.configOL.guozhan_mode;
		_status.mode = mode;

		// 如果当前模式不在可选列表中，则默认为normal
		if (!["normal", "yingbian", "old", "jiubian"].includes(mode)) {
			_status.mode = mode = "normal";
		}

		if (lib.configOL.separatism) {
			// @ts-expect-error 祖宗之法就是这么写的
			_status.separatism = true;
		}

		// 决定当前模式下的牌堆
		switch (_status.mode) {
			case "old":
				// @ts-expect-error 祖宗之法就是这么写的
				lib.card.list = lib.guozhanPile_old.slice(0);
				break;
			case "yingbian":
				// @ts-expect-error 祖宗之法就是这么写的
				lib.card.list = lib.guozhanPile_yingbian.slice(0);
				delete lib.translate.shuiyanqijunx_info_guozhan;
				break;
			case "jiubian":
				// @ts-expect-error 祖宗之法就是这么写的
				lib.card.list = lib.guozhanPile_jiubian.slice(0);
				break;
			default:
				// @ts-expect-error 祖宗之法就是这么写的
				lib.card.list = lib.guozhanPile.slice(0);
				break;
		}

		// @ts-expect-error 祖宗之法就是这么写的
		game.fixedPile = true;

		// 向其他玩家广播当前模式
		game.broadcastAll(
			(mode, separatism, applyRevisions, config) => {
				_status.mode = mode;
				if (separatism) {
					// @ts-expect-error 祖宗之法就是这么写的
					_status.separatism = true;
				}
				// @ts-expect-error 祖宗之法就是这么写的
				const pack = lib.characterPack.mode_guozhan;
				if (mode == "yingbian") {
					delete lib.translate.shuiyanqijunx_info_guozhan;
					// @ts-expect-error 祖宗之法就是这么写的
					const pack2 = lib.yingbian_guozhan;
					for (const i in pack2) {
						pack[i] = pack2[i];
					}
				}
				applyRevisions(pack, config);
				for (let i = 0; i < game.players.length; ++i) {
					game.players[i].node.name.hide();
					game.players[i].node.name2.hide();
				}
				for (const character in pack) {
					lib.character[character] = pack[character];
					if (!lib.translate["#" + character + ":die"] && !lib.character[character].dieAudios?.length) {
						let list = lib.character?.[character.slice(3)]?.dieAudios;
						lib.character[character].dieAudios = list?.length ? list : [character.slice(3)];
					}
					if (!lib.translate[character]) {
						lib.translate[character] = lib.translate[character.slice(3)];
					}
				}
				const shenInGuozhan = _status.connectMode ? lib.configOL.shenInGuozhan : get.config("shenInGuozhan");
				for (const character in lib.character) {
					if (shenInGuozhan && lib.selectGroup.includes(lib.character[character][1])) {
						continue;
					}
					if (lib.character[character].groupInGuozhan) {
						lib.character[character].group = lib.character[character].groupInGuozhan;
					}
				}
				//lib.characterReplace={};
			},
			_status.mode,
			// @ts-expect-error 祖宗之法就是这么写的
			_status.separatism,
			applyQunlangRevisions,
			getQunlangConfig()
		);

		await game.randomMapOL();
	} else {
		// 获取当前模式的配置
		let mode = get.config("guozhan_mode");
		_status.mode = mode;

		// 如果当前模式不在可选列表中，则默认为normal
		if (!["normal", "yingbian", "old", "jiubian", "free"].includes(mode)) {
			_status.mode = mode = "normal";
		}

		// 决定当前模式下的牌堆
		switch (_status.mode) {
			case "old":
				// @ts-expect-error 祖宗之法就是这么写的
				lib.card.list = lib.guozhanPile_old.slice(0);
				break;
			case "yingbian": {
				// @ts-expect-error 祖宗之法就是这么写的
				lib.card.list = lib.guozhanPile_yingbian.slice(0);
				delete lib.translate.shuiyanqijunx_info_guozhan;
				// @ts-expect-error 祖宗之法就是这么写的
				const pack = lib.yingbian_guozhan;
				for (const i in pack) {
					lib.character[i] = pack[i];
					// @ts-expect-error 祖宗之法就是这么写的
					lib.characterPack.mode_guozhan[i] = pack[i];
					if (!lib.translate["#" + i + ":die"] && !lib.character[i].dieAudios?.length) {
						let list = lib.character?.[i.slice(3)]?.dieAudios;
						lib.character[i].dieAudios = list?.length ? list : [i.slice(3)];
					}
					if (!lib.translate[i]) {
						lib.translate[i] = lib.translate[i.slice(3)];
					}
				}
				break;
			}
			case "jiubian":
				// @ts-expect-error 祖宗之法就是这么写的
				lib.card.list = lib.guozhanPile_jiubian.slice(0);
				break;
			case "normal":
				// @ts-expect-error 祖宗之法就是这么写的
				lib.card.list = lib.guozhanPile.slice(0);
				break;
		}

		if (_status.mode != "free") {
			// @ts-expect-error 祖宗之法就是这么写的
			game.fixedPile = true;
		} else {
			delete lib.translate.shuiyanqijunx_info_guozhan;
		}

		game.prepareArena();
		// game.delay();
		game.showChangeLog();

		if (_status.brawl && _status.brawl.submode) {
			_status.mode = _status.brawl.submode;
		}
		if (get.config("separatism")) {
			// @ts-expect-error 祖宗之法就是这么写的
			_status.separatism = true;
		}

		for (let i = 0; i < game.players.length; ++i) {
			game.players[i].node.name.hide();
			game.players[i].node.name2.hide();
			game.players[i].getId();
		}

		const groups = ["wei", "shu", "wu", "qun", "jin"];
		const chosen = lib.config.continue_name || [];
		if (get.config("banGroup") && groups?.length && !chosen?.length) {
			const group = groups.randomGet();
			event.videoId = lib.status.videoId++;
			let createDialog = function (group, id) {
				_status.bannedGroup = group;
				var dialog = ui.create.dialog(`本局禁用势力：${get.translation(group)}`, [[["", "", group]], "vcard"], "forcebutton");
				dialog.videoId = id;
			};
			game.log("本局", `<span data-nature=${get.groupnature(group, "raw")}m>${get.translation(group)}势力</span>`, "遭到了禁用");
			game.broadcastAll(createDialog, `group_${group}`, event.videoId);
			for (const character in lib.character) {
				const info = get.character(character);
				if (info?.doubleGroup?.includes(group)) {
					info.doubleGroup.remove(group);
					if (info.group == group && info.doubleGroup?.length) {
						info.group = info.doubleGroup[0];
					}
					if (info.doubleGroup.length == 1) {
						info.doubleGroup = [];
					}
				}
				if (info.group == group) {
					info.isUnseen = true;
				}
				game.broadcast(
					(name, info) => {
						lib.character[name] = info;
					},
					character,
					info
				);
			}
			await game.delay(5);
			game.broadcastAll("closeDialog", event.videoId);
		}

		if (_status.brawl && _status.brawl.chooseCharacterBefore) {
			await _status.brawl.chooseCharacterBefore();
		}

		// @ts-expect-error 祖宗之法就是这么写的
		await game.chooseCharacter();
	}

	// 后面暂时不加注释了，等重构吧
	if (ui.coin) {
		_status.coinCoeff = get.coinCoeff([game.me.name1, game.me.name2]);
	}

	let playerFirst;
	// @ts-expect-error 祖宗之法就是这么写的
	if (_status.cheat_seat) {
		// @ts-expect-error 祖宗之法就是这么写的
		let seat = _status.cheat_seat.link;
		if (seat == 0) {
			playerFirst = game.me;
		} else {
			playerFirst = game.players[game.players.length - seat];
		}
		if (!playerFirst) {
			playerFirst = game.me;
		}
		// @ts-expect-error 祖宗之法就是这么写的
		delete _status.cheat_seat;
	} else {
		playerFirst = game.players[Math.floor(Math.random() * game.players.length)];
	}

	game.broadcastAll(player => {
		_status.seatNumSettled = true;
		for (let seat = 1; seat <= game.players.length; seat++) {
			player.seatNum = seat;
			player = player.next;
		}
	}, playerFirst);

	await event.trigger("gameStart");

	await game.gameDraw(playerFirst);
	game.broadcastAll(() => {
		for (let i = 0; i < game.players.length; ++i) {
			var seatNum = game.players[i].getSeatNum() - 1;
			game.players[i].name = `unknown${seatNum}`;
			game.players[i].node.name_seat = ui.create.div(".name.name_seat", get.seatTranslation(seatNum), game.players[i]);
			// if(game.players[i]==game.me){
			// 	lib.translate[game.players[i].name]+='（你）';
			// }
		}
	});

	const players = get.players(lib.sort.position);
	const info = [];
	for (let i = 0; i < players.length; ++i) {
		info.push({
			name: players[i].name,
			translate: lib.translate[players[i].name],
			seatNum: players[i].getSeatNum(),
			name1: players[i].name1,
			name2: players[i].name2,
			nickname: players[i].node.nameol.innerHTML,
		});
	}

	// @ts-expect-error 祖宗之法就是这么写的
	_status.videoInited = true;
	game.addVideo("init", null, info);

	if (_status.mode == "mingjiang") {
		// @ts-expect-error 祖宗之法就是这么写的
		game.showIdentity(true);
	} else {
		for (let i = 0; i < game.players.length; ++i) {
			game.players[i].ai.shown = 0;
		}
	}
	if (_status.connectMode && lib.configOL.change_card) {
		game.replaceHandcards(game.players.slice(0));
	}

	await game.phaseLoop(playerFirst);
};

export const startBefore = () => {
	const playback = localStorage.getItem(lib.configprefix + "playback");
	// @ts-expect-error 祖宗之法就是这么写的
	const pack = lib.characterPack.mode_guozhan;

	// 联机等待期间仍可修改房间设置，保留修订数据到选将前统一处理。
	if (!_status.connectMode) {
		applyQunlangRevisions(pack, getQunlangConfig());
	}
	const revisions = new Set(Object.values(qunlangRevisions));

	for (let character in pack) {
		if (revisions.has(character)) continue;
		if (!get.config("onlyguozhan") && !playback) {
			if (lib.character[character.slice(3)] && (!get.config("guozhanSkin") || !pack[character].hasSkinInGuozhan)) {
				lib.character[character.slice(3)].isUnseen = true;
			}
		}
		lib.character[character] = pack[character];
		if (!lib.translate["#" + character + ":die"] && !lib.character[character].dieAudios?.length) {
			let list = lib.character?.[character.slice(3)]?.dieAudios;
			lib.character[character].dieAudios = list?.length ? list : [character.slice(3)];
		}
		if (!lib.translate[character]) {
			lib.translate[character] = lib.translate[character.slice(3)];
		}
	}
	const shenInGuozhan = _status.connectMode ? lib.configOL.shenInGuozhan : get.config("shenInGuozhan");
	for (const character in lib.character) {
		if (shenInGuozhan && lib.selectGroup.includes(lib.character[character].group)) {
			continue;
		}
		if (lib.character[character].groupInGuozhan) {
			lib.character[character].group = lib.character[character].groupInGuozhan;
		}
	}
};

export const onreinit = () => {
	// @ts-expect-error 祖宗之法就是这么写的
	const pack = lib.characterPack.mode_guozhan;
	applyQunlangRevisions(pack, getQunlangConfig());

	for (const character in pack) {
		lib.character[character] = pack[character];
		if (!lib.translate["#" + character + ":die"] && !lib.character[character].dieAudios?.length) {
			let list = lib.character?.[character.slice(3)]?.dieAudios;
			lib.character[character].dieAudios = list?.length ? list : [character.slice(3)];
		}
		if (!lib.translate[character]) {
			lib.translate[character] = lib.translate[character.slice(3)];
		}
	}

	const shenInGuozhan = _status.connectMode ? lib.configOL.shenInGuozhan : get.config("shenInGuozhan");
	for (const character in lib.character) {
		if (shenInGuozhan && lib.selectGroup.includes(lib.character[character].group)) {
			continue;
		}
		if (lib.character[character].groupInGuozhan) {
			lib.character[character].group = lib.character[character].groupInGuozhan;
		}
	}
};
