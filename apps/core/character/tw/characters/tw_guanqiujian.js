import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_guanqiujian: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["twzhengrong", "twhongju"],
		names: "毌丘|俭",
		dieAudios: ["guanqiujian"],
	},
};

export const skill = {
	//母兵脸
	twzhengrong: {
		audio: "drlt_zhenrong",
		trigger: { player: "useCardAfter", source: "damageSource" },
		filter(event, player) {
			if (!event.isPhaseUsing(player)) {
				return false;
			}
			if (event.name === "damage") {
				return player.getHistory("sourceDamage", evt => evt.getParent("phaseUse") === event.getParent("phaseUse")).indexOf(event) === 0;
			}
			if (!event.targets || event.targets.every(target => target === player)) {
				return false;
			}
			return player.getAllHistory("useCard", evt => evt.isPhaseUsing(player) && !evt.targets.every(target => target === player)).indexOf(event) % 2 === 1;
		},
		async cost(event, trigger, player) {
			if (!game.hasPlayer(target => target !== player && target.hasCards("he"))) {
				event.result = { bool: false };
				return;
			}
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: "将一名其他角色的一张牌置于武将牌上，称为“荣”",
					filterTarget: (card, player, target) => target !== player && target.hasCards("he"),
					ai: target => get.effect(target, { name: "guohe_copy2" }, player, player),
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			event.target = target;
			const cardResult = await player.choosePlayerCard({ target, position: "he", forced: true }).forResult();
			if (cardResult.bool) {
				const next = player.addToExpansion({
					cards: cardResult.links,
					source: target,
					animate: "give",
				});
				next.gaintag.add("twzhengrong");
				await next;
			}
		},
		marktext: "荣",
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile({ cards });
			}
		},
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
	},
	twhongju: {
		derivation: ["twqingce", "twsaotao"],
		audio: "drlt_hongju",
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "thunder",
		filter(event, player) {
			return player.getExpansions("twzhengrong").length >= 3;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.draw(player.getExpansions("twzhengrong").length);
			if (player.hasCards("h")) {
				const moveResult = await player
					.chooseToMove({
						prompt: "鸿举：请选择要交换的手牌和“荣”",
						list: [
							[`${get.translation(player)}（你）的“荣”`, player.getExpansions("twzhengrong"), "twzhengrong_tag"],
							["手牌区", player.getCards("h")],
						],
						processAI: list => {
							const player = _status.event.player;
							const cards = list[0][1].concat(list[1][1]).sort((a, b) => player.getUseValue(a) - player.getUseValue(b));
							const expansionCards = cards.splice(0, player.getExpansions("twzhengrong").length);
							return [expansionCards, cards];
						},
					})
					.set("filterMove", (from, to) => typeof to !== "number")
					.forResult();
				if (moveResult.bool) {
					const pushs = moveResult.moved[0];
					const gains = moveResult.moved[1];
					pushs.removeArray(player.getExpansions("twzhengrong"));
					gains.removeArray(player.getCards("h"));
					if (pushs.length && pushs.length === gains.length) {
						await player.addToExpansion({ cards: pushs, source: player, animate: "giveAuto", gaintag: ["twzhengrong"] });
						game.log(player, "将", pushs, "作为“荣”置于武将牌上");
						await player.gain({ cards: gains, animate: "gain2" });
					}
				}
			}

			player.addSkills("twqingce");
			const gainSaotao = await player
				.chooseBool({
					prompt: "是否减1点体力上限并获得〖扫讨〗？",
					ai: () => _status.event.bool,
				})
				.set("bool", player.isDamaged() && player.countCards("h") >= 3 && Math.random() < 0.5)
				.forResult();
			if (gainSaotao?.bool) {
				await player.loseMaxHp();
				player.addSkills("twsaotao");
				await game.delayx();
			}
		},
		ai: {
			combo: "twzhengrong",
		},
	},
	twqingce: {
		enable: "phaseUse",
		audio: "drlt_qingce",
		filter(event, player) {
			return player.getExpansions("twzhengrong").length > 0;
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("清侧：请选择要移去的“荣”", player.getExpansions("twzhengrong"), "hidden");
			},
			backup(links, player) {
				return {
					card: links[0],
					filterCard() {
						return false;
					},
					selectCard: -1,
					filterTarget(card, player, target) {
						return target.countDiscardableCards(player, "hej") > 0;
					},
					delay: false,
					audio: "drlt_qingce",
					content: lib.skill.twqingce.contentx,
					ai: {
						result: {
							target(player, target) {
								return get.effect(target, { name: "guohe" }, player, target);
							},
						},
					},
				};
			},
			prompt: () => "弃置一名角色区域内的一张牌",
		},
		async contentx(event, trigger, player) {
			const { target } = event;
			const card = lib.skill.twqingce_backup.card;
			await player.loseToDiscardpile({ cards: [card] });
			if (target.hasDiscardableCards(player, "hej")) {
				await player.discardPlayerCard({
					target,
					position: "hej",
					forced: true,
				});
			}
		},
		ai: {
			combo: "twzhengrong",
			order: 8,
			result: {
				player(player) {
					if (game.hasPlayer(target => get.effect(target, { name: "guohe" }, player, player) > 4 * Math.max(0, 5 - player.getExpansions("twzhengrong").length))) {
						return 1;
					}
					return 0;
				},
			},
		},
	},
	twsaotao: {
		trigger: { player: "useCard" },
		filter(event, player) {
			return event.card.name == "sha" || get.type(event.card) == "trick";
		},
		forced: true,
		async content(event, trigger, player) {
			trigger.directHit.addArray(game.players);
			game.log(trigger.card, "不可被响应");
		},
		ai: { directHit_ai: true },
	},
};

export const translate = {
	tw_guanqiujian: "TW毌丘俭",
	tw_guanqiujian_prefix: "TW",
	twzhengrong: "征荣",
	twzhengrong_tag: "荣",
	twzhengrong_info: "当你于出牌阶段使用牌结算结束后，若此牌为你于本局游戏你的出牌阶段内使用的第偶数张指定了其他角色为目标的牌，或你于出牌阶段第一次造成伤害后，你可以将一名其他角色的一张牌置于你的武将牌上，称为“荣”。",
	twhongju: "鸿举",
	twhongju_info: `觉醒技，准备阶段，若你的“荣”数不小于3，你摸等同于“荣”数的牌，且可以用任意手牌交换等量的“荣”，获得${get.poptip("twqingce")}，然后可以减1点体力上限并获得${get.poptip("twsaotao")}。`,
	twqingce: "清侧",
	twqingce_backup: "清侧",
	twqingce_info: "出牌阶段，你可以将一张“荣”置入弃牌堆并选择一名区域内有牌的角色，你弃置其区域里的一张牌。",
	twsaotao: "扫讨",
	twsaotao_info: "锁定技，你使用【杀】和普通锦囊牌不能被响应。",
};

export const characterTitle = {
	tw_guanqiujian: "威震四夷",
};

export const rank = "ap";

export const rarity = "legend";
