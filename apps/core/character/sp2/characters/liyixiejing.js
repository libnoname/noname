import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	liyixiejing: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["dcdouzhen"],
		names: "李|异-谢|旌",
	},
};

export const skill = {
	//李异谢旌
	dcdouzhen: {
		audio: 2,
		trigger: {
			player: ["useCard", "respond"],
		},
		forced: true,
		zhuanhuanji: "number",
		mark: true,
		marktext: "☯",
		intro: {
			content(storage, player) {
				let str = `<li>已转换过${get.cnNumber(storage || 0)}次。<li>你的回合内，`;
				str += player.countMark("dcdouzhen") % 2 ? "你的红色基本牌均视为普【杀】且无次数限制。" : "你的黑色基本牌均视为【决斗】且使用时获得目标的一张牌。";
				return str;
			},
		},
		filter(event, player) {
			if (player !== _status.currentPhase || !event.card.isCard || !event.cards || event.cards.length !== 1 || get.type(event.cards[0]) !== "basic") {
				return false;
			}
			if (player.countMark("dcdouzhen") % 2) {
				return get.color(event.cards[0]) === "red" && event.card.name === "sha";
			}
			return event.name !== "respond" && get.color(event.cards[0]) === "black" && event.card.name === "juedou";
		},
		async content(event, trigger, player) {
			if (player.countMark("dcdouzhen") % 2) {
				if (trigger.addCount !== false) {
					trigger.addCount = false;
					const stat = player.getStat().card;
					const name = trigger.card.name;
					if (stat[name] > 0) {
						stat[name]--;
					}
				}
				player.changeZhuanhuanji("dcdouzhen");
				return;
			}
			if (trigger.targets.some(target => target.hasGainableCards(player, "he"))) {
				await player.gainMultiple(trigger.targets.sortBySeat(), "he");
			}
			player.changeZhuanhuanji("dcdouzhen");
		},
		ai: {
			effect: {
				player_use(card, player, target) {
					if (card.name !== "juedou") {
						return;
					}
					if (
						player.hasSkillTag(
							"directHit_ai",
							true,
							{
								target,
								card,
							},
							true
						)
					) {
						return [1, 1];
					}
					const hs1 = target.getCards("h", "sha");
					const hs2 = player.getCards("h", card => (get.color(card) === "red" && get.type(card) === "basic") || get.name(card) === "sha");
					const hsx = target.getCards("h");
					if (hs1.length > hs2.length + 1 || (hsx.length > 2 && hs2.length === 0 && hsx[0].number < 6) || (hsx.length > 3 && hs2.length === 0) || (hs1.length > hs2.length && (!hs2.length || hs1[0].number > hs2[0].number))) {
						return [1, -2];
					}
					return [1, -0.5];
				},
			},
		},
		mod: {
			cardname(card, player) {
				if (get.type(card, null, false) !== "basic" || player !== _status.currentPhase) {
					return;
				}
				if (player.countMark("dcdouzhen") % 2) {
					if (get.color(card) === "red") {
						return "sha";
					}
					return;
				}
				if (get.color(card) === "black") {
					return "juedou";
				}
			},
			cardnature(card, player) {
				if (get.type(card, null, false) !== "basic" || player !== _status.currentPhase) {
					return;
				}
				if (player.countMark("dcdouzhen") % 2 && get.color(card) === "red") {
					return false;
				}
			},
			cardUsable(card, player) {
				if (_status.currentPhase === player && card.name === "sha" && player.countMark("dcdouzhen") % 2 && get.color(card) === "red" && card.isCard) {
					return Infinity;
				}
			},
		},
	},
};

export const translate = {
	liyixiejing: "李异谢旌",
	dcdouzhen: "斗阵",
	dcdouzhen_info: "锁定技，转换技。①你的回合内，阳：当你使用非转化且对应的实体牌为一张黑色基本牌的【决斗】时，你获得目标角色各一张牌并获得1枚“☯”；阴：当你使用或打出非转化且对应的实体牌为一张红色基本牌的【杀】时，你获得1枚“☯”。②若你的“☯”数为：偶数，你的黑色基本牌均视为【决斗】；奇数，你的红色基本牌均视为无次数限制的普【杀】。",
	"#dcdouzhen1": "擂鼓击柝，庆我兄弟凯旋。",
	"#dcdouzhen2": "匹夫欺我江东无人乎。",
	"#liyixiejing:die": "蜀军凶猛，虽力战犹不敌……",
};

export const dynamicTranslate = {
	dcdouzhen(player) {
		const bool = player.countMark("dcdouzhen") % 2;
		let yang = "黑色基本牌均视为【决斗】，你的回合内：当你使用非转化且对应的实体牌为一张黑色基本牌的【决斗】时，你获得目标角色各一张牌并获得1枚“☯”",
			yin = "红色基本牌均视为无次数限制的普【杀】，你的回合内：当你使用或打出非转化且对应的实体牌为一张红色基本牌的【杀】时，你获得1枚“☯”";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "锁定技，转换技。你的",
			end = "。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	liyixiejing: "踵蹑袭进",
};

export const characterIntro = {
	liyixiejing: "李异（生卒年不详），三国时吴将领，曾随陆逊大败蜀军。谢旌（生卒年不详），三国时期吴国名将，会稽（今属浙江）人。建安末，李异与谢旌率水陆三千，破蜀将詹晏、陈凤。刘备领兵攻孙权，李异与陆议等屯巫、秭归，为蜀将所破。黄武元年（222），陆逊破刘备于猇亭，他追踪蜀军，屯驻南山。建安二十四年，陆逊击败关羽后，遣李异、谢旌二人将水陆军三千，进攻蜀将詹晏、陈凤。李异率水军，谢旌率陆军，于险要之地设防，击败詹晏，生擒陈凤。其后进攻房陵太守邓辅、南乡太守郭睦，大破之。又攻秭归大姓文布、邓凯等所合夷兵数千人，大胜，文布、邓凯落荒而逃。在《三国演义》中，两人为孙桓麾下部将，皆有“万夫不当之勇”。刘备攻吴时，谢旌迎战张苞，不敌败走。李异接战，被关兴所斩。次日，谢旌于乱军中被张苞一矛刺死。",
};

export const rank = "b";

export const rarity = "rare";
