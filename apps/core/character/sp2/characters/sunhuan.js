import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sunhuan: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["dcniji"],
	},
};

export const skill = {
	//孙桓
	dcniji: {
		audio: 2,
		trigger: { target: "useCardToTargeted" },
		filter(event, player) {
			return get.type(event.card) !== "equip";
		},
		frequent: true,
		group: "dcniji_discard",
		async content(event, trigger, player) {
			const next = player.draw();
			const evt = trigger.getParent("dcniji_discard");
			if (!evt || evt.player !== player) {
				next.gaintag = ["dcniji"];
			}
			player.addTempSkill("dcniji_clear");
			await next;
		},
		subSkill: {
			clear: {
				charlotte: true,
				onremove(player) {
					player.removeGaintag("dcniji");
				},
			},
			discard: {
				audio: "dcniji",
				trigger: { global: "phaseJieshuBegin" },
				filter(event, player) {
					return player.hasCard(card => card.hasGaintag("dcniji"), "h");
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					const cards = player.getCards("h", card => card.hasGaintag("dcniji") && lib.filter.cardDiscardable(card, player, "dcniji"));
					if (cards.some(card => player.hasUseTarget(card))) {
						const result = await player
							.chooseToUse({
								prompt: "是否使用一张“逆击”牌？",
								filterCard(card, player) {
									if (![card].concat(card.cards || []).some(current => get.itemtype(current) === "card" && current.hasGaintag("dcniji"))) {
										return false;
									}
									return lib.filter.filterCard.apply(this, arguments);
								},
								ai1(card) {
									return get.player().getUseValue(card);
								},
							})
							.forResult();
						if (result.bool) {
							await game.delayex();
						}
					}
					// }
					const remainingCards = cards.filter(card => get.owner(card) === player && get.position(card) === "h" && lib.filter.cardDiscardable(card, player, "dcniji"));
					if (remainingCards.length) {
						await player.discard({ cards: remainingCards });
					}
				},
			},
		},
	},
};

export const translate = {
	sunhuan: "孙桓",
	dcniji: "逆击",
	dcniji_info: "①当你成为非装备牌的目标后，你可以摸一张牌，称为“逆击”。②一名角色的结束阶段，你可以使用一张“逆击”牌，然后弃置所有“逆击”牌。",
	"#dcniji1": "善战者后动，一击而毙敌。",
	"#dcniji2": "我所善者，后发制人尔。",
	"#sunhuan:die": "此建功立业之时，奈何……",
};

export const characterTitle = {
	sunhuan: "扼龙决险",
};

export const characterIntro = {
	sunhuan: "孙桓（198年－223年），字叔武，吴郡富春（今浙江杭州富阳区）人，三国时期吴国建武将军。孙河第三子。仪容端正，器怀聪明，博学强记，能论议应对，孙权常称为“宗室颜渊”。初擢为武卫都尉。建安二十四年（219年），参与由吕蒙指挥的袭击荆州行动，从讨关羽于华容，招揽关羽余众，得五千人以及大量牛马器械。黄武元年（222年），孙桓二十五岁，拜安东中郎将，跟随陆逊抗击进攻东吴的刘备。当时刘备率领众多兵众进攻，满山都是蜀军，孙桓奋战，与陆逊等协力击破蜀军。刘备兵败逃走，孙桓截击，“斩上夔道，扼要径”，差点生擒刘备。战后孙桓因功拜建武将军，封丹徒侯，督牛渚，修筑横江坞，期间逝世。",
};

export const rank = "bp";

export const rarity = "rare";
