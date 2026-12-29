import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_zhuzhi: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["reanguo"],
	},
};

export const skill = {
	//朱治
	reanguo: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			const { target } = event;
			let draw, recover, equip;
			if (target.isMinHandcard()) {
				await target.draw();
				draw = true;
			}
			if (target.isMinHp() && target.isDamaged()) {
				await target.recover();
				recover = true;
			}
			if (target.isMinEquip()) {
				const cardx = get.cardPile(
					function (card) {
						return get.type(card) == "equip" && target.hasUseTarget(card);
					},
					false,
					"random"
				);
				if (cardx) {
					await target.chooseUseTarget(cardx, "nothrow", "nopopup", true);
					equip = true;
				}
			}
			game.updateRoundNumber();

			if (!draw && player.isMinHandcard()) {
				await player.draw();
				draw = true;
			}
			if (!recover && player.isMinHp() && player.isDamaged()) {
				await player.recover();
				recover = true;
			}
			if (!equip && player.isMinEquip()) {
				const cardx = get.cardPile(function (card) {
					return get.type(card) == "equip" && player.hasUseTarget(card);
				});
				if (cardx) {
					await player.chooseUseTarget(cardx, "nothrow", "nopopup", true);
					equip = true;
				}
			}

			if (draw && recover && equip) {
				const result = await player
					.chooseCard("安国：是否重铸任意张牌？", [1, Infinity], lib.filter.cardRecastable, "he", "allowChooseAll")
					.set("ai", card => {
						return 6 - get.value(card);
					})
					.forResult();
				if (result?.bool) {
					await player.recast(result.cards);
				}
			}
		},
		ai: {
			threaten: 1.65,
			order: 9,
			result: {
				player(player, target) {
					if (get.attitude(player, target) <= 0) {
						if (target.isMinHandcard() || target.isMinEquip() || target.isMinHp()) {
							return -1;
						}
					}
					let num = 0;
					if (player.isMinHandcard() || target.isMinHandcard()) {
						num++;
					}
					if (player.isMinEquip() || target.isMinEquip()) {
						num++;
					}
					if ((player.isMinHp() && player.isDamaged()) || (target.isMinHp() && target.isDamaged())) {
						num += 2.1;
					}
					return num;
				},
			},
		},
	},
};

export const translate = {
	re_zhuzhi: "界朱治",
	re_zhuzhi_prefix: "界",
	reanguo: "安国",
	reanguo_info: "出牌阶段限一次。你可以选择一名其他角色，若其：手牌数为全场最少，其摸一张牌；体力值为全场最低，其回复1点体力；装备区内牌数为全场最少，其随机使用一张装备牌。然后若该角色有未执行的效果且你满足条件，你执行之。若你与其执行了全部分支，你可以重铸任意张牌。",
	"#reanguo1": "非武不可安邦，非兵不可定国。",
	"#reanguo2": "天下纷乱，正是吾等用武之时。",
	"#re_zhuzhi:die": "刀在人在，刀折人亡……",
};

export const characterTitle = {
	re_zhuzhi: "王事靡盬",
};

export const rank = "bp";

export const rarity = "rare";
