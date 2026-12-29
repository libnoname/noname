import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_hisako: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["hisako_yinbao", "hisako_zhuanyun"],
		names: "渕田|久子",
	},
};

export const skill = {
	//高桥久子
	hisako_yinbao: {
		audio: 2,
		trigger: { player: ["damageEnd", "recoverAfter"] },
		async content(event, trigger, player) {
			const judgeResult = await player
				.judge(function (card) {
					return get.suit(card) == "spade" ? 2 : -2;
				})
				.set("judge2", result => result.bool)
				.forResult();
			if (!judgeResult.bool || !game.hasPlayer(current => current != player)) {
				return;
			}
			const result = await player
				.chooseTarget(lib.filter.notMe, true, "选择一名其他角色，对其造成1点雷属性伤害")
				.set("ai", target => {
					let player = _status.event.player;
					return get.damageEffect(target, player, player, "thunder");
				})
				.forResult();
			if (!result.bool || !result.targets || !result.targets.length) {
				return;
			}
			const target = result.targets[0];
			player.addExpose(0.2);
			player.line(target, "thunder");
			await target.damage("thunder");
		},
	},
	hisako_zhuanyun: {
		trigger: { player: "judgeBegin" },
		forced: true,
		charlotte: true,
		silent: true,
		filter(event, player) {
			return !event.directresult;
		},
		async content(event, trigger, player) {
			let tempcard = false;
			let temp = -Infinity;
			for (let i = 0; i < ui.cardPile.childElementCount; i++) {
				const card = ui.cardPile.childNodes[i];
				const temp2 = trigger.judge(card);
				if (temp2 > temp) {
					tempcard = card;
					temp = temp2;
				}
			}
			if (tempcard) {
				trigger.directresult = tempcard;
			}
		},
		ai: { luckyStar: true },
	},
};

export const translate = {
	key_hisako: "渕田久子",
	hisako_yinbao: "音爆",
	hisako_yinbao_info: "当你受到伤害/回复体力后，你可以判定。若结果为♠，则你对一名其他角色造成1点雷属性伤害。",
	hisako_zhuanyun: "转运",
	hisako_zhuanyun_info: "异能技，你的判定会朝向对你有利的方向倾斜。",
	hisako_zhuanyun_append: `<span style="font-family:yuanli">异能技：带有Charlotte标签，带有该标签的技能不受【技能失效】效果以及【技能失去】效果的影响</span>`,
	"#hisako_yinbao1": "関根、てめぇーーー！！",
	"#hisako_yinbao2": "お、ま、え、な…",
	"#key_hisako:die": "あたしの人生は一体なんだったと思う？",
};

export const rank = "a";

export const rarity = "legend";
