import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	luotong: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["qinzheng"],
	},
};

export const skill = {
	qinzheng: {
		audio: 2,
		trigger: { player: ["useCard", "respond"] },
		forced: true,
		filter(event, player) {
			let num = player.getAllHistory("useCard").length + player.getAllHistory("respond").length;
			return num % 3 === 0 || num % 5 === 0 || num % 8 === 0;
		},
		async content(event, trigger, player) {
			let num = player.getAllHistory("useCard").length + player.getAllHistory("respond").length;
			let cards = [];
			if (num % 3 === 0) {
				const card = get.cardPile2(card => card.name === "sha" || card.name === "shan");
				if (card) {
					cards.push(card);
				}
			}
			if (num % 5 === 0) {
				const card = get.cardPile2(card => ["tao", "jiu", "zong", "xionghuangjiu"].includes(card.name));
				if (card) {
					cards.push(card);
				}
			}
			if (num % 8 === 0) {
				const card = get.cardPile2(card => ["juedou", "wuzhong", "zengbin", "sadouchengbing", "dongzhuxianji", "tongzhougongji"].includes(card.name));
				if (card) {
					cards.push(card);
				}
			}
			if (cards.length) {
				player.gain(cards, "gain2");
			}
		},
		group: "qinzheng_count",
		intro: {
			content(num) {
				let str = "<li>总次数：";
				str += num;
				str += "<br><li>杀/闪：";
				str += num % 3;
				str += "/3<br><li>桃/酒：";
				str += num % 5;
				str += "/5<br><li>决斗/无中生有：";
				str += num % 8;
				str += "/8";
				return str;
			},
		},
	},
	qinzheng_count: {
		trigger: { player: ["useCard1", "respond"] },
		silent: true,
		firstDo: true,
		noHidden: true,
		sourceSkill: "qinzheng",
		async content(event, trigger, player) {
			player.storage.qinzheng = player.getAllHistory("useCard").length + player.getAllHistory("respond").length;
			player.markSkill("qinzheng");
		},
	},
};

export const translate = {
	luotong_prefix: "手杀",
	luotong: "手杀骆统",
	qinzheng: "勤政",
	qinzheng_info: "锁定技，当你使用或打出牌时，若你本局游戏内使用或打出过的牌数和：为3的倍数，你从牌堆中获得一张【杀】或【闪】；为5的倍数，你从牌堆中获得一张【桃】或【酒】；为8的倍数，你从牌堆中获得一张【决斗】或【无中生有】（可获得对应的衍生替换牌）。",
	"#qinzheng1": "夫国之有民，犹水之有舟，停则以安，扰则以危。",
	"#qinzheng2": "治疾及其未笃，除患贵其莫深。",
	"#luotong:die": "臣统之大愿，足以死而不朽矣……",
};

export const characterTitle = {
	luotong: "力政人臣",
};

export const characterIntro = {
	luotong: "骆统（193年－228年），字公绪。会稽郡乌伤县（今浙江义乌）人。东汉末年至三国时期吴国将领、学者，陈国相骆俊之子。骆统二十岁时已任乌程国相，任内有政绩，使得国中民户过万。又迁为功曹，行骑都尉。曾劝孙权尊贤纳士，省役息民。后出任为建忠中郎将。将军凌统逝世后，统领其部曲。因战功迁偏将军，封新阳亭侯，任濡须督。黄武七年（228年），骆统去世，年仅三十六岁。有集十卷，今已佚。",
};

export const rank = "b";

export const rarity = "rare";
