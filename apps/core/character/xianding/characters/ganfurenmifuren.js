import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ganfurenmifuren: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["dcchanjuan", "dcxunbie"],
		names: "甘|null-糜|null",
	},
};

export const skill = {
	//甘糜
	dcchanjuan: {
		init(player) {
			if (!player.storage.dcchanjuan) {
				player.storage.dcchanjuan = {};
			}
		},
		audio: 2,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			if (
				event.targets.length !== 1 ||
				!player.hasHistory("lose", evt => {
					if ((evt.relatedEvent || evt.getParent()) !== event) {
						return false;
					}
					return event.cards.every(card => evt.hs.includes(card));
				})
			) {
				return false;
			}
			if (!["basic", "trick"].includes(get.type(event.card, null, false))) {
				return false;
			}
			if (event.getParent(2).name === "dcchanjuan") {
				return false;
			}
			return !player.storage.dcchanjuan[event.card.name] || player.storage.dcchanjuan[event.card.name] < 2;
		},
		direct: true,
		async content(event, trigger, player) {
			const card = {
				name: trigger.card.name,
				nature: trigger.card.nature,
				isCard: true,
			};
			const next = player.chooseUseTarget({
				card,
				prompt: get.prompt("dcchanjuan"),
				prompt2: `视为再使用一张${get.translation(card)}`,
				addCount: false,
			});
			next.set("logSkill", "dcchanjuan");
			const result = await next.forResult();
			if (!result.bool) {
				return;
			}
			if (!player.storage.dcchanjuan[trigger.card.name]) {
				player.storage.dcchanjuan[trigger.card.name] = 0;
			}
			player.storage.dcchanjuan[trigger.card.name]++;
			const list1 = trigger.targets;
			const list2 = result.targets;
			if (list1.slice().removeArray(list2).length === 0 && list2.slice().removeArray(list1).length === 0) {
				await player.draw();
			}
		},
		ai: { threaten: 2 },
		mark: true,
		intro: {
			markcount: storage => 0,
			content(storage) {
				const names = Object.keys(storage);
				if (!names.length) {
					return "已使用牌名：无";
				}
				return `已使用牌名：${names.map(name => `<br><li>【${get.translation(name)}】：${storage[name]}次`).join("")}`;
			},
		},
	},
	dcxunbie: {
		audio: 2,
		trigger: { player: "dying" },
		filter(event, player) {
			if (player.hp > 0) {
				return false;
			}
			const characters = ["dc_ganfuren", "dc_mifuren"];
			game.countPlayer(current => {
				if (current.name1 === "dc_ganfuren" || current.name2 === "dc_ganfuren") {
					characters.remove("dc_ganfuren");
				}
				if (current.name1 === "dc_mifuren" || current.name2 === "dc_mifuren") {
					characters.remove("dc_mifuren");
				}
			});
			return characters.length && [player.name1, player.name2].some(name => get.character(name, 3).includes("dcxunbie"));
		},
		check: () => true,
		skillAnimation: true,
		animationColor: "fire",
		limited: true,
		derivation: ["dcyongjue", "dcshushen", "dcshenzhi", "dcguixiu", "dccunsi"],
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const characters = ["dc_ganfuren", "dc_mifuren"];
			for (const current of game.filterPlayer()) {
				if (current.name1 === "dc_ganfuren" || current.name2 === "dc_ganfuren") {
					characters.remove("dc_ganfuren");
				}
				if (current.name1 === "dc_mifuren" || current.name2 === "dc_mifuren") {
					characters.remove("dc_mifuren");
				}
			}
			let character;
			if (characters.length === 1) {
				character = characters[0];
			} else {
				const result = await player
					.chooseControl({
						controls: characters,
						dialog: ["选择要替换成的武将", [characters, "character"]],
						ai: () => [0, 1].randomGet(),
					})
					.forResult();
				character = result.control;
			}
			if (!_status.characterlist) {
				game.initCharacterList();
			}
			await player.reinitCharacter(get.character(player.name2, 3).includes("dcxunbie") ? player.name2 : player.name1, character);
			await player.recover(1 - player.hp);
			player.addTempSkill("dcxunbie_muteki");
		},
		subSkill: {
			muteki: {
				audio: "dcxunbie",
				trigger: {
					player: "damageBegin4",
				},
				charlotte: true,
				forced: true,
				async content(event, trigger, player) {
					trigger.cancel();
				},
				mark: true,
				intro: { content: "防止受到的所有伤害直到本回合结束" },
				ai: {
					nofire: true,
					nothunder: true,
					nodamage: true,
					effect: {
						target(card, player, target, current) {
							if (get.tag(card, "damage")) {
								return "zeroplayertarget";
							}
						},
					},
				},
			},
		},
	},
	dcyongjue: {
		audio: "yongjue",
		trigger: {
			player: "useCard",
		},
		filter(event, player) {
			const evtx = event.getParent("phaseUse");
			if (!evtx || evtx.player !== player) {
				return false;
			}
			return player.getHistory("useCard", evt => evt.card.name === "sha" && event.getParent("phaseUse") === evtx).indexOf(event) === 0;
		},
		async cost(event, trigger, player) {
			const choices = ["选项一"];
			const choiceList = [`令${get.translation(trigger.card)}不计入次数`, "获得此牌"];
			if (trigger.cards.length) {
				choices.push("选项二");
				choiceList[1] = `获得${get.translation(trigger.cards)}`;
			} else {
				choiceList[1] = `<span style="opacity:0.5">${choiceList[1]}</span>`;
			}
			choices.push("cancel2");
			let choice = 0;
			if (choices.length === 3 && trigger.addCount === false) {
				choice = 1;
			} else if (player.getCardUsable({ name: "sha" }) >= player.countCards("hs", "sha") && choices.length === 3) {
				choice = 1;
			}
			const result = await player
				.chooseControl({
					controls: choices,
					choiceList,
					ai: () => choice,
				})
				.forResult();
			event.result = {
				bool: result.control !== "cancel2",
				cost_data: result.control,
			};
		},
		async content(event, trigger, player) {
			const choice = event.cost_data;
			game.log(player, "选择了", `#y${choice}`);
			if (choice === "选项一") {
				if (trigger.addCount !== false) {
					trigger.addCount = false;
					const stat = player.getStat().card;
					const name = trigger.card.name;
					if (typeof stat[name] === "number") {
						stat[name]--;
					}
				}
			} else {
				const cards = trigger.cards.filterInD();
				if (cards.length) {
					await player.gain({ cards, animate: "gain2" });
				}
			}
		},
	},
};

export const translate = {
	ganfurenmifuren: "甘夫人糜夫人",
	dcchanjuan: "婵娟",
	dcchanjuan_info: "每种牌名限两次。当你使用手牌中仅指定单一目标的基本牌或普通锦囊牌结算结束后，你可以视为使用一张名称和属性均相同的牌。若这两张牌指定的目标完全相同，你摸一张牌。",
	dcxunbie: "殉别",
	dcxunbie_info: "限定技，当你进入濒死状态时，你可以将此武将牌替换为“甘夫人”或“糜夫人”（不能选择已在场上的武将）。然后回复至1点体力并防止所有伤害直到本回合结束。",
	dcyongjue: "勇决",
	dcyongjue_info: "当你于出牌阶段使用第一张【杀】时，你可以选择一项：1.令此【杀】不计入次数；2.获得此牌。",
	"#dcchanjuan1": "姐妹一心，共侍玄德无忧。",
	"#dcchanjuan2": "双姝从龙，姊妹宠荣与共。",
	"#dcxunbie1": "既为君之妇，何惧为君之鬼。",
	"#dcxunbie2": "今临难将罹，唯求不负皇叔。",
	"#ganfurenmifuren:die": "人生百年，奈何于我十不存一……",
};

export const characterTitle = {
	ganfurenmifuren: "千里婵娟",
};

export const characterIntro = {
	ganfurenmifuren: "甘夫人，刘备起兵后于沛城娶之为妾。后来，甘夫人随刘备到荆州，生了阿斗(也就是后主刘禅)。223年四月，刘备病死于白帝城，追谥甘夫人为“昭烈皇后”。<br>糜夫人，刘备夫人。徐州别驾糜竺之妹。长坂兵败，她怀抱年仅两岁的刘禅在乱军中走散，被赵云发现；但糜夫人因为赵云只有一匹马，不肯上马，在将阿斗托付给赵云后投井而亡。",
};

export const rank = "bp";

export const rarity = "rare";
