import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_jsrg_hejin: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["jsrgzhaobing", "twzhuhuan", "jsrgyanhuo"],
		img: "image/character/jsrg_hejin.jpg",
		dieAudios: ["jsrg_hejin"],
	},
};

export const skill = {
	//外服起何进
	twzhuhuan: {
		audio: "jsrgzhuhuan",
		inherit: "jsrgzhuhuan",
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), lib.filter.notMe)
				.set("ai", target => {
					const player = get.player();
					const num = player.countCards("h", "sha") + 1;
					const eff3 = get.damageEffect(target, target, player) + get.effect(target, { name: "guohe_copy2" }, target, player) * Math.min(num, target.countDiscardableCards(target, "he"));
					if (player.isHealthy()) {
						return eff3;
					}
					const eff1 = [0, get.damageEffect(target, target, target) + get.effect(target, { name: "guohe_copy2" }, target, target) * Math.min(num, target.countDiscardableCards(target, "he"))];
					const eff2 = [1, get.recoverEffect(player, player, target) + get.effect(player, { name: "draw" }, player, target) * num];
					return [eff3, get.recoverEffect(player, player, player) + get.effect(player, { name: "draw" }, player, player) * num][eff1[1] > eff2[1] ? 0 : 1];
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await player.showHandcards();
			const hs = player.getCards("h", "sha");
			await player.discard(hs);
			const num = hs.length + 1;
			const result = player.isDamaged()
				? await target
						.chooseControl()
						.set("choiceList", [`受到1点伤害，然后弃置${get.cnNumber(num)}张牌`, `令${get.translation(player)}回复1点体力，然后${get.translation(player)}摸${get.cnNumber(num)}张牌`])
						.set("ai", () => {
							const num = get.event().num;
							const {
								targets: [target],
								player,
							} = get.event().getParent();
							const eff1 = get.damageEffect(target, target, target) + get.effect(target, { name: "guohe_copy2" }, target, target) * Math.min(num, target.countDiscardableCards(target, "he"));
							const eff2 = get.recoverEffect(player, player, target) + get.effect(player, { name: "draw" }, player, target) * num;
							return eff1 > eff2 ? 0 : 1;
						})
						.set("num", num)
						.forResult()
				: { index: 0 };
			if (result.index === 0) {
				await target.damage();
				await target.chooseToDiscard("he", num, true);
			} else {
				await player.recover();
				await player.draw(num);
			}
		},
	},
};

export const translate = {
	tw_jsrg_hejin: "TW起何进",
	tw_jsrg_hejin_prefix: "TW|起",
	twzhuhuan_info: "准备阶段，你可以展示所有手牌并弃置所有【杀】，然后令一名其他角色选择一项：1.受到1点伤害，然后弃置X+1张牌；2.令你回复1点体力，然后你摸X+1张牌（X为你本次弃置【杀】的数量）。",
};

export const characterTitle = {
	tw_jsrg_hejin: "独意误国谋",
};

export const rank = "bm";

export const rarity = "rare";
