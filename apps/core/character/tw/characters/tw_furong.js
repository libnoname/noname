import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_furong: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["twxuewei", "twliechi"],
		dieAudios: ["furong"],
	},
};

export const skill = {
	//傅肜
	twxuewei: {
		audio: "xuewei",
		trigger: { global: "phaseUseBegin" },
		filter(event, player) {
			return event.player !== player && game.players.length > 2 && !player.hasSkill("twxuewei_round");
		},
		direct: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget: (card, player, target) => target !== player && target !== _status.event.getTrigger().player,
					ai: target => {
						if (get.attitude(player, _status.event.getTrigger().player) >= 0) {
							return 0;
						}
						return get.attitude(player, target);
					},
				})
				.forResult();
			if (!result.bool || !result.targets?.length) {
				return;
			}
			const target = result.targets[0];
			event.target = target;
			player.logSkill("twxuewei", trigger.player, false);
			player.addTempSkill("twxuewei_round", "roundStart");
			player.line2([trigger.player, target]);
			const result2 = await trigger.player
				.chooseControl({
					controls: ["选项一", "选项二"],
					choiceList: [`本回合不能对${get.translation(target)}使用【杀】且手牌上限-2`, `令${get.translation(player)}视为对你使用一张【决斗】`],
					ai: (event, ctrlPlayer) => {
						const source = event.getParent().player;
						if (get.effect(ctrlPlayer, { name: "juedou" }, source, ctrlPlayer) > 0) {
							return 1;
						}
						if (ctrlPlayer.hp - ctrlPlayer.countCards("h") > 2 || ctrlPlayer.hp <= 2) {
							return 0;
						}
						return 1;
					},
				})
				.forResult();
			game.log(trigger.player, "选择了", "#g【血卫】", "的", `#y${result2.control}`);
			if (result2.control === "选项一") {
				trigger.player.markAuto("twxuewei_block", [target]);
				trigger.player.addTempSkill("twxuewei_block");
			} else {
				await player.useCard({
					card: { name: "juedou", isCard: true },
					targets: [trigger.player],
					addCount: false,
				});
			}
		},
		subSkill: {
			round: { charlotte: true },
			block: {
				charlotte: true,
				onremove: true,
				locked: true,
				mark: true,
				marktext: "卫",
				intro: {
					content(storage, player) {
						if (!storage || !storage.length) {
							return;
						}
						return `不能对${get.translation(storage)}使用【杀】；手牌上限-${2 * storage.length}`;
					},
				},
				mod: {
					maxHandcard(player, num) {
						return num - 2 * player.getStorage("twxuewei_block").length;
					},
					playerEnabled(card, player, target) {
						if (card.name === "sha" && player.getStorage("twxuewei_block").includes(target)) {
							return false;
						}
					},
				},
			},
		},
	},
	twliechi: {
		audio: "liechi",
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return event.source && event.source.hp >= player.hp && (event.source.countCards("h") > player.countCards("h") || event.source.hasCards("he"));
		},
		async cost(event, trigger, player) {
			const source = trigger.source;
			const num = source.countCards("h") - player.countCards("h");
			const list = [];
			const choiceList = [`令${get.translation(source)}弃置${get.cnNumber(num)}张手牌`, `弃置${get.translation(source)}一张牌`, "背水！弃置一张装备牌，然后依次执行以上所有选项"];
			if (source.countCards("h") > player.countCards("h")) {
				list.push("选项一");
			} else {
				choiceList[0] = `<span style="opacity:0.5">${choiceList[0]}</span>`;
			}
			if (source.hasCards("he")) {
				list.push("选项二");
			} else {
				choiceList[1] = `<span style="opacity:0.5">${choiceList[1]}</span>`;
			}
			if (source.countCards("h") > player.countCards("h") && source.hasCards("he") && player.hasCards("he", { type: "equip" }) && game.getGlobalHistory("changeHp", evt => evt.player === player && evt.getParent()._dyinged).length) {
				list.push("背水！");
			} else {
				choiceList[2] = `<span style="opacity:0.5">${choiceList[2]}（未进入过濒死状态）</span>`;
			}
			let choice;
			if (get.attitude(player, source) > 0) {
				choice = "cancel2";
			} else if (list.includes("背水！")) {
				choice = "背水！";
			} else if (num > 1) {
				choice = "选项一";
			} else {
				choice = "选项二";
			}
			const result = await player
				.chooseControl({
					controls: [...list, "cancel2"],
					prompt: get.prompt(event.skill, source),
					choiceList,
					ai: () => choice,
				})
				.forResult();
			event.result = {
				bool: result.control !== "cancel2",
				targets: [source],
				cost_data: { num, control: result.control },
			};
		},
		async content(event, trigger, player) {
			const source = trigger.source;
			const { num, control } = event.cost_data;
			game.log(player, "选择了", "#g【烈斥】", "的", `#y${control}`);
			if (control !== "选项二") {
				await source.chooseToDiscard({
					position: "h",
					selectCard: num,
					forced: true,
					allowChooseAll: true,
				});
			}
			if (control !== "选项一") {
				await player.discardPlayerCard({
					target: source,
					position: "he",
					forced: true,
				});
			}
			if (control === "背水！") {
				await player.chooseToDiscard({
					position: "he",
					filterCard: { type: "equip" },
					forced: true,
				});
			}
		},
	},
};

export const translate = {
	tw_furong: "TW傅肜",
	tw_furong_prefix: "TW",
	twxuewei: "血卫",
	twxuewei_info: "每轮限一次。一名其他角色A的出牌阶段开始时，你可以选择另一名其他角色B，然后你令A选择一项：1.本回合不能对B使用【杀】且手牌上限-2；2.你视为对A使用一张【决斗】。",
	twliechi: "烈斥",
	twliechi_info: `当你受到伤害后，若伤害来源的体力值不小于你，你可以选择一项：1.令其将手牌数弃置至与你的手牌数相同；2.弃置其一张牌；3.若你本回合进入过濒死状态，可${get.poptip("rule_beishui")}：弃置一张装备牌。`,
};

export const characterTitle = {
	tw_furong: "仌忠不二",
};

export const rank = "d";

export const rarity = "junk";
