import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_dongxie: {
		sex: "female",
		group: "qun",
		hp: 3,
		maxHp: 5,
		skills: ["oljiaowei", "olbianyu", "olfengyao"],
	},
};

export const skill = {
	//董翓
	oljiaowei: {
		audio: 2,
		trigger: { player: "useCard" },
		filter(event, player) {
			if (player.countCards("h") <= player.getHp()) {
				return false;
			}
			return get.color(event.card) === "black" && game.hasPlayer(target => target.getHp() <= player.getHp());
		},
		logTarget(event, player) {
			return game.filterPlayer(target => target.getHp() <= player.getHp()).sortBySeat();
		},
		forced: true,
		async content(event, trigger, player) {
			trigger.directHit.addArray(event.targets);
			game.log(event.targets, "不可响应", trigger.card);
		},
		ai: {
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				if (!arg?.card || get.color(arg.card) !== "black") {
					return;
				}
				const filter = card => !ui.selected.cards.includes(card) || arg.card !== card || !arg.card?.cards?.includes(card);
				if (player.countCards("h", filter) <= player.getHp()) {
					return false;
				}
				return arg?.target && arg.target.getHp() <= player.getHp();
			},
		},
		mod: {
			ignoredHandcard(card, player) {
				if (get.color(card) == "black") {
					return true;
				}
			},
			cardDiscardable(card, player, name) {
				if (name == "phaseDiscard" && get.color(card) == "black") {
					return false;
				}
			},
			targetInRange(card, player, target) {
				if (player.countCards("h") <= player.getHp()) {
					return;
				}
				if (target.getHp() <= player.getHp() && get.color(card) == "black") {
					return true;
				}
			},
		},
	},
	olbianyu: {
		audio: 2,
		trigger: {
			source: "damageSource",
			player: "damageEnd",
		},
		filter(event, player) {
			if (!event.card || event.card.name !== "sha") {
				return false;
			}
			return event.player.isIn() && Math.min(event.player.getDamagedHp(), event.player.countCards("h")) > 0;
		},
		forced: true,
		logTarget: "player",
		async content(event, trigger, player) {
			const target = trigger.player,
				num = target.getDamagedHp();
			const result = await player
				.choosePlayerCard(target, true, "h", [1, num])
				.set(
					"prompt",
					(() => {
						return '###鞭御###<div class="text center">令' + get.translation(target) + "至多" + get.cnNumber(num) + "张手牌为无次数限制的【杀】</div>";
					})()
				)
				.forResult();
			if (result?.bool && result.cards?.length) {
				target.addSkill("olbianyu_viewAs");
				target.addGaintag(result.cards, "olbianyu_viewAs");
				if ([player, target].some(current => current.getCards("h").every(card => get.name(card, current) == "sha"))) {
					await player.draw(2);
				}
			}
		},
		subSkill: {
			viewAs: {
				mod: {
					cardname(card) {
						if (get.itemtype(card) === "card" && card.hasGaintag("olbianyu_viewAs")) {
							return "sha";
						}
					},
					cardnature(card) {
						if (get.itemtype(card) === "card" && card.hasGaintag("olbianyu_viewAs")) {
							return false;
						}
					},
					cardUsable(card) {
						const vcard = get.autoViewAs(card);
						if (vcard.name === "sha" && vcard.cards?.length === 1 && vcard.cards[0].hasGaintag("olbianyu_viewAs")) {
							return Infinity;
						}
					},
				},
				charlotte: true,
				onremove: (player, skill) => player.removeGaintag(skill),
				trigger: { player: "useCard1" },
				filter(event, player) {
					if (get.type(event.card) !== "basic") {
						return true;
					}
					if (event.card.name !== "sha" || event.addCount === false) {
						return false;
					}
					if (!event.cards || event.cards.length !== 1) {
						return false;
					}
					return player.hasHistory("lose", evt => {
						const evtx = evt.relatedEvent || evt.getParent();
						if (evtx !== event) {
							return false;
						}
						return Object.keys(evt.gaintag_map).some(i => evt.gaintag_map[i].includes("olbianyu_viewAs"));
					});
				},
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					if (get.type(trigger.card) !== "basic") {
						player.removeSkill(event.name);
					} else {
						trigger.addCount = false;
						const stat = player.getStat().card,
							name = trigger.card.name;
						if (typeof stat[name] == "number") {
							stat[name]--;
						}
						game.log(trigger.card, "不计入次数");
					}
				},
				mark: true,
				intro: { content: "选择的牌视为无次数限制的【杀】直到使用非基本牌" },
			},
		},
	},
	olfengyao: {
		audio: 2,
		trigger: {
			source: "damageBegin1",
			global: ["loseAfter", "loseAsyncAfter", "gainAfter", "equipAfter", "addJudgeAfter", "addToExpansionAfter"],
		},
		filter(event, player) {
			if (event.name === "damage") {
				if (player == event.player) return false;
				return [player, event.player].some(target =>
					target.hasVCard(card => {
						return get.suit(card) === "spade" && lib.filter.cardDiscardable(card, player);
					}, "ej")
				);
			}
			if (player.isHealthy()) {
				return false;
			}
			return game.hasPlayer2(target => event.getl?.(target)?.es?.some(card => get.suit(card, target) === "spade"));
		},
		locked: true,
		async cost(event, trigger, player) {
			if (trigger.name === "damage") {
				const target = trigger.player;
				const dialog = ['###凤瑶###<div class="text center">弃置你或' + get.translation(target) + "场上的一张黑桃牌，令此伤害+1</div>"];
				for (const current of [player, target]) {
					for (const pos of ["e", "j"]) {
						const cards = current.getCards(pos, card => get.suit(card) === "spade" && lib.filter.cardDiscardable(card, player));
						if (cards.length) {
							dialog.push('<div class="text center">' + (current === player ? "你" : get.translation(current)) + "的" + { e: "装备区", j: "判定区" }[pos] + "</div>");
							dialog.push(cards);
						}
					}
				}
				event.result = await player
					.chooseButton(dialog, true)
					.set("ai", button => {
						const player = get.player(),
							card = button.link,
							owner = get.owner(card);
						return -get.attitude(player, owner) * get.value(card, owner);
					})
					.forResult();
				event.result.cards = event.result.links;
				event.result.targets = [target];
			} else {
				event.result = { bool: true };
			}
		},
		async content(event, trigger, player) {
			if (trigger.name === "damage") {
				const owner = get.owner(event.cards[0]);
				await owner.modedDiscard(event.cards);
				trigger.num++;
			} else {
				let num = 0;
				game.countPlayer2(current => {
					const cards = trigger.getl?.(current)?.es?.filter(card => get.suit(card) == "spade");
					if (cards?.length) {
						num += cards.length;
					}
				});
				await player.recover(num);
			}
		},
	},
};

export const translate = {
	ol_dongxie: "OL董翓",
	ol_dongxie_prefix: "OL",
	oljiaowei: "狡威",
	oljiaowei_info: "锁定技。①你的黑色牌不计入手牌上限。②若你的手牌数大于体力值，则你对体力值不大于你的角色使用黑色牌无距离限制，且其无法响应此牌。",
	olbianyu: "鞭御",
	olbianyu_info: "锁定技，当你使用【杀】造成伤害后或受到【杀】造成的伤害后，你选择受伤角色至多X张手牌（X为其已损失的体力值），令这些牌视为无次数限制的【杀】直到其使用非基本牌。然后若你或其手牌均为【杀】，你摸两张牌。",
	olfengyao: "凤瑶",
	olfengyao_info: "锁定技。①每有一张黑桃牌离开装备区后，你回复1点体力。②当你对其他角色造成伤害时，你弃置你或其场上的一张黑桃牌，令此伤害+1。",
	"#oljiaowei1": "巾帼若动起心思，哪还有男人什么事！",
	"#oljiaowei2": "没想到本将军还有这一招吧！",
	"#olbianyu1": "不挨几鞭子，你还出不了力了！",
	"#olbianyu2": "给我向前冲！把敌人杀光！",
	"#olfengyao1": "尔等看好了，我便是凤瑶军统帅！",
	"#olfengyao2": "青丝为刀剑，弑尽敌血点绛唇。",
	"#ol_dongxie:die": "牛家哥哥，我来与你黄泉作伴。",
};

export const characterTitle = {
	ol_dongxie: "魔女",
};

export const rank = "am";

export const rarity = "epic";
