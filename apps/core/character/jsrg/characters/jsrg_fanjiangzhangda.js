import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_fanjiangzhangda: {
		sex: "male",
		group: "wu",
		hp: 5,
		names: "范|强-张|达",
		skills: ["jsrgfushan"],
	},
};

export const skill = {
	//范疆张达
	jsrgfushan: {
		trigger: { player: "phaseUseBegin" },
		forced: true,
		locked: false,
		filter(event, player) {
			return game.hasPlayer(i => i != player);
		},
		async content(event, trigger, player) {
			const { target } = event;
			let targets = game.filterPlayer(i => i != player);
			let shas = player.mayHaveSha(target, "use", null, "count") - player.getCardUsable("sha", true);
			for (let target of targets) {
				let att = get.attitude(target, player);
				let result = await target
					.chooseCard("he", `负山：是否交给${get.translation(player)}一张牌？`, `若如此做，其此阶段使用【杀】的次数上限+1`)
					.set("att", att)
					.set("ai", card => {
						if (!get.event().goon) {
							return -get.value(card);
						}
						let isSha = get.name(card, get.event().target) == "sha";
						if (get.event().att < 0) {
							return (isSha ? 0 : 5) - get.value(card);
						}
						return (isSha ? 10 : 0) - get.value(card);
					})
					.set("goon", (att > 0 && shas >= 0) || (att < 0 && target.hp > player.getCardUsable("sha", true) && shas < -1 / Math.max(1, player.hp)))
					.set("target", player)
					.forResult();
				if (result.bool) {
					target.give(result.cards, player);
					target.line(player);
					player.addTempSkill("jsrgfushan_sha", "phaseAfter");
					player.addMark("jsrgfushan_sha", 1, false);
					player.markAuto("jsrgfushan_given", target);
				}
			}
			player
				.when("phaseUseAfter")
				.filter(evt => evt == trigger)
				.step(async (event, trigger, player) => {
					player.logSkill("jsrgfushan");
					if (
						player.getCardUsable("sha", true) >
							player.getHistory("useCard", evt => {
								return evt.getParent("phaseUse") == trigger && evt.card.name == "sha" && evt.addCount !== false;
							}).length &&
						player.storage.jsrgfushan_given &&
						player.storage.jsrgfushan_given.every(i => i.isIn())
					) {
						await player.loseHp(2);
					} else {
						await player.drawTo(player.maxHp);
					}
					delete player.storage.jsrgfushan_given;
				});
		},
		subSkill: {
			sha: {
				charlotte: true,
				onremove: true,
				marktext: "负",
				intro: { content: "使用【杀】的次数上限+#" },
				mod: {
					cardUsable(card, player, num) {
						if (card.name == "sha") {
							return num + player.countMark("jsrgfushan_sha");
						}
					},
				},
			},
		},
	},
};

export const translate = {
	jsrg_fanjiangzhangda: "转范强张达",
	jsrg_fanjiangzhangda_ab: "转范疆张达",
	jsrg_fanjiangzhangda_prefix: "转",
	jsrgfushan: "负山",
	jsrgfushan_info: "出牌阶段开始时，所有其他角色可以依次交给你一张牌并令你此阶段使用【杀】的次数上限+1。此阶段结束时，若你使用【杀】的次数未达到上限且此阶段以此法交给你牌的角色均存活，你失去2点体力，否则你将手牌摸至体力上限。",
};

export const characterTitle = {
	jsrg_fanjiangzhangda: "你死我亡",
};

export const rank = "d";

export const rarity = "rare";
