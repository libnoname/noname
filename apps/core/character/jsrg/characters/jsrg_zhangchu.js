import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_zhangchu: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["jsrghuozhong", "jsrgrihui"],
		dieAudios: ["zhangchu"],
	},
};

export const skill = {
	//张楚
	jsrghuozhong: {
		audio: "dcjizhong",
		global: "jsrghuozhong_g",
		subSkill: {
			g: {
				audio: "dcjizhong",
				enable: "phaseUse",
				usable: 1,
				filter(event, player) {
					if (player.hasJudge("bingliang")) {
						return false;
					}
					if (!game.hasPlayer(current => current.hasSkill("jsrghuozhong"))) {
						return false;
					}
					return player.countCards("hes", card => get.color(card) == "black" && get.type2(card) != "trick") > 0;
				},
				position: "hes",
				prompt() {
					let list = game.filterPlayer(target => {
						return target.hasSkill("jsrghuozhong");
					});
					return `将一张黑色非锦囊牌当【兵粮寸断】置于自己的判定区，然后令${get.translation(list)}${list.length > 1 ? "中的一人" : ""}摸两张牌。`;
				},
				filterCard(card, player, event) {
					return get.color(card) == "black" && get.type2(card) != "trick" && player.canAddJudge({ name: "bingliang", cards: [card] });
				},
				selectTarget() {
					const targets = game.filterPlayer(target => {
						return target.hasSkill("jsrghuozhong");
					});
					if (targets.length > 1) {
						return 1;
					}
					return -1;
				},
				filterTarget(card, player, target) {
					return target.hasSkill("jsrghuozhong");
				},
				check(card) {
					return 6 - get.value(card);
				},
				discard: false,
				lose: false,
				prepare: "throw",
				async content(event, trigger, player) {
					await player.addJudge({ name: "bingliang" }, event.cards);
					await event.target.draw(2);
				},
				ai: {
					result: {
						player(player) {
							if (game.hasPlayer(current => get.attitude(player, current) > 2 && current.hasSkill("jsrghuozhong"))) {
								return 1;
							}
							return 0;
						},
					},
					order: 9,
				},
			},
		},
	},
	jsrgrihui: {
		audio: "dcrihui",
		locked: false,
		trigger: { source: "damageSource" },
		filter(event, player) {
			return (
				event.getParent().type == "card" &&
				event.card &&
				event.card.name == "sha" &&
				game.hasPlayer(current => {
					return current != player && current.countCards("j");
				})
			);
		},
		prompt: "是否发动【日彗】？",
		prompt2(event, player) {
			let list = game.filterPlayer(current => {
				return current != player && current.countCards("j");
			});
			return `令${get.translation(list)}${list.length > 1 ? "各" : ""}摸一张牌。`;
		},
		logTarget(event, player) {
			return game.filterPlayer(current => {
				return current != player && current.countCards("j");
			});
		},
		group: "jsrgrihui_sha",
		async content(event, trigger, player) {
			game.asyncDraw(lib.skill.jsrgrihui.logTarget(trigger, player));
		},
		mod: {
			cardUsableTarget(card, player, target) {
				if (card.name == "sha" && !player.getStorage("jsrgrihui_targeted").includes(target)) {
					return true;
				}
			},
		},
		subSkill: {
			sha: {
				trigger: { player: "useCardToPlayered" },
				forced: true,
				silent: true,
				firstDo: true,
				async content(event, trigger, player) {
					player.addTempSkill("jsrgrihui_targeted");
					player.markAuto("jsrgrihui_targeted", trigger.target);
				},
			},
			targeted: {
				charlotte: true,
				onremove: true,
			},
		},
	},
};

export const translate = {
	jsrg_zhangchu: "转张楚",
	jsrg_zhangchu_prefix: "转",
	jsrghuozhong: "惑众",
	jsrghuozhong_info: "所有角色出牌阶段限一次。其可以将一张黑色非锦囊牌当【兵粮寸断】置于其判定区，然后令你摸两张牌。",
	jsrgrihui: "日彗",
	jsrgrihui_info: "①当你使用【杀】对目标角色造成伤害后，你可以令判定区有牌的其他角色各摸一张牌。②你于一回合内对判定区没有牌的角色使用的第一张【杀】无任何次数限制。",
};

export const characterTitle = {
	jsrg_zhangchu: "大贤后裔",
};

export const rank = "d";

export const rarity = "rare";
