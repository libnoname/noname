import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_mazhong: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["refuman"],
	},
};

export const skill = {
	//马忠
	refuman: {
		audio: 2,
		enable: "phaseUse",
		filterTarget(card, player, target) {
			return !player.getStorage("refuman_used").includes(target);
		},
		filter(event, player) {
			return player.countCards("he") > 0 && game.hasPlayer(current => lib.skill.refuman.filterTarget(null, player, current));
		},
		filterCard: lib.filter.cardDiscardable,
		position: "he",
		async content(event, trigger, player) {
			const card = get.discardPile(card => card.name == "sha"),
				{ target } = event;
			if (card) {
				target.addTempSkill("refuman2", { player: "phaseAfter" });
				player.addSkill("refuman_draw");
				const next = target.gain(card, "gain2");
				next.gaintag.add("refuman");
				await next;
			}
			player.addTempSkill(event.name + "_used", "phaseChange");
			player.markAuto(event.name + "_used", target);
		},
		check(card) {
			return get.discardPile(card => card.name == "sha") ? 6 - get.value(card) : 0;
		},
		ai: {
			order: 2,
			result: {
				target(player, target) {
					if (!target.hasSha()) {
						return 1.2;
					}
					return 1;
				},
			},
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
				intro: {
					content: "已发动过角色：$",
				},
			},
			draw: {
				charlotte: true,
				audio: "refuman",
				trigger: { global: ["loseAfter", "equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"] },
				getIndex(event, player) {
					return game
						.filterPlayer2(target => {
							const evt = event.getParent();
							if (!["useCard", "respond"].includes(evt?.name) && !target.isIn()) {
								return false;
							}
							if (event.name == "lose") {
								if (target !== event.player || event.refuman_active) {
									return false;
								}
								return Object.values(event.gaintag_map).flat().includes("refuman");
							}
							return target.hasHistory("lose", evt => {
								if (event !== evt.getParent() || evt.refuman_active) {
									return false;
								}
								return Object.values(evt.gaintag_map).flat().includes("refuman");
							});
						})
						.sortBySeat();
				},
				forced: true,
				filter: (event, player, name, target) => target,
				logTarget: (event, player, name, target) => target,
				async content(event, trigger, player) {
					const [target] = event.targets,
						evt = trigger.getParent();
					if (["useCard", "respond"].includes(evt?.name)) {
						await game.asyncDraw([target, player]);
					} else {
						await target.draw();
					}
					trigger.refuman_active = true;
				},
			},
		},
	},
	refuman2: {
		charlotte: true,
		onremove(player) {
			player.removeGaintag("refuman");
		},
		mod: {
			aiOrder(player, card, num) {
				if (get.itemtype(card) == "card" && card.hasGaintag("refuman")) {
					return num + 1;
				}
			},
		},
	},
};

export const translate = {
	re_mazhong: "界马忠",
	re_mazhong_prefix: "界",
	refuman: "抚蛮",
	refuman_info: "出牌阶段每名角色限一次。你可以弃置一张牌，令一名角色从弃牌堆中获得一张【杀】。然后其于其下个回合结束前失去此牌后，其摸一张牌；若其因使用或打出失去此牌，则改为你与其各摸一张牌。",
	"#refuman1": "蛮夷畏威，杀之积怨，抚之怀德。",
	"#refuman2": "以威镇夷，宜抚之，勿戾之。",
	"#re_mazhong:die": "愿付此生，见汉蛮一家……",
};

export const characterTitle = {
	re_mazhong: "笑合南中",
};

export const rank = "bp";

export const rarity = "rare";
