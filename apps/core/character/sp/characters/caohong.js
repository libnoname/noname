import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	caohong: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["yuanhu"],
	},
};

export const skill = {
	yuanhu: {
		audio: 3,
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return player.countCards("he", { type: "equip" }) > 0;
		},
		logAudio(_1, _2, _3, _4, result) {
			return "yuanhu" + Math.min(get.equipNum(result.cards[0]), 3) + ".mp3";
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCardTarget({
					filterCard(card) {
						return get.type(card) == "equip";
					},
					position: "he",
					filterTarget(card, player, target) {
						return target.canEquip(card);
					},
					ai1(card) {
						return 6 - get.value(card);
					},
					ai2(target) {
						return get.attitude(_status.event.player, target) - 3;
					},
					prompt: get.prompt2(event.skill),
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const card = event.cards[0];
			await target.equip(card);
			if (target != player) {
				player.$give(card, target, false);
			}
			switch (get.subtype(card)) {
				case "equip1": {
					if (
						!game.hasPlayer(function (current) {
							return get.distance(target, current) <= 1;
						})
					) {
						return;
					}
					await game.delay();
					const { targets } = await player
						.chooseTarget(
							true,
							function (card, player, target) {
								return get.distance(_status.event.thisTarget, target) <= 1 && target.countCards("hej");
							},
							"选择一名与" + get.translation(target) + "距离1以内的角色，弃置其一张牌"
						)
						.set("ai", function (target) {
							var attitude = get.attitude(_status.event.player, target);
							if (attitude > 0 && target.countCards("j")) {
								return attitude * 1.5;
							}
							return -attitude;
						})
						.set("thisTarget", target)
						.forResult();
					if (targets.length) {
						await player.discardPlayerCard(true, targets[0], "hej");
					}
					return;
				}
				case "equip2":
					await target.draw();
					return;
				case "equip5":
					return;
				default:
					await target.recover();
					return;
			}
		},
	},
};

export const translate = {
	caohong: "曹洪",
	yuanhu: "援护",
	yuanhu_info: "结束阶段开始时，你可以将一张装备牌置于一名角色的装备区里，然后根据此装备牌的类型执行以下对应效果。武器牌：弃置该角色距离1以内的一名角色区域中的一张牌；防具牌：该角色摸一张牌；坐骑牌：该角色回复1点体力。",
	"#yuanhu1": "将军，这件兵器可还趁手？",
	"#yuanhu2": "刀剑无眼，须得小心防护。",
	"#yuanhu3": "宝马配英雄！哈哈哈哈……",
	"#caohong:die": "福兮祸所伏……",
};

export const characterTitle = {
	caohong: "魏之福将",
};

export const characterIntro = {
	caohong: "字子廉，沛国谯（今安徽亳县）人，曹操从弟，曾献马并救护曹操。后多随军征伐，平兖州、征刘表、讨祝臂。曹丕即位时封曹洪为骠骑将军。曹叡即位，拜曹洪为后将军，更封乐城侯，后复拜为骠骑将军。曹洪逝世，追谥曰恭侯。",
};

export const rank = "c";

export const rarity = "junk";
