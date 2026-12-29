import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	guanzhang: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["fuhun"],
		names: "关|兴-张|苞",
	},
};

export const skill = {
	fuhun: {
		enable: ["chooseToUse", "chooseToRespond"],
		filterCard: true,
		selectCard: 2,
		position: "hs",
		audio: 2,
		audioname: ["re_guanzhang"],
		derivation: ["new_rewusheng", "olpaoxiao"],
		viewAs: { name: "sha" },
		prompt: "将两张手牌当杀使用或打出",
		viewAsFilter(player) {
			return player.countCards("hs") > 1;
		},
		check(card) {
			if (_status.event.player.hasSkill("new_rewusheng") && get.color(card) == "red") {
				return 0;
			}
			if (_status.event.name == "chooseToRespond") {
				if (card.name == "sha") {
					return 0;
				}
				return 6 - get.useful(card);
			}
			if (_status.event.player.countCards("hs") < 4) {
				return 6 - get.useful(card);
			}
			return 7 - get.useful(card);
		},
		ai: {
			respondSha: true,
			skillTagFilter(player) {
				if (player.countCards("hs") < 2) {
					return false;
				}
			},
			order(item, player) {
				if (player.hasSkill("new_rewusheng") && player.hasSkill("olpaoxiao")) {
					return 1;
				}
				if (player.countCards("hs") < 4) {
					return 1;
				}
				return 4;
			},
		},
		group: "fuhun_effect",
		subSkill: {
			effect: {
				audio: "fuhun",
				audioname: ["re_guanzhang"],
				trigger: { source: "damageSource" },
				forced: true,
				sourceSkill: "fuhun",
				filter(event, player) {
					if (["new_rewusheng", "olpaoxiao"].every(skill => player.hasSkill(skill, null, false, false))) {
						return false;
					}
					return event.getParent().skill == "fuhun";
				},
				async content(event, trigger, player) {
					await player.addTempSkills(["new_rewusheng", "olpaoxiao"]);
				},
			},
		},
	},
	wusheng_guanzhang: { audio: 2 },
	paoxiao_guanzhang: { audio: 2 },
	fencheng: {
		skillAnimation: "epic",
		animationColor: "gray",
		audio: "xinfencheng",
		enable: "phaseUse",
		filterTarget(card, player, target) {
			return player != target;
		},
		limited: true,
		selectTarget: -1,
		line: "fire",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const { target } = event;
			const res = get.damageEffect(target, player, target, "fire");
			const num = Math.max(1, target.countCards("e"));
			const result = await target
				.chooseToDiscard({
					prompt: "弃置" + get.cnNumber(num) + "张牌或受到1点火焰伤害",
					selectCard: num,
					position: "he",
					allowChooseAll: true,
					ai(card) {
						const res = _status.event.res;
						const num = _status.event.num;
						const player = _status.event.player;
						if (res >= 0) {
							return -1;
						}
						if (num > 2 && player.hp > 1) {
							return -1;
						}
						if (num > 1 && player.hp > 2) {
							return -1;
						}
						if (get.position(card) == "e") {
							return 10 - get.value(card);
						}
						return 6 - get.value(card);
					},
				})
				.set("res", res)
				.set("num", num)
				.forResult();
			if (!result?.bool) {
				await target.damage({ nature: "fire" });
			}
		},
		ai: {
			order: 1,
			result: {
				player(player) {
					var num = 0,
						players = game.filterPlayer();
					for (var i = 0; i < players.length; i++) {
						if (player != players[i] && get.damageEffect(players[i], player, players[i], "fire") < 0) {
							var att = get.attitude(player, players[i]);
							if (att > 0) {
								num -= Math.max(1, players[i].countCards("e"));
							} else if (att < 0) {
								num += Math.max(1, players[i].countCards("e"));
							}
						}
					}
					if (players.length < 5) {
						return num - 1;
					} else {
						return num - 2;
					}
				},
			},
		},
	},
};

export const translate = {
	fuhun: "父魂",
	fuhun_info: `你可以将两张手牌当做【杀】使用或打出；当你于出牌阶段以此法使用的【杀】造成伤害后，你获得${get.poptip("new_rewusheng")}和${get.poptip("olpaoxiao")}直到回合结束。`,
	fencheng: "焚城",
	fencheng_info: "限定技，出牌阶段，你可令所有其他角色依次选择一项：弃置X张牌；或受到1点火焰伤害。(X为该角色装备区里牌的数量且至少为1)。",
	"#fuhun1": "光复汉室，重任在肩！",
	"#fuhun2": "将门虎子，承我父志！",
	"#guanzhang:die": "未能手刃仇敌，愧对先父……",
	"#wusheng_guanzhang1": "一夫当关，万夫莫当！",
	"#wusheng_guanzhang2": "将帅讲武，万邦为宪。",
	"#paoxiao_guanzhang1": "喝啊~",
	"#paoxiao_guanzhang2": "咆者骁勇，哮者威烈。",
};

export const characterTitle = {
	guanzhang: "将门虎子",
};

export const characterIntro = {
	guanzhang: "关兴，名将关羽之子，继承了父亲汉寿亭侯的爵位。年少时即受诸葛亮器重，在蜀汉担任侍中、中监军之职，后在夷陵之战中报了杀父之仇。张苞，张飞的长子，使用父亲的家传蛇矛为兵器，勇猛剽悍不弱其父。",
};

export const rank = "bm";

export const rarity = "rare";
