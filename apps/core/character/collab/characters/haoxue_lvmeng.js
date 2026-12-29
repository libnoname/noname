import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	haoxue_lvmeng: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["haoxue", "qiongshe"],
	},
};

export const skill = {
	//好学吕蒙
	haoxue: {
		audio: 4,
		logAudio: (event, player) => (player.isPhaseUsing() ? 2 : ["haoxue3.mp3", "haoxue4.mp3"]),
		forced: true,
		trigger: {
			player: ["loseAfter", "gainAfter"],
			global: "loseAsyncAfter",
		},
		filter(event, player) {
			if (player.isPhaseUsing()) {
				return event.getg?.(player)?.length && player.isDamaged();
			} else {
				if (event.type != "discard") {
					return false;
				}
				return event.getl?.(player)?.cards2?.length;
			}
		},
		async content(event, trigger, player) {
			if (player.isPhaseUsing()) {
				await player.recover();
			} else {
				await player.loseHp();
			}
		},
	},
	qiongshe: {
		audio: 2,
		isPrime(num) {
			if (typeof num != "number" || num <= 1) return false;
			for (let i = 2; i < num; i++) {
				if (num % i === 0) return false;
			}
			return true;
		},
		enable: "phaseUse",
		manualConfirm: true,
		init(player, skill) {
			const num = player.getAllHistory("gain", evt => evt.getParent().name == "qiongshe" && evt.cards?.length).reduce((sum, evt) => sum + evt.cards.length, 0);
			if (num > 0) {
				player.addMark(skill, num, false);
			}
		},
		intro: { content: "因此获得牌数为：$" },
		onremove: true,
		trigger: {
			player: ["phaseDrawBegin", "phaseDiscardEnd"],
		},
		filter(event, player) {
			const num = player.getAllHistory("gain", evt => evt.getParent().name == "qiongshe" && evt.cards?.length).reduce((sum, evt) => sum + evt.cards.length, 0);
			return get.info("qiongshe").isPrime(event.name == "phaseDraw" ? player.countCards("h") : event.name == "phaseDiscard" ? player.getHp(true) : num);
		},
		async content(event, trigger, player) {
			let cards = get.cards(8, true);
			await player.showCards(cards, `${get.translation(player)}发动了〖${get.translation(event.name)}〗`, true).set("delay_time", 4);
			cards = cards.filter(card => get.info(event.name).isPrime(get.number(card)));
			if (cards.length) {
				await player.gain({ cards, animate: "gain2" });
				player.addMark(event.name, cards.length, false);
			}
		},
		ai: {
			order: 114514,
			result: {
				player: 1,
			},
		},
	},
};

export const translate = {
	haoxue_lvmeng: "吕蒙",
	haoxue_lvmeng_ab: "好学吕蒙",
	haoxue: "好学",
	haoxue_info: "锁定技，你于：出牌阶段外弃置牌时，失去1点体力；出牌阶段内获得牌时，回复1点体力。",
	qiongshe: "穷涉",
	qiongshe_info: "若以下值为质数，你可于对应时机亮出牌堆顶的八张牌，获得其中点数为质数的牌：手牌数，摸牌阶段开始时；因此获得牌数，出牌阶段；体力值，弃牌阶段结束时。",
	"#haoxue1": "开卷有益，主公所言甚是啊。",
	"#haoxue2": "五年征战，三年勤学，方为大将之才。",
	"#haoxue3": "因公废读，实吾愚钝未开啊。",
	"#haoxue4": "悔吾见事之晚，未知治学之要。",
	"#qiongshe1": "得时便读，得闲便思，终有所获。",
	"#qiongshe2": "今吾学已晚，又敢不尽时？",
	"#haoxue_lvmeng:die": "还是吃了，没文化的亏……",
};

export const characterTitle = {
	haoxue_lvmeng: "学海无涯",
};

export const characterIntro = {
	haoxue_lvmeng: "吕蒙秉性刚毅，发愤勤学；穷涉经史，焕然改观。弃武夫之浅见，慕圣贤之深谋；昼理军务，夜诵诗书。遍阅史传，胸藏万千韬略；久研兵策，履蕴决胜机谋。向学以诚而不懈，穷涉以广而不疏。易匹夫之刚勇，成国士之风仪，功著荆州，名垂三国。",
};

export const rank = "a";

export const rarity = "legend";
