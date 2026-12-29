import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wenyuan: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["dckengqiang", "dckuichi", "dcshangjue"],
	},
};

export const skill = {
	//文鸳
	dckengqiang: {
		audio: 2,
		trigger: { player: "useCard" },
		filter(event, player) {
			const num = player.storage.dcshangjue ? 2 : 1;
			return player.getStorage("dckengqiang_used").length < num && get.is.damageCard(event.card);
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseButton([
					get.prompt(event.skill, trigger.player),
					[
						[
							["draw", "摸体力上限张牌"],
							["damage", `令${get.translation(trigger.card)}伤害+1${trigger.cards?.length ? `且于此牌造成伤害时获得${get.translation(trigger.cards)}` : ""}`],
						],
						"textbutton",
					],
				])
				.set("filterButton", button => {
					const player = get.player();
					return !player.getStorage("dckengqiang_used").includes(button.link);
				})
				.set("ai", button => {
					return get.event().value[button.link] || 0;
				})
				.set(
					"value",
					(function () {
						const draw = player.maxHp * get.effect(player, { name: "draw" }, player, player);
						let damage =
							trigger.targets.reduce((sum, target) => {
								return sum + get.damageEffect(target, player, player);
							}, 0) || 0;
						if (trigger.cards) {
							damage += trigger.cards.reduce((acc, card) => {
								return acc + get.value(card, player);
							}, 0);
						}
						return { damage, draw };
					})()
				)
				.forResult();
			event.result = {
				bool: result.bool,
				cost_data: result.links,
			};
		},
		async content(event, trigger, player) {
			const result = event.cost_data[0];
			player.addTempSkill("dckengqiang_used");
			player.markAuto("dckengqiang_used", result);
			if (result === "draw") {
				await player.draw(player.maxHp);
			} else {
				player.addTempSkill(`${event.name}_effect`);
				player.markAuto(`${event.name}_effect`, [trigger.card]);
			}
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
			effect: {
				charlotte: true,
				onremove: true,
				trigger: { source: "damageBegin1" },
				filter(event, player) {
					return event.card && player.getStorage("dckengqiang_effect").includes(event.card);
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					trigger.num++;
					const cards = (trigger.cards || []).filterInD("od");
					if (cards.length) {
						await player.gain(cards, "gain2");
					}
				},
			},
		},
	},
	dckuichi: {
		audio: 2,
		trigger: {
			player: "phaseEnd",
		},
		filter(event, player) {
			if (
				player
					.getHistory("gain", evt => {
						return evt.getParent().name === "draw" && evt.cards.length;
					})
					.reduce((sum, evt) => sum + evt.cards.length, 0) < player.maxHp
			) {
				return false;
			}
			if (
				player
					.getHistory("sourceDamage", evt => {
						return evt.num > 0;
					})
					.reduce((sum, evt) => sum + evt.num, 0) < player.maxHp
			) {
				return false;
			}
			return true;
		},
		forced: true,
		async content(event, trigger, player) {
			await player.loseHp();
		},
	},
	dcshangjue: {
		skillAnimation: true,
		animationColor: "fire",
		juexingji: true,
		audio: 2,
		derivation: "dckunli",
		trigger: { player: "dying" },
		forced: true,
		filter(event, player) {
			return player.hp < 1;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.storage[event.name] = true;
			await player.recoverTo(1);
			await player.gainMaxHp();
			await player.addSkills("dckunli");
		},
	},
	dckunli: {
		skillAnimation: true,
		animationColor: "fire",
		juexingji: true,
		audio: 2,
		trigger: { player: "dying" },
		forced: true,
		filter(event, player) {
			return player.hp < 2;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.recoverTo(2);
			await player.gainMaxHp();
			await player.removeSkills("dckuichi");
		},
	},
};

export const translate = {
	wenyuan: "文鸳",
	dckengqiang: "铿锵",
	dckengqiang_info: "每回合限一次，当你使用伤害牌时，你可以选择一项：1.摸体力上限张牌；2.令此牌伤害+1且于此牌造成伤害时获得此牌对应的所有实体牌。",
	dckuichi: "匮饬",
	dckuichi_info: "锁定技，回合结束时，若你本回合摸牌数和造成伤害值均不小于体力上限，你失去1点体力。",
	dcshangjue: "殇决",
	dcshangjue_info: `觉醒技，你进入濒死状态时，回复体力至1点，增加1点体力上限并获得${get.poptip("dckunli")}，然后修改${get.poptip("dckengqiang")}为“每回合每项各限一次”。`,
	dckunli: "困励",
	dckunli_info: `觉醒技，你进入濒死状态时，回复体力至2点，增加1点体力上限并失去${get.poptip("dckuichi")}。`,
	"#dckengqiang1": "女子着征袍，战意越关山。",
	"#dckengqiang2": "兴武效妇好，挥钺断苍穹！",
	"#dckuichi1": "久战沙场，遗伤无数。",
	"#dckuichi2": "人无完人，千虑亦有一失。",
	"#dckunli1": "回首万重山，难阻轻舟一叶。",
	"#dckunli2": "已过山穷水尽，前有柳暗花明。",
	"#dcshangjue1": "伯约，奈何桥畔，再等我片刻。",
	"#dcshangjue2": "与君同生共死，岂可空待黄泉！",
	"#wenyuan:die": "伯约，回家了。",
};

export const dynamicTranslate = {
	dckengqiang(player) {
		let str = player.storage.dcshangjue ? "每回合每项各限一次" : "每回合限一次";
		str += "，当你使用伤害牌时，你可以选择一项：1.摸体力上限张牌；2.令此牌伤害+1且于此牌造成伤害时获得此牌对应的所有实体牌。";
		return str;
	},
};

export const characterTitle = {
	wenyuan: "揾泪红袖",
};

export const characterIntro = {
	wenyuan: "文鸳，虚构人物，姜维之妻、文鸯的姐姐。曾经协助丈夫姜维起义回复蜀国，但是因为有小人告密，文鸳在兵败的时候被杀害。",
};

export const rank = "a";

export const rarity = "legend";
