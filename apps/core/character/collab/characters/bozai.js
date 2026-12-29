import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	bozai: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["quanjia"],
		names: "耄|耋",
	},
};

export const skill = {
	//波仔
	quanjia: {
		audio: 2,
		intro: {
			markcount(storage, player) {
				return storage || 0;
			},
			content(storage) {
				return `下次多看${storage || 0}张牌`;
			},
		},
		trigger: {
			global: "damageSource",
		},
		filter(event, player) {
			if (!event.source || event.source == player || !event.player || event.player == event.source || _status.currentPhase != event.source) {
				return false;
			}
			if (!event.source.isIn()) {
				return false;
			}
			return event.source.countCards("h") > 0;
		},
		logTarget: "source",
		prompt2(event, player) {
			return `随机观看其${2 + player.countMark("quanjia")}张手牌，若没有【杀】，下次多看一张`;
		},
		check(event, player) {
			return get.attitude(player, event.source) < 0;
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			const skill = event.name;
			const num = 2 + player.countMark(skill);
			const cards = target.getCards("h").randomGets(num);
			player.clearMark(skill, false);
			if (cards.length) {
				await player.viewCards(get.translation(target) + "的手牌", cards);
				const shaCards = cards.filter(card => {
					return get.name(card, target) == "sha";
				});
				if (shaCards.length) {
					while (shaCards.length) {
						const card = shaCards.shift();
						if (player.canUse(card, target, false, false)) {
							await player.useCard(card, target, false);
						}
					}
					return;
				}
			}
			player.chat("(小猫骂骂咧咧)");
			player.addMark(skill, 1, false);
		},
	},
};

export const translate = {
	bozai: "波仔",
	quanjia: "劝架",
	quanjia_info: `其他角色于其回合内对另一名角色造成伤害后，你可以随机观看伤害来源两张手牌。若其中有【杀】，你对其使用之；若没有【杀】，则下次发动此技能时观看牌数+1。`,
	"#quanjia1": "&%$#@!~&()",
	"#quanjia2": "&%$#@!~&()",
};

export const characterTitle = {
	bozai: "哈基米",
};

export const rank = "b";

export const rarity = "rare";
