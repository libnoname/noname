import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	friend_shitao: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["friendqinying", "friendlunxiong", "friendgongli_shitao"],
	},
};

export const skill = {
	//友石韬
	friendqinying: {
		audio: 4,
		logAudio: () => 2,
		inherit: "dcctjiuxian",
		selectCard: [1, Infinity],
		allowChooseAll: true,
		position: "he",
		async content(event, trigger, player) {
			await player.recast(event.cards);
			player.addTempSkill("friendqinying_effect");
			const card = new lib.element.VCard({ name: "juedou", isCard: true, storage: { friendqinying: event.cards.length } });
			await player.chooseUseTarget(card, true);
		},
		ai: {
			order(item, player) {
				return 0.9 * get.order({ name: "juedou" }, player);
			},
			tag: {
				respond: 2,
				respondSha: 2,
				damage: 1,
			},
			result: {
				player(player) {
					const card = new lib.element.VCard({ name: "juedou", isCard: true, storage: { friendqinying: true } });
					let target = null,
						maxval = 0;
					for (let i of game.filterPlayer()) {
						if (!player.canUse(card, i)) {
							continue;
						}
						let jdeff = get.effect(i, card, player, player);
						if (jdeff < 0) {
							continue;
						}
						if (jdeff / 5 > maxval) {
							target = i;
							maxval = jdeff / 5;
						}
					}
					if (target) {
						return maxval / 80;
					}
					return 0;
				},
			},
		},
		subSkill: {
			effect: {
				charlotte: true,
				global: "friendqinying_global",
			},
			global: {
				charlotte: true,
				enable: "chooseToRespond",
				filter(event, player) {
					if (event.friendqinying || !(Array.isArray(event.respondTo) && (event.respondTo[1]?.storage?.friendqinying ?? 0) > 0)) {
						return false;
					}
					const source = event.respondTo[0],
						types = source.getStorage("friendgongli_shitao_qinying");
					return player.hasCard(card => lib.filter.cardDiscardable(card, player) && !types.includes(get.type2(card)), "hej");
				},
				filterCard: () => false,
				selectCard: [-2, -1],
				prompt() {
					const event = get.event();
					const source = event.respondTo[0],
						types = source.getStorage("friendgongli_shitao_qinying");
					return '<span class="text center">' + ["此流程还可发动" + event.respondTo[1].storage.friendqinying + "次本效果", "弃置区域里的一张" + (types.length > 0 ? "非" + get.translation(types) : "") + "牌，视为打出【杀】"].map(str => "※" + str).join("<br>") + "</span>";
				},
				log: false,
				viewAs: { name: "sha" },
				async precontent(evt, trigger, player) {
					const event = evt.getParent(),
						types = event.respondTo[0].getStorage("friendgongli_shitao_qinying");
					const { bool } = await player
						.discardPlayerCard(player, "hej", true)
						.set("types", types)
						.set(
							"prompt",
							(() => {
								return '###钦英###<div class="text center">弃置区域里的一张' + (types.length > 0 ? "非" + get.translation(types) : "") + "牌，视为打出【杀】</div>";
							})()
						)
						.set("logSkill", ["friendqinying", null, null, null, [get.rand(3, 4)]])
						.set("filterButton", button => !get.event().types.includes(get.type2(button.link)))
						.forResult();
					if (bool) {
						event.respondTo[1].storage.friendqinying--;
						game.broadcastAll(
							(card, storage) => {
								card.storage = storage;
							},
							event.respondTo[1],
							event.respondTo[1].storage
						);
					} else {
						event.set("friendqinying", true);
						event.goto(0);
					}
				},
				ai: {
					order(item, player) {
						const card = new lib.element.VCard({ name: "shunshou" });
						return get.effect(player, card, player, player) > 0 ? get.order(card, player) : 0.1;
					},
					respondSha: true,
					skillTagFilter(player, tag, arg) {
						if (arg === "use") {
							return false;
						}
						const event = get.event();
						if (event.friendqinying || !(Array.isArray(event?.respondTo) && (event.respondTo[1]?.storage?.friendqinying ?? 0) > 0)) {
							return false;
						}
						const source = event.respondTo[0],
							types = source.getStorage("friendgongli_shitao_qinying");
						return player.hasCard(card => lib.filter.cardDiscardable(card, player) && !types.includes(get.type2(card)), "hej");
					},
				},
			},
		},
	},
	friendlunxiong: {
		audio: 2,
		trigger: {
			player: "damageEnd",
			source: "damageSource",
		},
		filter(event, player) {
			const cardx = player.getCards("h", card => typeof get.number(card, player) === "number");
			if (!cardx.length) {
				return false;
			}
			return cardx.some(card => {
				if (!lib.filter.cardDiscardable(card, player)) {
					return false;
				}
				const number = get.number(card, player);
				if (number < (player.storage?.friendlunxiong ?? 0)) {
					return false;
				}
				const cards = cardx.slice().remove(card);
				return !cards.length || number >= Math.max(...cards.map(i => get.number(i, player)));
			});
		},
		prompt2(event, player) {
			const cardx = player.getCards("h", card => typeof get.number(card, player) === "number");
			const card = cardx.find(card => {
					if (!lib.filter.cardDiscardable(card, player)) {
						return false;
					}
					const number = get.number(card, player);
					if (number < (player.storage?.friendlunxiong ?? 0)) {
						return false;
					}
					const cards = cardx.slice().remove(card);
					return !cards.length || number >= Math.max(...cards.map(i => get.number(i, player)));
				}),
				number = get.number(card, player);
			return "弃置" + get.translation(card) + "并摸三张牌，本局游戏发动此技能弃置牌的点数须大于等于" + number;
		},
		check(event, player) {
			const cardx = player.getCards("h", card => typeof get.number(card, player) === "number");
			const card = cardx.find(card => {
				if (!lib.filter.cardDiscardable(card, player)) {
					return false;
				}
				const number = get.number(card, player);
				if (number < (player.storage?.friendlunxiong ?? 0)) {
					return false;
				}
				const cards = cardx.slice().remove(card);
				return !cards.length || number >= Math.max(...cards.map(i => get.number(i, player)));
			});
			return get.effect(player, { name: "draw" }, player, player) * 3 > get.value(card, player);
		},
		async content(event, trigger, player) {
			const cardx = player.getCards("h", card => typeof get.number(card, player) === "number");
			if (!cardx.length) {
				return;
			}
			const card = cardx.find(card => {
				if (!lib.filter.cardDiscardable(card, player)) {
					return false;
				}
				const number = get.number(card, player);
				if (number < (player.storage?.friendlunxiong ?? 0)) {
					return false;
				}
				const cards = cardx.slice().remove(card);
				return !cards.length || number >= Math.max(...cards.map(i => get.number(i, player)));
			});
			if (card) {
				const number = get.number(card, player);
				await player.discard(card);
				await player.draw(3);
				player.storage[event.name] = number;
				player.markSkill(event.name);
			}
		},
		intro: { content: "发动〖论雄〗弃置牌的点数须大于等于#" },
	},
	friendgongli_shitao: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		filter(event, player) {
			if (lib.inpile.map(i => get.type2(i)).every(type => player.getStorage("friendgongli_shitao_qinying").includes(type))) {
				return false;
			}
			if (!game.hasPlayer(target => lib.characterSort?.mobile?.mobile_laoyouji?.some(name => get.is.playerNames(target, name)))) {
				return false;
			}
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		forced: true,
		async content(event, trigger, player) {
			const num = game.countPlayer(target => lib.characterSort?.mobile?.mobile_laoyouji?.some(name => get.is.playerNames(target, name)));
			const types = lib.inpile
				.map(i => get.type2(i))
				.unique()
				.filter(type => !player.getStorage("friendgongli_shitao_qinying").includes(type));
			const choices =
				types.length > num
					? (
							await player
								.chooseButton(["共砺：请选择不可令〖钦英〗弃置的类别", [types.map(type => [type, get.translation(type)]), "tdnodes"]], true, [1, num])
								.set("ai", () => 1 + Math.random())
								.forResult()
						).links
					: types;
			if (choices?.length) {
				player.addSkill("friendgongli_shitao_qinying");
				player.markAuto("friendgongli_shitao_qinying", choices);
			}
		},
		subSkill: {
			qinying: {
				charlotte: true,
				onremove: true,
				intro: { content: "不可令〖钦英〗弃置$类别的牌" },
			},
		},
		ai: { combo: "friendqinying" },
	},
};

export const translate = {
	friend_shitao: "友石韬",
	friend_shitao_prefix: "友",
	friendqinying: "钦英",
	friendqinying_info: "出牌阶段限一次，你可以重铸任意张牌，视为使用一张【决斗】。此【决斗】结算流程中限X次（X为你以此法重铸的牌数），你或目标角色可以弃置自己区域里的一张牌，视为打出一张【杀】。",
	friendlunxiong: "论雄",
	friendlunxiong_info: "当你造成或受到伤害后，你可以弃置手牌中点数最大的牌并摸三张牌，本局游戏你再次发动此技能弃置牌的点数须大于等于此牌的点数。",
	friendlunxiong_append: `<span style="font-family:yuanli">该技能为海外版本</span>`,
	friendgongli_shitao: "共砺",
	friendgongli_shitao_info: `锁定技，游戏开始时，你为${get.poptip("friendqinying")}减少X个可弃置类别（X为场上的友系列武将数）。`,
	"#friendqinying1": "虽穷不处亡国之势，虽贫不受污君之禄。",
	"#friendqinying2": "太公七十而不自达，孙叔敖三去相而不自悔。",
	"#friendqinying3": "但因明主未遇，故潜居抱道以待其时。",
	"#friendqinying4": "知命者待时而举，岂曰时无英雄乎？",
	"#friendlunxiong1": "英以其聪谋始，以其明见机，待雄之胆行之。",
	"#friendlunxiong2": "雄以其力服众，以其勇排难，待英之智成之。",
	"#friendgongli_shitao1": "天下失道，诸君可有意共匡社稷？",
	"#friendgongli_shitao2": "既志同道合，吾等何不一道？",
	"#friend_shitao:die": "空有一腔热血，却是报国无门。",
};

export const characterTitle = {
	friend_shitao: "月堕窠臼",
};

export const rarity = "rare";
