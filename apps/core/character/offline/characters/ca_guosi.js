import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ca_guosi: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["casixi", "calvedao"],
	},
};

export const skill = {
	//长安郭汜
	casixi: {
		audio: "xinfu_sidao",
		enable: "phaseUse",
		usable: 2,
		filterTarget(card, player, target) {
			return player.canCompare(target);
		},
		filter(event, player) {
			return game.hasPlayer(current => player.canCompare(current));
		},
		async content(event, trigger, player) {
			const { bool } = await player.chooseToCompare(event.target).forResult();
			if (bool) {
				const card = new lib.element.VCard({ name: "sha", nature: "stab", isCard: true });
				if (player.hasUseTarget(card)) {
					await player.chooseUseTarget(card, false);
				}
			} else {
				player.addTempSkill("casixi_distance", { player: "phaseBegin" });
				const list = player.getStorage("casixi_distance");
				player.setStorage("casixi_distance", list.concat([event.target]), true);
			}
		},
		ai: {
			order(name, player) {
				return get.order({ name: "sha" }) - 1;
			},
			result: {
				target(player, target) {
					if (target.countCards("h") === 1) {
						return -1;
					}
					return -0.5;
				},
			},
			threaten: 1.3,
		},
		subfrequent: ["gain"],
		group: "casixi_gain",
		subSkill: {
			gain: {
				audio: "casixi",
				trigger: {
					global: ["chooseToCompareAfter", "compareMultipleAfter"],
				},
				frequent(event, player) {
					const bool = event.compareMeanwhile || event.compareMultiple;
					const cards = bool ? event.cards : [event.card1, event.card2];
					return !cards.filterInD("od").some(card => card.name === "du");
				},
				filter(event, player) {
					const bool = event.compareMeanwhile || event.compareMultiple;
					const cards = bool ? event.cards : [event.card1, event.card2];
					return cards.someInD("od");
				},
				prompt2(event, player) {
					const bool = event.compareMeanwhile || event.compareMultiple;
					const cards = bool ? event.cards : [event.card1, event.card2];
					return `获得${get.translation(cards.filterInD("od"))}`;
				},
				async content(event, trigger, player) {
					const bool = trigger.compareMeanwhile || trigger.compareMultiple;
					const cards = bool ? trigger.cards : [trigger.card1, trigger.card2];
					await player.gain(cards.filterInD("od"), "gain2");
				},
			},
			distance: {
				intro: {
					markcount: () => null,
					content(storage, player) {
						if (!storage || !storage.length) {
							return "无记录";
						}
						let str = "直到你的下回合开始：";
						const list = [];
						for (const target of game.players) {
							if (storage.includes(target)) {
								str += `<br>${get.translation(target)}计算与你的距离+${storage.filter(i => i === target).length}`;
							}
						}
						return str;
					},
				},
				onremove: true,
				mod: {
					globalTo(from, to, distance) {
						return distance + to.getStorage("casixi_distance")?.filter(i => i === from)?.length;
					},
				},
			},
		},
	},
	calvedao: {
		audio: "xinfu_tanbei",
		trigger: {
			source: "damageBegin1",
		},
		filter(event, player) {
			return event.card?.name === "sha";
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await player.gainPlayerCard(trigger.player, "he", true);
			await trigger.player.loseMaxHp();
			await trigger.player.addSkills("bixiong");
		},
		derivation: "bixiong",
	},
};

export const translate = {
	ca_guosi: "长安郭汜",
	ca_guosi_prefix: "长安",
	casixi: "伺袭",
	casixi_info: "出牌阶段限两次，你可以与一名角色拼点。若你赢，你可视为使用一张刺【杀】；否则其计算与你的距离+1。一次拼点结束后，你获得所有拼点牌。",
	calvedao: "掠盗",
	calvedao_info: `你使用【杀】对一名角色造成伤害时，可以获得其一张牌并令其减少1点体力上限，然后其获得${get.poptip("bixiong")}。`,
};

export const characterTitle = {
	ca_guosi: "党豺为虐",
};

export const rank = "bm";

export const rarity = "rare";
