import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_zhonghui: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["xinquanji", "xinzili"],
		clans: ["颍川钟氏"],
	},
};

export const skill = {
	//钟会
	xinquanji: {
		audio: 2,
		trigger: {
			player: ["damageEnd"],
			global: ["gainAfter", "loseAsyncAfter"],
		},
		getIndex(event, player, triggername) {
			return event.name == "damage" ? event.num : 1;
		},
		filter(event, player) {
			if (event.name == "damage") {
				return event.num > 0;
			}
			if (event.name == "loseAsync") {
				if (event.type != "gain" || event.giver) {
					return false;
				}
				return game.hasPlayer(current => {
					if (current == player) {
						return false;
					}
					return event.getg?.(current).some(card => event.getl?.(player)?.cards2?.includes(card));
				});
			}
			if (player == event.player) {
				return false;
			}
			if (event.giver || event.getParent().name == "gift") {
				return false;
			}
			return event.getl?.(player)?.cards2?.length;
		},
		frequent: true,
		async content(event, trigger, player) {
			await player.draw();
			const hs = player.getCards("h");
			if (!hs.length) {
				return;
			}
			const result = hs.length == 1 ? { bool: true, cards: hs } : await player.chooseCard("h", true, "选择一张手牌作为“权”").forResult();
			if (result?.bool && result?.cards?.length) {
				const next = player.addToExpansion(result.cards, player, "give");
				next.gaintag.add(event.name);
				await next;
			}
		},
		locked: false,
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		mod: {
			maxHandcard(player, num) {
				return num + player.getExpansions("xinquanji").length;
			},
		},
		ai: {
			maixie: true,
			maixie_hp: true,
			notemp: true,
			threaten: 0.8,
			effect: {
				target(card, player, target) {
					if (get.tag(card, "damage") && !target.storage.xinzili) {
						if (player.hasSkillTag("jueqing", false, target)) {
							return [1, -2];
						}
						if (!target.hasFriend()) {
							return;
						}
						if (target.hp >= 4) {
							return [0.5, get.tag(card, "damage") * 2];
						}
						if (!target.hasSkill("xinpaiyi") && target.hp > 1) {
							return [0.5, get.tag(card, "damage") * 1.5];
						}
						if (target.hp == 3) {
							return [0.5, get.tag(card, "damage") * 1.5];
						}
						if (target.hp == 2) {
							return [1, get.tag(card, "damage") * 0.5];
						}
					}
				},
			},
		},
	},
	xinzili: {
		derivation: "xinpaiyi",
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "thunder",
		filter(event, player) {
			return player.getExpansions("xinquanji").length > 2;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.recover();
			await player.draw(2);
			await player.loseMaxHp();
			await player.addSkills("xinpaiyi");
		},
		ai: {
			combo: "xinquanji",
		},
	},
	xinpaiyi: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			if (player.getStorage("xinpaiyi_used").length > 1) {
				return false;
			}
			return player.getExpansions("xinquanji").length > 0;
		},
		chooseButton: {
			check(button) {
				if (typeof button.link == "object") {
					return 1;
				}
				var player = _status.event.player,
					num = player.getExpansions("xinquanji").length - 1;
				if (button.link == 1) {
					if (
						game.countPlayer(function (current) {
							return get.damageEffect(current, player, player) > 0;
						}) < num
					) {
						return 0.5;
					}
					return 2;
				}
				if (num < 2) {
					return 0;
				}
				return 1;
			},
			dialog(event, player) {
				var dialog = ui.create.dialog("权计", "hidden");
				var table = document.createElement("div");
				table.classList.add("add-setting");
				table.style.margin = "0";
				table.style.width = "100%";
				table.style.position = "relative";
				var list = ["摸牌", "造成伤害"];
				dialog.add([
					list.map((item, i) => {
						return [i, item];
					}),
					"tdnodes",
				]);
				dialog.add(player.getExpansions("xinquanji"));
				return dialog;
			},
			select: 2,
			filter(button, player) {
				if (typeof button.link == "number" && player.getStorage("xinpaiyi_used").includes(button.link)) {
					return false;
				}
				if (ui.selected.buttons.length) {
					return typeof ui.selected.buttons[0].link != typeof button.link;
				}
				return true;
			},
			backup(links) {
				if (typeof links[0] == "object") {
					links.reverse();
				}
				var next = get.copy(lib.skill["xinpaiyi_backup" + links[0]]);
				next.card = links[1];
				return next;
			},
			prompt(links, player) {
				if (typeof links[0] == "object") {
					links.reverse();
				}
				var num = get.cnNumber(Math.max(1, player.getExpansions("xinquanji").length - 1)),
					card = get.translation(links[1]);
				if (links[0] == 0) {
					return "移去" + card + "并令一名角色摸" + num + "张牌";
				}
				return "移去" + card + "并对至多" + num + "名角色造成1点伤害";
			},
		},
		ai: {
			order: 1,
			result: { player: 1 },
			combo: "xinquanji",
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
			backup0: {
				audio: "xinpaiyi",
				filterCard: () => false,
				selectCard: -1,
				filterTarget: true,
				delay: false,
				async content(event, trigger, player) {
					const target = event.target;

					// step 0
					player.addTempSkill("xinpaiyi_used", "phaseUseEnd");
					player.markAuto("xinpaiyi_used", [0]);
					var card = lib.skill.xinpaiyi_backup.card;
					await player.loseToDiscardpile(card);

					// step 1
					await target.draw(Math.max(1, player.getExpansions("xinquanji").length)).forResult();
				},
				ai: {
					result: {
						target(player, target) {
							if (target.hasSkill("nogain")) {
								return 0;
							}
							if (player == target && !player.needsToDiscard()) {
								return 3;
							}
							return 1;
						},
					},
				},
			},
			backup1: {
				audio: "xinpaiyi",
				filterCard: () => false,
				selectCard: -1,
				filterTarget: true,
				delay: false,
				multitarget: true,
				multiline: true,
				selectTarget() {
					return [1, Math.max(1, _status.event.player.getExpansions("xinquanji").length - 1)];
				},
				async content(event, trigger, player) {
					const targets = event.targets;

					// step 0
					targets.sortBySeat();
					player.addTempSkill("xinpaiyi_used", "phaseUseEnd");
					player.markAuto("xinpaiyi_used", [1]);
					var card = lib.skill.xinpaiyi_backup.card;
					player.loseToDiscardpile(card);

					// step 1
					for (var i of targets) {
						await i.damage().forResult();
					}
				},
				ai: {
					tag: {
						damage: 1,
					},
					result: {
						target: -1.5,
					},
				},
			},
		},
	},
};

export const translate = {
	xin_zhonghui: "界钟会",
	xin_zhonghui_prefix: "界",
	xinquanji: "权计",
	xinquanji_info: "①当你受到1点伤害后，或其他角色不因你的赠予或交给而得到你的牌后，你可以摸一张牌，然后将一张手牌置于武将牌上，称为“权”。②你的手牌上限+X（X为“权”的数量）。",
	xinzili: "自立",
	xinzili_info: `觉醒技，准备阶段，若你的“权”数大于2，则你回复1点体力并摸两张牌，减1点体力上限并获得${get.poptip("xinpaiyi")}。`,
	xinpaiyi: "排异",
	xinpaiyi_backup: "排异",
	xinpaiyi_info: "出牌阶段每项各限一次，你可移去一张“权”并选择一项：①令一名角色摸X张牌。②对至多X名角色各造成1点伤害。（X为“权”数）",
	"#xinquanji1": "操权弄略，舍小利而谋大局。",
	"#xinquanji2": "大丈夫行事，岂较一兵一将之得失？",
	"#xinzili1": "烧去剑阁八百里，蜀中自有一片天！",
	"#xinzili2": "天下风流出我辈，一遇风云便化龙。",
	"#xin_zhonghui:die": "这就是……自食恶果的下场吗？",
	"#xinpaiyi1": "蜀川三千里，皆由我一言决之！",
	"#xinpaiyi2": "顺我者，封侯拜将；逆我者，斧钺加身！",
};

export const characterTitle = {
	xin_zhonghui: "桀骜的野心家",
};

export const rank = "bp";

export const rarity = "rare";
