import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_zhuhuan: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["fenli", "xinpingkou"],
	},
};

export const skill = {
	// 界朱桓
	xinpingkou: {
		audio: 2,
		trigger: { player: "phaseEnd" },
		direct: true,
		filter(event, player) {
			return player.getHistory("skipped").length > 0;
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget([1, player.getHistory("skipped").length], get.prompt2("xinpingkou"), function (card, player, target) {
					return target != player;
				})
				.set("ai", function (target) {
					var player = _status.event.player;
					return get.damageEffect(target, player, player);
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			player.logSkill("xinpingkou", result.targets);
			const targets = result.targets.slice(0).sortBySeat();
			for (const target of targets) {
				await target.damage();
			}
			var card = get.cardPile2(card => get.type(card, null, false) == "equip");
			if (card) {
				await player.gain(card, "gain2");
			}
		},
		ai: {
			effect: {
				target(card) {
					if (card.name == "lebu" || card.name == "bingliang") {
						return 0.5;
					}
				},
			},
			combo: "fenli",
		},
	},
};

export const translate = {
	xin_zhuhuan: "手杀界朱桓",
	xin_zhuhuan_prefix: "手杀界",
	xinpingkou: "平寇",
	xinpingkou_info: "回合结束时，你可以对至多X名其他角色各造成1点伤害（X为你本回合跳过的阶段数）。然后你从牌堆中获得一张装备牌。",
	"#xinpingkou1": "等候多时，为的便是今日之胜。",
	"#xinpingkou2": "一鼓作气，击败疲敝之敌！",
	"#xin_zhuhuan:die": "为将不行前而为人下，非可生受之辱……",
	"#fenli_xin_zhuhuan1": "为主制客，乃百战百胜之势。",
	"#fenli_xin_zhuhuan2": "诸位且与我勠力一战，自可得胜。",
};

export const characterTitle = {
	xin_zhuhuan: "中洲拒天人",
};

export const rank = "bm";

export const rarity = "rare";
