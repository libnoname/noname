import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jin_xiahouhui: {
		sex: "female",
		group: "jin",
		hp: 3,
		skills: ["baoqie", "jyishi", "shiduo"],
		hasHiddenSkill: true,
		names: "夏侯|徽",
	},
};

export const skill = {
	baoqie: {
		audio: 2,
		trigger: { player: "showCharacterAfter" },
		forced: true,
		hiddenSkill: true,
		filter(event, player) {
			return event.toShow?.some(i => get.character(i).skills?.includes("baoqie"));
		},
		async content(event, _trigger, player) {
			const card = get.cardPile(card => get.subtype(card, false) === "equip5" && !get.cardtag(card, "gifts"));
			if (!card) {
				return;
			}
			await player.gain({
				cards: [card],
				animate: "gain2",
			});
			if (!player.hasCards("h", cardx => cardx === card) || get.subtype(card) !== "equip5") {
				return;
			}
			const next = player.chooseUseTarget({ card });
			next.nopopup = true;
			await next;
		},
	},
	jyishi: {
		audio: 2,
		trigger: { global: ["loseAfter", "loseAsyncAfter"] },
		usable: 1,
		preHidden: true,
		filter(event, player) {
			const target = _status.currentPhase;
			if (!target || !target.isIn() || event.type != "discard" || !target.isPhaseUsing()) {
				return false;
			}
			if (target == player) {
				return false;
			}
			const evt = event.getl(target);
			return evt?.hs?.someInD("d");
		},
		async cost(event, trigger, player) {
			const target = _status.currentPhase,
				cards = trigger.getl(target).hs.filterInD("d");
			event.cards = cards;
			let str = "是否发动【宜室】令" + get.translation(target) + "获得其中一张牌";
			if (cards.length > 1) {
				str += "，然后获得其余的牌";
			}
			str += "？";
			const { bool, links } = await player
				.chooseButton([str, cards])
				.set("ai", button => {
					const card = button.link;
					const { player, source } = get.event();
					if (get.attitude(player, source) > 0) {
						return Math.max(1, source.getUseValue(card, null, true));
					}
					const cards = get.event().getParent().cards.slice(0);
					if (cards.length == 1) {
						return -get.value(card);
					}
					cards.remove(card);
					return get.value(cards) - get.value(card) - 2;
				})
				.set("source", target)
				.setHiddenSkill(event.skill)
				.forResult();
			event.result = {
				bool: bool,
				targets: [target],
				cost_data: links,
			};
		},
		async content(event, trigger, player) {
			const {
					targets: [target],
					cost_data: links,
				} = event,
				cards = trigger.getl(target).hs.filterInD("d");
			await target.gain(links, "gain2");
			cards.remove(links[0]);
			if (cards.length) {
				await player.gain(cards, "gain2");
			}
		},
	},
	shiduo: {
		audio: 2,
		usable: 1,
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer(target => player !== target && player.canCompare(target));
		},
		filterTarget(card, player, target) {
			return player !== target && player.canCompare(target);
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const { bool } = await player.chooseToCompare(target).forResult();
			if (!bool || !target.isAlive()) {
				return;
			}
			const targetHands = target.getCards("h");
			if (targetHands.length) {
				// await player.gainPlayerCard(target, true, "h", handcardCount);
				await player.gain({
					cards: targetHands,
					source: target,
					animate: "giveAuto",
					bySelf: true,
				});
			}
			const giveCount = Math.floor(player.countCards("h") / 2);
			if (!giveCount || !target.isAlive()) {
				return;
			}
			await player.chooseToGive({
				prompt: `交给${get.translation(target)}${get.cnNumber(giveCount)}张牌`,
				target,
				selectCard: giveCount,
				position: "h",
				forced: true,
			});
		},
		ai: {
			order: 1,
			result: {
				target(player, target) {
					const delta = target.countCards("h") - player.countCards("h");
					if (delta < 0) {
						return 0;
					}
					return -1 - delta;
				},
			},
		},
	},
};

export const translate = {
	jin_xiahouhui: "晋夏侯徽",
	jin_xiahouhui_prefix: "晋",
	baoqie: "宝箧",
	baoqie_info: "隐匿技，锁定技。你登场后，从牌堆或弃牌堆中获得一张不为赠物的宝物牌。若此牌在你的手牌区内为宝物牌，则你可以使用此牌。",
	jyishi: "宜室",
	jyishi_info: "每回合限一次，当有其他角色于其出牌阶段内因弃置而失去手牌后，你可令其获得这些牌中位于弃牌堆的一张，然后你获得其余位于弃牌堆的牌。",
	shiduo: "识度",
	shiduo_info: "出牌阶段限一次，你可以与一名其他角色拼点。若你赢，你获得其所有手牌。然后你交给其X张手牌（X为你手牌数的一半，向下取整）。",
	"#baoqie1": "宝箧藏玺，时局变动。",
	"#baoqie2": "曹亡宝箧，尽露锋芒。",
	"#jyishi1": "家庭和顺，夫妻和睦。",
	"#jyishi2": "之子于归，宜其室家。",
	"#shiduo1": "鉴识得体，气度雅涵。",
	"#shiduo2": "宽容体谅，宽人益己。",
	"#jin_xiahouhui:die": "夫君，你怎么对我如此狠心……",
};

export const characterTitle = {
	jin_xiahouhui: "景怀皇后",
};

export const rank = "c";

export const rarity = "epic";
