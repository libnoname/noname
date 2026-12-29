import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_huangzhong: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["xinliegong", "remoshi"],
	},
};

export const skill = {
	//OL界黄忠
	remoshi: {
		trigger: { source: "damageSource" },
		forced: true,
		filter(event, player) {
			return event.player.isIn() && event.card && event.card.name == "sha" && event.cards.filterInD("od").length && event.notLink() && [2, 3, 4].some(i => event.player.getEquips(i).length > 0);
		},
		group: "remoshi_retrieve",
		async content(event, trigger, player) {
			trigger.player.addSkill("remoshi_stuck");
			const next = trigger.player.addToExpansion(trigger.cards.filterInD("od"), "gain2");
			next.gaintag.add("remoshi_stuck");
			await next;
		},
		subSkill: {
			retrieve: {
				audio: "remoshi",
				trigger: {
					global: ["loseAfter", "equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				filter(event, player, name, target) {
					return target.isIn() && target.countExpansions("remoshi_stuck");
				},
				getIndex(event, player) {
					const keys = ["equip2", "equip3", "equip4"];
					return game
						.filterPlayer(current => {
							if (event.name == "gain" && current == player) {
								return false;
							}
							const cards = current.getExpansions("remoshi_stuck");
							if (!cards.length) {
								return false;
							}
							const evt = event.getl(current);
							if (evt && evt.cards2 && evt.cards2.some(i => get.subtypes(i).some(slot => keys.includes(slot)))) {
								return true;
							}
						})
						.sortBySeat();
				},
				forced: true,
				logTarget: (event, player, name, target) => target,
				async content(event, trigger, player) {
					const target = event.indexedData;
					const cards = target.getExpansions("remoshi_stuck");
					await player.gain(cards, target, "give", "bySelf");
				},
			},
			stuck: {
				marktext: "矢",
				charlotte: true,
				intro: {
					name: "没矢",
					name2: "矢",
					content: "expansion",
					markcount: "expansion",
				},
				onremove(player, skill) {
					var cards = player.getExpansions(skill);
					if (cards.length) {
						player.loseToDiscardpile(cards);
					}
				},
			},
		},
	},
};

export const translate = {
	ol_huangzhong: "界黄忠",
	ol_huangzhong_prefix: "界",
	remoshi: "没矢",
	remoshi_info: "锁定技。①当你使用【杀】对目标角色造成伤害后，若其装备区里有防具牌或坐骑牌，你将此【杀】对应的实体牌置于其武将牌上。②当有“没矢”牌的角色失去防具牌或坐骑牌后，你获得其“没矢”牌。",
	"#ol_huangzhong:die": "末将，有负主公重托……",
	"#liegong_ol_huangzhong1": "龙骨成镞，矢破苍穹！",
	"#liegong_ol_huangzhong2": "凤翎为羽，箭没坚城！",
};

export const characterTitle = {
	ol_huangzhong: "老将的逆袭",
};

export const rank = "bp";

export const rarity = "rare";
