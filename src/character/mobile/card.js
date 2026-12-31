import { lib, game, ui, get, ai, _status } from "noname";

const cards = {
	//魔曹植的“酒”
	mbchouli: {
		audio(card, sex) {
			const player = get.player();
			if (_status.mbyousijing?.includes(player)) {
				return ["mbchouli3", "mbchouli4"].randomGet();
			}
			return ["mbchouli1", "mbchouli2"].randomGet();
		},
		fullskin: true,
		derivation: "mb_dm_caozhi",
		global: ["mbchouli"],
		type: "basic",
		toself: true,
		enable(event, player) {
			return true;
		},
		lianheng: true,
		logv: false,
		savable(card, player, dying) {
			return dying === player || player.hasSkillTag("jiuOther", null, dying, true);
		},
		usable: 1,
		selectTarget: -1,
		modTarget: true,
		filterTarget(card, player, target) {
			return target === player;
		},
		async content(event, trigger, player) {
			const target = event.target;
			const targets = event.targets;
			const cards = event.cards;
			let card = event.card;
			if (typeof event.baseDamage !== "number") {
				event.baseDamage = 1;
			}
			if (target.isDying() || event.getParent(2).type === "dying") {
				target.recover();

				const useEvent = event.getParent();
				const stat = player.getStat().card;
				// 引擎实际记入 stat.card 的牌名：使用愁醴时是 mbchouli，使用酒时是 jiu
				const usedName = useEvent?.card?.name;

				if (useEvent?.name === "useCard" && useEvent.addCount !== false && !useEvent._jiuCountRefunded && usedName && stat[usedName] > 0) {
					stat[usedName]--;
					useEvent._jiuCountRefunded = true;
				}
			} else {
				game.addVideo("jiuNode", target, true);
				if (cards && cards.length) {
					card = cards[0];
				}
				if (!target.storage.jiu) {
					target.storage.jiu = 0;
				}
				target.storage.jiu += event.baseDamage;
				game.broadcastAll(
					(target, card, gain2) => {
						target.addSkill("jiu");
						if (!target.node.jiu && lib.config.jiu_effect) {
							target.node.jiu = ui.create.div(".playerjiu", target.node.avatar);
							target.node.jiu2 = ui.create.div(".playerjiu", target.node.avatar2);
						}
						if (gain2 && card.clone && (card.clone.parentNode === target.parentNode || card.clone.parentNode === ui.arena)) {
							card.clone.moveDelete(target);
						}
					},
					target,
					card,
					target === targets[0] && cards.length === 1
				);
				if (target === targets[0] && cards.length === 1) {
					if (card.clone && (card.clone.parentNode === target.parentNode || card.clone.parentNode === ui.arena)) {
						game.addVideo("gain2", target, get.cardsInfo([card]));
					}
				}
			}
		},
		ai: {
			basic: {
				useful: (card, i) => {
					if (_status.event.player.hp > 1) {
						if (i === 0) {
							return 4;
						}
						return 1;
					}
					if (i === 0) {
						return 7.3;
					}
					return 3;
				},
				value: (card, player, i) => {
					if (player.hp > 1) {
						if (i === 0) {
							return 5;
						}
						return 1;
					}
					if (i === 0) {
						return 7.3;
					}
					return 3;
				},
			},
			order(item, player) {
				if (_status.event.dying) {
					return 9;
				}
				const sha = get.order({ name: "sha" });
				if (sha <= 0) {
					return 0;
				}
				let usable = player.getCardUsable("sha");
				if (usable < 2 && player.hasCard(i => get.name(i, player) === "zhuge", "hs")) {
					usable = Infinity;
				}
				const shas = Math.min(usable, player.mayHaveSha(player, "use", item, "count"));
				if (shas !== 1 || (lib.config.mode === "stone" && !player.isMin() && player.getActCount() + 1 >= player.actcount)) {
					return 0;
				}
				return sha + 0.2;
			},
			result: {
				target: (player, target, card) => {
					if (target && target.isDying()) {
						return 2;
					}
					if (!target || target._jiu_temp || !target.isPhaseUsing()) {
						return 0;
					}
					let effs = { order: 0 };
					let temp;
					target.getCards("hs", i => {
						if (get.name(i) !== "sha" || ui.selected.cards.includes(i)) {
							return false;
						}
						temp = get.order(i, target);
						if (temp < effs.order) {
							return false;
						}
						if (temp > effs.order) {
							effs = { order: temp };
						}
						effs[i.cardid] = {
							card: i,
							target: null,
							eff: 0,
						};
					});
					delete effs.order;
					for (const i in effs) {
						if (!lib.filter.filterCard(effs[i].card, target)) {
							continue;
						}
						game.filterPlayer(current => {
							if (get.attitude(target, current) >= 0 || !target.canUse(effs[i].card, current, null, true) || current.hasSkillTag("filterDamage", null, { player: target, card: effs[i].card, jiu: true })) {
								return false;
							}
							temp = get.effect(current, effs[i].card, target, player);
							if (temp <= effs[i].eff) {
								return false;
							}
							effs[i].target = current;
							effs[i].eff = temp;
							return false;
						});
						if (!effs[i].target) {
							continue;
						}
						if (
							target.hasSkillTag("directHit_ai", true, { target: effs[i].target, card: i }, true) ||
							//(Math.min(target.getCardUsable("sha"), target.mayHaveSha(player, "use", item, "count")) === 1 && (
							target.needsToDiscard() > Math.max(0, 3 - target.hp) ||
							!effs[i].target.mayHaveShan(player, "use")
							//))
						) {
							delete target._jiu_temp;
							return 1;
						}
					}
					delete target._jiu_temp;
					return 0;
				},
			},
			tag: {
				save: 1,
				recover: 0.1,
			},
		},
	},
	//神肘不疑的五灵卡牌
	//何意味，不是手刹神华佗吗
	wuqinxi_hu: {
		fullskin: true,
		noname: true,
	},
	wuqinxi_lu: {
		fullskin: true,
		noname: true,
	},
	wuqinxi_xiong: {
		fullskin: true,
		noname: true,
	},
	wuqinxi_yuan: {
		fullskin: true,
		noname: true,
	},
	wuqinxi_he: {
		fullskin: true,
		noname: true,
	},
	hefei_xianjian: {
		derivation: "hefei_yuejin",
		fullskin: true,
		image: "image/card/hefei_xianjian.png",
		type: "equip",
	},
	cz_liulongcanjia: {
		fullskin: true,
		cardimage: "liulongcanjia",
		derivation: "mb_caozhi",
		cardcolor: "heart",
		type: "equip",
		subtype: "equip5",
		skills: ["cz_liulongcanjia_skill"],
	},
	ly_piliche: {
		fullskin: true,
		//vanish:true,
		derivation: "liuye",
		cardcolor: "diamond",
		type: "equip",
		subtype: "equip1",
		distance: { attackFrom: -8 },
		skills: ["ly_piliche"],
		//destroy:'polu'
	},
	wolong_card: {
		type: "takaramono",
		fullskin: true,
		//derivation:"pangdegong",
	},
	fengchu_card: {
		type: "takaramono",
		fullskin: true,
		//derivation:"pangdegong",
	},
	xuanjian_card: {
		fullskin: true,
		type: "takaramono",
		//derivation:"pangdegong",
	},
	shuijing_card: {
		fullskin: true,
		type: "takaramono",
		//derivation:"pangdegong",
	},
	rewrite_bagua: {
		derivation: "majun",
		//cardimage:"bagua",
		fullskin: true,
		type: "equip",
		subtype: "equip2",
		ai: {
			basic: {
				equipValue: 7.5,
			},
		},
		skills: ["rw_bagua_skill"],
	},
	rewrite_baiyin: {
		derivation: "majun",
		fullskin: true,
		//cardimage:"baiyin",
		type: "equip",
		subtype: "equip2",
		loseDelay: false,
		async onLose({ player }) {
			player.addTempSkill("rw_baiyin_skill_lose");
		},
		skills: ["rw_baiyin_skill"],
		tag: {
			recover: 1,
		},
		ai: {
			order: 9.5,
			equipValue(card, player) {
				if (player.hp == player.maxHp) {
					return 5;
				}
				if (player.countCards("h", "rewrite_baiyin")) {
					return 6;
				}
				return 0;
			},
			basic: {
				equipValue: 5,
			},
		},
	},
	rewrite_lanyinjia: {
		derivation: "majun",
		//cardimage:"lanyinjia",
		fullskin: true,
		type: "equip",
		subtype: "equip2",
		skills: ["rw_lanyinjia", "lanyinjia2"],
		ai: {
			equipValue: 6,
			basic: {
				equipValue: 1,
			},
		},
	},
	rewrite_renwang: {
		derivation: "majun",
		//cardimage:"renwang",
		fullskin: true,
		type: "equip",
		subtype: "equip2",
		skills: ["rw_renwang_skill"],
		ai: {
			basic: {
				equipValue: 7.5,
			},
		},
	},
	rewrite_tengjia: {
		derivation: "majun",
		//cardimage:"tengjia",
		fullskin: true,
		type: "equip",
		subtype: "equip2",
		ai: {
			equipValue(card, player) {
				if (player.hasSkillTag("maixie") && player.hp > 1) {
					return 0;
				}
				if (player.hasSkillTag("noDirectDamage")) {
					return 10;
				}
				if (get.damageEffect(player, player, player, "fire") >= 0) {
					return 10;
				}
				var num =
					3 -
					game.countPlayer(function (current) {
						return get.attitude(current, player) < 0;
					});
				if (player.hp == 1) {
					num += 4;
				}
				if (player.hp == 2) {
					num += 1;
				}
				if (player.hp == 3) {
					num--;
				}
				if (player.hp > 3) {
					num -= 4;
				}
				return num;
			},
			basic: {
				equipValue: 3,
			},
		},
		skills: ["rw_tengjia1", "rw_tengjia2", "rw_tengjia3", "rw_tengjia4"],
	},
	rewrite_zhuge: {
		derivation: "majun",
		//cardimage:"zhuge",
		distance: {
			attackFrom: -2,
		},
		fullskin: true,
		type: "equip",
		subtype: "equip1",
		ai: {
			equipValue(card, player) {
				if (player._rewrite_zhuge_temp) {
					return 1;
				}
				player._rewrite_zhuge_temp = true;
				const result = (function () {
					if (
						!game.hasPlayer(function (current) {
							return player.canUse("sha", current) && get.effect(current, { name: "sha" }, player, player) > 0;
						})
					) {
						return 1;
					}
					if (player.hasSha() && _status.currentPhase == player) {
						if (player.getEquip("zhuge") || player.getCardUsable("sha") == 0) {
							return 10;
						}
					}
					var num = player.countCards("h", "sha");
					if (num > 1) {
						return 6 + num;
					}
					return 3 + num;
				})();
				delete player._rewrite_zhuge_temp;
				return result;
			},
			basic: {
				equipValue: 5,
			},
			tag: {
				valueswap: 1,
			},
		},
		skills: ["rw_zhuge_skill"],
	},
	//大攻车
	dagongche_attack: {
		cardimage: "dagongche",
		fullskin: true,
		derivation: "mb_zhangfen",
		type: "equip",
		subtype: "equip1",
		destroyLog: false,
		distance: { attackFrom: -8 },
		ai: {
			equipValue: 10,
			basic: {
				equipValue: 10,
			},
		},
		cardPrompt(card) {
			if (!card.storage || typeof card.storage.mbquchong != "number") {
				return lib.translate["dagongche_attack_info"];
			}
			let str = "②此牌剩余" + parseFloat(card.storage.mbquchong) + "点耐久度，耐久度为0时销毁此牌。";
			return str + "①当此牌进入你的装备区时，弃置你装备区里的其他牌。②其他装备区进入你的装备区前，改为将这些牌置于弃牌堆。③当你对一名角色造成伤害时，你可减少1点此牌的耐久度，令此伤害+X（X为游戏轮数且至多为3）。④当此牌不因〖渠冲〗离开装备区时，减少1点此牌的耐久度并防止之。";
		},
		skills: ["dagongche_attack_skill", "mbquchong_effect"],
	},
	dagongche_defend: {
		cardimage: "dagongche",
		fullskin: true,
		derivation: "mb_zhangfen",
		type: "equip",
		subtype: "equip1",
		destroyLog: false,
		distance: { attackFrom: -8 },
		ai: {
			equipValue: 10,
			basic: {
				equipValue: 10,
			},
		},
		cardPrompt(card) {
			if (!card.storage || typeof card.storage.mbquchong != "number") {
				return lib.translate["dagongche_defend_info"];
			}
			let str = "②此牌剩余" + parseFloat(card.storage.mbquchong) + "点耐久度，耐久度为0时销毁此牌。";
			return str + "①当此牌进入你的装备区时，弃置你装备区里的其他牌。②其他装备区进入你的装备区前，改为将这些牌置于弃牌堆。③当你受到伤害时，减少X点此牌的耐久度，令此伤害-X（X为伤害值且至多为此牌耐久度）。④当此牌不因〖渠冲〗离开装备区时，减少1点此牌的耐久度并防止之。";
		},
		skills: ["dagongche_defend_skill", "mbquchong_effect"],
	},
	xuanjian: {
		derivation: "friend_xushu",
		distance: { attackFrom: -2 },
		fullskin: true,
		type: "equip",
		subtype: "equip1",
		ai: {
			equipValue(card, player) {
				return 4;
			},
			basic: { equipValue: 5 },
			tag: { valueswap: 1 },
		},
		cardPrompt(card, player) {
			if (!player?.hasSkill("friendxushugongli")) {
				return lib.translate.xuanjian_info;
			}
			return (
				(() => {
					if (!get.info("friendgongli").isFriendOf(player, "friend_zhugeliang")) {
						return lib.translate.xuanjian_info;
					}
					return "你可以将一张手牌当作【杀】使用。";
				})().slice(0, -1) +
				(get.info("friendgongli").isFriendOf(player, "friend_pangtong") ? "（无距离限制）" : "") +
				"。"
			);
		},
		skills: ["xuanjian_skill"],
	},
	mbjianji_card: {
		ai: {
			basic: {
				value: 1,
			},
		},
		//image: 'image/card/mbjianji_card.png',
		//fullimage: true,
	},
};
export default cards;
