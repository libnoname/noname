import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ym_zhangxingcai: {
		sex: "female",
		group: "shu",
		hp: 4,
		skills: ["ymhengren", "ymdanjue"],
	},
};

export const skill = {
	//张星彩
	ymhengren: {
		audio: 2,
		zhuanhuanji: true,
		marktext: "☯",
		mark: true,
		intro: {
			content(storage, player) {
				return `其他角色的出牌阶段${storage ? "结束时" : "开始时"}，若其本阶段有【杀】的剩余使用次数，你可以使用一张【杀】（将计入其使用次数且伤害+1）。`;
			},
		},
		trigger: { global: ["phaseUseBegin", "phaseUseEnd"] },
		filter(event, player, name) {
			const storage = player.storage.ymhengren;
			const num = event.player.getCardUsable("sha", false);
			if (name !== `phaseUse${storage ? "End" : "Begin"}`) {
				return false;
			}
			if (player === event.player) {
				return false;
			}
			return num > 0;
		},
		direct: true,
		clearTime: true,
		async content(event, trigger, player) {
			const target = trigger.player;
			const result = await player
				.chooseToUse({
					filterCard(card) {
						if (get.name(card) !== "sha") {
							return false;
						}
						return lib.filter.filterCard.apply(this, arguments);
					},
					prompt: "横刃：你可以使用一张【杀】",
					ai1(card) {
						return 10 - get.value(card);
					},
				})
				.set("logSkill", event.name)
				.set("oncard", () => {
					const evt = _status.event;
					if (typeof evt.baseDamage !== "number") {
						evt.baseDamage = 1;
					}
					evt.baseDamage++;
				})
				.forResult();
			if (result?.bool) {
				player.changeZhuanhuanji(event.name);
				const stat = target.getStat("card");
				const name = "sha";
				if (typeof stat[name] !== "number") {
					stat[name] = 0;
				}
				stat[name]++;
			}
		},
	},
	ymdanjue: {
		audio: 2,
		trigger: { global: "useCardToTargeted" },
		filter(event, player) {
			return event.card.name === "sha" && get.distance(event.target, player) <= 1 && event.getParent().addCount !== false;
		},
		check(event, player) {
			if (get.attitude(player, event.player) > 0 && event.player.countCards("h") > 3) {
				return true;
			}
			if (get.attitude(player, event.target) > 0 && event.player.countCards("h") <= 3) {
				return true;
			}
			return false;
		},
		async content(event, trigger, player) {
			trigger.getParent().addCount = false;
			const stat = trigger.player.getStat("card");
			const name = trigger.card.name;
			if (typeof stat[name] === "number" && stat[name] > 0) {
				stat[name]--;
			}
			if (trigger.target?.isIn()) {
				await trigger.target.draw({ num: 1 });
				if (player === trigger.target) {
					return;
				}
				await trigger.target
					.chooseToGive({
						target: player,
						position: "he",
						prompt: `你可以交给${get.translation(player)}一张牌`,
						ai(card) {
							const { player, target } = get.event();
							if (get.attitude(player, target) > 0) {
								return 10 - get.value(card);
							}
							return 0;
						},
					})
					.set("target", player);
			}
		},
	},
};

export const translate = {
	ym_zhangxingcai: "春秋张星彩",
	ym_zhangxingcai_prefix: "春秋",
	ymhengren: "横刃",
	ymhengren_info: "转换技，其他角色的出牌阶段：阳，开始时；阴，结束时。若其本阶段有【杀】的剩余使用次数，你可以使用一张【杀】（将计入其使用次数且伤害+1）。",
	ymdanjue: "胆决",
	ymdanjue_info: "当与你距离1以内的角色成为【杀】的目标后，你可以令此【杀】不计入次数，然后其摸一张牌并可以交给你一张牌。",
};

export const dynamicTranslate = {
	ymhengren(player, skill) {
		const storage = player.storage[skill];
		let yang = "开始时",
			yin = "结束时";
		if (storage) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		const start = "转换技，其他角色的出牌阶段：",
			end = "。若其本阶段有【杀】的剩余使用次数，你可以使用一张【杀】（将计入其使用次数且伤害+1）。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	ym_zhangxingcai: "兰芷锋镝",
};

export const rank = "bm";

export const rarity = "rare";
