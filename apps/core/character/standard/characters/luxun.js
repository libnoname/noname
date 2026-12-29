import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	luxun: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["qianxun", "lianying"],
		clans: ["吴郡陆氏"],
	},
};

export const skill = {
	qianxun: {
		mod: {
			targetEnabled(card, player, target, now) {
				if (card.name === "shunshou" || card.name === "lebu") {
					return false;
				}
			},
		},
		audio: 2,
	},
	lianying: {
		audio: 2,
		trigger: {
			player: "loseAfter",
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		frequent: true,
		filter(event, player) {
			if (player.hasCards("h")) {
				return false;
			}
			const evt = event.getl(player);
			return evt && evt.player === player && evt.hs && evt.hs.length > 0;
		},
		async content(event, trigger, player) {
			await player.draw();
		},
		ai: {
			threaten: 0.8,
			effect: {
				player_use(card, player, target) {
					if (player.countCards("h") === 1) {
						return [1, 0.8];
					}
				},
				target(card, player, target) {
					if (get.tag(card, "loseCard") && target.countCards("h") === 1) {
						return 0.5;
					}
				},
			},
			noh: true,
			freeSha: true,
			freeShan: true,
			skillTagFilter(player, tag) {
				if (player.countCards("h") !== 1) {
					return false;
				}
			},
		},
	},
};

export const translate = {
	luxun: "陆逊",
	qianxun: "谦逊",
	lianying: "连营",
	qianxun_info: "锁定技，你不能成为【顺手牵羊】和【乐不思蜀】的目标。",
	lianying_info: "当你失去最后的手牌时，你可以摸一张牌。",
	"#qianxun1": "儒生脱尘，不为贪逸淫乐之事。",
	"#qianxun2": "谦谦君子，不饮盗泉之水。",
	"#lianying1": "牌不是万能的，但是没牌是万万不能的。",
	"#lianying2": "旧的不去，新的不来。",
	"#luxun:die": "我还是太年轻了……",
};

export const characterTitle = {
	luxun: "儒生雄才",
};

export const characterIntro = {
	luxun: "本名陆议，字伯言，吴郡吴县人。历任东吴大都督、丞相。吴大帝孙权兄孙策之婿，世代为江东大族。以谦逊之书麻痹关羽，夺取荆州，又有火烧连营大破蜀军。",
};

export const rank = "d";

export const rarity = "junk";
