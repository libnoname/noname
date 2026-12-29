import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhoucang: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["xinzhongyong"],
	},
};

export const skill = {
	zhongyong: {
		audio: 2,
		trigger: {
			player: "shaMiss",
		},
		filter(event, player) {
			return event.responded && get.itemtype(event.responded.cards) == "cards";
		},
		async cost(event, trigger, player) {
			const cards = trigger.responded.cards;

			event.result = await player
				.chooseTarget({
					prompt: `忠勇：将${get.translation(trigger.responded.cards)}交给一名角色`,
					filterTarget(card, player, target) {
						return target !== get.event().source;
					},
					ai(target) {
						const att = get.attitude(get.player(), target);
						const cards = target.getCards("h");
						if (cards.length >= 2 && cards.some(card => card.name === "shan")) {
							att /= 1.5;
						}
						return att;
					},
				})
				.set("source", trigger.target);
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			const cards = trigger.responded.cards;
			const target = event.targets[0];
			if (target === player) {
				return;
			}

			await player
				.chooseToUse({
					prompt: `是否对${get.translation(trigger.target)}使用一张杀？`,
					filterCard(card) {
						return card.name === "sha";
					},
					filterTarget(card, player, target) {
						return target === get.event().target;
					},
					selectTarget: -1,
				})
				.set("target", trigger.target)
				.set("addCount", false);
		},
	},
	xinzhongyong: {
		audio: "zhongyong",
		trigger: {
			player: "useCardAfter",
		},
		filter(event, player) {
			return event.card.name == "sha";
		},
		async cost(event, trigger, player) {
			const sha = trigger.cards.slice(0).filterInD();
			const shan = [];
			for (const current of game.filterPlayer2()) {
				for (const evt of current.getHistory("useCard", evt => evt.card.name === "shan" && evt.getParent(3) == trigger)) {
					shan.addArray(evt.cards);
				}
			}
			shan.filterInD();

			if (!sha.length && !shan.length) {
				return;
			}

			event.result = await player
				.chooseTarget({
					prompt: get.prompt2("xinzhongyong"),
					filterTarget(card, player, target) {
						return !_status.event.source.includes(target) && target !== player;
					},
					ai(target) {
						return get.attitude(_status.event.player, target);
					},
				})
				.set("source", trigger.targets)
				.forResult();

			event.result.cost_data = {
				sha,
				shan,
			};
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			const target = event.targets[0];
			const { sha, shan } = event.cost_data;

			let result;
			if (sha.length && shan.length) {
				result = await player
					.chooseControl({
						choiceList: ["将" + get.translation(event.sha) + "交给" + get.translation(target), "将" + get.translation(event.shan) + "交给" + get.translation(target)],
						ai() {
							return _status.event.choice;
						},
					})
					.set(
						"choice",
						(function () {
							if (get.color(event.sha) != "black") {
								return 0;
							}
							return 1;
						})()
					)
					.forResult();
			} else {
				result = { index: sha.length ? 0 : 1 };
			}

			const cards = result.index == 0 ? sha : shan;
			await target.gain({
				cards,
				animate: "gain2",
			});
			if (cards.some(card => get.color(card) === "red")) {
				await target
					.chooseToUse({
						prompt: "是否使用一张杀？",
						filterCard: get.filter({ name: "sha" }),
						filterTarget(card, player, target) {
							return target != _status.event.sourcex && _status.event.sourcex.inRange(target) && lib.filter.targetEnabled.apply(this, arguments);
						},
					})
					.set("sourcex", player)
					.set("addCount", false);
			}
		},
	},
};

export const translate = {
	zhoucang: "周仓",
	zhongyong: "忠勇",
	zhongyong_info: "当你于出牌阶段内使用的【杀】被目标角色使用的【闪】抵消时，你可以将此【闪】交给除该角色外的一名角色。若获得此【闪】的角色不是你，你可以对相同的目标再使用一张【杀】。",
	xinzhongyong: "忠勇",
	xinzhongyong_info: "当你使用的【杀】结算完毕后，你可以将此【杀】或目标角色使用的【闪】交给一名该角色以外的其他角色，以此法得到红色牌的角色可以对你攻击范围内的角色使用一张【杀】。",
	"#zhongyong1": "驱刀飞血，直取寇首！",
	"#zhongyong2": "为将军提刀携马，万死不辞！",
	"#zhoucang:die": "为将军操刀牵马，此生无憾……",
};

export const characterTitle = {
	zhoucang: "披肝沥胆",
};

export const characterIntro = {
	zhoucang: "原为张宝部将。关羽千里走单骑时，周仓投降关羽，成为了关羽的贴身护卫。建安十六年（公元211年），刘备攻打成都时，周仓跟随关羽镇守荆州。关羽水淹七军时，周仓曾生擒魏军的立义将军庞德，关羽被孙权斩首之后，周仓在麦城大哭失声，拔剑自刎而死。",
};

export const rank = "d";

export const rarity = "junk";
