import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mamiao: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["dczhangguan", "dccongfeng"],
		groupBorder: "wei",
	},
};

export const skill = {
	//马邈
	dczhangguan: {
		audio: 2,
		trigger: {
			global: "phaseBegin",
		},
		async cost(event, trigger, player) {
			const num = player.countCards("h") - player.hp;
			if (num > 0) {
				event.result = await player
					.chooseToDiscard(get.prompt2(event.skill), "h", num)
					.set("ai", card => {
						if (get.event().eff) {
							return 10 - get.value(card);
						}
						return 0;
					})
					.set(
						"eff",
						(() => {
							const target = _status.currentPhase;
							if (!target?.countGainableCards(player, "he")) {
								return false;
							}
							const eff = get.effect(target, { name: "shunshou_copy2" }, player, player);
							if (eff < 0 || get.attitude(player, target) > 0) {
								return false;
							}
							const bonos = player.hasSkill("dccongfeng") ? 3 : 6;
							return eff > Math.sqrt(num) * bonos;
						})()
					)
					.set("chooseonly", true)
					.forResult();
			} else {
				event.result = await player
					.chooseBool({
						prompt: get.prompt2(event.skill),
						ai() {
							const player = get.player(),
								target = _status.currentPhase;
							if (player.isDamaged()) return true;
							if (target?.isIn() && get.attitude(player, target) < 0) return true;
							return false;
						},
					})
					.forResult();
			}
		},
		async content(event, trigger, player) {
			const count = player.countCards("h");
			if (count < player.hp) {
				await player.drawTo(player.hp);
			}
			if (event.cards?.length) {
				await player.modedDiscard(event.cards);
			}
			const num = player.countCards("h") - count;
			if (num <= 0) {
				await player.recover();
				const target = _status.currentPhase;
				const position = player == target ? "e" : "he";
				if (target?.isIn() && target.hasGainableCards(player, position)) {
					await player.gainPlayerCard({ target, position, forced: true });
				}
			}
			//player.addTempSkill("dczhangguan_effect");
		},
		subSkill: {
			effect: {
				trigger: {
					global: "useCard",
				},
				charlotte: true,
				filter(event, player) {
					if (event.player == player) {
						return false;
					}
					const evts = game.getGlobalHistory("useCard", evt => evt.player != player);
					return evts?.length > 0 && get.color(event.card) == get.color(evts[0].card);
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					trigger.directHit.add(player);
				},
			},
		},
	},
	dccongfeng: {
		audio: 2,
		trigger: {
			global: ["gainAfter", "loseAsyncAfter"],
		},
		getIndex(event, player) {
			if (!event.getl || !event.getg) {
				return [];
			}
			const list = [],
				gains = event.getg(player),
				loses = event.getl(player).cards2;
			game.filterPlayer(current => {
				const gains2 = event.getg(current),
					loses2 = event.getl(current).cards2;
				if (current == player) {
					return false;
				}
				if (gains2.length && loses.length && gains2.containsSome(...loses)) {
					list.add([current, player]);
				}
				if (gains.length && loses2.length && loses2.containsSome(...gains)) {
					list.add([player, current]);
				}
				return true;
			});
			return list;
		},
		filter(event, player, name, list) {
			if (event.getParent().name == "dccongfeng") {
				return false;
			}
			const [gain, lose] = list;
			return lose.countGainableCards(gain, "he");
		},
		async cost(event, trigger, player) {
			const [gain, lose] = event.indexedData;
			event.result = await gain
				.chooseBool(get.prompt(event.skill, lose, gain), "随机获得其一张牌")
				.set("choice", get.effect(lose, { name: "shunshou_copy2" }, gain, gain) > 0)
				.forResult();
		},
		logTarget(event, player, name, list) {
			return list.find(current => current != player);
		},
		async content(event, trigger, player) {
			const [gain, lose] = event.indexedData;
			const cards = lose.getGainableCards(gain, "he");
			if (cards?.length) {
				await gain.gain(cards.randomGets(1), "giveAuto");
			}
		},
	},
};

export const translate = {
	mamiao: "马邈",
	dczhangguan: "仗关",
	dczhangguan_info: "每回合开始时，你可将手牌数调整至体力值，然后若你的手牌数没有因此变多，你回复1点体力，然后获得当前回合角色一张牌。",
	dccongfeng: "从风",
	dccongfeng_info: "你/其他角色不因此技能获得其他角色/你的牌后，可额外随机获得一张。",
	"#dczhangguan1": "大将军战于前，我等何患之有？",
	"#dczhangguan2": "立国四十年，江油无战事！",
	"#dccongfeng1": "生义孰轻孰重，马某还拎的清！",
	"#dccongfeng2": "是他刘禅无德，非我等无义！",
	"#mamiao:die": "娘子？娘子！娘子呀~",
};

export const characterTitle = {
	mamiao: "退路自有",
};

export const characterIntro = {
	mamiao: "马邈（生卒年不详），三国时蜀汉江油守将。景耀六年（263年），司马昭派军队大举进攻蜀汉，邓艾率军偷渡阴平，先登至江油，马邈投降。",
};

export const rank = "bp";

export const rarity = "rare";
