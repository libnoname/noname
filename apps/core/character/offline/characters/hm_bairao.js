import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hm_bairao: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["hm_huoyin"],
	},
};

export const skill = {
	//【众】
	hm_zhong_heart_skill: {
		equipSkill: true,
		forced: true,
		trigger: {
			player: "damageEnd",
		},
		async content(event, trigger, player) {
			player.addSkill("hm_zhong_heart_skill_buff");
			player.addMark("hm_zhong_heart_skill_buff", player.countCards("e", { name: "hm_zhong_heart" }));
		},
		subSkill: {
			buff: {
				charlotte: true,
				mod: {
					attackRange(player, num) {
						return num + player.countMark("hm_zhong_heart_skill_buff");
					},
					targetInRange(card) {
						if (card.name === "sha") {
							return true;
						}
					},
				},
			},
		},
	},
	hm_zhong_diamond_skill: {
		equipSkill: true,
		forced: true,
		trigger: {
			player: "damageEnd",
		},
		async content(event, trigger, player) {
			await player.draw(2 * player.countCards("e", { name: "hm_zhong_diamond" }));
		},
		ai: {
			maixie: true,
			maixie_hp: true,
			effect: {
				target(card, player, target) {
					if (get.tag(card, "damage")) {
						if (player.hasSkillTag("jueqing", false, target)) {
							return [1, -2];
						}
						if (!target.hasFriend()) {
							return;
						}
						const num = target.countCards("e", { name: "hm_zhong_diamond" });
						if (target.hp >= 4) {
							return [1, num * 2];
						}
						if (target.hp === 3) {
							return [1, num * 1.5];
						}
						if (target.hp === 2) {
							return [1, num * 0.5];
						}
					}
				},
			},
		},
	},
	hm_zhong_club_skill: {
		equipSkill: true,
		forced: true,
		trigger: {
			player: "damageEnd",
		},
		async content(event, trigger, player) {
			player.addSkill("hm_zhong_club_skill_buff");
			player.addMark("hm_zhong_club_skill_buff", player.countCards("e", { name: "hm_zhong_club" }));
		},
		subSkill: {
			buff: {
				charlotte: true,
				mod: {
					maxHandcard(player, num) {
						return num + player.countMark("hm_zhong_club_skill_buff");
					},
				},
			},
		},
	},
	hm_zhong_spade_skill: {
		equipSkill: true,
		forced: true,
		trigger: {
			player: "damageEnd",
		},
		async content(event, trigger, player) {
			player.addSkill("hm_zhong_spade_skill_buff");
			player.addMark("hm_zhong_spade_skill_buff", player.countCards("e", { name: "hm_zhong_spade" }));
		},
		subSkill: {
			buff: {
				charlotte: true,
				mod: {
					globalFrom(from, to, current) {
						return current - from.countMark("hm_zhong_club_skill_buff");
					},
					globalTo(from, to, current) {
						return current + to.countMark("hm_zhong_club_skill_buff");
					},
				},
			},
		},
	},
	//白绕
	hm_huoyin: {
		mod: {
			cardUsableTarget(card, player, target, result) {
				if (player.inRange(target) && target.inRange(player)) {
					if (card.name === "sha") {
						return true;
					}
				}
			},
		},
		group: "hm_huoyin_damageSource",
		subSkill: {
			damageSource: {
				trigger: {
					source: "damageSource",
				},
				filter(event) {
					const { source, player } = event;
					return player.inRange(source) && source.inRange(player);
				},
				forced: true,
				async content(event, trigger, player) {
					await player.draw();
					await trigger.player.chooseToUse("【祸引】：是否使用一张牌？");
				},
			},
		},
	},
};

export const translate = {
	hm_bairao: "白绕",
	hm_huoyin: "祸引",
	hm_huoyin_info: "锁定技，你对攻击距离内包含你且你攻击距离包含其的其他角色：使用【杀】无次数限制；当你对这些角色造成伤害后，你摸一张牌，然后其选择是否使用一张牌。",
};

export const characterTitle = {
	hm_bairao: "黑山寇首",
};

export const characterIntro = {
	hm_bairao: "白绕（生卒年不详），东汉末年黑山军首领之一。献帝初平二年（191年），与于毒、眭固合兵攻略魏郡、东郡，东郡太守王肱无法抵御，于是曹操领兵进入东郡，在濮阳击破白绕。",
};

export const rank = "bp";

export const rarity = "junk";
