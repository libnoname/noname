import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_xingdaorong: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["mbkuangwu"],
	},
};

export const skill = {
	//手杀邢道荣
	mbkuangwu: {
		audio: 4,
		trigger: { global: "phaseUseBegin" },
		filter(event, player) {
			return player !== event.player && player.countCards("h") !== event.player.countCards("h");
		},
		logAudio: index => (typeof index === "number" ? "mbkuangwu" + index + ".mp3" : 2),
		async cost(event, trigger, player) {
			const target = trigger.player,
				num = Math.min(5, Math.max(1, target.countCards("h"))),
				hs = player.countCards("h"),
				prompt = get.prompt(event.skill, target);
			const effect = (() => {
				const juedou = new lib.element.VCard({ name: "juedou" });
				const juedouEff = get.effect(target, juedou, player, player);
				const loseEff = get.effect(player, { name: "losehp" }, player, player);
				if (!player.canUse(juedou, target, false)) {
					return loseEff;
				}
				return juedouEff + (juedouEff >= 0 ? 0 : loseEff);
			})();
			if (hs > target.countCards("h") && hs > num) {
				event.result = await player
					.chooseToDiscard(prompt, player.countCards("h") - num, "allowChooseAll")
					.set("effect", effect)
					.set("ai", card => {
						const { player, selectCard, effect } = get.event();
						let cards = player.getDiscardableCards(player, "h");
						const select = selectCard?.[1] ?? 1;
						if (cards.length < select) {
							return 0;
						}
						cards.sort((a, b) => get.value(a) - get.value(b));
						return cards.slice(0, select).reduce((s, c) => s + get.value(c), 0) + effect > 0 && cards.includes(card) ? 1 : 0;
					})
					.set("prompt2", "将手牌数弃至" + get.cnNumber(num) + "张，视为对" + get.translation(target) + "使用【决斗】")
					.set("chooseonly", true)
					.forResult();
			} else {
				let str = `视为对${get.translation(target)}使用【决斗】`;
				if (hs < num) {
					str = `将手牌摸至${get.cnNumber(num)}张，然后${str}`;
				}
				event.result = await player
					.chooseBool(prompt, str)
					.set(
						"choice",
						(() => {
							const count = Math.max(0, num - hs);
							return get.effect(player, { name: "draw" }, player, player) * count + effect >= 0;
						})()
					)
					.forResult();
			}
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const target = trigger.player;
			if (event.cards?.length) {
				await player.discard(event.cards);
			} else {
				await player.drawTo(Math.min(5, target.countCards("h")));
			}
			player
				.when({ global: "useCardAfter" }, false)
				.filter((evt, player) => player.getStorage("mbkuangwu").includes(evt.card))
				.assign({ firstDo: true })
				.step(async (event, trigger, player) => {
					player.unmarkAuto("mbkuangwu", [trigger.card]);
					if (target.hasHistory("damage", evtx => trigger === evtx?.getParent(2))) {
						return;
					}
					player.logSkill("mbkuangwu", null, null, null, [get.rand(3, 4)]);
					await player.loseHp();
					player.tempBanSkill("mbkuangwu", "roundStart");
				})
				.finish();
			const juedou = new lib.element.VCard({ name: "juedou", isCard: true });
			if (player.canUse(juedou, target)) {
				await player.useCard(juedou, target).set("oncard", () => {
					const event = get.event(),
						{ card, player } = event;
					player.markAuto("mbkuangwu", [card]);
				});
			}
		},
	},
};

export const translate = {
	mb_xingdaorong: "手杀邢道荣",
	mb_xingdaorong_prefix: "手杀",
	mbkuangwu: "诳武",
	mbkuangwu_info: "其他角色的出牌阶段开始时，你可将手牌调整至与其手牌数相同（至多摸至五张，弃至一张），然后视为对其使用一张【决斗】。此【决斗】结算结束后，若其未因此牌受到伤害，则你失去1点体力且此技能失效直到本轮结束。",
	"#mbkuangwu1": "呔！可听过我零陵上将的名号？",
	"#mbkuangwu2": "还敢夸口，待吾取汝狗头！",
	"#mbkuangwu3": "小的知错，求军师放我一条生路哇！",
	"#mbkuangwu4": "哎哟！将军，可否解气？",
	"#mb_xingdaorong:die": "这赵云，好生厉害呀……",
};

export const characterTitle = {
	mb_xingdaorong: "零陵上将",
};

export const rank = "b";

export const rarity = "rare";
