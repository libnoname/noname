import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	cuizhi: {
		sex: "female",
		group: "shu",
		hp: 4,
		skills: ["dcranlv", "dcjuexun"],
		names: "崔|null",
	},
};

export const skill = {
	//崔芷
	dcranlv: {
		audio: 2,
		init(player, skill) {
			player.setStorage(skill, [true, true, true], true);
		},
		trigger: { global: "damageEnd" },
		filter(event, player) {
			if (!player.getStorage("dcranlv")?.length) {
				return false;
			}
			let num = 0;
			for (const i of player.getStorage("dcranlv")) {
				if (i) {
					num++;
				}
			}
			return !event.hasNature("linked") && num > 0;
		},
		async cost(event, trigger, player) {
			const choiceList = ["横置或重置至多四名角色", "摸三张牌", "弃置一名角色两张牌"];
			const controls = [];
			for (const i of [0, 1, 2]) {
				if (player.getStorage("dcranlv")[i]) {
					controls.push(`选项${["一", "二", "三"][i]}`);
				} else {
					choiceList[i] = `<span style="text-decoration: line-through;">${choiceList[i]}</span>`;
				}
			}
			if (!game.hasPlayer(current => current.hasDiscardableCards(player, "he"))) {
				controls.remove("选项三");
				choiceList[2] = `<span style="text-decoration: line-through;">${choiceList[2]}</span>`;
			}
			if (!controls.length) return;
			controls.push("cancel2");
			const result = await player
				.chooseControl({
					prompt: "燃缕：是否选择一项执行？",
					choiceList: choiceList,
					controls: controls,
					ai: () => {
						const player = get.player();
						const controls = get.event().controls;
						if (controls.includes("选项二")) {
							return "选项二";
						}
						if (
							controls.includes("选项三") &&
							game.hasPlayer(current => {
								return get.effect(current, { name: "guohe_copy2" }, player, player) && current.hasDiscardableCards(player, "he");
							})
						) {
							return "选项三";
						}
						return "选项一";
					},
				})
				.set("controls", controls)
				.forResult();
			if (typeof result?.control == "string" && result.control != "cancel2") {
				event.result = {
					bool: true,
					cost_data: {
						control: result.control,
					},
				};
			}
		},
		async content(event, trigger, player) {
			const control = event.cost_data.control;
			const index = ["一", "二", "三"].indexOf(control[2]);
			player.storage["dcranlv"][index] = false;
			if (index === 0) {
				const result = await player
					.chooseTarget({
						prompt: "选择横置或重置至多四名角色",
						forced: true,
						selectTarget: [1, 4],
						ai(target) {
							const player = get.player();
							if (player === target) {
								if (player.hasSkill("dcjuexun")) {
									return player.isLinked() ? 1 : 5;
								}
								return player.isLinked() ? 2 : 0;
							}
							if (get.attitude(player, target)) {
								return target.isLinked() ? 3 : 0;
							}
							return target.isLinked() ? 0 : 4;
						},
					})
					.forResult();
				if (result?.bool && result.targets?.length) {
					const targets = result.targets.sortBySeat();
					player.line(targets);
					for (const i of targets) {
						await i.link();
					}
				}
			} else if (index === 1) {
				await player.draw(3);
			} else {
				if (!game.hasPlayer(current => current.hasDiscardableCards(player, "he"))) {
					return;
				}
				const result = await player
					.chooseTarget({
						prompt: "选择一名角色并弃置其两张牌",
						forced: true,
						filterTarget(card, player, target) {
							return target.hasDiscardableCards(player, "he");
						},
						ai: target => {
							const player = get.player();
							return get.effect(target, { name: "guohe_copy2" }, player, player);
						},
					})
					.forResult();
				if (result?.bool && result.targets?.length) {
					const target = result.targets[0];
					await player.discardPlayerCard({ target, forced: true, position: "he", selectButton: Math.min(2, target.countCards("he")) });
				}
			}
		},
	},
	dcjuexun: {
		audio: 2,
		usable: 1,
		trigger: {
			player: "loseAfter",
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		filter(event, player) {
			return event.getl?.(player)?.hs?.length > 0 && !player.isMaxHandcard();
		},
		async content(event, trigger, player) {
			if (player.hasSkill("dcranlv") && player.storage["dcranlv"]?.length) {
				player.setStorage("dcranlv", [true, true, true], true);
				game.log(player, `重置了〖${get.translation(event.name)}〗`);
			}
			const result = await player
				.chooseBool({
					prompt: "绝殉：是否对自己造成1点火焰伤害？",
					ai() {
						const player = get.player();
						return player.hp > 2 && game.hasPlayer(current => current.isLinked() && get.attitude(player, current) < 0) && player.isLinked();
					},
				})
				.forResult();
			if (result?.bool) {
				await player.damage("fire");
				if (!player.isMaxHp()) {
					const targets = game.filterPlayer(current => current !== player && current.isLinked());
					player.line(targets);
					player.addSkill("dcjuexun_die");
					targets.forEach(i => {
						i.addSkill("dcjuexun_eff");
						i.addMark("dcjuexun_eff", 1, false);
					});
				}
			}
		},
		subSkill: {
			//十周年结算   死亡后清除加伤效果
			die: {
				silent: true,
				popup: false,
				charlotte: true,
				firstDo: true,
				forceDie: true,
				trigger: { player: "dieEnd" },
				async content(event, trigger, player) {
					game.countPlayer(current => current.removeSkill("dcjuexun_eff"));
				},
			},
			eff: {
				forced: true,
				charlotte: true,
				popup: false,
				onremove: true,
				trigger: { player: "damageBegin3" },
				filter(event, player) {
					return event.hasNature() && player.hasMark("dcjuexun_eff");
				},
				async content(event, trigger, player) {
					trigger.num += player.countMark("dcjuexun_eff");
					player.removeSkill("dcjuexun_eff");
				},
				intro: { content: "下次受到的属性伤害+#" },
			},
		},
	},
};

export const translate = {
	cuizhi: "崔芷",
	dcranlv: "燃缕",
	dcranlv_info: "有角色受到非属性伤害后，你可选择一项执行后移除：1.横置或重置至多四名角色；2.摸三张牌；3.弃置一名角色两张牌。",
	dcjuexun: "绝殉",
	dcjuexun_info: `每回合限一次，你失去手牌后，若手牌数不为全场最多，你可重置${get.poptip("dcranlv")}，然后可对自己造成1点火焰伤害，若你的体力值不为全场最多，你令处于横置状态的其他角色下次受到属性伤害+1。`,
	"#dcranlv1": "蜡泪凝作赤心，蜀地之血未冷。",
	"#dcranlv2": "志士抱薪燃鼎，我何惜此身。",
	"#dcjuexun1": "妾请先死，王死未迟。",
	"#dcjuexun2": "王死父，妾死夫，我不怪君独赴黄泉。",
	"#cuizhi:die": "黄泉路远，妾先行一步。",
};

export const dynamicTranslate = {
	dcranlv(player, skill) {
		if (!player.storage[skill]?.length) {
			return lib.translate[skill + "_info"];
		}
		let list = ["横置或重置至多四名角色", "摸三张牌", "弃置一名角色两张牌"];
		for (let i in list) {
			if (player.storage[skill][i] === false) {
				list[i] = `<span style="text-decoration: line-through;">${list[i]}</span>`;
			}
		}
		return `有角色受到非属性伤害后，你可选择一项执行后移除：1.${list[0]}；2.${list[1]}；3.${list[2]}。`;
	},
};

export const characterTitle = {
	cuizhi: "烈烛烬明",
};

export const characterIntro = {
	cuizhi: "崔夫人（生卒年不详），三国时期蜀汉北地王刘谌的王妃，在蜀汉灭亡之际选择殉国。据史料记载，当得知后主刘禅欲降魏时，她以“王死父，妾死夫”的决绝态度自杀殉国，《三国演义》中与北地王刘谌及数子同死于昭烈庙。其事迹后被毛宗岗评为“足为汉朝生色”，位列“汉之才妇”。",
};

export const rank = "ap";

export const rarity = "legend";
