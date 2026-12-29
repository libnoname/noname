import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_dongzhuo: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["jsrgguanshi", "jsrgcangxiong", "jsrgjiebing"],
	},
};

export const skill = {
	//董卓
	jsrgguanshi: {
		enable: "phaseUse",
		usable: 1,
		viewAs: { name: "huogong" },
		viewAsFilter(player) {
			return player.hasCard(card => get.name(card) === "sha", "hs");
		},
		filterCard(card) {
			return get.name(card) === "sha";
		},
		selectTarget: [1, Infinity],
		onuse(result, player) {
			player.addTempSkill("jsrgguanshi_effect");
		},
		position: "hs",
		selectTargetAi(card) {
			let cache = _status.event.getTempCache("jsrgguanshi", "targets");
			if (Array.isArray(cache)) {
				return cache.length;
			}
			let player = _status.event.player,
				targets = [],
				shas = player.mayHaveSha(
					player,
					"respond",
					player.getCards("h", i => {
						return card === i;
					})
				);
			game.countPlayer(tar => {
				if (player === tar) {
					return;
				}
				let eff = get.effect(tar, get.autoViewAs({ name: "juedou" }, [card]), player, player);
				if (eff <= 0) {
					return;
				}
				if (get.attitude(player, tar) > 0) {
					targets.push([tar, eff, 0]);
				} else {
					targets.push([tar, eff, tar.mayHaveSha(player, "respond", null, "count")]);
				}
			});
			targets.sort((a, b) => {
				if (!a[2]) {
					return -1;
				}
				if (!b[2]) {
					return 1;
				}
				return b[1] / b[2] - a[1] / a[2];
			});
			for (let i = 0; i < targets.length; i++) {
				if (targets[i][2] > shas) {
					targets = targets.slice(0, i);
					break;
				} else {
					shas -= targets[i][2];
				}
			}
			_status.event.putTempCache("jsrgguanshi", "targets", targets);
			return targets.length;
		},
		check(card) {
			let num = lib.skill.jsrgguanshi.selectTargetAi(card);
			if (!num) {
				return -1;
			}
			if (num === 1) {
				return 4 - get.value(card);
			}
			return num + 5 - get.value(card);
		},
		ai: {
			order: 9,
			result: {
				player(player, target) {
					let tars = _status.event.getTempCache("jsrgguanshi", "targets");
					if (!tars) {
						return lib.card.juedou.ai.result.player(player, target);
					}
					return 0;
				},
				target(player, target) {
					let tars = _status.event.getTempCache("jsrgguanshi", "targets");
					if (!tars) {
						return lib.card.juedou.ai.result.target(player, target);
					}
					for (let tar of tars) {
						if (tar[0] === target) {
							return tar[1] / get.attitude(player, target);
						}
					}
					return 0;
				},
			},
		},
		subSkill: {
			effect: {
				trigger: { player: ["useCardToBefore", "useCardToAfter", "useCardToExcluded", "useCardToOmitted", "useCardToCancelled", "eventNeutralized"] },
				forced: true,
				charlotte: true,
				popup: false,
				firstDo: true,
				priority: 100,
				filter(event, player, name) {
					if (event.type !== "card" || event.skill !== "jsrgguanshi") {
						return false;
					}
					const isUnhurted = event.card.storage?.jsrgguanshi;
					if (name === "useCardToBefore") {
						return isUnhurted;
					}
					return (
						!isUnhurted &&
						event.target &&
						!player.hasHistory("sourceDamage", evt => {
							return evt.card === event.card && evt.getParent() === event;
						})
					);
				},
				async content(event, trigger, player) {
					if (event.triggername === "useCardToBefore") {
						trigger.setContent(lib.card.juedou.content);
					} else {
						const card = trigger.card;
						if (!card.storage) {
							card.storage = {};
						}
						card.storage.jsrgguanshi = true;
					}
				},
			},
		},
	},
	jsrgcangxiong: {
		trigger: {
			player: "loseAfter",
			global: ["gainAfter", "loseAsyncAfter"],
		},
		getIndex(event, player, triggername) {
			if (event.type === "discard") {
				return event.getl(player).cards2 || [];
			} else if (event.name === "gain") {
				if (event.player === player) {
					return;
				}
				const cardsGained = event.getg(event.player),
					cardsLost = event.getl(player).cards2;
				return cardsLost.filter(card => cardsGained.includes(card));
			} else if (event.name === "loseAsync" && event.type === "gain") {
				const cardsLost = event.getl(player).cards2;
				if (!cardsLost.length) {
					return [];
				}
				const cardsGained = [];
				game.countPlayer2(
					current => {
						if (current !== player) {
							cardsGained.addArray(event.getg(current));
						}
					},
					null,
					true
				);
				return cardsLost.filter(card => cardsGained.includes(card));
			}
			return [];
		},
		filter(event, player, name, card) {
			if (player.isDisabledJudge()) {
				return false;
			}
			if (event.type === "discard") {
				return get.position(card, true) === "d";
			} else {
				const owner = game.findPlayer2(
					current => {
						return current !== player && event.getg(current).includes(card);
					},
					null,
					true
				);
				return owner.getCards("h").includes(card);
			}
		},
		prompt2(event, player, name, card) {
			return `将${get.translation(card)}作为蓄谋牌置入判定区${player.isPhaseUsing() ? "，然后摸一张牌。" : ""}`;
		},
		async content(event, trigger, player) {
			const card = event.indexedData;
			if (get.position(card) === "d") {
				player.$gain2(card, false);
				game.log(player, "使用", card, "进行了明目张胆的蓄谋");
			} else {
				get.owner(card).$giveAuto(card, player, false);
			}
			await game.delayx();
			await player.addJudge({ name: "xumou_jsrg" }, [card]);
			if (player.isPhaseUsing()) {
				await player.draw();
			}
		},
	},
	jsrgjiebing: {
		derivation: "jsrgbaowei",
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		juexingji: true,
		seatRelated: true,
		skillAnimation: true,
		animationColor: "gray",
		filter(event, player) {
			const target = lib.skill.jsrgjiebing.getZhugong(player);
			return (
				target &&
				player.countCards("j", card => {
					return (card.viewAs || card.name) == "xumou_jsrg";
				}) > target.getHp()
			);
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.gainMaxHp(2);
			await player.recover(2);
			await player.addSkills("jsrgbaowei");
		},
		ai: {
			combo: "jsrgcangxiong",
		},
		getZhugong(player) {
			const mode = get.mode();
			if (mode === "identity") {
				if (_status.mode === "purple") {
					return game.findPlayer2(current => {
						return current.isZhu2() && current.identity.slice(0, 1) === player.identity.slice(0, 1);
					});
				}
				return game.findPlayer2(current => current.isZhu2());
			} else {
				return game.findPlayer2(current => current.getSeatNum() === 1);
			}
		},
	},
	jsrgbaowei: {
		trigger: { player: "phaseJieshuBegin" },
		forced: true,
		filter(event, player) {
			return game.hasPlayer(current => {
				return current !== player && (current.getHistory("useCard").length > 0 || current.getHistory("respond").length > 0);
			});
		},
		async content(event, trigger, player) {
			const targets = game.filterPlayer(current => current !== player && (current.getHistory("useCard").length > 0 || current.getHistory("respond").length > 0));
			if (targets.length > 2) {
				await player.loseHp(2);
			} else {
				let target;
				if (targets.length === 1) {
					target = targets[0];
				} else {
					target = (
						await player
							.chooseTarget(true, "暴威：对一名目标角色造成2点伤害", (card, player, target) => {
								return get.event().targets.includes(target);
							})
							.set("targets", targets)
							.set("ai", target => {
								const player = get.player();
								return get.damageEffect(target, player, player) * (1.1 - get.sgn(get.attitude(player, target)));
							})
							.forResult()
					).targets[0];
				}
				player.line(target, "green");
				await target.damage(2);
			}
		},
		ai: {
			//这里应该写一个强命AI，但是比较麻烦，可能还要写全局AI技能，先摆了
		},
	},
};

export const translate = {
	jsrg_dongzhuo: "衰董卓",
	jsrg_dongzhuo_prefix: "衰",
	jsrgguanshi: "观势",
	jsrgguanshi_info: "出牌阶段限一次，你可以将【杀】当作【火攻】对任意名角色使用。当此【火攻】对一名目标角色结算结束后，若未对其造成伤害，则此牌对其余目标角色改为以【决斗】的形式结算。",
	jsrgcangxiong: "藏凶",
	jsrgcangxiong_info: "当你因弃置或被其他角色得到牌而失去一张牌后，你可以用此牌蓄谋。然后若此时在你的出牌阶段内，则你摸一张牌。",
	jsrgjiebing: "劫柄",
	jsrgjiebing_info_identity: `觉醒技，准备阶段，若你的蓄谋牌数大于主公的体力值，则你加２点体力上限并回复２点体力，然后获得${get.poptip("jsrgbaowei")}。`,
	jsrgjiebing_info: `觉醒技，准备阶段，若你的蓄谋牌数大于一号位的体力值，则你加２点体力上限并回复２点体力，然后获得${get.poptip("jsrgbaowei")}。`,
	jsrgbaowei: "暴威",
	jsrgbaowei_info: "锁定技，结束阶段，若本回合内使用或打出过牌的其他角色数：大于２，则你失去２点体力；不大于２，则你对其中一名角色造成２点伤害。",
};

export const characterTitle = {
	jsrg_dongzhuo: "华夏震栗",
};

export const rank = "bm";

export const rarity = "junk";
