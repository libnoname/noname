import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yuanshaoyuanshu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["dclieti", "dcshigong", "dcluankui"],
		names: "袁|绍-袁|术",
	},
};

export const skill = {
	//烈袁绍袁术
	dclieti: {
		trigger: {
			//因为需要兼容联机，所以加上replaceHandcards的时机，该事件是联机时的手气卡事件
			global: ["gameDrawBegin", "replaceHandcardsBegin"],
		},
		forced: true,
		popup: false,
		async content(event, trigger, player) {
			const me = player;
			if (trigger.name == "gameDraw") {
				player.logSkill(event.name);
				const numx = trigger.num;
				trigger.num =
					typeof numx == "function"
						? function (player) {
								if (player == me) {
									return 2 * numx(player);
								}
								return numx(player);
							}
						: function (player) {
								if (player == me) {
									return 2 * numx;
								}
								return numx;
							};
				player.changeSkin({ characterName: "yuanshaoyuanshu" }, "yuanshaoyuanshu_shao");
			}
			if (!trigger.gaintag) {
				trigger.gaintag = {};
			}
			trigger.gaintag[me.playerid] = (num, cards) => {
				const numy = Math.ceil(num / 2);
				return [
					[cards.slice(0, numy), "yuanshaoyuanshu_shu"],
					[cards.slice(numy, num), "yuanshaoyuanshu_shao"],
				];
			};
		},
		mod: {
			cardEnabled2(card, player) {
				if (get.itemtype(card) != "card" || !player.getCards("h").includes(card)) {
					return;
				}
				if (player.hasSkill("dcshigong", null, false, false) && player.storage.dcshigong_first !== false) {
					return;
				}
				if (!card.hasGaintag(lib.skill.dclieti.getName(player))) {
					return false;
				}
			},
			ignoredHandcard(card, player) {
				if (!card.hasGaintag(lib.skill.dclieti.getName(player))) {
					return true;
				}
			},
			cardDiscardable(card, player, name) {
				if (name == "phaseDiscard" && !card.hasGaintag(lib.skill.dclieti.getName(player))) {
					return false;
				}
			},
		},
		getName(player) {
			const name = player.tempname.find(i => i.indexOf("yuanshaoyuanshu") == 0);
			if (name) {
				return name;
			}
			return player.name1;
		},
		group: "dclieti_mark",
		subSkill: {
			mark: {
				trigger: {
					player: "gainBegin",
				},
				filter(event, player) {
					return event.cards?.length;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					if (!trigger.gaintag) {
						trigger.gaintag = [];
					}
					const name = lib.skill.dclieti.getName(player);
					trigger.gaintag.add(name);
				},
			},
		},
	},
	dcshigong: {
		locked: true,
		direct: true,
		trigger: { player: "useCard" },
		filter(event, player) {
			return (
				player
					.getHistory("useCard", evt => {
						return player.hasHistory("lose", evtx => {
							if ((evtx.relatedEvent || evtx.getParent()) != evt) {
								return false;
							}
							return evtx.getl?.(player)?.hs?.length;
						});
					})
					.indexOf(event) == 0
			);
		},
		async content(event, trigger, player) {
			//为false则表示不是第一次使用手牌，因为考虑到技能可能被失效导致第一张手牌受到限制所以用的false来赋值
			player.storage.dcshigong_first = false;
			player.when({ global: "phaseAfter" }).step(async () => {
				delete player.storage.dcshigong_first;
			});
			if (lib.skill.dclieti.getName(player).indexOf("yuanshaoyuanshu") != 0) {
				return false;
			}
			const gaintag = [];
			player.checkHistory("lose", evt => {
				if ((evt.relatedEvent || evt.getParent()) != trigger) {
					return false;
				}
				gaintag.addArray(
					Object.values(evt.gaintag_map)
						.flat()
						.filter(tag => tag.indexOf("yuanshaoyuanshu") == 0)
				);
			});
			if (gaintag.length == 1 && gaintag[0] != lib.skill.dclieti.getName(player)) {
				const name = gaintag[0];
				player
					.when({ player: "useCardAfter" })
					.filter(evt => evt.card == trigger.card)
					.step(async (event, trigger, player) => {
						player.logSkill(event.name);
						player.changeSkin({ characterName: "yuanshaoyuanshu" }, name);
						if (name == "yuanshaoyuanshu_shao") {
							await player.chooseUseTarget({ name: "wanjian", isCard: true }, true);
						}
						if (name == "yuanshaoyuanshu_shu") {
							await player.draw(2);
						}
					});
			}
		},
		ai: {
			combo: "dclieti",
		},
	},
	dcluankui: {
		trigger: {
			source: ["damageSource"],
			player: ["gainAfter"],
			global: ["loseAsyncAfter"],
		},
		filter(event, player) {
			if (event.name == "damage") {
				return player.getHistory("sourceDamage", evt => evt.num).indexOf(event) == 1 && player.countDiscardableCards(player, "h", card => card.hasGaintag("yuanshaoyuanshu_shao"));
			} else {
				return event.getg?.(player)?.length && player.getHistory("gain", evt => evt.cards.length).indexOf(event) == 1 && player.countDiscardableCards(player, "h", card => card.hasGaintag("yuanshaoyuanshu_shu"));
			}
		},
		async cost(event, trigger, player) {
			const name = trigger.name,
				tag = name == "damage" ? "yuanshaoyuanshu_shao" : "yuanshaoyuanshu_shu";
			let str = `###${get.prompt(event.skill)}###`;
			if (name == "damage") {
				str += "弃置一张「袁绍」牌令自己本回合下次造成的伤害翻倍";
			} else {
				str += "弃置一张「袁术」牌令自己本回合下次摸牌翻倍";
			}
			event.result = await player
				.chooseToDiscard(str, "h", "chooseonly", card => card.hasGaintag(get.event().tag))
				.set("tag", tag)
				.set("ai", card => 6 - get.value(card))
				.forResult();
		},
		async content(event, trigger, player) {
			const cards = event.cards,
				name = trigger.name;
			await player.discard(cards);
			if (name == "damage") {
				player.addTempSkill(event.name + "_damage");
			} else {
				player.addTempSkill(event.name + "_draw");
			}
		},
		subSkill: {
			damage: {
				audio: "dcluankui",
				mark: true,
				intro: {
					content: "下次造成伤害翻倍",
				},
				charlotte: true,
				forced: true,
				trigger: { source: "damageBegin1" },
				async content(event, trigger, player) {
					trigger.num *= 2;
					player.removeSkill(event.name);
				},
			},
			draw: {
				audio: "dcluankui",
				mark: true,
				intro: {
					content: "下次摸牌翻倍",
				},
				charlotte: true,
				forced: true,
				trigger: { player: "drawBegin" },
				async content(event, trigger, player) {
					trigger.num *= 2;
					player.removeSkill(event.name);
				},
			},
		},
		ai: {
			combo: "dclieti",
		},
	},
};

export const translate = {
	yuanshaoyuanshu: "烈袁绍袁术",
	yuanshaoyuanshu_prefix: "烈",
	yuanshaoyuanshu_shao: "袁绍",
	yuanshaoyuanshu_shu: "袁术",
	dclieti: "烈悌",
	dclieti_info: "锁定技，游戏开始时，你获得两组初始手牌并增加武将名称标记；当你获得手牌时，根据当前武将为手牌增加武将名标记。你只能使用或打出当前武将标记的手牌。非当前武将标记的手牌不计手牌上限。",
	dcshigong: "世公",
	dcshigong_info: `锁定技，你每回合使用的第一张手牌不受${get.poptip("dclieti")}限制，然后此牌结算后你切换为对应标记的武将。若你因此切换为袁绍，你视为使用一张【万箭齐发】；若你因此切换为袁术，你摸两张牌。`,
	dcluankui: "乱魁",
	dcluankui_info: "你每回合第二次造成伤害后，可以弃置一张「袁绍」牌令自己本回合下次造成的伤害翻倍；你每回合第二次获得牌后，可以弃置一张「袁术」牌令自己本回合下次摸牌翻倍。",
};

export const characterTitle = {
	yuanshaoyuanshu: "同室操戈",
};

export const characterIntro = {
	yuanshaoyuanshu: "请分别查看「袁绍」和「袁术」的武将介绍。",
};

export const rank = "a";

export const rarity = "legend";
