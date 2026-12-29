import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	shie: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["liren", "sejianchu"],
	},
};

export const skill = {
	//史阿
	liren: {
		audio: 2,
		forced: true,
		mod: {
			attackRangeFinal(player, num) {
				return 2;
			},
		},
		trigger: {
			global: ["damageSource", "shaMiss", "eventNeutralized"],
		},
		filter(event, player) {
			if (player.countMark("liren") >= 3) {
				return false;
			}
			if (event.card?.name !== "sha") {
				return false;
			}
			if (event.name === "damage") {
				return event.cards?.someInD("od");
			}
			return true;
		},
		intro: {
			content: "本回合已获得#张牌",
		},
		async content(event, trigger, player) {
			player.addTempSkill(`${event.name}_clear`);
			const count = player.countMark(event.name);
			if (trigger.name === "damage") {
				let cards = trigger.cards.filterInD("od");
				cards = cards.slice(0, Math.min(cards.length, 3 - count));
				if (cards.length) {
					player.addMark(event.name, cards.length, false);
					await player.gain({ cards, animate: "gain2" });
				}
			} else {
				player.addMark(event.name, 1, false);
				await player.draw();
			}
		},
		subSkill: {
			clear: {
				charlotte: true,
				onremove(player, skill) {
					player.clearMark(skill.slice(0, -6), false);
				},
			},
		},
	},
	sejianchu: {
		audio: 2,
		derivation: ["jige", "liren"],
		juexingji: true,
		skillAnimation: true,
		animationColor: "gray",
		forced: true,
		trigger: {
			player: "gainAfter",
			global: "loseAsyncAfter",
		},
		filter(event, player) {
			return (
				event.getg(player)?.length &&
				event.getParent("phaseDraw", true)?.player !== player &&
				player
					.getAllHistory("gain", evt => evt.getParent("phaseDraw", true)?.player !== player)
					.reduce((sum, evt) => {
						return sum + evt.cards.length;
					}, 0) >= 5
			);
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.recover();
			const list = get.info(event.name).derivation;
			await player.addSkills(list[0]);
			player.addSkill([`${event.name}_viewAs`, `${event.name}_die`]);
		},
		subSkill: {
			viewAs: {
				charlotte: true,
				mod: {
					cardname(card, player) {
						if (card.name === "shan") {
							return "sha";
						}
					},
				},
			},
			die: {
				audio: "sejianchu",
				charlotte: true,
				trigger: {
					player: "die",
				},
				forceDie: true,
				filter(event, player) {
					return game.hasPlayer(target => target !== player && !target.hasSkill("liren", null, false, false));
				},
				async cost(event, trigger, player) {
					event.result = await player
						.chooseTarget({
							prompt: `剑出：是否令一名其他角色获得${get.poptip("liren")}？`,
							filterTarget(card, player, target) {
								return target !== player && !target.hasSkill("liren", null, false, false);
							},
							ai(target) {
								return get.attitude(get.player(), target) * target.getHp();
							},
						})
						.forResult();
				},
				async content(event, trigger, player) {
					const {
						targets: [target],
					} = event;
					await target.addSkills("liren");
				},
			},
		},
	},
	//小黑子警觉~
	jige: {
		audio: 2,
		trigger: {
			target: "useCardToTarget",
			source: "damageBegin1",
		},
		filter(event, player) {
			if (event.card?.name !== "sha") {
				return false;
			}
			if (event.name === "damage") {
				return event.player !== player && player.countDiscardableCards(player, "h", { name: "sha" }) > 0;
			} else {
				const num = get.number(event.card) || 0;
				return (
					player.countCards("h", (card, player) => {
						return get.name(card) === "sha" && (get.number(card) || 0) > num;
					}) > 0
				);
			}
		},
		logTarget(event, player) {
			return event.name === "damage" ? event.player : null;
		},
		async cost(event, trigger, player) {
			if (trigger.name === "damage") {
				event.result = await player
					.chooseBool({
						prompt: get.prompt(event.skill, trigger.player),
						prompt2: "弃置你与其手牌中所有的【杀】，此牌伤害增加你比其多弃置的牌数",
						choice: get.damageEffect(trigger.player, player, player) > 0,
					})
					.forResult();
			} else {
				const num = get.number(trigger.card) || 0;
				event.result = await player
					.chooseCard({
						prompt: get.prompt(event.skill),
						prompt2: `打出一张点数比${num}大的【杀】抵消${get.translation(trigger.card)}（无点数的牌视为点数0）`,
						filterCard(card) {
							const player2 = get.player();
							if ((get.number(card) || 0) <= get.event().num || get.name(card) !== "sha") {
								return false;
							}
							const mod2 = game.checkMod(card, player2, "unchanged", "cardEnabled2", player2);
							if (mod2 !== "unchanged") {
								return mod2;
							}
							const mod = game.checkMod(card, player2, "unchanged", "cardRespondable", player2);
							if (mod !== "unchanged") {
								return mod;
							}
							return true;
						},
						ai(card) {
							const trigger = get.event().getTrigger();
							const player = get.player();
							const sha = trigger.card;
							if (get.effect(player, sha, trigger.player, player) < 0) {
								return 7.5 - get.value(card);
							}
							return 0;
						},
					})
					.set("num", num)
					.forResult();
			}
		},
		async content(event, trigger, player) {
			if (trigger.name === "damage") {
				const {
					targets: [target],
				} = event;
				const cards = [];
				await game.doAsyncInOrder(
					[player, target],
					async target => {
						let cardsx = target.getCards("h", { name: "sha" });
						if (cardsx.length) {
							const result = await target.modedDiscard({ cards: cardsx, discarder: player }).forResult();
							cardsx = result.cards.slice();
						} else {
							cardsx = [];
						}
						cards.push(cardsx);
					},
					() => 0
				);
				const num = cards[0].length - cards[1].length;
				if (num > 0) {
					trigger.num += num;
				}
			} else {
				const { cards } = event;
				await player.respond({ cards });
				player.addTempSkill(`${event.name}_neutralize`);
				player.markAuto(`${event.name}_neutralize`, trigger.card);
			}
		},
		subSkill: {
			neutralize: {
				charlotte: true,
				silent: true,
				trigger: {
					target: "shaBegin",
				},
				filter(event, player) {
					return player.getStorage("jige_neutralize").includes(event.card);
				},
				onremove: true,
				async content(event, trigger, player) {
					game.log(trigger.card, "被", player, "抵消");
					trigger.neutralize();
				},
			},
		},
	},
};

export const translate = {
	shie: "史阿",
	liren: "砺刃",
	liren_info: "锁定技。①你的攻击范围始终为2。②当【杀】造成伤害后，你获得此【杀】。③当【杀】被抵消后，你摸一张牌。④每回合至多以此法获得三张牌。",
	sejianchu: "剑出",
	sejianchu_info: `觉醒技，你在摸牌阶段外累计获得五张牌后，你回复1点体力并获得${get.poptip("jige")}，本局游戏你所有的【闪】视为【杀】，且你阵亡时可令一名其他角色获得${get.poptip("liren")}。`,
	jige: "击格",
	jige_info: "你成为【杀】的目标时，可打出一张点数比其大的【杀】抵消之（无点数的牌视为点数0）；你对其他角色使用【杀】造成伤害时，可弃置你与其手牌中所有的【杀】，此牌伤害增加你比其多弃置的牌数。",
	"#liren1": "横剑在膝，我有一刃解倒悬。",
	"#liren2": "日月煎一剑，天地自纵横！",
	"#sejianchu1": "剑者，心之刃也，当斩尽天下不平！",
	"#sejianchu2": "三尺青锋在手，江湖又有何惧！",
	"#jige1": "剑心如镜，剑气方可如虹！",
	"#jige2": "剑之所向，万敌皆为刍狗！",
	"#shie:die": "一局未终了，已是歧路人。",
};

export const characterTitle = {
	shie: "传锋承刃",
};

export const rank = "bp";

export const rarity = "epic";
