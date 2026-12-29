import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	menghuo: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["huoshou", "zaiqixx", "twqiushou"],
		isZhugong: true,
		doubleGroup: ["shu", "qun"],
	},
};

export const skill = {
	huoshou: {
		audio: "huoshou1",
		audioname: ["re_menghuo"],
		locked: true,
		group: ["huoshou1", "huoshou2"],
		preHidden: ["huoshou1", "huoshou2"],
		ai: {
			halfneg: true,
			effect: {
				target(card, player, target) {
					if (card.name == "nanman") {
						return "zeroplayertarget";
					}
				},
			},
		},
	},
	huoshou1: {
		audio: 2,
		audioname: ["re_menghuo"],
		trigger: { target: "useCardToBefore" },
		forced: true,
		priority: 15,
		sourceSkill: "huoshou",
		filter(event, player) {
			return event.card.name == "nanman";
		},
		async content(event, trigger, player) {
			trigger.cancel();
		},
	},
	huoshou2: {
		audio: "huoshou1",
		audioname: ["re_menghuo"],
		trigger: { global: "useCard" },
		forced: true,
		sourceSkill: "huoshou",
		filter(event, player) {
			return event.card && event.card.name == "nanman" && event.player != player;
		},
		async content(event, trigger, player) {
			trigger.customArgs.default.customSource = player;
		},
	},
	zaiqixx: {
		audio: "zaiqi",
		inherit: "zaiqi",
	},
	zaiqi: {
		audio: 2,
		trigger: { player: "phaseDrawBegin1" },
		filter(event, player) {
			return !event.numFixed && player.isDamaged();
		},
		check(event, player) {
			if (player.getDamagedHp() < 2) {
				return false;
			} else if (player.getDamagedHp() == 2) {
				return player.countCards("h") >= 2;
			}
			return true;
		},
		async content(event, trigger, player) {
			trigger.changeToZero();
			let cards = get.cards(player.getDamagedHp() + (event.name == "zaiqi" ? 0 : 1), true);
			cards = (
				await player
					.showCards(cards, `${get.translation(player)}发动了〖${get.translation(event.name)}〗`, true)
					.set("delay_time", Math.min(4, cards.length))
					.forResult()
			).cards;
			let num = 0;
			for (let i = 0; i < cards.length; i++) {
				if (get.suit(cards[i]) == "heart") {
					num++;
					cards.splice(i--, 1);
				}
			}
			if (num) {
				await player.recover(num);
			}
			if (cards.length) {
				await player.gain(cards, "gain2");
			}
		},
		ai: {
			threaten(player, target) {
				if (target.hp == 1) {
					return 2;
				}
				if (target.hp == 2) {
					return 1.5;
				}
				return 1;
			},
		},
	},
};

export const translate = {
	menghuo: "孟获",
	huoshou: "祸首",
	huoshou1: "祸首",
	huoshou2: "祸首",
	zaiqi: "再起",
	zaiqixx: "再起",
	huoshou_info: "锁定技，【南蛮入侵】对你无效；你视为所有【南蛮入侵】的伤害来源。",
	zaiqi_info: "摸牌阶段，若你已受伤，则你可以改为亮出牌堆顶的X张牌（X为你已损失的体力值），并回复X点体力（X为其中♥牌的数目）。然后你将这些♥牌置入弃牌堆，并获得其余的牌。",
	zaiqixx_info: "摸牌阶段，若你已受伤，则你可以改为亮出牌堆顶的X张牌（X为你已损失的体力值+1），并回复X点体力（X为其中♥牌的数目）。然后你将这些♥牌置入弃牌堆，并获得其余的牌。",
	"#huoshou11": "背黑锅我来，送死？你去！",
	"#huoshou12": "通通算我的！",
	"#zaiqi1": "起！",
	"#zaiqi2": "丞相助我！",
	"#menghuo:die": "七纵之恩……来世……再报了……",
	"#manyi_menghuo1": "巨象阵，迎敌！",
	"#manyi_menghuo2": "子弟兵们，跟我上！",
};

export const characterTitle = {
	menghuo: "南蛮王",
};

export const characterIntro = {
	menghuo: "中国三国时期南中少数族首领。系东汉末益州建宁郡( 今云南晋宁东 )大姓，身材肥硕。生卒年不详。官至御史中丞。曾被诸葛亮七擒七纵，传为佳话。",
};

export const rank = "bm";

export const rarity = "rare";
