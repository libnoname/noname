import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_pangdegong: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["heqia", "yinyi"],
	},
};

export const skill = {
	//庞德公
	heqia: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return game.hasPlayer(current => current.countCards(current == player ? "he" : "h") > 0);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCardTarget({
					prompt: get.prompt(event.skill),
					prompt2: "操作提示：选择要给出的牌和目标角色，或直接选择一名目标角色，令其将牌交给自己",
					filterCard: true,
					position: "he",
					selectCard() {
						if (ui.selected.targets.length && !ui.selected.targets[0].countCards("h")) {
							return [1, Infinity];
						}
						return [0, Infinity];
					},
					filterTarget(card, player, target) {
						if (player == target) {
							return false;
						}
						if (!ui.selected.cards.length) {
							return target.countCards("h") > 0;
						}
						return true;
					},
					allowChooseAll: true,
					ai1(card) {
						if (!get.event().nogive || ui.selected.cards.length) {
							return 0 - get.value(card);
						}
						return 1 / Math.max(1, get.value(card));
					},
					ai2(target) {
						return (get.attitude(get.player(), target) - 0.1) * (ui.selected.cards.length ? 1 : -1);
					},
					nogive: !game.hasPlayer(current => current != player && get.attitude(player, current) <= 0 && current.countCards("h")),
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
				cards,
			} = event;
			let source, num;
			if (cards?.length) {
				await player.give(cards, target);
				source = target;
				num = cards.length;
			} else if (target.countCards("h")) {
				event.source = target;
				const result = await target
					.chooseToGive(player, "he", true, [1, Infinity], `选择交给${get.translation(player)}任意张牌`, "allowChooseAll")
					.set("ai", card => -get.value(card))
					.forResult();
				if (result?.cards?.length) {
					source = player;
					num = result.cards.length;
				}
			}
			event.num = num;
			if (source?.isIn() && source.countCards("h")) {
				const list = get.inpileVCardList(info => {
					if (info[0] != "basic") {
						return false;
					}
					return source.hasUseTarget({ name: info[2], nature: info[3] }, false);
				});
				if (!list.length) {
					return;
				}
				const result = await source
					.chooseButton(["是否将一张手牌当做一种基本牌使用？", [list, "vcard"]])
					.set("ai", button => get.player().getUseValue({ name: button.link[2], nature: button.link[3] }, false))
					.forResult();
				if (!result?.links?.length) {
					return;
				}
				source.addSkill(event.name + "_add");
				const card = { name: result.links[0][2], nature: result.links[0][3] };
				game.broadcastAll(card => {
					lib.skill.heqia_backup.viewAs = card;
				}, card);
				const next = source.chooseToUse();
				next.set("openskilldialog", "将一张手牌当做" + get.translation(card) + "使用");
				next.set("norestore", true);
				next.set("addCount", false);
				next.set("_backupevent", "heqia_backup");
				next.set("custom", {
					add: {},
					replace: { window() {} },
				});
				next.backup("heqia_backup");
				await next;
			}
		},
		subSkill: {
			backup: {
				filterCard(card) {
					return get.itemtype(card) == "card";
				},
				position: "h",
				filterTarget: lib.filter.targetEnabled,
				selectCard: 1,
				check: card => 6 - get.value(card),
				log: false,
			},
			add: {
				charlotte: true,
				trigger: { player: "useCard2" },
				filter(event, player) {
					const evt = event.getParent(2);
					if (evt.name != "heqia" || !event.targets?.length || typeof evt.num != "number" || evt.num <= event.targets.length) {
						return false;
					}
					const { card } = event,
						info = get.info(card);
					if (info.allowMultiple == false) {
						return false;
					}
					if (event.targets && !info.multitarget) {
						return game.hasPlayer(current => {
							return !event.targets.includes(current) && lib.filter.targetEnabled2(card, event.player, current);
						});
					}
					return false;
				},
				async cost(event, trigger, player) {
					player.removeSkill(event.skill);
					const num = trigger.getParent(2).num - trigger.targets.length;
					const prompt2 = "是否为" + get.translation(trigger.card) + "增加至多" + get.cnNumber(num) + "个目标？";
					event.result = await player
						.chooseTarget(prompt2, [1, num], (card, player, target) => {
							return !get.event().targets.includes(target) && lib.filter.targetEnabled2(get.event().card, get.player(), target);
						})
						.set("ai", target => {
							const trigger = get.event().getTrigger();
							const player = get.player();
							return get.effect(target, trigger.card, player, player);
						})
						.set("card", trigger.card)
						.set("targets", trigger.targets)
						.forResult();
				},
				popup: false,
				async content(event, trigger, player) {
					player.line(event.targets);
					game.log(event.targets, "也成为了", trigger.card, "的目标");
					trigger.targets.addArray(event.targets);
				},
			},
		},
	},
	yinyi: {
		audio: 2,
		trigger: { player: "damageBegin1" },
		forced: true,
		usable: 1,
		filter(event, player) {
			return event.source && event.source.hp !== player.hp && !event.hasNature("linked") && event.source.countCards("h") !== player.countCards("h");
		},
		async content(event, trigger, player) {
			trigger.cancel();
		},
		ai: {
			effect: {
				target(card, player, target, current) {
					if (!get.tag(card, "damage")) {
						return;
					}
					if (player.hp === target.hp || lib.linked.includes(get.nature(card))) {
						return;
					}
					const cards = [card];
					if (card.cards && card.cards.length) {
						cards.addArray(card.cards);
					}
					if (ui.selected.cards.length) {
						cards.addArray(ui.selected.cards);
					}
					if (player.countCards("h", cardx => !cards.includes(cardx)) === target.countCards("h")) {
						return;
					}
					return "zeroplayertarget";
				},
			},
		},
	},
};

export const translate = {
	re_pangdegong: "庞德公",
	heqia: "和洽",
	heqia_info: "出牌阶段开始时，你可选择一项：①将任意张牌交给一名其他角色。②令一名有手牌的其他角色交给你任意张牌。然后以此法得到牌的角色可以将一张手牌当作任意基本牌使用（此牌无距离和次数限制），且当其声明使用此牌后，可以为此牌增加至至多X个目标（X为以此法移动的牌数）。",
	yinyi: "隐逸",
	yinyi_info: "锁定技，每回合限一次，当你受到非属性伤害时，若你的手牌数和体力值与伤害来源均不相同，则你防止此伤害。",
	"#heqia1": "和洽不基，贵贱无司。",
	"#heqia2": "教化大行，天下和洽。",
	"#yinyi1": "采山饮河，所以养性。",
	"#yinyi2": "隐于鱼梁，率尔休畅。",
	"#re_pangdegong:die": "终无可避。",
};

export const characterTitle = {
	re_pangdegong: "德懿举世",
};

export const rank = "bp";

export const rarity = "epic";
