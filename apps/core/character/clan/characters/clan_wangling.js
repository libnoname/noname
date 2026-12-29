import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	clan_wangling: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["clanbolong", "clanzhongliu"],
		clans: ["太原王氏"],
	},
};

export const skill = {
	//族王凌
	clanbolong: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("he") > 0;
		},
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			const { target } = event;
			let result;
			const num = player.countCards("h");
			const str = "是否交给其" + get.cnNumber(num) + "张牌，然后视为你对其使用一张【酒】？或者点击“取消”，令其交给你一张牌，然后其视为对你使用一张雷【杀】。";

			if (!num || target.countCards("he") < num) {
				result = { bool: false };
			} else {
				result = await target
					.chooseCard(get.translation(player) + "对你发动了【驳龙】", str, num, "he")
					.set("ai", card => {
						if (_status.event.canGive) {
							return 5 + Math.max(0, 3 - _status.event.player.hp) / 1.5 - get.value(card);
						}
						return 0;
					})
					.set(
						"canGive",
						(() => {
							if (get.attitude(target, player) > 1) {
								return true;
							}
							if (!player.hasSha() && player.countCards("h") <= 4) {
								return true;
							}
							const sha = {
								name: "sha",
								nature: "thunder",
								isCard: true,
							};
							if (
								game.hasPlayer(current => {
									return player.canUse(sha, current, true, true) && get.effect(current, sha, player, target) < 0 && !current.countCards("hs", ["shan", "caochuan"]);
								})
							) {
								return false;
							}
							return true;
						})()
					)
					.forResult();
			}

			if (result.bool) {
				const cards = result.cards;
				await target.give(cards, player);
				if (lib.filter.targetEnabled2({ name: "jiu", isCard: true }, target, player)) {
					await target.useCard({ name: "jiu", isCard: true }, player, false);
				}
				return;
			}

			result = await player.chooseCard("驳龙：交给" + get.translation(target) + "一张牌", get.translation(target) + "拒绝给牌，请交给其一张牌然后视为对其使用一张雷【杀】", true, "he").forResult();

			if (result.bool) {
				const cards = result.cards;
				await player.give(cards, target);
				const sha = {
					name: "sha",
					nature: "thunder",
					isCard: true,
				};
				if (player.canUse(sha, target, false, false)) {
					await player.useCard(sha, target, false);
				}
			}
		},
		ai: {
			order(item, player) {
				return get.order({ name: "jiu" }) + 0.01;
			},
			threaten: 2,
			result: {
				target(player, target) {
					if (
						player.hasCard(card => {
							return get.value(card) < 5 && !["shan", "tao", "jiu", "wuxie", "caochuan"].includes(get.name(card));
						}, "he")
					) {
						return -1;
					}
					return 0;
				},
			},
		},
	},
	clanzhongliu: {
		audio: 2,
		audioname: ["clan_wangling", "clan_wangyun", "clan_wanghun", "clan_wanglun", "clan_wangguang", "clan_wangmingshan", "clan_wangchang", "clan_wangshen"],
		trigger: { player: "useCard" },
		forced: true,
		clanSkill: true,
		filter(event, player) {
			if (!event.cards.length) {
				return true;
			}
			return !game.hasPlayer2(current => {
				if (!current.hasClan("太原王氏") && current != player) {
					return false;
				}
				return current.hasHistory("lose", evt => {
					const evtx = evt.relatedEvent || evt.getParent();
					return evtx == event && evt.hs.length > 0;
				});
			});
		},
		async content(event, trigger, player) {
			player.refreshSkill();
		},
	},
};

export const translate = {
	clan_wangling_prefix: "族",
	clan_wangling: "族王凌",
	clanbolong: "驳龙",
	clanbolong_info: "出牌阶段限一次。你可以令一名其他角色选择一项：1.你交给其一张牌，然后视为对其使用一张雷【杀】；2.交给你等同于你手牌数的牌，然后视为对你使用一张【酒】。",
	clanzhongliu: "中流",
	clanzhongliu_info: "宗族技，锁定技。当你使用牌时，若此牌对应的实体牌均不为你或太原王氏角色的手牌，你重置武将牌上的技能的发动次数。",
	"#clanbolong1": "驳者，食虎之兽焉，可摄冢虎。",
	"#clanbolong2": "主上暗弱，当另择明主侍之。",
	"#clan_wangling:die": "淩忠心可鉴，死亦未悔……",
	"#clanzhongliu_clan_wangling1": "王门世代骨鲠，皆为国之柱石。",
	"#clanzhongliu_clan_wangling2": "行舟至中流而遇浪，大风起兮。",
};

export const characterTitle = {
	clan_wangling: "荧惑守斗",
};

export const rank = "b";

export const rarity = "rare";
