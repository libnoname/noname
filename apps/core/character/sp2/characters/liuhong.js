import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	liuhong: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["yujue", "tuxing"],
	},
};

export const skill = {
	yujue: {
		initSkill(skill) {
			if (!lib.skill[skill]) {
				lib.skill[skill] = {
					charlotte: true,
					onremove: true,
					mark: "character",
					intro: { content: "以$之名，授予汝技能〖执笏〗，直至$的下回合开始为止！" },
				};
				lib.translate[skill] = "执笏";
			}
		},
		audio: 2,
		derivation: "zhihu",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.hasEnabledSlot();
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("###鬻爵###" + lib.translate.yujue_info);
			},
			chooseControl(event, player) {
				const list = [];
				for (let i = 1; i < 6; i++) {
					if (player.hasEnabledSlot(i)) {
						list.push("equip" + i);
					}
				}
				list.push("cancel2");
				return list;
			},
			check(event, player) {
				if (player.countEnabledSlot() == 1 && player.maxHp <= 3 && player.hasSkill("tuxing")) {
					return "cancel2";
				}
				for (let i = 5; i > 0; i--) {
					if (player.hasEmptySlot(i)) {
						return "equip" + i;
					}
				}
				return "cancel2";
			},
			backup(result) {
				return {
					audio: "yujue",
					position: result.control,
					async content(event, trigger, player) {
						await player.disableEquip(lib.skill.yujue_backup.position);
						if (
							player.isIn() &&
							game.hasPlayer(current => {
								return current != player && current.countCards("h");
							})
						) {
							const result = await player
								.chooseTarget(true, "选择一名其他角色交给你一张手牌并获得技能〖执笏〗", (card, player, target) => {
									if (player == target) {
										return false;
									}
									return target.countCards("h") > 0;
								})
								.set("ai", target => {
									return get.attitude(get.player(), target) * target.countCards("h");
								})
								.forResult();
							if (result?.bool) {
								const target = result.targets[0];
								player.line(target);
								const result2 = await target.chooseToGive(player, "h", true).forResult();
								if (result2?.bool) {
									player.addTempSkill("yujue_clear", { player: "phaseBeginStart" });
									const skill = `yujue_${player.playerid}`;
									game.broadcastAll(lib.skill.yujue.initSkill, skill);
									target.storage[skill] = player;
									target.addSkill(skill);
									await target.addAdditionalSkills(skill, "zhihu");
								}
							}
						}
					},
				};
			},
		},
		ai: {
			order: 1,
			result: {
				player(player) {
					if (player.countEnabledSlot() == 1 && player.maxHp <= 3 && player.hasSkill("tuxing")) {
						return 0;
					}
					if (
						game.hasPlayer(function (target) {
							if (player == target) {
								return false;
							}
							var hs = target.countCards("h");
							return hs > 2 && get.attitude(player, target) > 0;
						})
					) {
						return 1;
					}
					return 0;
				},
			},
		},
		subSkill: {
			backup: {},
			clear: {
				charlotte: true,
				onremove(player) {
					game.countPlayer(current => {
						current.removeSkill(`yujue_${player.playerid}`);
					});
				},
			},
		},
	},
	zhihu: {
		usable: 2,
		trigger: { source: "damageSource" },
		forced: true,
		filter(event, player) {
			return player != event.player;
		},
		async content(event, trigger, player) {
			await player.draw(2);
		},
	},
	tuxing: {
		audio: 2,
		trigger: { player: "disableEquipEnd" },
		forced: true,
		async content(event, trigger, player) {
			const num = trigger.slots.length;
			await player.gainMaxHp(num);
			await player.recover(num);
			if (!player.hasEnabledSlot()) {
				await player.loseMaxHp(4);
				player.addSkill(event.name + "_effect");
				player.addMark(event.name + "_effect", 1, false);
			}
		},
		ai: { combo: "yujue" },
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				audio: "tuxing",
				trigger: { source: "damageBegin1" },
				forced: true,
				async content(event, trigger, player) {
					trigger.num += player.countMark(event.name);
				},
				intro: { content: "造成伤害时，此伤害+#" },
			},
		},
	},
};

export const translate = {
	liuhong: "刘宏",
	yujue: "鬻爵",
	yujue_info: `出牌阶段限一次，你可以废除一个装备栏，然后令一名有手牌的其他角色交给你一张手牌。其获得${get.poptip("zhihu")}直到你的下回合开始。`,
	zhihu: "执笏",
	zhihu_info: "锁定技，每回合限两次，当你对其他角色造成伤害后，你摸两张牌。",
	tuxing: "图兴",
	tuxing_info: "锁定技，当你废除一个装备栏时，你加1点体力上限并回复1点体力。然后若你所有的装备栏均已被废除，则你减4点体力上限，且本局游戏内造成的伤害+1。",
	"#yujue1": "国库空虚，鬻爵可解。",
	"#yujue2": "卖官鬻爵，酣歌畅饮。",
	"#tuxing1": "国之兴亡，休戚相关。",
	"#tuxing2": "兴业安民，宏图可绘。",
	"#liuhong:die": "权利的滋味，让人沉沦……",
};

export const characterTitle = {
	liuhong: "汉灵帝",
};

export const characterIntro = {
	liuhong: "汉灵帝刘宏（157年，一作156年－189年5月13日），生于冀州河间国（今河北深州）。东汉第十二位皇帝（168年－189年在位），汉章帝刘炟的玄孙。刘宏早年世袭解渎亭侯。永康元年（167年）十二月，汉桓帝刘志逝世，刘宏被外戚窦氏挑选为皇位继承人，于建宁元年（168年）正月即位。刘宏在位的大部分时期，施行党锢及宦官政治。他又设置西园，巧立名目搜刮钱财，甚至卖官鬻爵以用于自己享乐。在位晚期，爆发了黄巾起义，而凉州等地也陷入持续动乱之中。中平六年（189年），刘宏去世，谥号孝灵皇帝，葬于文陵。刘宏喜好辞赋，作有《皇羲篇》、《追德赋》、《令仪颂》、《招商歌》等。",
};

export const rank = "bp";

export const rarity = "epic";
