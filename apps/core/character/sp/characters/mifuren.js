import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mifuren: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["guixiu", "cunsi"],
		names: "糜|null",
		isUnseen: true,
	},
};

export const skill = {
	yongjue: {
		audio: 2,
		trigger: { global: "useCardAfter" },
		usable: 1,
		filter(event, player) {
			if (event.card.name != "sha") {
				return false;
			}
			if (event.player == player) {
				return false;
			}
			if (event.targets.includes(player)) {
				return false;
			}
			if (event.cards) {
				for (var i = 0; i < event.cards.length; i++) {
					if (get.position(event.cards[i], true) == "o") {
						return true;
					}
				}
			}
			return false;
		},
		frequent: true,
		async content(event, trigger, player) {
			const cards = trigger.cards.slice(0);
			for (let i = 0; i < cards.length; i++) {
				if (get.position(cards[i], true) !== "o") {
					cards.splice(i--, 1);
				}
			}
			player.gain({ cards, animate: "gain2" });
		},
	},
	guixiu: {
		audio: 2,
		trigger: { target: "useCardToTargeted" },
		frequent: true,
		filter(event, player) {
			return event.card.name == "sha" && player.countCards("h") < player.hp;
		},
		async content(event, trigger, player) {
			player.draw();
		},
	},
	cunsi: {
		skillAnimation: true,
		animationColor: "orange",
		audio: 2,
		enable: "phaseUse",
		limited: true,
		derivation: "yongjue",
		filter(event, player) {
			return player.countCards("h") && !player.isTurnedOver();
		},
		filterTarget(card, player, target) {
			return player != target && target.hasSex("male");
		},
		async content(event, trigger, player) {
			const { target } = event;
			player.awakenSkill(event.name);
			const cards = player.getCards("h");
			await player.give(cards, target);
			target.addSkills("yongjue");
			target.markSkillCharacter("yongjue", player, "存嗣", '<div class="skill">【勇决】</div><div>每当其他角色于回合内使用一张杀，若目标不是你，你可以获得之，每回合限一次</div>');
			await player.turnOver();
		},
		ai: {
			order: 4,
			result: {
				target(player, target) {
					if (target.isMin()) {
						return 0;
					}
					if (player.hp > 1) {
						if (game.phaseNumber < game.players.length) {
							return 0;
						}
						if (target.hp == 1 && target.maxHp > 2) {
							return 0;
						}
						if (get.attitude(player, target) < 5) {
							return 0;
						}
					}
					if (get.attitude(player, target) < 5) {
						return 0;
					}
					if (target.hp == 1 && target.maxHp > 2) {
						return 0.2;
					}
					if (target == game.me) {
						return 1.2;
					}
					return 1;
				},
			},
			expose: 0.5,
			threaten: 1.5,
		},
	},
	fenming: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		check(event, player) {
			const num = game.countPlayer(function (current) {
				if (current.isLinked() && current.countCards("he")) {
					return get.effect(current, { name: "guohe_copy2" }, player, player);
				}
			});
			return num > 0;
		},
		filter(event, player) {
			return player.isLinked();
		},
		preHidden: true,
		prompt: "是否发动【奋命】？",
		logTarget(event, player) {
			return game.filterPlayer(function (current) {
				if (current.isLinked() && current.countCards("he")) {
					return true;
				}
			});
		},
		async content(event, trigger, player) {
			event.targets = game.filterPlayer(function (current) {
				if (current.isLinked() && current.countCards("he")) {
					return true;
				}
			});
			event.num = 0;
			event.targets.sort(lib.sort.seat);
			while (event.num < event.targets.length) {
				const target = event.targets[event.num];
				if (player == target) {
					await player.chooseToDiscard(true, "he");
				} else {
					await player.discardPlayerCard(true, "he", target);
				}
				event.num++;
			}
		},
	},
	duanxie: {
		enable: "phaseUse",
		usable: 1,
		audio: 2,
		filter(event, player) {
			return game.hasPlayer(function (current) {
				return current != player && !current.isLinked();
			});
		},
		filterTarget(card, player, target) {
			return player != target && !target.isLinked();
		},
		selectTarget() {
			return [1, Math.max(1, _status.event.player.getDamagedHp())];
		},
		async content(event, trigger, player) {
			const { target } = event;
			if (!target.isLinked()) {
				target.link();
			}
		},
		async contentAfter(event, trigger, player) {
			if (!player.isLinked()) {
				player.link();
			}
		},
		ai: {
			result: {
				player(player) {
					return player.isLinked() ? 0 : -0.8;
				},
				target(player, target) {
					return get.effect(target, { name: "tiesuo" }, player, target) / get.attitude(target, target);
				},
			},
			order: 2,
			expose: 0.3,
			effect: {
				target(card) {
					if (card.name == "tiesuo") {
						return 0.5;
					}
				},
			},
		},
	},
};

export const translate = {
	mifuren: "糜夫人",
	duanxie: "断绁",
	fenming: "奋命",
	guixiu: "闺秀",
	cunsi: "存嗣",
	yongjue: "勇决",
	cunsi_info: `限定技，出牌阶段，你可以将所有手牌交给一名男性角色。该角色获得技能${get.poptip("yongjue")}，然后你将武将牌翻面。`,
	yongjue_info: "每回合限一次。当其他角色于回合内使用的【杀】结算完成后，若你不是此【杀】的目标角色，则你可以获得之。",
	guixiu_info: "当你成为【杀】的目标后，若你的手牌数小于体力值，则你可以摸一张牌。",
	fenming_info: "结束阶段开始时，若你处于横置状态，你可以弃置所有处于横置状态的角色的各一张牌。",
	duanxie_info: "出牌阶段限一次，你可以令至多X名其他角色横置（X为你已损失的体力值且至少为1），然后你横置。",
	"#mifuren:die": "阿斗被救，妾身再无牵挂……",
	"#yongjue1": "扶幼主，成霸业！",
	"#yongjue2": "能救一个是一个！",
};

export const characterTitle = {
	mifuren: "乱世沉香",
};

export const characterIntro = {
	mifuren: "刘备夫人。徐州别驾糜竺之妹。长坂兵败，她怀抱年仅两岁的刘禅在乱军中走散，被赵云发现；但糜夫人因为赵云只有一匹马，不肯上马，在将阿斗托付给赵云后投井而亡。",
};

export const rank = "b";

export const rarity = "rare";
