import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dengwantang: {
		sex: "female",
		group: "wu",
		hp: 4,
		skills: ["dcdaijia", "dcchengchong"],
	},
};

export const skill = {
	//新杀的传奇耐改王邓晚棠
	dcdaijia: {
		audio: 2,
		frequent: true,
		trigger: { global: "roundStart" },
		filter(event, player) {
			return player.maxHp > 0 || player.isDamaged();
		},
		async content(event, trigger, player) {
			await player.recover();
			const num = player.maxHp;
			const cards = Array.from(ui.cardPile.childNodes)
				.filter(card => get.color(card) === "red")
				.randomGets(num);
			if (cards.length) {
				await player.addToExpansion({ cards, animate: "gain2", gaintag: ["dcdaijia"] });
			}
		},
		marktext: "黛",
		intro: {
			name: "黛（黛颊）",
			markcount: "expansion",
			content: "expansion",
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		group: "dcdaijia_effect",
		subSkill: {
			effect: {
				audio: "dcdaijia",
				forced: true,
				locked: false,
				trigger: {
					global: ["useCardAfter", "roundEnd"],
				},
				filter(event, player) {
					if (!player.hasExpansions("dcdaijia")) {
						return false;
					}
					if (event.name === "useCard") {
						return event.targets?.length && event.targets.includes(player) && get.type(event.card) !== "delay";
					}
					return true;
				},
				async content(event, trigger, player) {
					const cards = player.getExpansions("dcdaijia").randomGets(trigger.name === "useCard" ? 1 : Infinity);
					await player.gain({ cards, animate: "gain2" });
				},
			},
		},
	},
	dcchengchong: {
		audio: 2,
		forced: true,
		trigger: {
			player: "gainEnd",
			global: "loseAsyncEnd",
		},
		filter(event, player) {
			if (!event.getg?.(player)?.length) {
				return false;
			}
			return player.countCards("h", card => get.color(card) === "red") > player.countCards("h", card => get.color(card) === "black") && event.getParent(2).name !== "dcchengchong";
		},
		async content(event, trigger, player) {
			await player.draw();
		},
	},
};

export const translate = {
	dengwantang: "邓晚棠",
	dcdaijia: "黛颊",
	dcdaijia_info: "每轮开始时，你可回复1点体力并随机从牌堆中将体力上限张红色牌置于武将牌上，称为“黛”；目标包含你的非延时牌结算后，你随机获得一张“黛”；每轮结束时，你获得所有“黛”。",
	dcchengchong: "承宠",
	dcchengchong_info: "锁定技，当你不以此法获得牌时，若你手牌中红色牌数大于黑色牌数，你摸一张牌。",
};

export const characterIntro = {
	dengwantang: "邓晚棠（生卒年不详），邓晚棠容貌绝美，极受孙和宠爱，孙和常常把她抱在膝上。 一个月夜，孙和把玩水晶如意，失手划伤邓晚棠的面颊，鲜血直流。孙和十分心疼，命太医配药消除疤痕。 太医说:要用白獭髓、玉屑、琥珀混合成药膏，才能不留伤疤。孙和悬赏百金求取白懒髓。 渔人说，活白獺很难捕捉，可用死去白獺的枯骨代替入药。药配成后，琥珀放得太多， 伤口愈合之后，邓晚棠脸颊留下一点朱砂色的小红斑，反而显得更加艳丽。 后宫一众妃嫔见状，纷纷用胭脂在脸颊点上红点，以此争宠，竟形成了一种名为“面靥妆”或“丹脂点颊”的时尚妆容，并在六朝时期一度成为潮流。",
};

export const rank = "ap";

export const rarity = "legend";
