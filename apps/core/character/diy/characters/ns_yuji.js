import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_yuji: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["nsyaowang", "nshuanhuo"],
	},
};

export const skill = {
	nshuanhuo: {
		trigger: { player: ["loseHpAfter", "damageAfter"] },
		filter(event, player) {
			if (
				game.countPlayer(function (current) {
					return current != player && !current.isUnseen(2);
				}) < 2
			) {
				return false;
			}
			if (event.name == "damage") {
				return event.num > 1;
			}
			return true;
		},
		direct: true,
		skillAnimation: true,
		animationColor: "thunder",
		async content(event, trigger, player) {
			let result;

			// step 0
			result = await player
				.chooseTarget(2, get.prompt2("nshuanhuo"), function (card, p, target) {
					return target != player && !target.isUnseen(2);
				})
				.set("ai", function (target) {
					const att = get.attitude(player, target);
					if (ui.selected.targets.length) {
						if (att < 0) {
							return get.rank(target, true) - get.rank(ui.selected.targets[0], true);
						}
					} else {
						if (att >= 0) {
							return 1 / (1 + get.rank(target, true));
						}
					}
					return 0;
				})
				.forResult();

			// step 1
			if (result.bool) {
				player.logSkill("nshuanhuo", result.targets);
			} else {
				event.finish();
				return;
			}

			// step 2
			const name1 = result.targets[0].name;
			const name2 = result.targets[1].name;
			result.targets[0].reinit(name1, name2, false);
			result.targets[1].reinit(name2, name1, false);
		},
	},
	nsyaowang: {
		trigger: { player: "phaseBegin" },
		filter(event, player) {
			return game.hasPlayer(
				current =>
					player != current &&
					current.getSkills(null, false, false).filter(skill => {
						const info = get.info(skill);
						return info && !info.charlotte;
					}).length
			);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return (
						player != target &&
						target.getSkills(null, false, false).filter(skill => {
							const info = get.info(skill);
							return info && !info.charlotte;
						}).length
					);
				})
				.set("ai", target => {
					if (get.attitude(get.player(), target) > 0) {
						return Math.random();
					}
					return 0;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			const skills = target.getSkills(null, false, false).filter(skill => {
				const info = get.info(skill);
				return info && !info.charlotte;
			});
			if (!skills.length) {
				return;
			}
			const list = skills.map(skill => [
				skill,
				'<div class="popup text" style="width:calc(100% - 10px);display:inline-block"><div class="skill">' +
					(() => {
						let str = get.translation(skill);
						if (!lib.skill[skill]?.nobracket) {
							str = "【" + str + "】";
						}
						return str;
					})() +
					"</div><div>" +
					lib.translate[skill + "_info"] +
					"</div></div>",
			]);
			const { links } = await player
				.chooseButton(["选择获得一个技能", [list, "textbutton"]])
				.set("displayIndex", false)
				.set("ai", button => {
					const player = get.player();
					let info = get.info(button.link);
					if (info?.ai?.neg || info?.ai?.halfneg) {
						return 0;
					}
					return get.skillRank(button.link, "inout");
				})
				.forResult();
			if (!links?.length) {
				return;
			}
			await player.addTempSkills(links[0]);
			const names = game.players.concat(game.dead).reduce((list, i) => list.addArray(get.nameList(i)), []);
			const skillList = get.gainableSkills((info, skill, name) => !names.includes(name));
			if (!skillList.length) {
				return;
			}
			const skill = skillList.randomGet();
			await target.addTempSkills(skill, { player: "phaseAfter" });
		},
	},
};

export const translate = {
	ns_yuji: "于吉",
	nsyaowang: "妖妄",
	nsyaowang_info: "回合开始时，你可以选择一名其他角色然后获得其一个技能直到回合结束，然后该角色随机获得一项未上场武将的一个技能直到其回合结束。",
	nshuanhuo: "幻惑",
	nshuanhuo_info: "每当你失去1点体力或受到一次大于2的伤害时，你可以交换除你之外的两名角色的武将牌（体力及体力上限不变）。",
};

export const characterTitle = {
	ns_yuji: "#g蔚屿凉音",
};

export const rank = "bm";

export const rarity = "rare";
