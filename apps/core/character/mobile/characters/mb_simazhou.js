import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_simazhou: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["mbbifeng", "mbsuwang"],
		names: "司马|伷",
		groupBorder: "jin",
	},
};

export const skill = {
	//司马伷
	mbbifeng: {
		audio: 3,
		trigger: { target: "useCardToTarget" },
		filter(event, player, name) {
			if (event.targets?.length > 4) {
				return false;
			}
			return ["trick", "basic"].includes(get.type(event.card));
		},
		prompt2(event, player) {
			return `取消你为${get.translation(event.card)}的目标。若如此做，此牌结算完成后若没有其他角色响应此牌，你失去1点体力，否则你摸两张牌。`;
		},
		check(event, player) {
			let cancel = get.effect(player, event.card, event.player, player),
				name = event.card.name;
			if (get.effect(player, { name: "losehp" }, player, player) - cancel > 0) {
				return true;
			}
			if (2 * get.effect(player, { name: "draw" }, player, player) - cancel <= 0) {
				return false;
			}
			const targets = event.targets.filter(current => {
				return player !== current && get.effect(current, event.card, event.player, current) < 0;
			});
			if (name === "sha") {
				return targets.some(target => {
					return target.mayHaveShan(player, "use");
				});
			}
			if (name === "juedou" || name === "nanman") {
				return targets.some(target => {
					return target.mayHaveSha(player, "respond");
				});
			}
			if (name === "wanjian") {
				return targets.some(target => {
					return target.mayHaveShan(player, "respond");
				});
			}
			if (name === "qizhengxiangsheng") {
				return targets.some(target => {
					return target.mayHaveSha(player, "respond") || target.mayHaveShan(player, "respond");
				});
			}
			return false;
		},
		logAudio: () => 1,
		async content(event, trigger, player) {
			player.addTempSkill(event.name + "_effect");
			player.markAuto(event.name + "_effect", [trigger.card]);
			trigger.targets.remove(player);
			trigger.getParent().triggeredTargets2.remove(player);
			trigger.untrigger();
		},
		subSkill: {
			effect: {
				audio: "mbbifeng",
				trigger: { global: "useCardAfter" },
				filter(event, player, name) {
					return player.getStorage("mbbifeng_effect").includes(event.card);
				},
				forced: true,
				popup: false,
				logAudio: () => ["mbbifeng2.mp3", "mbbifeng3.mp3"],
				async content(event, trigger, player) {
					player.unmarkAuto(event.name, [trigger.card]);
					if (!player.getStorage(event.name).length) {
						player.removeSkill(event.name);
					}
					if (
						game.hasPlayer(current => {
							if (current == player) {
								return false;
							}
							let respondEvts = [];
							respondEvts.addArray(current.getHistory("useCard")).addArray(current.getHistory("respond"));
							respondEvts = respondEvts.filter(evt => evt.respondTo).map(evt => evt.respondTo);
							return respondEvts.some(list => {
								return list[1] == trigger.card;
							});
						})
					) {
						player.logSkill(event.name, null, null, null, [3]);
						await player.draw(2);
					} else {
						player.logSkill(event.name, null, null, null, [2]);
						await player.loseHp();
					}
				},
			},
		},
	},
	mbsuwang: {
		audio: 2,
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			if (
				!event.player.hasHistory("useCard", evt => {
					return (evt.stocktargets || []).includes(player) || (evt.targets || []).includes(player);
				})
			) {
				return false;
			}
			if (get.mode() == "versus" && _status.mode == "two") {
				return player.getHistory("damage").reduce((numx, evt) => numx + evt.num, 0) <= 1;
			}
			return !player.hasHistory("damage");
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			const next = player.addToExpansion(get.cards(1), "draw");
			next.gaintag.add(event.name);
			await next;
		},
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		group: "mbsuwang_draw",
		subSkill: {
			draw: {
				audio: "mbsuwang",
				trigger: { player: "phaseDrawBegin1" },
				filter(event, player) {
					return !event.numFixed && player.hasExpansions("mbsuwang");
				},
				prompt2(event, player) {
					const cards = player.getExpansions("mbsuwang");
					return `改为获得${get.translation(cards)}，然后你可以令一名其他角色摸两张牌`;
				},
				check(event, player) {
					const cards = player.getExpansions("mbsuwang");
					return event.num <= cards.length;
				},
				async content(event, trigger, player) {
					const cards = player.getExpansions("mbsuwang");
					trigger.changeToZero();
					if (cards.length) {
						await player.gain(cards, "gain2");
					}
					if (game.hasPlayer(current => current != player)) {
						const result = await player
							.chooseTarget("宿望：你可以令一名其他角色摸两张牌", lib.filter.notMe)
							.set("ai", target => {
								const player = get.player();
								return get.effect(target, { name: "draw" }, player, player);
							})
							.forResult();
						if (result?.bool) {
							player.line(result.targets[0], "green");
							await result.targets[0].draw(2);
						}
					}
				},
			},
		},
	},
};

export const translate = {
	mb_simazhou: "手杀司马伷",
	mb_simazhou_prefix: "手杀",
	mbbifeng: "避锋",
	mbbifeng_info: "你成为一张基本牌或普通锦囊牌的目标时，若此牌目标数不大于4，你可取消之。若如此做，此牌结算完成后若没有其他角色响应此牌，你失去1点体力，否则你摸两张牌。",
	mbsuwang: "宿望",
	mbsuwang_info: "一名角色的回合结束时，若其此回合对你使用过牌且你未受到过伤害，则你将牌堆顶的一张牌置于武将牌上。摸牌阶段开始时，你可以改为获得武将牌上的“宿望”牌，然后你可以令一名其他角色摸两张牌。",
	mbsuwang_info_versus_two: "一名角色的回合结束时，若其此回合对你使用过牌且你本回合受到的伤害值之和不大于1，则你将牌堆顶的一张牌置于武将牌上。摸牌阶段开始时，你可以改为获得武将牌上的“宿望”牌，然后你可以令一名其他角色摸两张牌。",
	"#mbbifeng1": "众士暂避其锋，万不可冲撞圣驾。",
	"#mbbifeng2": "陛下今日所为，实令臣民失望。",
	"#mbbifeng3": "事已至此，当速禀南阙之急。",
	"#mbsuwang1": "居上处事，当极绥怀之仁。",
	"#mbsuwang2": "国治吏和，百姓自存怀化之心。",
	"#mb_simazhou:die": "臣所求唯葬伏太妃陵次，分国封四子而已……",
};

export const characterTitle = {
	mb_simazhou: "温恭克己",
};

export const rank = "am";

export const rarity = "epic";
