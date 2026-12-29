import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	vtb_xiaoshan: {
		sex: "female",
		group: "qun",
		hp: 4,
		skills: ["vtbshanwu", "vtbxianli"],
		names: "null|闪",
	},
};

export const skill = {
	//小闪
	vtbshanwu: {
		audio: 1,
		trigger: {
			global: "useCardToTarget",
		},
		filter(event, player) {
			return event.card.name === "sha" && event.target !== player && event.isFirstTarget && player.hasCard(card => get.name(card) === "shan" || _status.connectMode);
		},
		direct: true,
		async content(event, trigger, player) {
			let effect = 0;
			for (const target of trigger.targets) {
				let eff = get.effect(target, trigger.card, trigger.player, player);
				if (!target.mayHaveShan(player, "use") || trigger.player.hasSkillTag("directHit_ai", true, { target, card: trigger.card }, true)) {
					eff *= 1.25;
				}
				if (target.hp <= 2) {
					eff *= 1.1;
				}
				effect += eff;
			}
			const result = await player
				.chooseToDiscard({
					prompt: get.prompt("vtbshanwu"),
					prompt2: `弃置一张【闪】，取消此【杀】对${get.translation(trigger.targets)}的目标`,
					filterCard: { name: "shan" },
					ai: card => {
						if (get.event().goon) {
							return 6 - get.value(card);
						}
						return 0;
					},
				})
				.set("logSkill", "vtbshanwu")
				.set("goon", effect < 0)
				.forResult();
			if (!result.bool) {
				return;
			}
			game.log(player, "取消了", trigger.card, "的所有目标");
			trigger.targets.length = 0;
			trigger.getParent().triggeredTargets2.length = 0;
			trigger.untrigger();
		},
		ai: {
			expose: 0.2,
		},
	},
	vtbxianli: {
		audio: 1,
		trigger: {
			player: "loseAfter",
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		usable: 2,
		filter(event, player) {
			if (!_status.currentPhase || !_status.currentPhase.isIn() || !_status.currentPhase.countGainableCards(player, "he")) {
				return false;
			}
			const evt = event.getl(player);
			return evt && evt.cards2 && evt.cards2.some(card => get.name(card, false) === "shan");
		},
		check(event, player) {
			return get.effect(_status.currentPhase, { name: "shunshou_copy2" }, player, player) > 0;
		},
		prompt2(event, player) {
			return `获得${get.translation(_status.currentPhase)}的一张牌`;
		},
		logTarget: () => _status.currentPhase,
		async content(event, trigger, player) {
			await player.gainPlayerCard({
				target: _status.currentPhase,
				position: "he",
				forced: true,
			});
		},
		ai: {
			expose: 0.15,
		},
	},
};

export const translate = {
	vtb_xiaoshan: "小闪",
	vtbshanwu: "闪舞",
	vtbshanwu_info: "当其他角色成为【杀】的第一个目标时，你可以弃置一张【闪】，然后取消此【杀】的所有目标。",
	vtbxianli: "娴丽",
	vtbxianli_info: "每回合限两次。当你失去牌后，若其中有【闪】，你可以获得当前回合角色的一张牌。",
	"#vtbshanwu1": "见风起舞，胡步轻盈。",
	"#vtbxianli1": "娴丽曼瑶，宜室宜家。",
	"#vtb_xiaoshan:die": "……你欺负人家！",
};

export const characterTitle = {
	vtb_xiaoshan: "虚拟偶像",
};

export const rank = "a";

export const rarity = "legend";
