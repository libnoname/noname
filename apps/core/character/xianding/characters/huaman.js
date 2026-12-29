import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	huaman: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["manyi", "mansi", "souying", "zhanyuan"],
		names: "孟|null",
	},
};

export const skill = {
	//花鬘
	manyi: {
		audio: 2,
		audioname: ["mengyou", "menghuo", "zhurong"],
		trigger: { target: "useCardToBefore" },
		filter(event, player) {
			return event.card.name === "nanman";
		},
		forced: true,
		async content(event, trigger, player) {
			trigger.cancel();
		},
		ai: {
			effect: {
				target(card) {
					if (card.name === "nanman") {
						return "zeroplayertarget";
					}
				},
			},
		},
		group: "manyi_single",
		subSkill: {
			single: {
				trigger: {
					player: "enterGame",
					global: "gameDrawAfter",
				},
				filter(event, player) {
					return get.mode() === "single" && _status.mode === "normal";
				},
				direct: true,
				async content(event, trigger, player) {
					player.chooseUseTarget("nanman", get.prompt("manyi"), "视为使用一张【南蛮入侵】").logSkill = "manyi";
				},
			},
		},
	},
	mansi: {
		audio: 2,
		trigger: { global: "damageEnd" },
		filter(event, player) {
			return event.card?.name === "nanman";
		},
		frequent: true,
		async content(event, trigger, player) {
			player.addMark(event.name, 1, false);
			await player.draw();
		},
		intro: { content: "已因此技能得到了#张牌" },
		group: "mansi_viewas",
		subSkill: {
			viewas: {
				audio: "mansi",
				enable: "phaseUse",
				usable: 1,
				filter(event, player) {
					const hs = player.getCards("h");
					if (!hs.length) {
						return false;
					}
					if (hs.some(card => game.checkMod(card, player, "unchanged", "cardEnabled2", player) === false)) {
						return false;
					}
					return true;
				},
				viewAs: { name: "nanman" },
				filterCard: true,
				selectCard: -1,
				position: "h",
				manualConfirm: true,
				ai: {
					order: 0.1,
					nokeep: true,
					skillTagFilter(player, tag, arg) {
						if (tag === "nokeep") {
							return (!arg || (arg.card && get.name(arg.card) === "tao")) && player.isPhaseUsing() && !player.getStat("skill").mansi_viewas && player.hasCard(card => get.name(card) !== "tao", "h");
						}
					},
				},
			},
		},
	},
	souying: {
		audio: 2,
		trigger: {
			player: "useCardToPlayered",
			target: "useCardToTargeted",
		},
		filter(event, player, name) {
			if (!player.countCards("he")) {
				return false;
			}
			if (!event.targets || event.targets.length !== 1 || event.player === event.target) {
				return false;
			}
			if (event.card.name !== "sha" && get.type(event.card) !== "trick") {
				return false;
			}
			if (name === "useCardToPlayered") {
				if (!event.cards.filterInD().length) {
					return false;
				}
				const { target } = event;
				return player.getHistory("useCard", evt => evt.targets?.includes(target)).indexOf(event.getParent()) > 0;
			} else {
				const { player: source } = event;
				return source.getHistory("useCard", evt => evt.targets?.includes(player)).indexOf(event.getParent()) > 0;
			}
		},
		usable: 1,
		async cost(event, trigger, player) {
			let prompt;
			let target;
			const next = player.chooseToDiscard("he");
			if (event.triggername === "useCardToTargeted") {
				target = trigger.player;
				prompt = `令${get.translation(trigger.card)}对你无效`;
				next.set("goon", -get.effect(player, trigger.card, trigger.player, player));
			} else {
				target = trigger.targets[0];
				prompt = `弃置一张牌，并获得${get.translation(trigger.cards.filterInD())}`;
				next.set("goon", get.value(trigger.cards.filterInD()));
			}
			next.set("prompt", get.prompt(event.skill, target));
			next.set("prompt2", prompt);
			next.set("ai", card => {
				return get.event().goon - get.value(card);
			});
			next.set("logSkill", [event.skill, target]);
			event.result = await next.forResult();
		},
		popup: false,
		async content(event, trigger, player) {
			if (event.triggername === "useCardToTargeted") {
				trigger.excluded.add(player);
			} else if (trigger.cards?.someInD()) {
				await player.gain(trigger.cards.filterInD(), "gain2");
			}
		},
		ai: { expose: 0.25 },
	},
	zhanyuan: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return player.getAllHistory("gain", evt => evt.getParent().name === "draw" && evt.getParent(2).name === "mansi").reduce((num, evt) => num + evt.cards.length, 0) >= 7;
		},
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "soil",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.gainMaxHp();
			await player.recover();
			if (!game.hasPlayer(current => current !== player && current.hasSex("male"))) {
				return;
			}
			const result = await player
				.chooseTarget("是否失去〖蛮嗣〗，令一名其他男性角色和自己一同获得技能〖系力〗？", (card, player, target) => {
					return target !== player && target.hasSex("male");
				})
				.set("ai", target => {
					const player = get.player();
					return get.attitude(player, target);
				})
				.forResult();
			if (result?.bool && result?.targets?.length) {
				const target = result.targets[0];
				player.line(target, "fire");
				await player.changeSkills(["hmxili"], ["mansi"]);
				await target.addSkills("hmxili");
			}
		},
		derivation: "hmxili",
		ai: { combo: "mansi" },
	},
	hmxili: {
		audio: 2,
		trigger: { global: "damageBegin1" },
		filter(event, player) {
			return event.source?.hasSkill("hmxili") && event.source !== player && player !== _status.currentPhase && !event.player.hasSkill("hmxili") && player.countCards("he") > 0;
		},
		usable: 1,
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard(get.prompt(event.skill, trigger.source), `是否弃置一张牌，令${get.translation(trigger.source)}对${get.translation(trigger.player)}的伤害+1，且你与其各摸两张牌？`, "he", "chooseonly")
				.set("ai", card => {
					if (get.event().eff > 0) {
						return 7 - get.value(card);
					}
					return 0;
				})
				.set("eff", get.damageEffect(trigger.player, trigger.source, player) + 0.2 * get.attitude(player, trigger.source))
				.forResult();
		},
		logTarget: "source",
		async content(event, trigger, player) {
			await player.discard(event.cards);
			await game.asyncDraw([trigger.source, player].sortBySeat(), 2);
			trigger.num++;
			await game.delayx();
		},
	},
};

export const translate = {
	huaman: "花鬘",
	manyi: "蛮裔",
	manyi_info: "锁定技，【南蛮入侵】对你无效。",
	manyi_info_single_normal: "锁定技，【南蛮入侵】对你无效。当你登场时，你可以视为使用一张【南蛮入侵】。",
	mansi_viewas: "蛮嗣",
	mansi: "蛮嗣",
	mansi_info: "出牌阶段限一次，你可以将所有手牌当做【南蛮入侵】使用；当有角色受到【南蛮入侵】的伤害后，你摸一张牌。",
	souying: "薮影",
	souying_info: "每回合限一次，当你对其他角色（或其他角色对你）使用【杀】或普通锦囊牌指定唯一目标后，若此牌不是本回合你对其（或其对你）使用的第一张【杀】或普通锦囊牌，你可以弃置一张牌，获得此牌对应的所有实体牌（或令此牌对你无效）。",
	zhanyuan: "战缘",
	zhanyuan_info: `觉醒技，准备阶段，若你已因${get.poptip("mansi")}累计获得超过七张牌，你加1点体力上限并回复1点体力，并可以选择一名男性角色，你与其获得${get.poptip("hmxili")}，然后你失去${get.poptip("mansi")}。`,
	hmxili: "系力",
	hmxili_info: `每回合限一次，你的回合外，当其他拥有${get.poptip("hmxili")}的角色在其回合内对没有${get.poptip("hmxili")}技能的角色造成伤害时，你可以弃置一张牌，令此伤害+1，然后你与其各摸两张牌。`,
	"#manyi1": "蛮族的力量，你可不要小瞧！",
	"#manyi2": "南蛮女子，该当英勇善战！",
	"#mansi1": "多谢父母怜爱。",
	"#mansi2": "承父母庇护，得此福气。",
	"#souying1": "真薮影移，险战不惧！",
	"#souying2": "幽薮影单，只身勇斗！",
	"#zhanyuan1": "势不同，情相随。",
	"#zhanyuan2": "战中结缘，虽苦亦甜。",
	"#huaman:die": "南蛮之地的花，还在开吗……",
	"#hmxili1": "系力而为，助君得胜。",
	"#hmxili2": "有我在，将军此战必能一举拿下！",
};

export const characterTitle = {
	huaman: "芳踪载馨",
};

export const characterIntro = {
	huaman: "花鬘，古典戏曲《龙凤巾》（一名《化外奇缘》）中的人物，身份为三国时期南蛮王孟获与祝融夫人的女儿，关索的夫人之一。在关于关三小姐·关银屏的民间传说中，其名字为“花中秀”，与关索其他几位夫人鲍三娘、王桃、王悦都被关索之姐关银屏编入自己的女兵营中。花鬘在《三国志》，《三国演义》均未有提及，只是戏曲中的虚构人物。其形象并非一般君主家中闺秀，而是与其母祝融相似，是一个可以披甲上阵，善于刀枪作战的女武将。戏曲中在诸葛亮平定南蛮时，花鬘曾与关索作战，失败被俘，两人互生爱意，南蛮王孟获降服后二人成婚。近些年，花鬘接连在各类三国题材的游戏中登场，更广被人知晓。",
};

export const rank = "bp";

export const rarity = "epic";
