import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_zhouchu: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["stdxiongxia"],
	},
};

export const skill = {
	//周处
	stdxiongxia: {
		audio: "xianghai",
		enable: "chooseToUse",
		filterCard: true,
		selectCard: 2,
		position: "hes",
		viewAs: { name: "juedou" },
		selectTarget: 2,
		viewAsFilter(player) {
			if (player.countCards("hes") < 2) {
				return false;
			}
		},
		check(card) {
			if (get.name(card) == "sha") {
				return 4 - get.value(card);
			}
			return 7.5 - get.value(card);
		},
		onuse(links, player) {
			player.addTempSkill("stdxiongxia_effect");
		},
		subSkill: {
			effect: {
				charlotte: true,
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					return (
						event.skill == "stdxiongxia" &&
						(event.targets || []).every(target => {
							return target.getHistory("damage", evt => {
								return evt.card && evt.card == event.card;
							}).length;
						})
					);
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					player.tempBanSkill("stdxiongxia");
				},
			},
		},
	},
};

export const translate = {
	std_zhouchu: "标周处",
	std_zhouchu_prefix: "标",
	stdxiongxia: "凶侠",
	stdxiongxia_info: `你可以将两张牌当作【决斗】对两名其他角色使用。你以此法使用的【决斗】结算完毕后，若所有目标角色都受到了此牌造成的伤害，则此技能于本回合失效。`,
};

export const characterTitle = {
	std_zhouchu: "义除三害",
};

export const rank = "bp";

export const rarity = "rare";
