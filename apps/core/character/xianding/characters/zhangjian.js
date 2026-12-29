import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhangjian: {
		sex: "male",
		group: "qun",
		hp: 105,
		skills: ["dc_zj_a", "dc_zj_b"],
	},
};

export const skill = {
	//张臶
	dc_zj_a: {
		audio: 2,
		trigger: { player: "damageBegin2" },
		filter(event, player) {
			return event.card;
		},
		forced: true,
		async content(event, trigger, player) {
			const num = get.number(trigger.card);
			if (typeof num === "number" && num > 0) {
				trigger.num = num;
			} else {
				trigger.cancel();
			}
		},
		ai: {
			filterDamage: true,
			nodamage: true,
			nofire: true,
			nothunder: true,
			skillTagFilter(player, tag, arg) {
				if (!arg?.card) {
					return false;
				}
				if (tag === "filterDamage") {
					return true;
				}
				return typeof get.number(arg.card) !== "number";
			},
			effect: {
				target(card, player, target, current) {
					let cardx = card;
					if (card.name === "damage" || card.name?.endsWith("Damage")) {
						cardx = (function () {
							let count = 0;
							do {
								const evt = get.event().getParent(count, null, true);
								let name = evt?.skill || evt?.name;
								if (!name) {
									break;
								}
								if (name.startsWith("pre_")) {
									name = name.slice(4);
								}
								for (const suffix of ["_backup", "ContentBefore", "ContentAfter", "_cost"]) {
									if (name.endsWith(suffix)) {
										name = name.slice(0, name.lastIndexOf(suffix));
									}
								}
								if (!(name in lib.card) || !evt.card) {
									continue;
								}
								return evt.card;
							} while (++count < 5);
							return null;
						})();
					}
					if (!cardx) {
						return;
					} else if (get.is.damageCard(cardx) && typeof get.number(cardx) !== "number") {
						return "zeroplayertarget";
					}
				},
			},
		},
	},
	dc_zj_b: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return player.countDiscardableCards(player, "he");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2("dc_zj_b"), lib.filter.notMe)
				.set("ai", target => {
					const player = _status.event.player;
					if (!player.hasFriend()) {
						return 0;
					}
					return -game.countPlayer(current => current.inRange(target) && get.attitude(current, target) < 0 && get.damageEffect(target, current, current) > 0);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await player.discard(player.getDiscardableCards(player, "he"));
			player.addTempSkill("dc_zj_b_effect", { player: "phaseBegin" });
			await target.addAdditionalSkills(`dc_zj_b_${player.playerid}`, "dc_zj_a", true);
		},
		derivation: "dc_zj_a",
		subSkill: {
			effect: {
				charlotte: true,
				onremove(player) {
					game.countPlayer(current => current.removeAdditionalSkills(`dc_zj_b_${player.playerid}`));
				},
			},
		},
	},
};

export const translate = {
	zhangjian: "张臶",
	dc_zj_a: "技能A",
	dc_zj_a_info: "锁定技，当你受到牌造成的伤害时，若此牌有点数，则你将此伤害值改为此牌点数，否则你防止此伤害。",
	dc_zj_b: "技能B",
	dc_zj_b_info: `结束阶段，你可以弃置所有牌并令一名其他角色获得${get.poptip("dc_zj_a")}直到你的下个回合开始。`,
};

export const characterTitle = {
	zhangjian: "高山仰止",
};

export const characterIntro = {
	zhangjian: "张臶（136年－240年），字子明，钜鹿人。汉末三国时期隐士、音乐家，精通谶纬之学。张臶生活的年代从东汉一直到曹魏齐王时期，受到朝廷多次征召，一直回避，不愿做官。他活了一百零五岁，是三国时期有可靠记载的最长寿的人之一。",
};

export const rank = "bp";

export const rarity = "rare";
