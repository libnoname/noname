import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	scs_bilan: {
		sex: "male",
		group: "qun",
		hp: 0,
		skills: ["scspicai"],
		isUnseen: true,
		trashBin: ["sex:male_castrated"],
	},
};

export const skill = {
	//毕岚
	scspicai: {
		audio: 1,
		enable: "phaseUse",
		usable: 1,
		manualConfirm: true,
		frequent: true,
		async content(event, trigger, player) {
			event.cards = [];
			event.suits = [];
			event.again = true;
			while (event.again) {
				event.again = false;
				await player
					.judge(result => {
						let evt = _status.event.getParent("scspicai");
						if (evt?.suits?.includes(get.suit(result))) {
							return 0;
						}
						return 1;
					})
					.set("callback", lib.skill.scspicai.callback)
					.set("judge2", result => result.bool);
			}
			const cards = event.cards.filterInD();
			if (!cards.length) {
				return;
			}
			const result = await player
				.chooseTarget("将" + get.translation(cards) + "交给一名角色", true)
				.set("ai", function (target) {
					var player = _status.event.player;
					var att = get.attitude(player, target) / Math.sqrt(1 + target.countCards("h"));
					if (target.hasSkillTag("nogain")) {
						att /= 10;
					}
					return att;
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			const target = result.targets[0];
			player.line(target, "green");
			const next = target.gain(cards, "gain2");
			next.giver = player;
			await next;
		},
		async callback(event, trigger, player) {
			const evt = event.getParent(2);
			event.getParent().orderingCards.remove(event.judgeResult.card);
			evt.cards.push(event.judgeResult.card);
			if (event.getParent().result.bool) {
				evt.suits.push(event.getParent().result.suit);
				const result = await player.chooseBool("是否继续发动【庀材】？").set("frequentSkill", "scspicai").forResult();
				if (result.bool) {
					event.getParent(2).again = true;
				}
			} else {
				return;
			}
		},
		ai: {
			order: 9,
			result: {
				player: 1,
			},
		},
	},
};

export const translate = {
	scs_bilan: "毕岚",
	scspicai: "庀材",
	scspicai_info: "出牌阶段限一次。你可进行判定牌不置入弃牌堆的判定。若判定结果与本次发动技能时的其他判定结果的花色均不相同，则你可以重复此流程。然后你将所有位于处理区的判定牌交给一名角色。",
	"#scspicai1": "修得广厦千万，可庇汉室不倾。",
};

export const characterTitle = {
	scs_bilan: "竭荒净尘",
};

export const rank = "bp";

export const rarity = "rare";
