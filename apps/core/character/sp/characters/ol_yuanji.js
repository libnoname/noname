import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_yuanji: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["oljieyan", "oljinghua", "olshuiyue"],
		names: "袁|null",
	},
};

export const skill = {
	//OL袁姬
	oljieyan: {
		audio: 2,
		trigger: {
			global: ["equipAfter", "addJudgeAfter", "loseAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		getIndex(event, player) {
			return game.filterPlayer(current => event.getl(current)?.hs?.length === 2).sortBySeat();
		},
		filter: (event, player, name, target) => target?.isIn(),
		logTarget: (event, player, name, target) => target,
		check: (event, player, name, target) => [player, target].reduce((sum, i) => sum + get.effect(i, { name: "draw" }, player, player), 0) > 0,
		async content(event, trigger, player) {
			const [target] = event.targets;
			let gains = [];
			for (let i = 0; i < 2; i++) {
				const next = [player, target][i].draw(...[i === 0 ? "nodelay" : "bottom"]);
				const result = (await next.forResult()).cards;
				if (get.itemtype(result) == "cards") {
					gains.push([[player, target][i], result[0]]);
				}
			}
			await player
				.showCards(gains.map(i => i[1]).flat(), `${get.translation(player)}发动了【节言】`)
				.set("customButton", button => {
					const target = get.owner(button.link);
					if (target) {
						button.node.gaintag.innerHTML = target.getName();
					}
				})
				.set("delay_time", 3)
				.set("multipleShow", true);
			if (
				gains
					.map(i => i[1])
					.map(c => get.suit(c, false))
					.unique().length === gains.length
			) {
				player.popup("杯具");
				player.tempBanSkill("oljieyan");
			} else {
				player.popup("洗具");
			}
		},
	},
	oljinghua: {
		audio: 2,
		trigger: {
			global: "roundStart",
			player: "phaseBegin",
		},
		forced: true,
		filter: (event, player, name) => !(name === "phaseBegin" && !player.hasCard(c => c.hasGaintag("oljinghua"), "hej")),
		async content(event, trigger, player) {
			if (event.triggername === "roundStart") {
				const next = player.draw(2);
				next.gaintag = [event.name];
				await next;
			} else {
				let cards = player.getCards("hej").filter(c => c.hasGaintag(event.name));
				if (cards.length > 1) {
					const result = await player
						.chooseToMove("镜花：将牌按顺序置于牌堆底(右为底)", true)
						.set("list", [["牌堆底", cards]])
						.set("processAI", function (list) {
							const cards = list[0][1].slice(0);
							return [cards];
						})
						.forResult();
					if (!result.bool) {
						return;
					}
					cards = result.moved[0];
				}
				await player.lose(cards, ui.cardPile, false, "blank").set("log", false);
			}
		},
	},
	olshuiyue: {
		audio: 2,
		trigger: {
			global: "roundEnd",
			player: "phaseEnd",
		},
		forced: true,
		filter: (event, player, name) => !(name === "roundEnd" && !player.hasCard(c => c.hasGaintag("olshuiyue"), "hej")),
		async content(event, trigger, player) {
			if (event.triggername === "phaseEnd") {
				const next = player.draw(2);
				next.gaintag = [event.name];
				await next;
			} else {
				let cards = player.getCards("hej").filter(c => c.hasGaintag("olshuiyue"));
				if (cards.length > 1) {
					const result = await player
						.chooseToMove("水月：将牌按顺序置于牌堆顶(左为上)", true)
						.set("list", [["牌堆顶", cards]])
						.set("reverse", _status.currentPhase?.next && get.attitude(player, _status.currentPhase.next) > 0)
						.set("processAI", function (list) {
							const cards = list[0][1].slice(0);
							cards.sort(function (a, b) {
								return (_status.event.reverse ? 1 : -1) * (get.value(b) - get.value(a));
							});
							return [cards];
						})
						.forResult();
					if (!result.bool) {
						return;
					}
					cards = result.moved[0];
				}
				await player.lose(cards, ui.cardPile, false, "blank", "insert").set("log", false);
			}
		},
	},
};

export const translate = {
	ol_yuanji: "OL袁姬",
	ol_yuanji_prefix: "OL",
	oljieyan: "节言",
	oljieyan_info: "一名角色一次性失去了恰好两张手牌后，你可以与其从牌堆两端各摸一张牌并展示，若花色不同，此技能本回合失效。",
	oljinghua: "镜花",
	oljinghua_info: "锁定技，每轮开始时，你摸两张牌。回合开始时，你将“镜花”牌置于牌堆底。",
	olshuiyue: "水月",
	olshuiyue_info: "锁定技，回合结束时，你摸两张牌。每轮结束时，你将“水月”牌置于牌堆顶。",
	"#oljieyan1": "父高居殿陛，德当配其位。",
	"#oljieyan2": "君子慎行，阿耶固君子，应有所不为。",
	"#oljinghua1": "白驹失蹄，踏断谁家黄花？",
	"#oljinghua2": "镜中花败，万般皆是虚影。",
	"#olshuiyue1": "灵犀失乌角，奔于野，触山壁。",
	"#olshuiyue2": "水中捧明月，月碎万点星光。",
	"#ol_yuanji:die": "空捧冰心抱玉壶。",
};

export const characterTitle = {
	ol_yuanji: "袁门贵女",
};

export const rank = "am";

export const rarity = "epic";
