import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	liuxiecaojie: {
		sex: "male",
		group: "qun",
		hp: 2,
		skills: ["dcjuanlv", "dcqixin"],
		names: "刘|协-曹|节",
	},
};

export const skill = {
	//刘协曹节
	//我们意念合一×2
	dcjuanlv: {
		audio: false,
		equipSkill: false,
		inherit: "cixiong_skill",
		filter(event, player) {
			return player.differentSexFrom(event.target);
		},
	},
	dcqixin: {
		enable: "phaseUse",
		filter(event, player) {
			return !player.storage.dcqixin_die;
		},
		manualConfirm: true,
		prompt() {
			const player = get.player();
			return "将性别变更为" + (player.storage["dcqixin"] ? "刘协--男" : "曹节--女");
		},
		async content(event, trigger, player) {
			player.changeZhuanhuanji("dcqixin");
			player.storage.dcqixin_hp[1 - Boolean(player.storage["dcqixin"])] = player.hp;
			const hp = player.storage.dcqixin_hp[0 + Boolean(player.storage["dcqixin"])];
			if (player.hp != hp) {
				await player.changeHp(hp - player.hp);
			}
			player.tempBanSkill(
				"dcqixin",
				{
					player: ["useCard1", "useSkillBegin", "phaseUseEnd"],
					global: ["phaseAfter", "phaseBeforeStart"],
				},
				false
			);
			const sex = player.storage["dcqixin"] ? "female" : "male";
			game.broadcastAll(
				(player, sex) => {
					player.sex = sex;
				},
				player,
				sex
			);
			game.log(player, "将性别变为了", "#y" + get.translation(sex) + "性");
		},
		mark: true,
		zhuanhuanji: true,
		markimage: "image/character/liuxie.jpg",
		init(player) {
			if (_status.gameStarted && !player.storage.dcqixin_hp) {
				player.storage.dcqixin_hp = [player.maxHp, player.maxHp];
			}
		},
		$zhuanhuanji(skill, player) {
			const image = player.storage[skill] ? "caojie" : "liuxie";
			const mark = player.marks[skill];
			if (mark) {
				mark.setBackground(image, "character");
			}
			player.changeSkin({ characterName: "liuxiecaojie" }, "liuxiecaojie" + (player.storage[skill] ? "_shadow" : ""));
		},
		intro: {
			content(storage, player) {
				const str = "当前性别：" + (!storage ? "刘协--男" : "曹节--女");
				const hp = player.storage.dcqixin_hp || [player.maxHp, player.maxHp];
				return player.storage.dcqixin_die ? str : "<li>" + str + "<br><li>" + (storage ? "刘协" : "曹节") + "体力值：" + hp[1 - Boolean(storage)];
			},
		},
		ai: {
			order: 10,
			result: {
				player(player) {
					const cards = player.getCards("hs");
					const target = game
						.filterPlayer(i => i != player)
						.sort((a, b) => {
							return (
								cards
									.filter(j => player.canUse(j, b, true, true) && get.effect(b, j, player, player) > 0)
									.reduce((sum, card) => {
										return sum + get.effect(b, card, player, player);
									}, 0) -
								cards
									.filter(j => player.canUse(j, a, true, true) && get.effect(a, j, player, player) > 0)
									.reduce((sum, card) => {
										return sum + get.effect(a, card, player, player);
									}, 0)
							);
						})[0];
					return player.differentSexFrom(target) ? 0 : 1;
				},
			},
		},
		derivation: "dcqixin_faq",
		group: ["dcqixin_die", "dcqixin_mark"],
		subSkill: {
			die: {
				audio: "dcqixin",
				trigger: { player: "dieBefore" },
				filter(event, player) {
					return !player.storage.dcqixin_die && player.maxHp > 0;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					trigger.cancel();
					player.storage.dcqixin_die = true;
					player.changeZhuanhuanji("dcqixin");
					const sex = player.storage["dcqixin"] ? "female" : "male";
					game.broadcastAll(
						(player, sex) => {
							player.sex = sex;
						},
						player,
						sex
					);
					game.log(player, "将性别变为了", "#y" + get.translation(sex) + "性");
					player.storage.dcqixin_hp[1 - Boolean(player.storage["dcqixin"])] = player.hp;
					const hp = player.storage.dcqixin_hp[0 + Boolean(player.storage["dcqixin"])];
					if (player.hp != hp) {
						await player.changeHp(hp - player.hp);
					}
				},
			},
			//双武将牌--梦回橙续缘双面武将
			mark: {
				charlotte: true,
				trigger: { global: "gameStart" },
				filter(event, player) {
					return !player.storage.dcqixin_hp;
				},
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					player.storage.dcqixin_hp = [player.maxHp, player.maxHp];
				},
			},
		},
	},
};

export const translate = {
	liuxiecaojie: "刘协曹节",
	dcjuanlv: "眷侣",
	dcjuanlv_info: "当你使用牌指定异性角色为目标后，你可以令其选择一项：①弃置一张手牌；②令你摸一张牌。",
	dcqixin: "齐心",
	dcqixin_info: `转换技。①出牌阶段，你可以将性别变更为：阳，曹节--女；阴，刘协--男。②当你即将死亡时，你取消之并将性别变更为〖齐心①〗的转换状态，将体力调整至此状态的体力，然后你本局游戏不能发动此技能。`,
	dcqixin_faq: "关于齐心",
	dcqixin_faq_info: "<br>〖齐心①〗的两种状态各拥有初始体力上限的体力值，初始状态为“刘协--男”，且两种状态的体力值分别计算。",
};

export const dynamicTranslate = {
	dcqixin(player) {
		const banned = player.storage.dcqixin_die;
		if (banned) {
			return '<span style="opacity:0.5">' + lib.translate.dcqixin_info + "</span>";
		}
		const bool = player.storage.dcqixin;
		let yang = "女（曹节）",
			yin = "男（刘协）";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技。①出牌阶段，你可以将性别变更为：",
			end = `。②当你即将死亡时，你取消之并将性别变更为〖齐心①〗的转换状态，将体力调整至此状态的体力，然后你本局游戏不能发动此技能。`;
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	liuxiecaojie: "缘夜同心",
};

export const characterIntro = {
	liuxiecaojie: "请分别查看「刘协」和「曹节」的武将介绍。",
};

export const rank = "bp";

export const rarity = "rare";
