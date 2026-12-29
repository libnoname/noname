import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps_shen_diaochan: {
		sex: "female",
		group: "shen",
		hp: 3,
		skills: ["psmeihun", "pshuoxin"],
		groupInGuozhan: "qun",
		names: "null|null",
		dieAudio: ["shen_diaochan"],
	},
};

export const skill = {
	//神貂蝉
	psmeihun: {
		audio: "meihun",
		trigger: {
			player: "phaseJieshuBegin",
			target: "useCardToTargeted",
		},
		filter(event, player) {
			if (event.name !== "phaseJieshu" && event.card.name !== "sha") {
				return false;
			}
			return game.hasPlayer(current => current !== player && current.hasCards("he"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseButtonTarget({
					createDialog: ["魅魂：你可以令一名其他角色交给你一张牌", [lib.suit.slice().map(i => ["", "", `lukai_${i}`]), "vcard"]],
					filterTarget(card, player, target) {
						return target != player && target.hasCards("he");
					},
					ai1(button) {
						const link = button.link[2].slice(6);
						if (link == "heart") return 0.8;
						return Math.random();
					},
					ai2(target) {
						return -get.attitude(get.player(), target);
					},
				})
				.forResult();
			if (event.result?.bool && event.result.links?.length) {
				const suit = event.result.links[0][2].slice(6);
				event.result.cost_data = suit;
			}
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
				cost_data: suit,
			} = event;
			player.chat(get.translation(suit + 2));
			game.log(player, "选择了", `#y${get.translation(suit + 2)}`);
			if (target.hasGainableCards(player, "h", { suit })) {
				await target.chooseToGive({ target: player, position: "he", filterCard: card => get.suit(card) == suit, forced: true });
			} else {
				if (target.hasCards("h")) {
					await player.discardPlayerCard({ target, forced: true, position: "h", visible: true });
				}
			}
		},
	},
	pshuoxin: {
		audio: "huoxin",
		limited: true,
		skillAnimation: true,
		animationColor: "wood",
		trigger: { global: "phaseBeginStart" },
		filter(event, player) {
			return player != event.player && !event.player._trueMe;
		},
		check(event, player) {
			return get.attitude(player, event.player) < 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const target = event.targets[0];
			target._trueMe = player;
			game.addGlobalSkill("autoswap");
			if (target === game.me) {
				game.notMe = true;
				if (!_status.auto) {
					ui.click.auto();
				}
			}
			target.addSkill(event.name + "_after");
		},
		subSkill: {
			after: {
				trigger: {
					player: ["phaseAfter", "dieAfter"],
					global: "phaseBeforeStart",
				},
				lastDo: true,
				charlotte: true,
				forceDie: true,
				forced: true,
				silent: true,
				async content(event, trigger, player) {
					player.removeSkill(event.name);
				},
				onremove(player) {
					if (player === game.me) {
						if (!game.notMe) {
							game.swapPlayerAuto(player._trueMe);
						} else {
							delete game.notMe;
						}
						if (_status.auto) {
							ui.click.auto();
						}
					}
					delete player._trueMe;
				},
			},
		},
	},
};

export const translate = {
	ps_shen_diaochan: "★神貂蝉",
	ps_shen_diaochan_prefix: "★|神",
	psmeihun: "魅魂",
	psmeihun_info: "结束阶段或当你成为【杀】的目标后，你可以令一名其他角色交给你一张你声明的花色的牌，若其没有则你观看其手牌然后弃置其中一张。",
	pshuoxin: "惑心",
	pshuoxin_info: "限定技，其他角色的回合开始前，你可令此回合改为由你操控。",
};

export const characterTitle = {
	ps_shen_diaochan: "三界若空华",
};
