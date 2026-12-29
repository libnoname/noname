import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_gongsunzan: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["reqiaomeng", "reyicong"],
		names: "公孙|瓒",
	},
};

export const skill = {
	reyicong: {
		trigger: {
			player: ["changeHp"],
		},
		audio: 2,
		audioname2: { gongsunzan: "yicong" },
		forced: true,
		filter(event, player) {
			return get.sgn(player.hp - 2.5) != get.sgn(player.hp - 2.5 - event.num);
		},
		async content(event, trigger, player) {},
		mod: {
			globalFrom(from, to, current) {
				return current - 1;
			},
			globalTo(from, to, current) {
				if (to.hp <= 2) {
					return current + 1;
				}
			},
		},
		ai: {
			threaten: 0.8,
		},
	},
	reqiaomeng: {
		audio: "qiaomeng",
		trigger: { source: "damageSource" },
		direct: true,
		filter(event, player) {
			if (event._notrigger.includes(event.player)) {
				return false;
			}
			return event.card && event.card.name == "sha" && event.player.countDiscardableCards(player, "hej");
		},
		async content(event, trigger, player) {
			// step 0
			const result = await player.discardPlayerCard(get.prompt("reqiaomeng", trigger.player), "hej", trigger.player).set("logSkill", ["reqiaomeng", trigger.player]).forResult();

			// step 1
			if (result?.bool) {
				const card = result.cards[0];
				if (get.position(card) == "d") {
					const subtype = get.subtype(card);
					if (subtype == "equip3" || subtype == "equip4" || subtype == "equip6") {
						await player.gain(card, player, "gain2");
					}
				}
			}
		},
	},
	qiaomeng: {
		audio: 2,
		audioname: ["xin_gongsunzan"],
		trigger: { source: "damageSource" },
		direct: true,
		filter(event, player) {
			if (event._notrigger.includes(event.player)) {
				return false;
			}
			return event.card && event.card.name == "sha" && event.cards && get.color(event.cards) == "black" && event.player.countDiscardableCards(player, "e");
		},
		async content(event, trigger, player) {
			let result;

			// step 0
			result = await player.discardPlayerCard(get.prompt("qiaomeng", trigger.player), "e", trigger.player).set("logSkill", ["qiaomeng", trigger.player]).forResult();

			// step 1
			if (result?.bool) {
				const card = result.cards[0];
				if (get.position(card) == "d") {
					const subtype = get.subtype(card);
					if (subtype == "equip3" || subtype == "equip4" || subtype == "equip6") {
						await player.gain(card, player, "gain2");
					}
				}
			}
		},
	},
};

export const translate = {
	reyicong: "义从",
	qiaomeng: "趫猛",
	qiaomeng_info: "当你使用黑色【杀】对一名角色造成伤害后，你可以弃置该角色装备区里的一张牌，若此牌是坐骑牌，你于此牌置入弃牌堆后获得之。",
	reyicong_info: "锁定技，你计算与其他角色的距离时-1。若你的体力值不大于2，则其他角色计算与你的距离时+1。",
	re_gongsunzan: "界公孙瓒",
	re_gongsunzan_prefix: "界",
	reqiaomeng: "趫猛",
	reqiaomeng_info: "当你使用【杀】对一名角色造成伤害后，你可以弃置该角色区域内的一张牌。若此牌为坐骑牌，则你于此弃置事件结算结束后获得此牌。",
	"#qiaomeng1": "秣马厉兵，枕戈待战。",
	"#qiaomeng2": "夺敌辎重，以为己用。",
	"#reyicong1": "变阵冲轭，以守代攻。",
	"#reyicong2": "列阵锋矢，直取要害。",
	"#re_gongsunzan:die": "皇图霸业梦，付之，一炬中……",
};

export const characterTitle = {
	re_gongsunzan: "白马将军",
};

export const characterIntro = {
	re_gongsunzan: "群雄之一。出身贵族，因母地位卑贱，只当了郡中小吏。他貌美，声音洪亮，机智善辩。后随卢植于缑氏山中读书，粗通经传。",
};

export const rank = "bm";

export const rarity = "rare";
