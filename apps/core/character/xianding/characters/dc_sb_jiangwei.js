import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sb_jiangwei: {
		sex: "male",
		group: "shu",
		hp: 3,
		maxHp: 4,
		skills: ["dcsbjuemou", "dcsbfuzhan"],
	},
};

export const skill = {
	//谋姜维
	dcsbjuemou: {
		audio: 2,
		audioname: ["dc_sb_jiangwei_shadow"],
		zhuanhuanji(player, skill) {
			player.storage[skill] = !player.storage[skill];
			player.changeSkin({ characterName: "dc_sb_jiangwei" }, `dc_sb_jiangwei${player.storage[skill] ? "_shadow" : ""}`);
		},
		marktext: "☯",
		mark: true,
		intro: {
			content(storage, player) {
				if (!storage) {
					return `当你使用锦囊牌时，${player.storage.dcsbjuemou_rewrite ? "或回合开始/结束时，" : ""}可对自己造成1点伤害并摸已损失体力值数张牌。`;
				}
				return `当你使用锦囊牌时，${player.storage.dcsbjuemou_rewrite ? "或回合开始/结束时，" : ""}可令一名角色弃置另一名角色一张牌并受到其造成的1点伤害。`;
			},
		},
		trigger: {
			player: ["useCard", "phaseBegin", "phaseEnd"],
		},
		filter(event, player) {
			if (event.name === "useCard") {
				return get.type2(event.card) === "trick";
			}
			return player.storage.dcsbjuemou_rewrite;
		},
		async cost(event, trigger, player) {
			const storage = player.storage.dcsbjuemou;
			if (!storage) {
				event.result = await player
					.chooseBool(`###${get.prompt(event.skill)}###对自己造成1点伤害并摸已损失体力值张牌`)
					.set("ai", () => true)
					.forResult();
			} else {
				event.result = await player
					.chooseTarget(`###${get.prompt(event.skill)}###令一名角色弃置另一名角色一张牌并受到其造成的1点伤害`, 2, (card, player, target) => {
						return true; //不检测可行性这一块
						/*const selected = ui.selected.targets;
						if (!selected.length) {
							return game.hasPlayer(targetx => targetx.countDiscardableCards(target, "he"));
						}
						return target.countDiscardableCards(selected[0], "he");*/
					})
					.set("complexTarget", true)
					.set("complexSelect", true)
					.set("targetprompt", ["受到伤害", "被弃牌"])
					.set("ai", target => {
						const selected = ui.selected.targets;
						const player = get.player();
						if (!selected.length) {
							return Math.max(
								...game
									.filterPlayer(targetx => targetx.countDiscardableCards(target, "he"))
									.map(targetx => {
										return get.effect(targetx, { name: "guohe_copy2" }, target, player) + get.damageEffect(target, targetx, player);
									})
							);
						}
						return get.effect(selected[0], { name: "guohe_copy2" }, target, player) + get.damageEffect(target, selected[0], player);
					})
					.forResult();
			}
		},
		line: false,
		async content(event, trigger, player) {
			const storage = player.storage.dcsbjuemou;
			player.changeZhuanhuanji(event.name);
			if (!storage) {
				await player.damage();
				await player.draw(player.getDamagedHp());
			} else {
				const source = event.targets[0];
				const target = event.targets[1];
				player.line2([source, target], "green");
				if (target.countDiscardableCards(source, "he")) {
					await source.discardPlayerCard(target, "he", true);
				}
				await source.damage(target);
			}
		},
		ai: {
			threaten: 1.5,
		},
		group: ["dcsbjuemou_change", "dcsbjuemou_recover"],
		subSkill: {
			recover: {
				audio: "dcsbjuemou",
				audioname: ["dc_sb_jiangwei_shadow"],
				trigger: { player: "dying" },
				filter(event, player) {
					return event.reason?.name === "damage" && event.reason.getParent()?.name === "dcsbjuemou";
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					await player.recoverTo(1);
				},
			},
			rewrite: {
				charlotte: true,
			},
			change: {
				audio: "dcsbjuemou",
				audioname: ["dc_sb_jiangwei_shadow"],
				trigger: {
					global: "phaseBefore",
					player: "enterGame",
				},
				filter(event, player) {
					return event.name !== "phase" || game.phaseNumber === 0;
				},
				prompt2(event, player) {
					return `切换【绝谋】为状态${player.storage.dcsbjuemou ? "阳" : "阴"}`;
				},
				check: () => Math.random() > 0.5,
				async content(event, trigger, player) {
					player.changeZhuanhuanji("dcsbjuemou");
				},
			},
		},
	},
	dcsbfuzhan: {
		audio: 2,
		audioname: ["dc_sb_jiangwei_shadow"],
		derivation: ["dcsbjuemou_rewrite"],
		limited: true,
		skillAnimation: true,
		animationColor: "fire",
		trigger: { global: "dyingAfter" },
		filter(event, player) {
			return event.player.isIn();
		},
		check(event, player) {
			if (player.hp <= 2) {
				return true;
			}
			return false;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.recoverTo(player.maxHp);
			player.storage.dcsbjuemou_rewrite = true;
			game.log(player, "修改了", "#g【绝谋】");
		},
	},
};

export const translate = {
	dc_sb_jiangwei: "新杀谋姜维",
	dc_sb_jiangwei_prefix: "新杀谋",
	dcsbjuemou: "绝谋",
	dcsbjuemou_info: "转换技。①游戏开始时，你可以转换此技能状态；②当你使用锦囊牌时，你可以：阳：对自己造成1点伤害并摸已损失体力值数张牌；阴：令一名角色弃置另一名角色一张牌并受到其造成的1点伤害。若你因此技能进入濒死，你将体力值回复至1点。",
	dcsbjuemou_rewrite: "绝谋·改",
	dcsbjuemou_rewrite_info: "转换技。①游戏开始时，你可以转换此技能状态；②当你使用锦囊牌时，或回合开始/结束时，你可以：阳：对自己造成1点伤害并摸已损失体力值数张牌；阴：令一名角色弃置另一名角色一张牌并受到其造成的1点伤害。若你因此技能进入濒死，你将体力值回复至1点。",
	dcsbfuzhan: "复盏",
	dcsbfuzhan_info: `限定技，当有角色脱离濒死状态时，你可以回复所有体力，然后修改${get.poptip("dcsbjuemou")}。`,
	"#dcsbjuemou1": "我若束手待缚，四百年来英雄血，岂不枉流！",
	"#dcsbjuemou2": "武侯遗志，绝不可成泡影！",
	"#dcsbfuzhan1": "丞相！五丈原的那盏灯，没有灭！",
	"#dcsbfuzhan2": "汉贼不两立，王业不偏安！",
	"#dc_sb_jiangwei:die": "天地君师在上，维尽力了。",
	"#dcsbjuemou_dc_sb_jiangwei_shadow1": "晋道克昌，皆君之功，艾何窃之？",
	"#dcsbjuemou_dc_sb_jiangwei_shadow2": "一山难容二虎，二士争桃，唯一人饱腹。",
	"#dcsbfuzhan_dc_sb_jiangwei_shadow1": "维才疏智短，拼得一死也要保住先帝基业！",
	"#dcsbfuzhan_dc_sb_jiangwei_shadow2": "愿陛下忍数日之辱，臣欲使社稷危而复安，日月幽而复明。",
	"#dc_sb_jiangwei_shadow:die": "国亡之日，当有忠士随赴黄泉。",
};

export const dynamicTranslate = {
	dcsbjuemou(player) {
		const bool = player.storage.dcsbjuemou;
		let yang = "对自己造成1点伤害并摸已损失体力值数张牌",
			yin = "令一名角色弃置另一名角色一张牌并受到其造成的1点伤害";
		if (bool) {
			yin = `<span class="bluetext">${yin}</span>`;
		} else {
			yang = `<span class="firetext">${yang}</span>`;
		}
		const start = `转换技。①游戏开始时，你可以转换此技能状态；②当你使用锦囊牌时，${player.storage.dcsbjuemou_rewrite ? "或回合开始/结束时，" : ""}你可以：`,
			end = "。若你因此技能进入濒死，你将体力值回复至1点。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	dc_sb_jiangwei: "锲谋昭汉",
};

export const rank = "a";

export const rarity = "epic";
