import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_ryoichi: {
		sex: "male",
		group: "key",
		hp: 4,
		skills: ["ryoichi_baoyi", "ryoichi_tuipi"],
		names: "三谷|良一",
	},
};

export const skill = {
	//三谷良一
	ryoichi_baoyi: {
		trigger: {
			player: "loseAfter",
			global: ["gainAfter", "equipAfter", "addJudgeAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		filterTarget(card, player, target) {
			return target != player && (target.hasSex("female") || target.countCards("hej") > 0);
		},
		filter(event, player) {
			let evt = event.getl(player);
			return (
				evt &&
				evt.es &&
				evt.es.length > 0 &&
				game.hasPlayer(target => {
					return lib.skill.ryoichi_baoyi.filterTarget;
				})
			);
		},
		forced: true,
		async content(event, trigger, player) {
			let count = trigger.getl(player).es.length;
			await player.draw(count);

			while (count > 0) {
				count--;
				if (!game.hasPlayer(target => lib.skill.ryoichi_baoyi.filterTarget(null, player, target))) {
					return;
				}

				const result = await player
					.chooseTarget(true, lib.skill.ryoichi_baoyi.filterTarget, "请选择【爆衣】的目标")
					.set("ai", target => -get.attitude(_status.event.player, target))
					.forResult();

				if (!result.bool || !result.targets || !result.targets.length) {
					return;
				}

				const chosenTarget = result.targets[0];
				player.line(chosenTarget, "green");
				if (chosenTarget.hasSex("female")) {
					await chosenTarget.loseHp();
				} else {
					await player.discardPlayerCard(chosenTarget, 2, "hej", true);
				}
			}
		},
	},
	ryoichi_tuipi: {
		mod: {
			targetEnabled(card) {
				if (card.name == "shunshou" || card.name == "guohe") {
					return false;
				}
			},
		},
		trigger: { player: "phaseDiscardBegin" },
		forced: true,
		async content(event, trigger, player) {
			trigger.setContent(lib.skill.ryoichi_tuipi.phaseDiscardContent);
		},
		async phaseDiscardContent(event, trigger, player) {
			const num = Math.max(0, player.countCards("he", card => !player.canIgnoreHandcard(card)) - player.getHandcardLimit());
			if (num <= 0) {
				return;
			}
			if (lib.config.show_phase_prompt) {
				player.popup("弃牌阶段");
			}
			event.trigger("phaseDiscard");
			const result = await player.chooseToDiscard(num, true, "he").forResult();
			event.cards = result.cards;
		},
		ai: {
			halfneg: true,
		},
	},
};

export const translate = {
	key_ryoichi: "三谷良一",
	ryoichi_baoyi: "爆衣",
	ryoichi_baoyi_info: "锁定技，当你失去装备区内的一张牌后，你摸一张牌，然后选择一项：①令一名其他女性角色失去1点体力。②弃置一名其他非女性角色区域内的两张牌。",
	ryoichi_tuipi: "褪皮",
	ryoichi_tuipi_info: "锁定技，你不是【顺手牵羊】和【过河拆桥】的合法目标。你装备区的牌于弃牌阶段内计入手牌上限。",
};

export const rank = "bp";

export const rarity = "rare";
