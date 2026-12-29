import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sunyu: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["dcquanshou", "dcshexue"],
	},
};

export const skill = {
	//孙瑜
	dcquanshou: {
		audio: 2,
		trigger: { global: "phaseBegin" },
		filter(event, player) {
			return event.player.countCards("h") <= event.player.maxHp;
		},
		logTarget: "player",
		check(event, player) {
			if (get.attitude(player, event.player) > 0) {
				return true;
			}
			const draw = event.player.maxHp - event.player.countCards("h");
			return draw <= 2 && event.player.getHp(true) - draw >= 1;
		},
		async content(event, trigger, player) {
			const draw = Math.min(5, Math.max(0, trigger.player.maxHp - trigger.player.countCards("h")));
			const friendly = get.attitude(trigger.player, player) > 0;
			const chooseRespond = friendly ? draw < 3 && trigger.player.getCardUsable("sha") <= 1 && (!draw || (draw <= 1 && trigger.player.hasCards("hs", card => get.name(card) === "sha" && trigger.player.hasValueTarget(card)))) : draw < 2 && trigger.player.hasCards("hs", card => trigger.player.hasValueTarget(card));
			const choice = chooseRespond ? "选项二" : "选项一";
			const result = await trigger.player
				.chooseControl({
					choiceList: [`${draw > 0 ? `摸${get.cnNumber(draw)}张牌，然后` : "令"}你本回合使用【杀】的次数上限-1`, `当你本回合使用牌被抵消后，${get.translation(player)}摸一张牌`],
					ai: () => _status.event.choice,
					choice,
					prompt: "劝守：请选择一项",
				})
				.forResult();
			game.log(trigger.player, "选择了", `#y${result.control}`);
			if (result.control === "选项一") {
				if (draw > 0) {
					trigger.player.draw(draw);
				}
				trigger.player.addTempSkill("dcquanshou_sha");
				trigger.player.addMark("dcquanshou_sha", 1, false);
			} else {
				trigger.player.addTempSkill("dcquanshou_respond");
				trigger.player.markAuto("dcquanshou_respond", [player]);
			}
		},
		ai: {
			expose: 0.1,
		},
		subSkill: {
			sha: {
				charlotte: true,
				onremove: true,
				marktext: "守",
				intro: { content: "使用【杀】的次数上限-#" },
				mod: {
					cardUsable(card, player, num) {
						if (card.name === "sha") {
							return num - player.countMark("dcquanshou_sha");
						}
					},
				},
			},
			respond: {
				trigger: { player: ["shaMiss", "eventNeutralized"] },
				filter(event, player) {
					if (event.type !== "card" && event.name !== "_wuxie") {
						return false;
					}
					return player.getStorage("dcquanshou_respond").some(i => i.isIn());
				},
				forced: true,
				popup: false,
				charlotte: true,
				onremove: true,
				marktext: '<span style="text-decoration: line-through;">守</span>',
				intro: { content: "本回合使用的牌被抵消后，$摸一张牌" },
				async content(event, trigger, player) {
					const targets = player.getStorage("dcquanshou_respond");
					targets.sortBySeat();
					for (const target of targets) {
						if (target.isIn()) {
							target.logSkill("dcquanshou_respond", player);
							target.draw();
						}
					}
				},
			},
		},
	},
	dcshexue: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			const cards = lib.skill.dcshexue.getLast();
			return cards.some(card => player.hasUseTarget(card, false));
		},
		getLast() {
			const cards = [];
			for (const current of game.filterPlayer()) {
				const history = current.actionHistory;
				if (history.length < 2) {
					continue;
				}
				if (!history[history.length - 2].isMe) {
					continue;
				}
				const evts = history[history.length - 2].useCard;
				for (const evt of evts.slice().reverse()) {
					if (get.type(evt.card) !== "basic" && get.type(evt.card) !== "trick") {
						continue;
					}
					const evtx = evt.getParent("phaseUse");
					if (evtx && evtx.player === current) {
						cards.push({ name: evt.card.name, nature: evt.card.nature });
					}
				}
			}
			return cards;
		},
		direct: true,
		group: "dcshexue_end",
		async content(event, trigger, player) {
			const cards = lib.skill.dcshexue.getLast().filter(card => player.hasUseTarget(card, false));
			const result = await player
				.chooseButton({
					createDialog: ["设学：是否将一张牌当作其中一张牌使用？", [cards, "vcard"]],
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			const card = result.links[0];
			game.broadcastAll(card => {
				lib.skill.dcshexue_backup.viewAs = card;
			}, card);
			const next = player.chooseToUse();
			next.set("openskilldialog", `###${get.prompt("dcshexue")}###将一张牌当做${get.translation(card.nature) || ""}【${get.translation(card.name)}】使用`);
			next.set("norestore", true);
			next.set("addCount", false);
			next.set("_backupevent", "dcshexue_backup");
			next.set("custom", {
				add: {},
				replace: { window() {} },
			});
			next.backup("dcshexue_backup");
			await next;
		},
		subSkill: {
			backup: {
				audio: "dcshexue",
				filterCard(card) {
					return get.itemtype(card) === "card";
				},
				filterTarget: lib.filter.targetEnabled,
				position: "hes",
				selectCard: 1,
				check: card => 6 - get.value(card),
				popname: true,
			},
			end: {
				audio: "dcshexue",
				trigger: { player: "phaseUseEnd" },
				filter(event, player) {
					return player.getHistory("useCard", evt => evt.getParent("phaseUse") === event && (get.type(evt.card) === "basic" || get.type(evt.card) === "trick")).length;
				},
				prompt2(event, player) {
					return "令下一回合的角色于其出牌阶段开始时选择是否将一张牌当做你本阶段使用过的一张基本牌或普通锦囊牌使用？";
				},
				check(event, player) {
					const evt = event.getParent("phase").getParent();
					let nextPlayer = player.getNext();
					if (evt && evt.next && evt.next.length) {
						nextPlayer = evt.next[0].player;
					}
					return get.attitude(player, nextPlayer) > 0;
				},
				async content(event, trigger, player) {
					const history = player.getHistory("useCard", evt => evt.getParent("phaseUse") === trigger && (get.type(evt.card) === "basic" || get.type(evt.card) === "trick"));
					player.addSkill("dcshexue_studyclear");
					if (!player.storage.dcshexue_studyclear) {
						player.storage.dcshexue_studyclear = [];
					}
					history.forEach(evt => {
						const card = { name: evt.card.name, nature: evt.card.nature };
						player.storage.dcshexue_studyclear.push(card);
					});
				},
			},
			study: {
				trigger: { player: "phaseUseBegin" },
				filter(event, player) {
					return player.getStorage("dcshexue_study").some(i => event.player.hasUseTarget(i, false));
				},
				onremove: true,
				charlotte: true,
				direct: true,
				async content(event, trigger, player) {
					const cards = player.getStorage("dcshexue_study");
					const result = await player
						.chooseButton({
							createDialog: ["设学：是否将一张牌当作其中一张牌使用？", [cards, "vcard"]],
							ai: button => get.event().player.getUseValue(button.link, false),
						})
						.forResult();
					if (!result.bool) {
						return;
					}
					const card = result.links[0];
					if (!trigger.player.hasUseTarget(card, false)) {
						return;
					}
					game.broadcastAll(card => {
						lib.skill.dcshexue_backup.viewAs = card;
						lib.skill.dcshexue_backup.prompt = `设学：是否将一张牌当做${get.translation(card)}使用？`;
					}, card);
					await trigger.player
						.chooseToUse()
						.set(
							"openskilldialog",
							`###${get.prompt("dcshexue_study")}###
							将一张牌当做${get.translation(card.nature) || ""}【${get.translation(card.name)}】使用`
						)
						.set("norestore", true)
						.set("addCount", false)
						.set("_backupevent", "dcshexue_backup")
						.set("custom", {
							add: {},
							replace: { window() {} },
						})
						.backup("dcshexue_backup");
				},
			},
			studyclear: {
				trigger: { global: "phaseBegin" },
				charlotte: true,
				forceDie: true,
				silent: true,
				onremove: true,
				lastDo: true,
				async content(event, trigger, player) {
					trigger.player.addTempSkill("dcshexue_study");
					if (!trigger.player.storage.dcshexue_study) {
						trigger.player.storage.dcshexue_study = [];
					}
					trigger.player.storage.dcshexue_study = trigger.player.storage.dcshexue_study.concat(player.getStorage("dcshexue_studyclear"));
					player.removeSkill("dcshexue_studyclear");
				},
			},
		},
	},
};

export const translate = {
	sunyu: "孙瑜",
	dcquanshou: "劝守",
	dcquanshou_info: "一名角色的回合开始时，若其手牌数不大于其体力上限，你可以令其选择一项：1.将手牌摸至体力上限，然后本回合使用【杀】的次数上限-1（至多摸五张）；2.其本回合使用牌被抵消后，你摸一张牌。",
	dcshexue: "设学",
	dcshexue_info: `①出牌阶段开始时，你可以将一张牌当做上回合的角色于其出牌阶段内使用的一张基本牌或普通锦囊牌使用。②出牌阶段结束时，你可以令下回合的角色于其出牌阶段开始时可以将一张牌当做你于此阶段内使用的一张基本牌或普通锦囊牌使用（一名角色因此技能使用的牌均无距离和次数限制）。`,
	"#dcquanshou1": "曹军势大，不可刚其锋。",
	"#dcquanshou2": "持重待守，不战而胜十万雄兵。",
	"#dcshexue1": "虽为武夫，亦需极目汗青。",
	"#dcshexue2": "武可靖天下，然不能定天下。",
	"#sunyu:die": "孙氏始得江东，奈何魂归黄泉……",
};

export const characterTitle = {
	sunyu: "镇据边陲",
};

export const characterIntro = {
	sunyu: "孙瑜（177年－215年），字仲异，吴郡富春（今浙江富阳）人，孙坚之弟孙静的次子，孙权的堂兄。官至奋威将军、丹杨太守。孙瑜初以恭义校尉的身份统领士兵，曾跟随周瑜、孙权等人征战，擅于安抚部下、招降纳顺。孙瑜爱读古籍，又请学者马普来为将领官员的子弟讲学，于是东吴开始设立学官。215年，孙瑜去世，时年三十九岁。",
};

export const rank = "am";

export const rarity = "epic";
