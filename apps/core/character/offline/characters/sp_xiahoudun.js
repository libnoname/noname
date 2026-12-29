import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_xiahoudun: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["fenyong", "xuehen"],
		names: "夏侯|惇",
	},
};

export const skill = {
	fenyong: {
		audio: 2,
		trigger: { player: "damageEnd" },
		frequent: true,
		filter(event, player) {
			return !player.hasSkill("fenyong_mark");
		},
		async content(event, trigger, player) {
			player.addSkill("fenyong_mark");
		},
		subSkill: {
			mark: {
				audio: "fenyong",
				mark: true,
				intro: {
					content: "防止你受到的所有伤害",
				},
				trigger: { player: "damageBegin3" },
				charlotte: true,
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					trigger.cancel();
				},
				ai: {
					maixie: true,
					maixie_hp: true,
					nofire: true,
					nothunder: true,
					nodamage: true,
					effect: {
						target(card, player, target, current) {
							if (get.tag(card, "damage")) {
								return "zeroplayertarget";
							}
						},
					},
				},
			},
		},
	},
	xuehen: {
		audio: 2,
		trigger: { global: "phaseJieshuBegin" },
		forced: true,
		locked: false,
		filter(event, player) {
			return player.hasSkill("fenyong_mark") && event.player.isIn();
		},
		async content(event, trigger, player) {
			player.removeSkill("fenyong_mark");
			const list = [];
			if (trigger.player.countDiscardableCards(player, "he") && player.isDamaged()) {
				list.add("弃牌");
			}
			const card = new lib.element.VCard({ name: "sha", isCard: true });
			const targets = game.filterPlayer(current => player.canUse(card, current, false));
			if (targets.length) {
				list.add("出杀");
			}
			if (!list.length) {
				return;
			}
			const result =
				list.length > 1
					? await player
							.chooseControl("弃牌", "出杀")
							.set("prompt", `###雪恨###弃置${get.translation(trigger.player)}${get.cnNumber(player.getDamagedHp())}张牌，或对任意一名角色使用一张杀`)
							.set("ai", () => get.event().resultx)
							.set(
								"resultx",
								(() => {
									const getV = current => get.effect(current, card, player, player);
									const target = targets.maxBy(getV);
									const eff = getV(target);
									const eff2 = get.effect(trigger.player, { name: "guohe_copy2" }, player, player);
									if (eff < 0) {
										return 0;
									}
									if (eff2 < 0) {
										return 1;
									}
									return eff > eff2 ? 1 : 0;
								})()
							)
							.forResult()
					: {
							control: list[0],
						};
			if (!result) {
				return;
			}
			if (result.control === "弃牌") {
				player.line(trigger.player, "green");
				const num = Math.min(player.getDamagedHp(), trigger.player.countDiscardableCards(player, "he"));
				if (num > 0) {
					player.discardPlayerCard(trigger.player, true, "he", num);
				}
			} else {
				await player.chooseUseTarget(card, true, false, "nodistance");
			}
		},
		ai: {
			combo: "fenyong",
		},
	},
};

export const translate = {
	sp_xiahoudun: "☆SP夏侯惇",
	sp_xiahoudun_prefix: "☆SP",
	fenyong: "愤勇",
	fenyong_info: "你受到伤害后，若你没有「愤勇」，你可以获得一枚「愤勇」标记；当你拥有「愤勇」标记时，防止你受到的所有伤害。",
	xuehen: "雪恨",
	xuehen_info: "每个角色的结束阶段开始时，若你有「愤勇」标记，你弃置之，然后选择一项：1.弃置当前回合角色X张牌（X为你已损失的体力值）；2.视为对一名任意角色使用一张【杀】。",
	"#fenyong1": "放手一搏吧！",
	"#fenyong2": "壮情豪胆，小伤何惧！",
	"#sp_xiahoudun:die": "血染沙场，马革裹尸，快哉，快哉！",
};

export const characterTitle = {
	sp_xiahoudun: "啖睛的苍狼",
};

export const rank = "b";

export const rarity = "epic";
