import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_weiyan: {
		sex: "male",
		group: "qun",
		hp: 4,
		maxHp: 4,
		hujia: 1,
		skills: ["mbguli", "mbaosi"],
	},
};

export const skill = {
	//☆胃炎
	mbguli: {
		audio: 2,
		enable: "phaseUse",
		filterCard: true,
		selectCard: -1,
		position: "h",
		usable: 1,
		filter(event, player) {
			var hs = player.getCards("h");
			if (!hs.length) {
				return false;
			}
			for (var card of hs) {
				var mod2 = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
				if (mod2 === false) {
					return false;
				}
			}
			return event.filterCard(get.autoViewAs({ name: "sha" }, hs));
		},
		viewAs: {
			name: "sha",
			storage: { mbguli: true },
		},
		onuse(links, player) {
			player.addTempSkill("mbguli_effect", "phaseUseAfter");
		},
		locked: false,
		mod: {
			cardUsable(card, player) {
				if (card?.storage?.mbguli) {
					return Infinity;
				}
			},
		},
		ai: {
			order(item, player) {
				player ??= get.player();
				if (player?.countCards("h") == 1) {
					return 114514;
				}
				return 1;
			},
			threaten: 1.14514,
			unequip_ai: true,
			skillTagFilter(player, tag, arg) {
				if (arg && arg.name == "sha" && arg.card && arg.card.storage && arg.card.storage.mbguli) {
					return true;
				}
				return false;
			},
		},
		subSkill: {
			effect: {
				audio: "mbguli",
				trigger: { global: "useCardAfter" },
				charlotte: true,
				prompt2: "将手牌摸至体力上限，然后若此牌未造成过伤害，你失去1点体力",
				check(event, player) {
					const bool = game.hasPlayer2(current => {
						return current.hasHistory("damage", evt => evt.card == event.card);
					}, true);
					if (bool) {
						return true;
					}
					const num = player.maxHp - player.countCards("h");
					return (num >= 3 && player.hp >= 2) || (num >= 2 && player.hp >= 3);
				},
				filter(event, player) {
					return event.card.storage?.mbguli;
				},
				async content(event, trigger, player) {
					await player.drawTo(player.maxHp);
					if (
						game.hasPlayer2(current => {
							return current.hasHistory("damage", evt => evt.card == trigger.card);
						}, true)
					) {
						return;
					}
					await player.loseHp();
				},
				group: "mbguli_unequip",
			},
			unequip: {
				trigger: {
					player: "useCardToPlayered",
				},
				filter({ card }) {
					return card.name == "sha" && card.storage && card.storage.mbguli;
				},
				forced: true,
				popup: false,
				logTarget: "target",
				async content(event, trigger, player) {
					trigger.target.addTempSkill("qinggang2");
					trigger.target.storage.qinggang2.add(trigger.card);
					trigger.target.markSkill("qinggang2");
				},
			},
		},
	},
	mbaosi: {
		audio: 2,
		trigger: { source: "damageSource" },
		forced: true,
		filter(event, player) {
			return player.inRange(event.player) && player.isPhaseUsing() && event.player.isIn() && !player.getStorage("mbaosi_inf").includes(event.player);
		},
		logTarget: "player",
		async content(event, trigger, player) {
			player.addTempSkill("mbaosi_inf", "phaseUseAfter");
			player.markAuto("mbaosi_inf", [trigger.player]);
		},
		group: ["mbaosi_directHit"],
		subSkill: {
			directHit: {
				forced: true,
				trigger: { player: "useCard" },
				filter(event, player) {
					const evt = event.getParent("phaseUse");
					return evt?.player == player && player.getHistory("useCard", evtx => evtx.getParent("phaseUse") == evt).indexOf(event) == game.roundNumber - 1;
				},
				async content(event, trigger, player) {
					trigger.directHit.addArray(game.players);
					game.log(trigger.card, "不可被响应");
				},
			},
			inf: {
				charlotte: true,
				onremove: true,
				forced: true,
				intro: { content: "对$使用牌无次数限制" },
				mod: {
					cardUsableTarget(card, player, target) {
						if (player.getStorage("mbaosi_inf").includes(target)) {
							return true;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	yj_weiyan: "☆魏延",
	yj_weiyan_prefix: "☆",
	mbguli: "孤厉",
	mbguli_info: "出牌阶段限一次。你可以将所有手牌当做一张无视防具且无次数限制的【杀】使用。此牌结算结束后，你可以将手牌摸至X张（X为你的体力上限），然后若此牌未造成过伤害，你失去1点体力。",
	mbaosi: "骜肆",
	mbaosi_info: "锁定技，当你于出牌阶段对一名攻击范围内的角色造成伤害后，你于此阶段对其使用牌无次数限制。你于出牌阶段使用的第X张牌不可被响应（X为游戏轮数）。",
	"#mbguli1": "今若弑此昏聩主，纵蒙恶名又如何？",
	"#mbguli2": "韩玄少谋多忌，吾今当诛之！",
	"#mbaosi1": "凶慢骜肆，天生狂骨！",
	"#mbaosi2": "暴戾恣睢，傲视诸雄！",
	"#yj_weiyan:die": "使君为何弃我而去……呃啊！",
};

export const characterTitle = {
	yj_weiyan: "骜勇孤战",
};

export const rank = "bp";

export const rarity = "rare";
