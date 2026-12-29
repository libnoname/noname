import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pe_sunchen: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["zyshilu", "zyxiongnve"],
	},
};

export const skill = {
	//孙綝
	zyshilu: {
		init() {
			if (!_status.characterlist) {
				game.initCharacterList();
			}
		},
		audio: 2,
		preHidden: true,
		trigger: { global: "dieAfter" },
		prompt2(event, player) {
			return `将其的所有武将牌${player === event.source ? "及武将牌库里的一张随机武将牌" : ""}置于武将牌上作为“戮”`;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const list = [];
			const target = trigger.player;
			if (target.name1 && !target.isUnseen(0) && target.name1.indexOf("gz_shibing") !== 0 && _status.characterlist.includes(target.name1)) {
				list.push(target.name1);
			}
			if (target.name2 && !target.isUnseen(1) && target.name2.indexOf("gz_shibing") !== 0 && _status.characterlist.includes(target.name1)) {
				list.push(target.name2);
			}
			_status.characterlist.removeArray(list);
			if (player === trigger.source) {
				list.addArray(_status.characterlist.randomRemove(1));
			}
			if (list.length) {
				player.markAuto("zyshilu", list);
				game.log(player, "将", `#g${get.translation(list)}`, "置于武将牌上作为", "#y“戮”");
				game.broadcastAll(
					(player, list) => {
						const cards = [];
						for (const name of list) {
							const cardname = `huashen_card_${name}`;
							lib.card[cardname] = {
								fullimage: true,
								image: `character:${name}`,
							};
							lib.translate[cardname] = get.rawName2(name);
							cards.push(game.createCard(cardname, "", ""));
						}
						player.$draw(cards, "nobroadcast");
					},
					player,
					list
				);
			}
		},
		marktext: "戮",
		intro: {
			content: "character",
			onunmark(storage, player) {
				if (storage && storage.length) {
					_status.characterlist.addArray(storage);
					storage.length = 0;
				}
			},
			mark(dialog, storage, player) {
				if (storage && storage.length) {
					dialog.addSmall([storage, "character"]);
				} else {
					return "没有“戮”";
				}
			},
			// content: (storage, player) => `共有${get.cnNumber(storage.length)}张“戮”`,
		},
		group: "zyshilu_zhiheng",
		subSkill: {
			zhiheng: {
				audio: "zyshilu",
				trigger: { player: "phaseZhunbeiBegin" },
				filter(event, player) {
					return player.getStorage("zyshilu").length > 0 && player.countCards("he") > 0;
				},
				direct: true,
				async content(event, trigger, player) {
					const num = Math.min(player.getStorage("zyshilu").length, player.countCards("he"));
					const next = player.chooseToDiscard("he", get.prompt("zyshilu"), `弃置至多${get.cnNumber(num)}张牌并摸等量的牌`, [1, num], "allowChooseAll");
					next.logSkill = "zyshilu_zhiheng";
					const result = await next.forResult();
					if (!result.bool || !result.cards?.length) {
						return;
					}
					await player.draw(result.cards.length);
				},
			},
		},
	},
	zyxiongnve: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		direct: true,
		filter(event, player) {
			return player.getStorage("zyshilu").length > 0;
		},
		async content(event, trigger, player) {
			const characterResult = await player
				.chooseButton({
					createDialog: [get.prompt("zyxiongnve"), [player.storage.zyshilu, "character"]],
					ai() {
						return get.event().goon ? 1 : 0;
					},
				})
				.set("goon", player.countCards("hs", card => get.tag(card, "damage") && player.hasValueTarget(card)) > 1)
				.forResult();
			if (!characterResult.bool) {
				return;
			}
			player.logSkill("zyxiongnve");
			lib.skill.zyxiongnve.throwCharacter(player, characterResult.links);
			await game.delayx();
			const controlResult = await player
				.chooseControl({
					prompt: "选择获得一项效果",
					choiceList: ["本回合造成的伤害+1", "本回合造成伤害时，获得其一张牌", "本回合使用牌没有次数限制"],
					ai() {
						const player = get.player();
						if (player.countCards("hs", card => get.name(card) === "sha" && player.hasValueTarget(card)) > player.getCardUsable("sha")) {
							return 0;
						}
						return get.rand(1, 2);
					},
				})
				.forResult();
			const skill = `zyxiongnve_effect${controlResult.index}`;
			player.addTempSkill(skill);
			game.log(player, "本回合", `#g${lib.skill[skill].promptx}`);
		},
		group: "zyxiongnve_end",
		throwCharacter(player, list) {
			player.unmarkAuto("zyshilu", list);
			_status.characterlist.addArray(list);
			game.log(player, "从", "#y“戮”", "中移去了", `#g${get.translation(list)}`);
			game.broadcastAll(
				(player, list) => {
					const cards = [];
					for (const name of list) {
						const cardname = `huashen_card_${name}`;
						lib.card[cardname] = {
							fullimage: true,
							image: `character:${name}`,
						};
						lib.translate[cardname] = get.rawName2(name);
						cards.push(game.createCard(cardname, "", ""));
					}
					player.$throw(cards, 1000, "nobroadcast");
				},
				player,
				list
			);
		},
		subSkill: {
			effect0: {
				promptx: "造成的伤害+1",
				charlotte: true,
				onremove: true,
				audio: "zyxiongnve",
				intro: {
					content: "当你造成伤害时，此伤害+1",
				},
				trigger: { source: "damageBegin1" },
				forced: true,
				logTarget: "player",
				async content(event, trigger, player) {
					trigger.num++;
				},
			},
			effect1: {
				promptx: "造成伤害后，获得其一张牌",
				charlotte: true,
				onremove: true,
				audio: "zyxiongnve",
				intro: {
					content: "对其他角色造成伤害时，获得其一张牌",
				},
				trigger: { source: "damageBegin1" },
				forced: true,
				filter(event, player) {
					return player !== event.player && event.player.countGainableCards(player, "he") > 0;
				},
				logTarget: "player",
				async content(event, trigger, player) {
					await player.gainPlayerCard({
						target: trigger.player,
						position: "he",
						forced: true,
					});
				},
			},
			effect2: {
				promptx: "使用牌没有次数限制",
				charlotte: true,
				onremove: true,
				intro: {
					content: "使用牌没有次数限制",
				},
				mod: {
					cardUsable: () => Infinity,
				},
			},
			effect3: {
				charlotte: true,
				audio: "zyxiongnve",
				mark: true,
				intro: {
					content: "受到的伤害-1",
				},
				trigger: { player: "damageBegin4" },
				forced: true,
				filter(event, player) {
					return event.source && event.source !== player && event.source.isIn();
				},
				async content(event, trigger, player) {
					trigger.num--;
				},
				ai: {
					effect: {
						target(card, player, target) {
							if (player.hasSkillTag("jueqing", false, target)) {
								return;
							}
							const num = get.tag(card, "damage");
							if (num) {
								if (num > 1) {
									return 0.5;
								}
								return 0;
							}
						},
					},
				},
			},
			end: {
				trigger: { player: "phaseUseEnd" },
				direct: true,
				filter(event, player) {
					return player.getStorage("zyshilu").length > 1;
				},
				async content(event, trigger, player) {
					const result = await player
						.chooseButton({
							createDialog: ["凶虐：是否移去两张“戮”获得减伤？", [player.storage.zyshilu, "character"]],
							selectButton: 2,
							ai() {
								const player = get.player();
								if (game.countPlayer() * 1.5 + player.storage.zyshilu.length / 2 > 8) {
									return 1;
								}
								if (player.hp <= 2) {
									return 1;
								}
								return 0;
							},
						})
						.forResult();
					if (!result.bool) {
						return;
					}
					player.logSkill("zyxiongnve");
					lib.skill.zyxiongnve.throwCharacter(player, result.links);
					player.addTempSkill("zyxiongnve_effect3", { player: "phaseBegin" });
					await game.delayx();
				},
			},
		},
		ai: {
			combo: "zyshilu",
		},
	},
};

export const translate = {
	pe_sunchen: "战役篇孙綝",
	pe_sunchen_prefix: "战役篇",
	zyshilu: "嗜戮",
	zyshilu_info: "①一名角色死亡后，你可以将其武将牌置于你的武将牌上，称为“戮”，若杀死其的角色是你，你将一张武将牌堆里的牌置为“戮”。②回合开始时，你可以弃置至多X张牌，然后摸等量的牌（X为“戮”数）。",
	zyxiongnve: "凶虐",
	zyxiongnve_info: "①出牌阶段开始时，你可以将一张“戮”置入武将牌堆并选择一项直到回合结束：1.当你造成伤害时，此伤害+1；2.当你对其他角色造成伤害时，获得其一张牌；3.你使用牌无次数限制。②出牌阶段结束时，你可以将两张“戮”置入武将牌堆，然后当你于下回合开始前受到其他角色造成的伤害时，此伤害-1。",
	"#zyshilu1": "以杀立威，谁敢反我？",
	"#zyshilu2": "将这些乱臣贼子，尽皆诛之！",
	"#zyxiongnve1": "当今天子乃我所立，他敢怎样？",
	"#zyxiongnve2": "我兄弟三人同掌禁军，有何所惧？",
	"#pe_sunchen:die": "愿陛下念臣昔日之功，陛下？陛下！！",
};

export const characterTitle = {
	pe_sunchen: "凶竖盈溢",
};

export const rank = "bm";

export const rarity = "rare";
