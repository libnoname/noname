import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	caifuren: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["qieting", "xianzhou"],
		names: "蔡|null",
	},
};

export const skill = {
	xianzhou: {
		skillAnimation: true,
		animationColor: "gray",
		audio: 2,
		audioname: ["xin_caifuren", "ol_caifuren"],
		limited: true,
		enable: "phaseUse",
		filter(event, player) {
			return player.countCards("e") > 0;
		},
		filterTarget(card, player, target) {
			return player != target;
		},
		delay: false,
		async content(event, trigger, player) {
			const cards = player.getCards("e");
			const target = event.target;
			const num = cards.length;
			player.awakenSkill(event.name);
			await player.give(cards, target);
			await game.delay();

			const result = await target
				.chooseTarget({
					prompt: "令" + get.translation(player) + "回复" + num + "点体力，或对攻击范围内的" + num + "名角色造成1点伤害",
					filterTarget(card, player, target2) {
						return _status.event.player.inRange(target2);
					},
					selectTarget: [1, num],
					ai(target2) {
						const target = _status.event.player;
						const player = _status.event.getParent().player;
						if (get.attitude(target, player) > 0) {
							if (player.hp + num <= player.maxHp || player.hp == 1) {
								return -1;
							}
						}
						return get.damageEffect(target2, target, target);
					},
				})
				.forResult();
			if (!result.bool) {
				await player.recover({
					num,
					source: target,
				});
				return;
			}
			target.line(result.targets, "green");
			for (const targetx of result.targets) {
				await targetx.damage({ source: target });
			}
		},
		ai: {
			order: 1,
			result: {
				target: 1,
				player(player) {
					var bool = true,
						players = game.filterPlayer();
					for (var i = 0; i < players.length; i++) {
						if (players[i] != player && get.attitude(player, players[i]) > 2 && get.attitude(players[i], player) > 2) {
							bool = false;
							break;
						}
					}
					if (bool) {
						return -10;
					}
					if (player.hp == 1) {
						return 1;
					}
					if (game.phaseNumber < game.players.length) {
						return -10;
					}
					if (player.countCards("e") + player.hp <= player.maxHp) {
						return 1;
					}
					return -10;
				},
			},
		},
	},
	qieting: {
		audio: 2,
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			if (event.player == player || !event.player.isIn()) {
				return false;
			}
			var history = event.player.getHistory("useCard");
			for (var i = 0; i < history.length; i++) {
				if (!history[i].targets) {
					continue;
				}
				for (var j = 0; j < history[i].targets.length; j++) {
					if (history[i].targets[j] != event.player) {
						return false;
					}
				}
			}
			return true;
		},
		direct: true,
		async content(event, trigger, player) {
			let result;
			if (trigger.player.hasCard(card => player.canEquip(card), "e")) {
				result = await player
					.chooseControl({
						prompt: get.prompt("qieting", trigger.player),
						controls: ["移动装备", "draw_card", "cancel2"],
						ai(event, player) {
							const source = _status.event.sourcex;
							const att = get.attitude(player, source);
							if (source.hasSkillTag("noe")) {
								if (att > 0) {
									return "移动装备";
								}
							} else {
								if (att <= 0 && source.countCards("e", card => get.value(card, source) > 0 && get.effect(player, card, player, player) > 0)) {
									return "移动装备";
								}
							}
							return "draw_card";
						},
					})
					.set("sourcex", trigger.player)
					.forResult();
			} else {
				result = await player
					.chooseControl({
						prompt: get.prompt("qieting", trigger.player),
						controls: ["draw_card", "cancel2"],
						ai() {
							return "draw_card";
						},
					})
					.forResult();
			}
			if (result.control != "移动装备") {
				if (result.control == "draw_card") {
					player.logSkill("qieting");
					await player.draw();
				}
				return;
			}
			player.logSkill("qieting", trigger.player);
			result = await player
				.choosePlayerCard({
					prompt: "将一张装备牌移至你的装备区",
					target: trigger.player,
					filterButton(button) {
						return _status.event.player.canEquip(button.link);
					},
					position: "e",
					forced: true,
					ai(button) {
						return get.effect(player, button.link, player, player);
					},
				})
				.forResult();
			if (!result || !result.links || !result.links.length) {
				return;
			}
			await game.delay(2);
			trigger.player.$give(result.links[0], player, false);
			await player.equip(result.links[0]);
			player.addExpose(0.2);
		},
	},
	oldzhuikong: {
		audio: "zhuikong",
		inherit: "zhuikong",
	},
};

export const translate = {
	caifuren: "蔡夫人",
	oldzhuikong: "惴恐",
	qieting: "窃听",
	xianzhou: "献州",
	xianzhou_info: "限定技，出牌阶段，你可以将装备区内的所有牌交给一名其他角色，然后该角色选择一项：令你回复X点体力；或对其攻击范围内的至多X名角色各造成1点伤害(X为你以此法交给该角色的牌的数量)。",
	qieting_info: "其他角色的回合结束时，若其未于此回合内使用过指定其他角色为目标的牌，你可以选择一项：将其装备区里的一张牌移动至你装备区里的相应位置；或摸一张牌。",
	oldzhuikong_info: "其他角色的准备阶段，若你已受伤，你可以与该角色拼点。若你赢，该角色跳过本回合的出牌阶段。若你没赢，其本回合至你的距离视为1。",
	"#qieting1": "想欺我蔡氏，痴心妄想！",
	"#qieting2": "此人不露锋芒，断不可留！",
	"#xianzhou1": "献荆襄九郡，图一世之安。",
	"#xianzhou2": "丞相携天威而至，吾等安敢不降。",
	"#caifuren:die": "孤儿寡母，何必赶尽杀绝呢……",
};

export const characterTitle = {
	caifuren: "襄江的蒲苇",
};

export const characterIntro = {
	caifuren: "原是刘表的小妾，正室死后，成为了刘表的后妻。因刘琮娶了自己的侄女所以对其偏爱有加。刘备客居荆州时险些受其所害。刘表死后为了让刘琮即位不惜献州于曹操。",
};

export const rank = "d";

export const rarity = "junk";
