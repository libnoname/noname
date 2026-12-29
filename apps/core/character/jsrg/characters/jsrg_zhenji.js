import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_zhenji: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["jsrgjixiang", "jsrgchengxian"],
	},
};

export const skill = {
	//甄宓
	jsrgjixiang: {
		trigger: {
			global: ["chooseToUseBegin", "chooseToRespondBegin"],
		},
		filter(event, player) {
			if (player != _status.currentPhase) {
				return false;
			}
			if (player == event.player) {
				return false;
			}
			if (!player.countCards("he")) {
				return false;
			}
			return get.inpileVCardList(info => {
				const name = info[2],
					nature = info[3];
				if (info[0] != "basic") {
					return false;
				}
				const card = { name: name, isCard: true };
				if (player.getStorage("jsrgjixiang_record").includes(name)) {
					return false;
				}
				return event.filterCard(card, event.player, event);
			}).length;
		},
		global: "jsrgjixiang_save",
		async cost(event, trigger, player) {
			const list = get.inpileVCardList(info => {
				const name = info[2],
					nature = info[3];
				if (info[0] != "basic") {
					return false;
				}
				const card = { name: name };
				if (player.getStorage("jsrgjixiang_record").includes(name)) {
					return false;
				}
				return trigger.filterCard(card, trigger.player, trigger);
			});
			if (!list.length) {
				return;
			}
			const evt = trigger.getParent();
			const listx = list.map(i => i[2]).toUniqued();
			let names = "";
			for (let i = 0; i < listx.length; i++) {
				names += "【" + get.translation(listx[i]) + "】";
				names += i < listx.length - 2 ? "、" : "或";
			}
			names = names.slice(0, names.length - 1);
			const reason = trigger.name == "chooseToUse" ? "使用" : "打出";
			const used = player.getStorage("jsrgjixiang_record").filter(name => listx.includes(name));
			let str = get.translation(trigger.player) + (evt.card ? "因" + get.translation(evt.card) : "") + "需要" + reason + "一张" + names + "，是否弃置一张牌视为其" + reason + "之" + (used.length ? "（你不能以此法令其" + reason + get.translation(used) + "）" : "") + "？若如此做，你摸一张牌并令〖称贤〗此阶段可发动次数上限+1。";
			event.str = str;
			let result;
			if (list.length == 1) {
				result = { bool: true, links: list };
			} else {
				event.asked = true;
				result = await player
					.chooseButton(["###" + get.prompt(event.skill, trigger.player) + '###<div class="text center">' + str + "</div>", [list, "vcard"]])
					.set("ai", () => Math.random() + 1)
					.forResult();
			}
			if (!result.bool) {
				return;
			}
			event.list = list;
			const name = result.links[0][2],
				nature = result.links[0][3];
			const card = { name: name, nature: nature, isCard: true },
				prompt = event.asked ? "济乡：是否弃置一张牌" + (trigger.filterTarget ? "并选择目标角色" : "") + "？" : get.prompt("jsrgjixiang", trigger.player);
			str = event.asked ? "若如此做，视为" + get.translation(trigger.player) + reason + get.translation(card) + "，然后你摸一张牌并令〖称贤〗此阶段可发动次数上限+1。" : event.str;
			const next = player.chooseCardTarget({
				prompt: prompt,
				prompt2: str,
				filterCard: lib.filter.cardDiscardable,
				position: "he",
				goon: get.attitude(player, trigger.player) > 1 && (evt.card ? get.effect(trigger.player, evt.card, evt.player, player) < 0 : get.effect(trigger.player, { name: event.list[0][2] }, trigger.player, player) > 0),
				ai1(card) {
					if (_status.event.goon) {
						return 6 - get.value(card);
					}
					return 0;
				},
				_get_card: card,
			});
			let keys = ["filterTarget", "selectTarget", "ai2"];
			for (let key of keys) {
				delete next[key];
			}
			for (let i in trigger) {
				if (!(i in next)) {
					next[i] = trigger[i];
				}
			}
			next.filterTargetx = trigger.filterTarget || (() => false);
			next.filterTarget = function (card, player, target) {
				let filter = this.filterTargetx;
				if (typeof filter != "function") {
					filter = () => filter;
				}
				card = _status.event._get_card;
				player = _status.event.getTrigger().player;
				return this.filterTargetx.apply(this, arguments);
			};
			if (typeof next.selectTarget != "number" && typeof next.selectTarget != "function" && get.itemtype(next.selectTarget) != "select") {
				next.selectTarget = -1;
			}
			const result2 = await next.forResult();
			event.result = {
				bool: result2.bool,
				cards: result2.cards,
				targets: result2.targets,
				cost_data: card,
			};
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const card = event.cost_data,
				cardx = event.cards[0];
			const targets = event.targets || [];
			event.targets = targets;
			player.addTempSkill("jsrgjixiang_record");
			player.markAuto("jsrgjixiang_record", [card.name]);
			await player.discard(cardx);
			trigger.untrigger();
			trigger.set("responded", true);
			const result = {
				bool: true,
				card: card,
			};
			if (targets.length) {
				result.targets = targets;
			}
			trigger.result = result;
			await player.draw();
			let phaseName;
			for (const name of lib.phaseName) {
				const evt = trigger.getParent(name);
				if (!evt || evt.name != name) {
					continue;
				}
				phaseName = name;
				break;
			}
			if (phaseName) {
				player.addTempSkill("jsrgjixiang_add", phaseName + "After");
				player.addMark("jsrgjixiang_add", 1, false);
			}
		},
		subSkill: {
			record: {
				charlotte: true,
				onremove: true,
				mark: true,
				marktext: "乡",
				intro: {
					content: "已触发过牌名：$",
				},
			},
			add: {
				charlotte: true,
				onremove: true,
				mark: true,
				intro: {
					markcount: (storage, player) => storage || 0,
					content: (storage, player) => "〖称贤〗可发动次数+" + (storage || 0),
				},
			},
			save: {
				charlotte: true,
				ai: {
					save: true,
					skillTagFilter(player, arg, target) {
						return _status.currentPhase && _status.currentPhase != player && _status.currentPhase.hasSkill("jsrgjixiang") && _status.currentPhase.countCards("he");
					},
				},
			},
		},
	},
	jsrgchengxian: {
		getVCards(event, player) {
			return get.inpileVCardList(info => {
				if (info[0] != "trick") {
					return false;
				}
				const name = info[2],
					nature = info[3],
					infox = get.info({ name: name });
				if (!infox || infox.notarget || !infox.selectTarget) {
					return false;
				}
				if (player.getStorage("jsrgchengxian").includes(name)) {
					return false;
				}
				if (
					!player.hasCard(card => {
						const num = game.countPlayer(current => {
							return player.canUse(card, current);
						});
						if (!num) {
							return false;
						}
						const cardx = { name: name, nature: nature };
						cardx.cards = [card];
						const num2 = game.countPlayer(current => {
							return player.canUse(cardx, current);
						});
						return num == num2;
					}, "hs")
				) {
					return false;
				}
				return event.filterCard(get.autoViewAs({ name: name, nature: nature }, "unsure"), player, event);
			});
		},
		enable: "phaseUse",
		usable(skill, player) {
			return 2 + player.countMark("jsrgjixiang_add");
		},
		filter(event, player) {
			if (!player.countCards("hs")) {
				return false;
			}
			return get.info("jsrgchengxian").getVCards(event, player).length;
		},
		chooseButton: {
			dialog(event, player) {
				const list = get.info("jsrgchengxian").getVCards(event, player);
				return ui.create.dialog("称贤", [list, "vcard"]);
			},
			filter(button, player) {
				return _status.event.getParent().filterCard({ name: button.link[2], nature: button.link[3] }, player, _status.event.getParent());
			},
			check(button) {
				if (_status.event.getParent().type != "phase") {
					return 1;
				}
				const player = _status.event.player;
				if (["wugu", "zhulu_card", "yiyi", "lulitongxin", "lianjunshengyan"].includes(button.link[2])) {
					return 0;
				}
				return player.getUseValue({
					name: button.link[2],
					nature: button.link[3],
				});
			},
			backup(links, player) {
				return {
					audio: "jsrgchengxian",
					filterCard(card, player) {
						const num = game.countPlayer(current => {
							return player.canUse(card, current);
						});
						if (!num) {
							return false;
						}
						const cardx = get.copy(lib.skill.jsrgchengxian_backup.viewAs);
						cardx.cards = [card];
						const num2 = game.countPlayer(current => {
							return player.canUse(cardx, current);
						});
						return num == num2;
					},
					popname: true,
					check(card) {
						return 8 - get.value(card);
					},
					position: "hs",
					viewAs: { name: links[0][2], nature: links[0][3] },
					async precontent(event, trigger, player) {
						player.logSkill("jsrgchengxian");
						if (!player.storage.jsrgchengxian) {
							player.when({ global: "phaseAfter" }).step(async () => {
								player.unmarkSkill("jsrgchengxian");
							});
						}
						player.markAuto("jsrgchengxian", event.result.card?.name);
					},
				};
			},
			prompt(links, player) {
				return "将一张合法目标数与" + (get.translation(links[0][3]) || "") + get.translation(links[0][2]) + "相同的手牌当此牌使用";
			},
		},
		marktext: "贤",
		intro: {
			content: "本回合已因〖称贤〗使用过$",
			onunmark: true,
		},
		ai: {
			order: 6,
			result: {
				player: 1,
			},
		},
	},
};

export const translate = {
	jsrg_zhenji: "承甄宓",
	jsrg_zhenji_prefix: "承",
	jsrgjixiang: "济乡",
	jsrgjixiang_info: `回合内每种牌名限一次。当一名其他角色需要使用或打出一张基本牌时，你可以弃置一张牌令其视为使用或打出之，然后你摸一张牌并令${get.poptip("jsrgchengxian")}于此阶段可发动次数上限+1。`,
	jsrgchengxian: "称贤",
	jsrgchengxian_info: "出牌阶段限两次。你可以将一张手牌当一张本回合未以此法使用过的普通锦囊牌使用（此转化牌须与以此法转化的手牌的合法目标数相同）。",
};

export const characterTitle = {
	jsrg_zhenji: "一顾倾国",
};

export const rank = "d";

export const rarity = "rare";
