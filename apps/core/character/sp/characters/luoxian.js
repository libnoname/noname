import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	luoxian: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["oldaili"],
	},
};

export const skill = {
	//罗宪
	oldaili: {
		audio: 2,
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			return (
				player.countCards("h", card => {
					return card.hasGaintag("oldaili_tag");
				}) %
					2 ==
				0
			);
		},
		group: ["oldaili_record", "oldaili_show"],
		locked: false,
		check(event, player) {
			if (get.distance(event.player, player, "absolute") == 1 && !player.isTurnedOver()) {
				return false;
			}
			return true;
		},
		async content(event, trigger, player) {
			player.turnOver();
			player.draw({ num: 3, visible: true, gaintag: ["oldaili_tag"] });
		},
		mod: {
			aiValue(player, card, num) {
				if (num < 0 || get.itemtype(card) != "card" || !card.hasGaintag("oldaili_tag")) {
					return;
				}
				if (get.distance(_status.currentPhase, player, "absolute") == 1 && !player.isTurnedOver()) {
					return;
				}
				let dai = player.countCards("h", card => {
					return card.hasGaintag("oldaili_tag");
				});
				if (ui.selected.cards && ui.selected.cards.length) {
					dai += ui.selected.cards.filter(card => {
						return card.hasGaintag("oldaili_tag");
					}).length;
				}
				if (dai % 2) {
					return Math.sqrt(num);
				}
				return num + 6;
			},
			aiUseful() {
				return lib.skill.oldaili.mod.aiValue.apply(this, arguments);
			},
		},
		mark: true,
		marktext: "砺",
		intro: {
			markcount(storage, player) {
				return player.countCards("h", card => card.hasGaintag("oldaili_tag"));
			},
			mark(dialog, content, player) {
				var cards = player.getCards("h", card => card.hasGaintag("oldaili_tag"));
				if (cards.length) {
					dialog.addAuto(cards);
				} else {
					return "无展示牌";
				}
			},
		},
		subSkill: {
			record: {
				trigger: { global: "showCardsEnd" },
				forced: true,
				charlotte: true,
				popup: false,
				firstDo: true,
				filter(event, player) {
					return event.cards.some(i => get.owner(i) == player);
				},
				async content(event, trigger, player) {
					game.broadcastAll(
						cards => {
							cards.forEach(card => card.addGaintag("oldaili_tag"));
						},
						trigger.cards.filter(i => get.owner(i) === player)
					);
					player.markSkill("oldaili");
				},
			},
			show: {
				trigger: { player: "drawAfter" },
				filter(event, player) {
					return event.result?.length && event.getParent().name == "oldaili";
				},
				forced: true,
				charlotte: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					player.showCards(trigger.result);
				},
			},
		},
	},
};

export const translate = {
	luoxian: "罗宪",
	oldaili: "带砺",
	oldaili_tag: "带砺",
	oldaili_info: "一名角色的回合结束时，若你被展示过的手牌数为偶数，则你可以翻面，摸三张牌并展示之。",
	"#oldaili1": "国朝倾覆，吾宁当为降虏乎！",
	"#oldaili2": "弃百姓之所仰，君子不为也。",
	"#luoxian:die": "汉亡矣，命休矣……",
};

export const characterTitle = {
	luoxian: "介然毕命",
};

export const characterIntro = {
	luoxian: "罗宪（218年—270年），字令则，荆州襄阳（今湖北襄阳）人。西晋开国将领，巴东太守（郡府在永安白帝城）。于蜀汉灭亡后降魏，成功抵御孙吴的入侵，守住入魏国的要冲永安。后仕晋官至冠军将军、假节，封西鄂县侯。泰始六年（270年）去世，谥烈侯。",
};

export const rank = "c";

export const rarity = "rare";
