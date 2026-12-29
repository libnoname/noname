import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	lvqian: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["xinfu_weilu", "xinfu_zengdao"],
	},
};

export const skill = {
	xinfu_weilu: {
		audio: 2,
		trigger: {
			player: "damageEnd",
		},
		filter(event, player) {
			return event.source && event.source.isIn() && !player.getStorage("xinfu_weilu_effect").includes(event.source);
		},
		check(event, player) {
			return get.effect(event.source, { name: "losehp" }, player, player) >= 0;
		},
		forced: true,
		logTarget: "source",
		async content(event, trigger, player) {
			player.addTempSkill("xinfu_weilu_effect", { player: "die" });
			player.markAuto("xinfu_weilu_effect", [trigger.source]);
			game.delayx();
		},
		ai: {
			maixie_defend: true,
			threaten: 0.85,
			effect: {
				target(card, player, target) {
					if (player.hasSkillTag("jueqing", false, target)) {
						return;
					}
					return 0.9;
				},
			},
		},
		subSkill: {
			effect: {
				audio: "xinfu_weilu",
				trigger: { player: "phaseUseBegin" },
				charlotte: true,
				forced: true,
				logTarget(event, player) {
					return player.getStorage("xinfu_weilu_effect").filter(function (current) {
						return current.isIn() && current.hp > 1;
					});
				},
				async content(event, trigger, player) {
					const targets = player.getStorage("xinfu_weilu_effect");
					player.removeSkill("xinfu_weilu_effect");
					event.targets = targets.sortBySeat();
					while (targets.length > 0) {
						const target = targets.shift();
						if (target.isIn() && target.hp > 1) {
							event._delay = true;
							const num = target.hp - 1;
							player.markAuto("xinfu_weilu_recover", [[target, num]]);
							await target.loseHp(num);
						}
					}
					if (!event._delay) {
						event.finish();
						return;
					}
					player.addTempSkill("xinfu_weilu_recover", {
						player: ["phaseUseAfter", "phaseAfter"],
					});
					await game.delayx();
				},
				onremove: true,
				intro: { content: "已将$列入“威虏”战略打击目标" },
			},
			recover: {
				audio: "xinfu_weilu",
				charlotte: true,
				trigger: { player: "phaseUseEnd" },
				forced: true,
				filter(event, player) {
					var targets = player.getStorage("xinfu_weilu_recover");
					for (var i of targets) {
						if (i[0].isIn() && i[0].isDamaged()) {
							return true;
						}
					}
					return false;
				},
				onremove: true,
				logTarget(event, player) {
					var logs = [],
						targets = player.getStorage("xinfu_weilu_recover");
					for (var i of targets) {
						if (i[0].isIn() && i[0].isDamaged()) {
							logs.add(i[0]);
						}
					}
					return logs;
				},
				async content(event, trigger, player) {
					event.list = player.getStorage("xinfu_weilu_recover").slice(0);
					event.list.sort(function (a, b) {
						return lib.sort.seat(a[0], b[0]);
					});
					while (event.list.length > 0) {
						const group = event.list.shift();
						if (group[0].isIn() && group[0].isDamaged()) {
							await group[0].recover(group[1]);
							event._delay = true;
						}
					}
					if (!event._delay) {
						event.finish();
						return;
					}
					await game.delayx();
				},
			},
		},
	},
	xinfu_zengdao: {
		audio: 2,
		limited: true,
		enable: "phaseUse",
		filter(event, player) {
			return player.countCards("e") > 0;
		},
		filterTarget: lib.filter.notMe,
		skillAnimation: true,
		animationColor: "thunder",
		position: "e",
		filterCard: true,
		selectCard: [1, Infinity],
		discard: false,
		lose: false,
		allowChooseAll: true,
		async content(event, trigger, player) {
			const { target, cards } = event;
			player.awakenSkill(event.name);
			target.addToExpansion({ cards, source: player, animate: "give", gaintag: ["xinfu_zengdao2"] });
			target.addSkill("xinfu_zengdao2");
		},
		ai: {
			order() {
				var player = _status.event.player,
					num = 0;
				if (player.hasCard(card => get.value(card, player) < 0, "e")) {
					return 9;
				}
				for (var i = 1; i < 6; i++) {
					num += player.countEquipableSlot(i);
				}
				if (num <= 2) {
					return 9;
				}
				var targets = player.getStorage("xinfu_weilu_recover"),
					num = 0;
				if (
					player.hp <= 2 ||
					!game.hasPlayer(current => {
						if (player == current || get.attitude(player, current) < 0 || current.hp <= 1) {
							return false;
						}
						for (var arr of targets) {
							if (current == arr[0]) {
								break;
							}
						}
						return current.hp > 2 || current.countCards("hs") > 2;
					})
				) {
					return 1;
				}
				return 0;
			},
			result: {
				target(player, target) {
					if (target.hasValueTarget({ name: "sha", isCard: true })) {
						return ui.selected.cards.length;
					}
					return 0;
				},
			},
		},
	},
	xinfu_zengdao2: {
		trigger: { source: "damageBegin1" },
		forced: true,
		charlotte: true,
		sourceSkill: "xinfu_zengdao",
		filter(event, player) {
			return player.getExpansions("xinfu_zengdao2").length > 0;
		},
		async content(event, trigger, player) {
			const result = await player.chooseCardButton("将一张“刀”置入弃牌堆", player.getExpansions("xinfu_zengdao2"), true).forResult();
			if (result.bool) {
				trigger.num++;
				await player.loseToDiscardpile(result.links);
			}
		},
		marktext: "刀",
		intro: {
			content: "expansion",
			markcount: "expansion",
			onunmark(storage, player) {
				player.removeSkill("xinfu_zengdao2");
			},
		},
	},
};

export const translate = {
	lvqian: "吕虔",
	xinfu_weilu: "威虏",
	xinfu_weilu_info: "锁定技，当你受到伤害后，伤害来源获得一枚「虏」。你的下个出牌阶段开始时，所有有「虏」的角色将体力失去至1点。此阶段结束后，这些角色回复以此法失去的体力。",
	xinfu_zengdao: "赠刀",
	xinfu_zengdao_info: "限定技，出牌阶段，你可以将装备区内的任意张牌置于一名其他角色的武将牌旁，称之为“刀”。该角色造成伤害时，其须移去一张“刀”，然后此伤害+1。",
	xinfu_zengdao2: "赠刀",
	xinfu_zengdao2_info: "",
	"#xinfu_weilu1": "贼人势大，需从长计议。",
	"#xinfu_weilu2": "时机未到，先行撤退。",
	"#xinfu_zengdao1": "有功赏之，有过罚之。",
	"#xinfu_zengdao2": "治军之道，功过分明。",
	"#lvqian:die": "我自泰山郡以来，百姓获安，镇军伐贼，此生已无憾！",
};

export const characterTitle = {
	lvqian: "恩威并诸",
};

export const characterIntro = {
	lvqian: "吕虔（生卒年不详），字子恪。任城国（今山东济宁东南）人。汉末至三国曹魏时期将领。 吕虔有勇有谋，曹操在兖州时，任命他为从事，率领家丁驻守湖陆。后升任泰山太守，与夏侯渊共同镇压济南等地的黄巾军。被推举为秀才，加任骑都尉，仍管辖泰山郡。 曹丕继任魏王后，加吕虔为裨将军，封益寿亭侯。再升任徐州刺史，加任威虏将军。任用王祥为别驾，将民政事务都委托于他，为世人所称赞。曹叡继位后，改封万年亭侯。吕虔死后，其子吕翻世袭万年亭侯。",
};

export const rank = "c";

export const rarity = "junk";
