import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_sunlubansunluyu: {
		sex: "female",
		group: "wu",
		hp: 3,
		names: "孙|鲁班-孙|鲁育",
		skills: ["jsrgdaimou", "jsrgfangjie"],
	},
};

export const skill = {
	//大小虎
	jsrgdaimou: {
		trigger: {
			global: "useCardToPlayer",
		},
		filter(event, player) {
			if (event.card.name != "sha") {
				return false;
			}
			const list = player.getStorage("jsrgdaimou_used");
			if (event.target != player) {
				return !list.includes("other") && !player.isDisabledJudge();
			}
			return (
				!list.includes("me") &&
				player.hasCard(card => {
					return (card.viewAs || card.name) == "xumou_jsrg" && lib.filter.cardDiscardable(card, player, "jsrgdaimou");
				}, "j")
			);
		},
		async cost(event, trigger, player) {
			if (trigger.target == player) {
				event.result = { bool: true };
			} else {
				event.result = await player
					.chooseBool(get.prompt(event.skill), "你可以用牌堆顶的牌蓄谋")
					.set("ai", () => true)
					.forResult();
			}
		},
		async content(event, trigger, player) {
			player.addTempSkill("jsrgdaimou_used");
			player.markAuto("jsrgdaimou_used", trigger.target == player ? "me" : "other");
			if (trigger.target == player) {
				const { bool, links } = await player
					.chooseButton(
						[
							"殆谋：请弃置区域里的一张蓄谋牌",
							player.getCards("j", card => {
								return (card.viewAs || card.name) == "xumou_jsrg";
							}),
						],
						true
					)
					.set("filterButton", button => {
						return lib.filter.cardDiscardable(button.link, get.player(), "jsrgdaimou");
					})
					.set("ai", ({ link }) => {
						const player = get.player(),
							card = link.cards?.[0];
						if (!card) {
							return 0;
						}
						if (!player.hasValueTarget(card)) {
							return 200;
						}
						if (
							player.countCards("j", cardx =>
								cardx?.cards?.some(cardxx => {
									return cardxx.name == card.name;
								})
							) > 1
						) {
							return 101;
						}
						return 1 / Math.max(0.01, player.getUseValue(link));
					})
					.forResult();
				if (bool) {
					await player.discard(links);
				}
			} else {
				await player.addJudge({ name: "xumou_jsrg" }, get.cards());
			}
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
	jsrgfangjie: {
		trigger: { player: "phaseZhunbeiBegin" },
		direct: true,
		async content(event, trigger, player) {
			if (
				!player.hasCard(card => {
					return (card.viewAs || card.name) == "xumou_jsrg";
				}, "j")
			) {
				player.logSkill("jsrgfangjie");
				await player.recover();
				await player.draw();
			} else {
				const { bool, links } = await player
					.chooseButton(
						[
							"是否弃置区域里的任意张蓄谋牌并失去〖芳洁〗？",
							player.getCards("j", card => {
								return (card.viewAs || card.name) == "xumou_jsrg";
							}),
						],
						[1, Infinity],
						"allowChooseAll"
					)
					.set("filterButton", button => {
						return lib.filter.cardDiscardable(button.link, get.player(), "jsrgdaimou");
					})
					.set("ai", () => 0)
					.forResult();
				if (bool) {
					player.logSkill("jsrgfangjie");
					await player.discard(links);
					player.removeSkills("jsrgfangjie");
				}
			}
		},
	},
};

export const translate = {
	jsrg_sunlubansunluyu: "合大小虎",
	jsrg_sunlubansunluyu_prefix: "合",
	jsrgdaimou: "殆谋",
	jsrgdaimou_info: "每回合各限一次。当一名角色使用【杀】指定其他角色/你为目标时，你可以用牌堆顶的牌蓄谋/你须弃置你区域里的一张蓄谋牌。",
	jsrgfangjie: "芳洁",
	jsrgfangjie_info: "准备阶段，若你没有蓄谋牌，你回复1点体力并摸一张牌，否则你可以弃置你区域里的任意张蓄谋牌并失去此技能。",
};

export const characterTitle = {
	jsrg_sunlubansunluyu: "恶紫夺朱",
};

export const rank = "c";

export const rarity = "rare";
