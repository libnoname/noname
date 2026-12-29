import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_zhonghui: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["mbsizi", "mbxiezhi", "mbyunan", "mbkechang"],
		isZhugong: true,
		clans: ["颍川钟氏"],
		doubleGroup: ["wei", "qun"],
	},
};

export const skill = {
	//势钟会
	mbsizi: {
		audio: 7,
		logAudio(event) {
			if (typeof event == "number") {
				return `mbsizi${event}.mp3`;
			}
			return 2;
		},
		enable: "phaseUse",
		usable: 1,
		beginMarkCount: 4,
		chargeSkill: 4,
		init(player, skill) {
			const num = lib.skill[skill].beginMarkCount;
			player.addCharge(num, false);
		},
		filter(event, player) {
			return player.countCharge() > 0;
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog(get.prompt2("mbsizi"), "hidden");
			},
			chooseControl(event, player) {
				const choices = Array.from(Array(player.countCharge())).map((v, i) => i + 1);
				return [...choices, "cancel2"];
			},
			check(event, player) {
				return get.rand(1, player.countCharge());
			},
			backup(result, player) {
				return {
					audio: "mbsizi",
					logAudio: () => 2,
					control: result.control,
					async content(event, trigger, player) {
						const { control: num } = get.info(event.name),
							skill = "mbsizi_effect";
						player.removeCharge(num);
						player.addTempSkill(skill, { player: "phaseBegin" });
						player.addMark(skill, num, false);
						if (num > player.getHp()) {
							player.addTempSkill("mbsizi_extra", { player: "phaseBegin" });
						}
					},
				};
			},
			prompt(result, player) {
				let prompt = `直到你的回合开始，接下来${get.cnNumber(result.control)}个回合：`;
				let list = ["所有角色使用【杀】造成的伤害+1", "每个回合结束时，本回合内使用过【杀】的角色失去1点体力，你摸两张牌", "每个回合结束时，若本回合未有角色使用过【杀】，你与当前回合角色各失去1点体力"];
				if (result.control <= player.hp) {
					list = list.slice(0, 2);
				}
				return `###${prompt}###${list.join("<br>")}`;
			},
		},
		subSkill: {
			backup: {},
			extra: {
				charlotte: true,
			},
			effect: {
				charlotte: true,
				onremove(player, skill) {
					player.clearMark(skill, false);
					player.removeSkill("mbsizi_extra");
				},
				intro: {
					content(storage, player) {
						if (!storage) {
							return "已无效果";
						}
						let list = ["所有角色使用【杀】造成的伤害+1", "每个回合结束时，你摸两张牌且本回合内使用过【杀】的角色失去1点体力", "每个回合结束时，若本回合未有角色使用过【杀】，当前回合角色失去1点体力"];
						if (!player.hasSkill("mbsizi_extra")) {
							list = list.slice(0, 2);
						}
						return `剩余可用${storage || "0"}个回合<br>${list.map(i => `<li>${i}`).join("<br>")}`;
					},
				},
				trigger: {
					global: ["phaseEnd", "damageBegin1"],
				},
				filter(event, player) {
					if (!player.countMark("mbsizi_effect")) {
						return false;
					}
					return event.name == "phase" || (event.card?.name == "sha" && event.notLink());
				},
				async cost(event, trigger, player) {
					if (trigger.name == "phase") {
						player.removeMark(event.skill, 1, false);
						event.result = {
							bool: true,
							skill_popup: false,
						};
					} else {
						player.logSkill("mbsizi", null, null, null, [3]);
						trigger.num++;
					}
				},
				async content(event, trigger, player) {
					const targets = game.filterPlayer2(
						current => {
							return current.hasHistory("useCard", evt => evt.card?.name == "sha");
						},
						undefined,
						true
					);
					const func = async target => {
						if (!target?.isIn()) {
							return;
						}
						await target.loseHp();
					};
					player.logSkill("mbsizi", null, null, null, [get.rand(4, 5)]);
					await player.draw(2);
					if (targets.length) {
						await game.doAsyncInOrder(targets, func);
					}
					if (player.hasSkill("mbsizi_extra") && !targets?.length) {
						player.logSkill("mbsizi", null, null, null, [get.rand(6, 7)]);
						await game.doAsyncInOrder([_status.currentPhase], func);
					}
				},
			},
		},
		ai: {
			order: 10,
			result: {
				player: 1,
			},
		},
	},
	mbxiezhi: {
		audio: 2,
		trigger: { player: "changeHpAfter" },
		filter(event, player) {
			return event.changedHp != 0;
		},
		forced: true,
		async content(event, trigger, player) {
			const max = Math.max(player.countCharge(true), 0);
			const num = Math.min(Math.abs(trigger.changedHp), max);
			if (num > 0) {
				player.addCharge(num);
			}
			const num2 = Math.abs(trigger.changedHp) - num;
			if (num2 > 0) {
				const buff = `${event.name}_effect`;
				player.addSkill(buff);
				player.addMark(buff, 1, false);
				game.log(player, "的手牌上限和出杀次数", "#y+1");
				await game.delayx();
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				intro: { content: "手牌上限和出杀次数+#" },
				mod: {
					maxHandcard(player, num) {
						return num + player.countMark("mbxiezhi_effect");
					},
					cardUsable(card, player, num) {
						if (card.name == "sha") {
							return num + player.countMark("mbxiezhi_effect");
						}
					},
				},
			},
		},
	},
	mbyunan: {
		audio: 4,
		trigger: {
			source: "dying",
		},
		juexingji: true,
		initGroup: "wei",
		forced: true,
		skillAnimation: true,
		animationColor: "purple",
		filter(event, player) {
			return game.getRoundHistory("everything", evt => evt.name == "die").length > 0;
		},
		async content(event, trigger, player) {
			await player.changeGroup("qun");
			player.awakenSkill(event.name);
			const skill = "mbkechang";
			if (!player.hasSkill(skill, null, null, false)) {
				await player.addSkills(skill);
			} else {
				player.setStorage(skill, true);
				player.popup(skill, "purple");
				game.log(player, "升级了技能", `#g【${get.translation(skill)}】`);
				await game.delayx();
			}
		},
		derivation: ["mbkechang"],
	},
	mbkechang: {
		audio: 2,
		onremove: true,
		zhuSkill: true,
		forced: true,
		trigger: {
			player: "useCard1",
		},
		filter(event, player) {
			if (event.card.name != "sha") {
				return false;
			}
			return player.getStorage("mbkechang", false) === true;
		},
		async content(event, trigger, player) {
			trigger.directHit.addArray(game.players);
		},
		ai: {
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				return player.getStorage("mbkechang", false) && arg?.card?.name == "sha";
			},
		},
		derivation: ["mbkechang_rewrite"],
		global: "mbkechang_global",
		subSkill: {
			rewrite: {
				nopop: true,
			},
			global: {
				charlotte: true,
				mod: {
					targetInRange(card, player) {
						if (player.group != "qun" || card.name != "sha") {
							return;
						}
						if (game.hasPlayer(current => current.hasSkill("mbkechang"))) {
							return true;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	sp_zhonghui: "势钟会",
	sp_zhonghui_prefix: "势",
	mbsizi: "肆恣",
	mbsizi_info: `蓄力技（4/4），出牌阶段限一次，你可消耗任意蓄力值，令从此回合开始的等量个回合，执行以下效果，直到你的下回合开始：1.所有角色使用【杀】造成的伤害+1；2.每个回合结束时，你摸两张牌且本回合内使用过【杀】的角色失去1点体力。若你消耗的蓄力值大于你的体力值，执行一个额外效果：每个回合结束时，若本回合未有角色使用过【杀】，当前回合角色失去1点体力。`,
	mbxiezhi: "挟志",
	mbxiezhi_info: "锁定技，当你的体力值变化后，你获得X点蓄力值（X为本次变化的值）。若你有因此未获得的蓄力值，你的手牌上限与使用【杀】的次数永久+1。",
	mbyunan: "迂难",
	mbyunan_info: `觉醒技，你的登场势力为魏。当你令一名角色进入濒死状态时，若本轮已有角色死亡，你将势力变更为群，然后获得${get.poptip("mbkechang")}，若已有则改为升级${get.poptip({
		id: "yunan_kechang",
		name: "〖克昌〗",
		type: "character",
		info: "主公技，锁定技，群势力角色使用【杀】无距离限制；你使用的【杀】不可被响应。",
	})}。`,
	mbkechang: "克昌",
	mbkechang_info: "主公技，锁定技，群势力角色使用【杀】无距离限制。",
	mbkechang_rewrite: "克昌·二级",
	"#mbsizi1": "昔韩信暗度陈仓，乃定三秦之地。",
	"#mbsizi2": "今吾大军十万，岂惧蜀道之险？",
	"#mbsizi3": "德彰功显，取之何愧？",
	"#mbsizi4": "晋公既疑我，吾等亦当早决。",
	"#mbsizi5": "忍辱负重，只为今朝问鼎。",
	"#mbsizi6": "公无忧天下，故以康为虑耳。",
	"#mbsizi7": "公命同乘，何以弃我而去？",
	"#mbxiezhi1": "西蜀沃野千里，何故思归魏阙？",
	"#mbxiezhi2": "成则天下之主，败亦西蜀刘备。",
	"#mbyunan1": "纵有子房之谋，亦难逃谗言中伤。",
	"#mbyunan2": "此生如履薄冰，一朝蹙则万劫不复。",
	"#mbyunan3": "司马氏心狠手毒，不可同甘，只可共苦。",
	"#mbyunan4": "而今功高震主，岂可坐待其祸？",
	"#mbkechang1": "假使天命在魏，何使司马专权？",
	"#mbkechang2": "晋公皆赖我计，何不可谋而自立？",
	"#sp_zhonghui:die": "此谋虽败，亦远胜屈膝他人！",
};

export const dynamicTranslate = {
	mbkechang(player, skill) {
		if (player.getStorage(skill, false)) {
			return lib.translate[`${skill}_rewrite_info`];
		}
		return lib.translate[`${skill}_info`];
	},
};

export const characterTitle = {
	//pot_chenjiao: "",
	//pot_zanghong: "",
	sp_zhonghui: "荡蜚缴志",
};

export const rank = "am";

export const rarity = "rare";
