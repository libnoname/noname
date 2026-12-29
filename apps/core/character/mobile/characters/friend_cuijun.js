import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	friend_cuijun: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["friendshunyi", "friendbiwei", "friendgongli_cuijun"],
	},
};

export const skill = {
	//牢又寄双雄
	//友崔均	子右：这玩意真有人玩吗
	friendshunyi: {
		audio: 2,
		trigger: { player: "useCard" },
		getIndex(event, player) {
			const evt = player.getHistory("lose", evt => (evt.relatedEvent || evt.getParent()) === event)[0];
			return evt?.hs ?? [];
		},
		filter(event, player, name, card) {
			const hs = player.getHistory("lose", evt => (evt.relatedEvent || evt.getParent()) === event)[0].hs;
			const suit = get.suit(card, player),
				number = get.number(card, player);
			if (!["heart"].concat(player.getStorage("friendgongli_cuijun_shunyi")).includes(suit)) {
				return false;
			}
			if (typeof number !== "number" || number <= player.countHistory("useSkill", evt => evt.skill == "friendshunyi")) {
				return false;
			}
			//if (!player.hasCard({ suit: suit }, "h")) return false;
			const cards = [...hs, ...player.getCards("h")].unique().filter(i => {
				return i !== card && typeof get.number(i, player) === "number";
			});
			return !cards.length || number <= Math.min(...cards.map(i => get.number(i, player)));
		},
		prompt2(event, player, name, card) {
			return "将所有" + get.translation(get.suit(card, player)) + "的牌扣置于武将牌上直到回合结束，然后摸一张牌";
		},
		check(event, player, name, card) {
			const suit = get.suit(card, player),
				names = player
					.getCards("h", i => get.suit(i, player) === suit)
					.map(i => get.name(i, player))
					.unique();
			let used = [];
			for (const name of names) {
				let cards = player.getCards("h", { name: name });
				cards.sort((a, b) => player.getUseValue(b) - player.getUseValue(a));
				used.addArray(cards.slice(0, player.getCardUsable(name)));
			}
			return get.effect(player, { name: "draw" }, player, player) >= used.reduce((sum, i) => sum + player.getUseValue(i), 0);
		},
		async content(event, trigger, player) {
			player.addTempSkill("friendshunyi_effect");
			const cards = player.getCards("h", { suit: get.suit(event.indexedData) });
			if (cards.length) {
				const next = player.addToExpansion(cards, player, "giveAuto");
				next.gaintag.add("friendshunyi_effect");
				await next;
			}
			await player.draw();
		},
		subSkill: {
			effect: {
				charlotte: true,
				trigger: { global: "phaseEnd" },
				filter(event, player) {
					return player.getExpansions("friendshunyi_effect").length > 0;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const cards = player.getExpansions(event.name);
					await player.gain(cards, "draw");
					game.log(player, "收回了" + get.cnNumber(cards.length) + "张牌");
					player.removeSkill(event.name);
				},
				intro: {
					markcount: "expansion",
					mark(dialog, storage, player) {
						const cards = player.getExpansions("friendshunyi_effect");
						if (player.isUnderControl(true)) {
							dialog.addAuto(cards);
						} else {
							return "共有" + get.cnNumber(cards.length) + "张牌";
						}
					},
				},
			},
		},
	},
	friendbiwei: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			const info = get.info("friendbiwei");
			return player.hasCard(card => info.filterCard(card, player), "h") && game.hasPlayer(target => info.filterTarget(null, player, target));
		},
		filterCard(card, player) {
			const number = get.number(card, player);
			if (!lib.filter.cardDiscardable(card, player) || typeof number !== "number") {
				return false;
			}
			const cards = player.getCards("h", i => i !== card && typeof get.number(i, player) === "number");
			return !cards.length || number >= Math.max(...cards.map(i => get.number(i, player)));
		},
		position: "h",
		filterTarget(card, player, target) {
			return target !== player && target.countCards("h");
		},
		usable: 1,
		check: card => 10 - get.value(card),
		async content(event, trigger, player) {
			const {
					cards: [card],
					target,
				} = event,
				number = get.number(card, player);
			const cards = target.getDiscardableCards(target, "h", i => typeof get.number(i) === "number" && get.number(i) >= number);
			if (cards.length) {
				await target.discard(cards);
			} else {
				delete player.getStat("skill")[event.name];
			}
		},
		ai: {
			order: 10,
			result: {
				target(player, target) {
					return get.effect(target, { name: "guohe_copy", position: "h" }, player, target);
				},
			},
		},
	},
	friendgongli_cuijun: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		filter(event, player) {
			if (lib.suit.every(suit => suit === "heart" || player.getStorage("friendgongli_cuijun_shunyi").includes(suit))) {
				return false;
			}
			if (!game.hasPlayer(target => lib.characterSort?.mobile?.mobile_laoyouji?.some(name => get.is.playerNames(target, name)))) {
				return false;
			}
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		forced: true,
		async content(event, trigger, player) {
			const num = game.countPlayer(target => lib.characterSort?.mobile?.mobile_laoyouji?.some(name => get.is.playerNames(target, name)));
			const suits = lib.suit
				.filter(suit => !(suit === "heart" || player.getStorage("friendgongli_cuijun_shunyi").includes(suit)))
				.reverse()
				.map(suit => "lukai_" + suit);
			const choices =
				suits.length > num
					? (
							await player
								.chooseButton(["共砺：请选择可令〖顺逸〗触发的额外花色", [suits, "vcard"]], true, [1, num])
								.set("ai", () => 1 + Math.random())
								.forResult()
						).links
					: suits.map(suit => ["", "", suit]);
			if (choices?.length) {
				player.addSkill("friendgongli_cuijun_shunyi");
				player.markAuto(
					"friendgongli_cuijun_shunyi",
					choices.map(i => i[2].slice("lukai_".length))
				);
			}
		},
		subSkill: {
			shunyi: {
				charlotte: true,
				onremove: true,
				intro: { content: "可因$花色触发〖顺逸〗" },
			},
		},
		ai: { combo: "friendshunyu" },
	},
};

export const translate = {
	friend_cuijun: "友崔均",
	friend_cuijun_prefix: "友",
	friendshunyi: "顺逸",
	friendshunyi_info: "当你使用点数最小的手牌时，若此牌为红桃且此牌点数大于你本回合发动此技能的次数，则你可以将所有与此花色相同的手牌扣置于武将牌上直到回合结束（无此花色手牌则跳过此步骤），然后摸一张牌。",
	friendbiwei: "鄙位",
	friendbiwei_info: "出牌阶段限一次，你可以弃置手牌中点数最大的手牌并令一名其他角色弃置大于等于此牌点数的所有手牌，若其未因此弃牌，则你重置此技能。",
	friendgongli_cuijun: "共砺",
	friendgongli_cuijun_info: `锁定技，游戏开始时，你为${get.poptip("friendshunyi")}增加X个可触发花色（X为场上的友系列武将数）。`,
	"#friendshunyi1": "将军岂不知顺天者逸，逆天者劳乎？",
	"#friendshunyi2": "我本山野村夫，不足与将军论天下大事。",
	"#friendbiwei1": "何羡殿上公卿？徒惹一身铜臭。",
	"#friendbiwei2": "但见朱门酒肉臭，谁知人间疾苦久？",
	"#friendgongli_cuijun1": "一味不能合伊鼎之甘，独木岂能致邓林之茂？",
	"#friendgongli_cuijun2": "良友结，则辅仁之道弘矣。",
	"#friend_cuijun:die": "与君等交何其之快，只惜无再聚之日矣。",
};

export const characterTitle = {
	friend_cuijun: "日奋金丝",
};

export const rank = "bp";

export const rarity = "epic";
