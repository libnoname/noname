import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_chendong: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["twyilie", "twfenming"],
		names: "陈|武-董|袭",
		dieAudios: ["chendong"],
	},
};

export const skill = {
	//陈武董袭
	twyilie: {
		audio: "duanxie",
		trigger: { player: "phaseUseBegin" },
		async cost(event, trigger, player) {
			const result = await player
				.chooseControl({
					controls: ["选项一", "选项二", "背水！", "cancel2"],
					prompt: get.prompt(event.skill),
					choiceList: ["本阶段内使用【杀】的次数上限+1", "本回合内使用【杀】指定处于连环状态的目标后，或使用【杀】被【闪】抵消时，摸一张牌", "背水！失去1点体力并依次执行上述所有选项"],
					ai: () => {
						if (player.countCards("hs", card => get.name(card) === "sha" && player.hasValueTarget(card)) > player.getCardUsable({ name: "sha" })) {
							return player.hp > 2 ? 2 : 0;
						}
						return 1;
					},
				})
				.forResult();
			event.result = {
				bool: result.control !== "cancel2",
				cost_data: { control: result.control, index: result.index },
			};
		},
		async content(event, trigger, player) {
			const {
				cost_data: { control, index },
			} = event;
			game.log(player, "选择了", "#g【毅烈】", "的", `#y${control}`);
			if (index % 2 === 0) {
				player.addTempSkill("twyilie_add", "phaseUseEnd");
			}
			if (index > 0) {
				player.addTempSkill("twyilie_miss");
			}
			if (index === 2) {
				player.loseHp();
			}
		},
		subSkill: {
			add: {
				charlotte: true,
				mod: {
					cardUsable(card, player, num) {
						if (card.name === "sha") {
							return num + 1;
						}
					},
				},
				mark: true,
				intro: { content: "本阶段使用【杀】的次数上限+1" },
			},
			miss: {
				charlotte: true,
				audio: "duanxie",
				trigger: { player: ["useCardToTargeted", "shaMiss"] },
				filter(event, player, name) {
					if (name === "useCardToTargeted") {
						return event.card.name === "sha" && event.target.isLinked();
					}
					return true;
				},
				forced: true,
				async content(event, trigger, player) {
					player.draw();
				},
			},
		},
	},
	twfenming: {
		audio: "fenming",
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer(target => target !== player && (target.hasCards("he") || !target.isLinked()));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget: (card, player, target) => target !== player && (target.hasCards("he") || !target.isLinked()),
					ai: target => get.damageEffect(target, player, player),
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const [target] = event.targets;
			const list = [];
			const choiceList = [`令${get.translation(target)}弃置一张牌`, `令${get.translation(target)}横置`, `背水！横置并依次令${get.translation(target)}执行上述所有选项`];
			const canDiscard = target.hasCards("he");
			const canLink = !target.isLinked();
			if (canDiscard) {
				list.push("选项一");
			} else {
				choiceList[0] = `<span style="opacity:0.5">${choiceList[0]}</span>`;
			}
			if (canLink) {
				list.push("选项二");
			} else {
				choiceList[1] = `<span style="opacity:0.5">${choiceList[1]}</span>`;
			}
			if (canDiscard && canLink && !player.isLinked()) {
				list.push("背水！");
			} else {
				choiceList[2] = `<span style="opacity:0.5">${choiceList[2]}</span>`;
			}
			let control = list[0];
			if (list.length !== 1) {
				const controlResult = await player
					.chooseControl({
						controls: list,
						choiceList,
						prompt: "奋命：请选择一项",
						ai: () => {
							const controls = _status.event.controls;
							if (controls.includes("背水！")) {
								return "背水！";
							}
							if (controls.includes("选项一")) {
								return "选项一";
							}
							return "选项二";
						},
					})
					.forResult();
				control = controlResult.control;
			}
			game.log(player, "选择了", `#y${control}`);
			if (control !== "选项二") {
				await target.chooseToDiscard({
					position: "he",
					forced: true,
				});
			}
			if (control !== "选项一" && !target.isLinked()) {
				await target.link(true);
			}
			if (control === "背水！" && !player.isLinked()) {
				await player.link(true);
			}
		},
	},
};

export const translate = {
	twyilie: "毅烈",
	twyilie_info: `出牌阶段开始时，你可以选择一项：1.本阶段内使用【杀】的次数上限+1；2.本回合内使用【杀】指定处于连环状态的目标后，或使用【杀】被【闪】抵消时，摸一张牌；3.${get.poptip("rule_beishui")}：失去1点体力。`,
	tw_chendong: "TW陈武董袭",
	tw_chendong_prefix: "TW",
	twfenming: "奋命",
	twfenming_info: `准备阶段，你可以选择一名其他角色并选择一项：1.令其弃置一张牌；2.令其横置；3.${get.poptip("rule_beishui")}：你横置。`,
	"#tw_chendong:die": "杀身为主，死而无憾……",
};

export const characterTitle = {
	tw_chendong: "浴血鏖战",
};

export const rank = "bp";

export const rarity = "rare";
