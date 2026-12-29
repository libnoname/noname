import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yanfuren: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["channi", "nifu"],
		names: "严|null",
	},
};

export const skill = {
	//严夫人
	channi: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.hasCards("h");
		},
		filterTarget: lib.filter.notMe,
		filterCard: true,
		selectCard: [1, Infinity],
		allowChooseAll: true,
		check(card) {
			const player = _status.event.player;
			const num = player.hasSkill("nifu") ? 15 : 8;
			if (ui.selected.cards.length <= Math.max(1, player.needsToDiscard(), player.countCards("h") - 4)) {
				return num - get.value(card);
			}
			return num / 2 - get.value(card);
		},
		position: "h",
		discard: false,
		lose: false,
		delay: false,
		async content(event, trigger, player) {
			const { cards, target } = event;
			const giveEvent = player.give(cards, target);
			player.addTempSkill("channi_effect");
			await giveEvent;
			if (target.countCards("h") > 0) {
				game.broadcastAll(num => {
					lib.skill.channi_backup.selectCard = [1, num];
				}, cards.length);
				const next = target.chooseToUse({
					openskilldialog: `将至多${get.cnNumber(cards.length)}张手牌当做【决斗】使用`,
					norestore: true,
					addCount: false,
					_backupevent: "channi_backup",
					custom: {
						add: {},
						replace: { window() {} },
					},
				});
				next.backup("channi_backup");
				await next;
			}
			player.removeSkill("channi_effect");
		},
		subSkill: {
			effect: {
				trigger: { global: ["damageSource", "damageEnd"] },
				filter(event, player, name) {
					if (!event.card || event.card.name !== "juedou") {
						return false;
					}
					const evt = event.getParent(2);
					if (!evt || evt.name !== "useCard" || evt.card.name !== "juedou") {
						return false;
					}
					const user = evt.player;
					const evtx = event.getParent("channi", true);
					if (!evtx || evtx.player !== player) {
						return false;
					}
					if (name === "damageSource") {
						return event.source === user && evt.cards.length;
					}
					return event.player === user && player.countCards("h");
				},
				forced: true,
				charlotte: true,
				logTarget(event, player, name) {
					return event[name === "damageSource" ? "source" : "player"];
				},
				async content(event, trigger, player) {
					const evt = trigger.getParent(2);
					if (event.triggername === "damageSource") {
						await evt.player.draw(evt.cards.length);
					} else {
						await player.chooseToDiscard({
							position: "h",
							forced: true,
							selectCard: player.countCards("h"),
						});
					}
				},
			},
			backup: {
				filterCard(card) {
					return get.itemtype(card) === "card";
				},
				viewAs: { name: "juedou" },
				position: "h",
				filterTarget: lib.filter.targetEnabled,
				ai1: card => {
					if (get.name(card) === "sha") {
						return 0;
					}
					return 5.5 - get.value(card);
				},
				log: false,
				allowChooseAll: true,
			},
		},
		ai: {
			order: 0.3,
			result: {
				target(player, target) {
					if (target === game.me || target.isOnline() || target.hasValueTarget({ name: "juedou" })) {
						return 2;
					}
					if (player.needsToDiscard()) {
						return 0.5;
					}
					return 0;
				},
			},
		},
	},
	nifu: {
		audio: 2,
		trigger: { global: "phaseEnd" },
		forced: true,
		filter(event, player) {
			return player.countCards("h") !== 4;
		},
		async content(event, trigger, player) {
			const num = player.countCards("h") - 4;
			if (num > 0) {
				await player.chooseToDiscard({ position: "h", selectCard: num, forced: true, allowChooseAll: true });
			} else {
				await player.draw(-num);
			}
		},
	},
};

export const translate = {
	yanfuren: "严夫人",
	channi: "谗逆",
	channi_info: "出牌阶段限一次。你可将任意张手牌交给一名其他角色，然后其可以将至多等量的手牌当做【决斗】使用。当其因此【决斗】：造成伤害后，其摸X张牌（X为此【决斗】对应的实体牌数）；受到伤害后，你弃置所有手牌。",
	nifu: "匿伏",
	nifu_info: "锁定技，一名角色的回合结束时，你将手牌摸至或弃置至四张。",
	"#channi1": "此人心怀叵测，将军当拔剑诛之！",
	"#channi2": "请夫君听妾身之言，勿为小人所误！",
	"#nifu1": "当为贤妻宜室，莫做妒妇祸家。",
	"#nifu2": "将军且往沙场驰骋，妾身自有苟全之法。",
	"#yanfuren:die": "妾身绝不会害将军呀！",
};

export const characterTitle = {
	yanfuren: "霜天薄裳",
};

export const characterIntro = {
	yanfuren: "《三国志》中东汉末年著名武将吕布有一妻子，但姓名未载于史书，或为魏续的姐妹魏氏。在李傕郭汜之乱期间曾受困，幸亏被庞舒所救，私藏于府中而得以幸免。吕布被曹操围困时，反对陈宫的计谋，导致了吕布的失败。《三国演义》中，姓严，通称严夫人，和吕布生有一女欲嫁于袁术之子，未果，吕布失败后与其女一同送往许昌。",
};

export const rank = "bp";

export const rarity = "epic";
