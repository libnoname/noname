import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_zhouyu: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["mbshouyue", "mbdieyin"],
	},
};

export const skill = {
	//乐周瑜
	mbshouyue: {
		audio: 2,
		trigger: { player: ["phaseDrawBegin", "changeHpAfter"] },
		filter(event, player) {
			return event.name != "changeHp" || event.changedHp < 0;
		},
		async cost(event, trigger, player) {
			const next = player.chooseButtonTarget({
				createDialog: [
					get.prompt(event.skill),
					[
						[
							["draw", `摸一张牌，令一名角色获得${get.poptip("qinyin")}（已有则改为摸一张牌）`],
							["reset", "令一名角色复原武将牌"],
						],
						"textbutton",
					],
				],
				filterTarget: true,
				ai1(button) {
					const player = get.player();
					if (button.link == "draw") {
						return 2;
					}
					if (
						game.hasPlayer(current => {
							return get.attitude(player, current) > 0 && current.isTurnedOver();
						})
					) {
						return 3;
					}
					return 1;
				},
				ai2(target) {
					const player = get.player();
					if (ui.selected.buttons[0]?.link == "draw") {
						let eff = get.effect(target, { name: "draw" }, player, player);
						if (!target.hasSkill("qinyin", null, null, false)) {
							eff *= 1.3;
						}
						return eff;
					}
					if (get.attitude(player, target) <= 0) {
						return 0;
					}
					if (target.isTurnedOver()) {
						return 2;
					}
					if (target.isLinked()) {
						return 1.5;
					}
					return 1;
				},
			});
			next.set(
				"targetprompt2",
				next.targetprompt2.concat([
					target => {
						if (!target.isIn() || ui.selected.buttons[0]?.link !== "draw") {
							return false;
						}
						if (target.hasSkill("qinyin", null, null, false)) {
							return "摸一张牌";
						}
						return "获得【琴音】";
					},
				])
			);
			const result = await next.forResult();
			if (result?.bool && result.links?.length) {
				event.result = {
					bool: true,
					targets: result.targets,
					cost_data: result.links[0],
				};
			}
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
				cost_data: link,
			} = event;
			if (link == "draw") {
				await player.draw();
				if (target.hasSkill("qinyin", null, null, false)) {
					await target.draw();
				} else {
					await target.addSkills("qinyin");
				}
			} else {
				await target.turnOver(false);
				await target.link(false);
			}
		},
		derivation: "qinyin",
	},
	mbdieyin: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return !player.isTurnedOver();
		},
		chooseButton: {
			dialog(event, player) {
				const list = lib.phaseName.map(name => ["", "", `lusu_${name}`]);
				return ui.create.dialog("叠音", [list, "vcard"], "hidden");
			},
			check(button) {
				if (button.link[2].slice(5) == "phaseDraw") {
					return 2;
				}
				return Math.random();
			},
			prompt(links, player) {
				return `翻面并于本阶段结束后执行一个${get.translation(links[0][2])}`;
			},
			backup(links, player) {
				return {
					audio: "mbdieyin",
					phase: links[0][2].slice(5),
					async content(event, trigger, player) {
						const { phase } = get.info(event.name);
						await player.turnOver(true);
						const evt = event.getParent("phase", true, true);
						if (evt?.name == "phase") {
							evt.phaseList.splice(evt.num + 1, 0, `${phase}|mbdieyin`);
						}
					},
				};
			},
		},
		ai: {
			order: 1,
			result: {
				player(player) {
					if (player.hasSkill("mbshouyue")) {
						return 1;
					}
					return 0;
				},
			},
		},
		subSkill: {
			backup: {},
		},
	},
};

export const translate = {
	mb_zhouyu: "手杀乐周瑜",
	mb_zhouyu_prefix: "手杀乐",
	mbshouyue: "授乐",
	mbshouyue_info: `摸牌阶段开始时，或你的体力值减少后，你可选择一项：1.摸一张牌，令一名角色获得${get.poptip("qinyin")}（已有则改为摸一张牌）；2.令一名角色复原武将牌。`,
	mbdieyin: "叠音",
	mbdieyin_info: "出牌阶段限一次，你可将武将牌翻至背面，于此阶段结束后执行一个指定的额外阶段。",
	"#mbshouyue1": " 身无哀乐，乐无雅俗，但记己心而已。",
	"#mbshouyue2": " 听之忘忧，习之养性，诚为修身之宝。",
	"#mbdieyin1": " 琴音之变，在技，更在心。",
	"#mbdieyin2": " 弦振如雷奔，韵转若涡旋。",
	"#mb_zhouyu:die": " 伯牙碎琴酬知己，非止绝响更绝情。",
	"#qinyin_mb_zhouyu1": " 散音沉沉，若松根盘壑。",
	"#qinyin_mb_zhouyu2": " 泛音粼粼，如江水流渚。",
};

export const characterTitle = {
	mb_zhouyu: "琴音同鸣",
};

export const rank = "am";

export const rarity = "epic";
