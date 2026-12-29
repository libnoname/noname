import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_dingshangwan: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["olfudao", "olfengyan"],
	},
};

export const skill = {
	//丁尚涴
	olfudao: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			await player.draw(3);
			let num = player.countCards("h");
			if (num > 0) {
				const result = await player
					.chooseCardTarget({
						prompt: "抚悼：将至多三张手张牌交给一名其他角色",
						selectCard: [1, 3],
						filterCard: true,
						filterTarget: lib.filter.notMe,
						position: "h",
						ai1(card) {
							if (card.name == "du") {
								return 10;
							} else if (ui.selected.cards.length && ui.selected.cards[0].name == "du") {
								return 0;
							}
							var player = _status.event.player;
							if (
								ui.selected.cards.length > 4 ||
								!game.hasPlayer(function (current) {
									return get.attitude(player, current) > 0 && !current.hasSkillTag("nogain");
								})
							) {
								return 0;
							}
							return 1 / Math.max(0.1, get.value(card));
						},
						ai2(target) {
							var player = _status.event.player,
								att = get.attitude(player, target);
							if (ui.selected.cards[0].name == "du") {
								return -att;
							}
							if (target.hasSkillTag("nogain")) {
								att /= 6;
							}
							return att;
						},
						allowChooseAll: true,
					})
					.forResult();
				if (result.bool) {
					await player.give(result.cards, result.targets[0]);
				}
			}
			num = player.countCards("h");
			if (num > 0) {
				await player.chooseToDiscard("h", [1, num], "抚悼：弃置任意张手牌，然后记录手牌数", "allowChooseAll");
			}
			player.storage.olfudao = player.countCards("h");
			player.markSkill("olfudao");
		},
		intro: {
			content: "一名角色的回合结束时，若其手牌数等于#，你可以与其各摸一张牌。",
		},
		group: "olfudao_qiaoshi",
		subSkill: {
			qiaoshi: {
				audio: "olfudao",
				trigger: { global: "phaseEnd" },
				filter(event, player) {
					if (typeof player.storage.olfudao != "number") {
						return false;
					}
					return event.player.countCards("h") == player.storage.olfudao && event.player.isIn();
				},
				check(event, player) {
					return get.attitude(player, event.player) >= 0;
				},
				logTarget: "player",
				prompt2(event, player) {
					return "与" + get.translation(event.player) + "各摸一张牌";
				},
				async content(event, trigger, player) {
					game.asyncDraw([trigger.player, player]);
				},
			},
		},
	},
	olfengyan: {
		audio: 2,
		trigger: { player: ["damageEnd", "useCard", "respond"] },
		filter(event, player) {
			if (event.name == "damage") {
				return event.source && event.source.isIn() && event.source != player;
			}
			return Array.isArray(event.respondTo) && event.respondTo[0] != player;
		},
		logTarget(event, player) {
			if (event.name == "damage") {
				return event.source;
			}
			return event.respondTo[0];
		},
		forced: true,
		async content(event, trigger, player) {
			const target = lib.skill.olfengyan.logTarget(trigger, player);
			const str = get.translation(target);
			event.target = target;
			const result = await player
				.chooseControl()
				.set("choiceList", ["摸一张牌，然后交给" + str + "一张牌", "令" + str + "摸一张牌，然后" + str + "弃置两张牌"])
				.set("ai", () => (_status.event.att > 0 ? 0 : 1))
				.set("att", get.attitude(player, target))
				.forResult();
			if (result.index == 0) {
				await player.draw();
				await player.chooseToGive(target, "he", true);
			} else {
				await target.draw();
				await target.chooseToDiscard(2, "he", true);
			}
		},
	},
};

export const translate = {
	ol_dingshangwan: "OL丁尚涴",
	ol_dingshangwan_prefix: "OL",
	olfudao: "抚悼",
	olfudao_info: "①游戏开始时，你摸三张牌，然后可以将至多三张手牌交给一名其他角色，然后可以弃置任意张手牌，最后记录你的手牌数。②一名角色的回合结束时，若其手牌数和你发动〖抚悼①〗记录的数值相同，则你可以与其各摸一张牌。",
	olfengyan: "讽言",
	olfengyan_info: "锁定技，当你受到其他角色造成的伤害后或响应其他角色使用的牌时，你选择一项：①摸一张牌，然后交给其一张牌。②令其摸一张牌，然后其弃置两张牌。",
	"#olfudao1": "冰刃入腹，使肝肠寸断。",
	"#olfudao2": "失子之殇，世间再无春秋。",
	"#olfengyan1": "何不以曹公之命，换我儿之命乎？",
	"#olfengyan2": "亲儿丧于宛城，曹公何颜复还？",
	"#ol_dingshangwan:die": "今生与曹，不复相见……",
};

export const characterTitle = {
	ol_dingshangwan: "与君不载",
};

export const rank = "bp";

export const rarity = "rare";
