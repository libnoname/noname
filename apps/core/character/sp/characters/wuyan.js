import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wuyan: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["lanjiang"],
	},
};

export const skill = {
	lanjiang_heqi: { audio: 1 },
	//吾彦
	lanjiang: {
		audio: 2,
		audioname2: { heqi: "lanjiang_heqi" },
		trigger: { player: "phaseJieshuBegin" },
		logTarget(event, player) {
			return game.filterPlayer(current => current.countCards("h") >= player.countCards("h")).sortBySeat();
		},
		async content(event, trigger, player) {
			for (const target of event.targets) {
				if (!target.isIn()) {
					continue;
				}
				const result = await target
					.chooseBool(`是否令${player == target ? "自己" : get.translation(player)}摸一张牌？`)
					.set("choice", get.attitude(target, player) > 0)
					.forResult();
				if (result?.bool) {
					target.line(player);
					if (player !== target && (get.mode() !== "identity" || target.identity !== "nei")) {
						target.addExpose(0.15);
					}
					await player.draw();
				}
			}
			const result = await player
				.chooseTarget("是否对一名手牌数等于自己的目标角色造成1点伤害？", (card, player, target) => {
					return get.event().getParent().targets.includes(target) && target.countCards("h") == player.countCards("h");
				})
				.set("ai", target => {
					const player = get.player();
					return get.damageEffect(target, player, player);
				})
				.forResult();
			if (!result?.targets?.length) {
				return;
			}
			const [target] = result.targets;
			player.line(target, "green");
			if (get.mode() !== "identity" || player.identity !== "nei") {
				player.addExpose(0.15);
			}
			await target.damage();
			if (event.targets.some(target => target.isIn() && target.countCards("h") < player.countCards("h"))) {
				const result = await player
					.chooseTarget(
						"请选择一名手牌数小于自己的目标角色，令其摸一张牌",
						(card, player, target) => {
							return get.event().getParent().targets.includes(target) && target.countCards("h") < player.countCards("h");
						},
						true
					)
					.set("ai", target => {
						const player = get.player();
						return get.effect(target, { name: "draw" }, player, player);
					})
					.forResult();
				if (!result?.targets?.length) {
					return;
				}
				const [target] = result.targets;
				player.line(target);
				if (player !== target && (get.mode() !== "identity" || player.identity !== "nei")) {
					player.addExpose(0.1);
				}
				await target.draw();
			}
		},
	},
};

export const translate = {
	wuyan: "吾彦",
	lanjiang: "澜疆",
	lanjiang_info: "结束阶段，你可以选择所有手牌数不小于你的角色。这些角色依次选择是否令你摸一张牌。然后你可以对其中一名手牌数等于你的角色造成1点伤害，随后令其中一名手牌数小于你的角色摸一张牌。",
	"#lanjiang1": "一人擒虎力，千军拗锋芒。",
	"#lanjiang2": "勇力擎四疆，狂澜涌八荒。",
	"#wuyan:die": "世间再无擒虎客……",
	"#lanjiang_heqi1": "大江惊澜，浪涌四极之疆！",
};

export const characterTitle = {
	wuyan: "断浪南竹",
};

export const characterIntro = {
	wuyan: "吴国及西晋初年将领。初任通江县吏，后得到大司马陆抗的提拔重用，逐渐升至建平太守。",
};

export const rank = "b";

export const rarity = "rare";
