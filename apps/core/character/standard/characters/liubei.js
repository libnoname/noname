import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	liubei: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["rende", "jijiang"],
		isZhugong: true,
	},
};

export const skill = {
	rende: {
		audio: 2,
		audioname: ["sxrm_guanyu"],
		enable: "phaseUse",
		filterCard: true,
		selectCard: [1, Infinity],
		allowChooseAll: true,
		discard: false,
		lose: false,
		delay: 0,
		filterTarget(card, player, target) {
			return player != target;
		},
		check(card) {
			if (ui.selected.cards.length > 1) {
				return 0;
			}
			if (ui.selected.cards.length && ui.selected.cards[0].name == "du") {
				return 0;
			}
			if (!ui.selected.cards.length && card.name == "du") {
				return 20;
			}
			const player = get.owner(card);
			if (player == null) {
				return 0;
			}
			// let num = 0;
			const evt2 = _status.event.getParent();
			const num = player
				.iterHistory("lose", evt => evt.getParent()?.skill === "rende" && evt.getParent(3) === evt2)
				.map(evt => evt.cards.length)
				.reduce((a, b) => a + b, 0);
			if (player.hp === player.maxHp || num > 1 || player.countCards("h") <= 1) {
				if (ui.selected.cards.length) {
					return -1;
				}
				const players = game.filterPlayer();
				for (const current of players) {
					if (current.hasSkill("haoshi") && !current.isTurnedOver() && !current.hasJudge("lebu") && get.attitude(player, current) >= 3 && get.attitude(current, player) >= 3) {
						return 11 - get.value(card);
					}
				}
				if (player.countCards("h") > player.hp) {
					return 10 - get.value(card);
				}
				if (player.countCards("h") > 2) {
					return 6 - get.value(card);
				}
				return -1;
			}
			return 10 - get.value(card);
		},
		async content(event, trigger, player) {
			const evt2 = event.getParent(3);
			const num = player
				.iterHistory("lose", evt => evt.getParent(2)?.name === "rende" && evt.getParent(5) === evt2)
				.map(evt => evt.cards.length)
				.reduce((a, b) => a + b, 0);
			await player.give(event.cards, event.target);
			if (num < 2 && num + event.cards.length > 1) {
				await player.recover();
			}
		},
		ai: {
			order(skill, player) {
				if (player == null) {
					return 0;
				}
				if (player.hp < player.maxHp && player.storage.rende < 2 && player.countCards("h") > 1) {
					return 10;
				}
				return 1;
			},
			result: {
				target(player, target) {
					if (target.hasSkillTag("nogain")) {
						return 0;
					}
					if (ui.selected.cards.length && ui.selected.cards[0].name == "du") {
						return target.hasSkillTag("nodu") ? 0 : -10;
					}
					if (target.hasJudge("lebu")) {
						return 0;
					}
					const nh = target.countCards("h");
					const np = player.countCards("h");
					if (player.hp == player.maxHp || player.storage.rende < 0 || player.countCards("h") <= 1) {
						if (nh >= np - 1 && np <= player.hp && !target.hasSkill("haoshi")) {
							return 0;
						}
					}
					return Math.max(1, 5 - nh);
				},
			},
			effect: {
				target_use(card, player, target) {
					if (player == target && get.type(card) == "equip") {
						if (player.countCards("e", { subtype: get.subtype(card) })) {
							const players = game.filterPlayer();
							for (let i = 0; i < players.length; i++) {
								if (players[i] != player && get.attitude(player, players[i]) > 0) {
									return 0;
								}
							}
						}
					}
				},
			},
			threaten: 0.8,
		},
	},
	rende1: {
		trigger: { player: "phaseUseBegin" },
		silent: true,
		sourceSkill: "rende",
		async content(event, trigger, player) {
			player.storage.rende = 0;
		},
	},
	jijiang: {
		audio: "jijiang1",
		audioname: ["liushan", "re_liubei", "re_liushan", "ol_liushan"],
		audioname2: {
			pe_jun_liubei: "sbjijiang",
		},
		group: ["jijiang1"],
		zhuSkill: true,
		filter(event, player) {
			if (!player.hasZhuSkill("jijiang") || !game.hasPlayer(current => current !== player && current.group === "shu")) {
				return false;
			}
			return !event.jijiang && (event.type !== "phase" || !player.hasSkill("jijiang3"));
		},
		enable: ["chooseToUse", "chooseToRespond"],
		viewAs: { name: "sha" },
		filterCard() {
			return false;
		},
		selectCard: -1,
		ai: {
			order() {
				return get.order({ name: "sha" }) + 0.3;
			},
			respondSha: true,
			skillTagFilter(player) {
				if (!player.hasZhuSkill("jijiang") || !game.hasPlayer(current => current != player && current.group == "shu")) {
					return false;
				}
			},
		},
	},
	jijiang1: {
		audio: 2,
		audioname: ["liushan", "re_liubei", "re_liushan", "ol_liushan"],
		audioname2: {
			pe_jun_liubei: "sbjijiang",
		},
		trigger: { player: ["useCardBegin", "respondBegin"] },
		logTarget: "targets",
		sourceSkill: "jijiang",
		filter(event, player) {
			return event.skill === "jijiang";
		},
		forced: true,
		async content(event, trigger, player) {
			delete trigger.skill;
			const jijiang = trigger.getParent();
			if (jijiang == null) {
				return;
			}
			jijiang.set("jijiang", true);

			let current = player.next;
			while (true) {
				event.current = current;
				if (current === player) {
					player.addTempSkill("jijiang3");
					trigger.cancel();
					jijiang.goto(0);
					return;
				}
				if (current.group === "shu") {
					const next = current.chooseToRespond({
						prompt: `是否替${get.translation(player)}打出一张杀？`,
						filterCard: function (card, player) {
							if (get.name(card) !== "sha") {
								return false;
							}
							return lib.filter.cardRespondable(card, player);
						},
						ai() {
							const event = get.event();
							return get.attitude(event.player, event.source) - 2;
						},
					});
					next.set("source", player);
					next.set("jijiang", true);
					next.set("skillwarn", `替${get.translation(player)}打出一张杀`);
					next.noOrdering = true;
					next.autochoose = lib.filter.autoRespondSha;
					const { bool, card, cards } = await next.forResult();
					if (bool) {
						trigger.card = card;
						trigger.cards = cards;
						trigger.throw = false;
						if (typeof event.current.ai.shown === "number" && event.current.ai.shown < 0.95) {
							event.current.ai.shown += 0.3;
							if (event.current.ai.shown > 0.95) {
								event.current.ai.shown = 0.95;
							}
						}
						return;
					} else {
						current = current.next;
					}
				} else {
					current = current.next;
				}
			}
		},
	},
	jijiang3: {
		trigger: { global: ["useCardAfter", "useSkillAfter", "phaseAfter"] },
		silent: true,
		charlotte: true,
		sourceSkill: "jijiang",
		filter(event) {
			return event.skill !== "jijiang" && event.skill !== "qinwang";
		},
		async content(event, trigger, player) {
			player.removeSkill("jijiang3");
		},
	},
};

export const translate = {
	liubei: "刘备",
	rende: "仁德",
	jijiang: "激将",
	jijiang1: "激将",
	rende_info: "出牌阶段，你可以将任意张手牌交给其他角色。当你以此法于一回合内给出第二张牌时，你回复1点体力。",
	jijiang_info: "主公技，当你需要使用或打出【杀】时，你可以令其他蜀势力角色依次选择是否打出一张【杀】。若有角色响应，则你视为使用或打出了此【杀】。",
	"#rende1": "以德服人。",
	"#rende2": "唯贤唯德，能服于人。",
	"#jijiang11": "蜀将何在？",
	"#jijiang12": "尔等敢应战否？",
	"#liubei:die": "这就是桃园吗？",
};

export const characterTitle = {
	liubei: "乱世的枭雄",
};

export const characterIntro = {
	liubei: "先主姓刘，讳备，字玄德，涿郡涿县人，汉景帝子中山靖王胜之后也。以仁德治天下。",
};

export const rank = "d";

export const rarity = "junk";
