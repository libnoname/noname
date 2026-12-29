import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_liuxie: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["sphuangen", "sphantong"],
	},
};

export const skill = {
	sphantong: {
		trigger: {
			player: "loseEnd",
		},
		frequent: true,
		filter(event, player) {
			return event.type === "discard" && event.getParent(3)?.name === "phaseDiscard" && event.cards.filterInD("d").length > 0;
		},
		async content(event, trigger, player) {
			if (!player.storage.sphantong) {
				player.storage.sphantong = [];
			}
			const cards = trigger.cards.filterInD("d");
			player.storage.sphantong.addArray(cards);
			player.$gain2(cards);
			game.log(player, "将", cards, "置于武将牌上");
			player.markSkill("sphantong");
		},
		group: ["sphantong_gain"],
		derivation: ["hujia", "jijiang", "jiuyuan", "xueyi"],
		marktext: "诏",
		intro: {
			content: "cards",
			onunmark: "throw",
		},
	},
	sphantong_gain: {
		trigger: { global: "phaseBegin" },
		direct: true,
		sourceSkill: "sphantong",
		filter(event, player) {
			return player.storage.sphantong && player.storage.sphantong.length > 0;
		},
		async content(event, trigger, player) {
			const cardResult = await player
				.chooseButton({
					createDialog: [get.prompt("sphantong"), player.storage.sphantong],
					ai: () => {
						const player = get.event().player;
						if (_status.currentPhase === player) {
							//血裔
							if ((player.hasJudge("lebu") || player.skipList.includes("phaseUse")) && game.hasPlayer(current => current !== player && current.group === "qun")) {
								return 1;
							}
							//激将
							if (!player.hasJudge("lebu") && !player.skipList.includes("phaseUse") && game.hasPlayer(current => current !== player && current.group === "shu" && current.hasSha() && get.attitude(player, current) > 0 && get.attitude(current, player) > 0) && game.hasPlayer(target => player.canUse({ name: "sha" }, target) && get.effect(target, { name: "sha" }, player, player) > 0)) {
								return 1;
							}
						} else if (!player.hasShan("all") && game.hasPlayer(current => current !== player && current.group === "wei" && current.mayHaveShan(player, "respond") && get.attitude(player, current) > 0 && get.attitude(current, player) > 0)) {
							//护驾
							return 1;
						}
						return -1;
					},
				})
				.forResult();
			if (!cardResult.bool) {
				return;
			}
			player.logSkill("sphantong");
			const card = cardResult.links[0];
			player.$throw(card);
			game.log(player, "将", card, "置入了弃牌堆");
			player.storage.sphantong.remove(card);
			player[player.storage.sphantong.length > 0 ? "markSkill" : "unmarkSkill"]("sphantong");
			const discardEvent = game.cardsDiscard(card);
			const list = ["hujia", "jijiang", "jiuyuan", "xueyi"].filter(skill => !player.hasSkill(skill));
			await discardEvent;
			if (!list.length) {
				return;
			}
			const controlResult = await player
				.chooseControl({
					controls: list,
					prompt: "选择获得以下技能中的一个",
					ai: () => {
						const player = get.event().player;
						if (_status.currentPhase === player) {
							//血裔
							if ((player.hasJudge("lebu") || player.skipList.includes("phaseUse")) && game.hasPlayer(current => current !== player && current.group === "qun")) {
								return "xueyi";
							}
							//激将
							if (!player.hasJudge("lebu") && !player.skipList.includes("phaseUse") && game.hasPlayer(current => current !== player && current.group === "shu" && current.hasSha() && get.attitude(player, current) > 0 && get.attitude(current, player) > 0) && game.hasPlayer(target => player.canUse({ name: "sha" }, target) && get.effect(target, { name: "sha" }, player, player) > 0)) {
								return "jijiang";
							}
						} else if (!player.hasShan("all") && game.hasPlayer(current => current !== player && current.group === "wei" && current.mayHaveShan(player, "respond") && get.attitude(player, current) > 0 && get.attitude(current, player) > 0)) {
							//护驾
							return "hujia";
						}
					},
				})
				.forResult();
			player.addTempSkills(controlResult.control);
		},
	},
	sphuangen: {
		trigger: { global: "useCardToPlayered" },
		filter(event, player) {
			if (!event.isFirstTarget) {
				return false;
			}
			if (get.type(event.card) !== "trick") {
				return false;
			}
			if (get.info(event.card).multitarget) {
				return false;
			}
			if (event.targets.length < 2) {
				return false;
			}
			return player.hp > 0;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt("sphuangen"),
					selectTarget: [1, Math.min(player.hp, trigger.targets.length)],
					filterTarget: (_card, _player, target) => get.event().targets.includes(target),
					ai: target => -get.effect(target, trigger.card, trigger.player, player),
				})
				.set("targets", trigger.targets)
				.forResult();
		},
		async content(event, trigger, player) {
			trigger.excluded.addArray(event.targets);
			await player.draw();
		},
		ai: { threaten: 3.5 },
		global: "sphuangen_ai",
		subSkill: {
			ai: {
				ai: {
					effect: {
						player_use(card, player) {
							if (typeof card !== "object" || !game.hasPlayer(target => target.hasSkill("sphuangen") && (get.attitude(player, target) < 0 || get.attitude(target, player) < 0)) || game.countPlayer(target => player.canUse(card, target)) < 2) {
								return;
							}
							if (get.info(card)?.type !== "trick") {
								return;
							}
							const select = get.info(card).selectTarget;
							let range;
							if (select === undefined) {
								range = [1, 1];
							} else if (typeof select === "number") {
								range = [select, select];
							} else if (get.itemtype(select) === "select") {
								range = select;
							} else if (typeof select === "function") {
								range = select(card, player);
								if (typeof range === "number") {
									range = [range, range];
								}
							}
							game.checkMod(card, player, range, "selectTarget", player);
							if (range[1] === -1 || (range[1] > 1 && ui.selected.targets && ui.selected.targets.length)) {
								return "zeroplayertarget";
							}
						},
					},
				},
			},
		},
	},
};

export const translate = {
	sp_liuxie: "SP刘协",
	sp_liuxie_prefix: "SP",
	sphuangen: "皇恩",
	sphuangen_info: "一名角色使用锦囊牌指定目标时，若此牌的目标数大于1，则你可以令此牌对其中的至多X个目标无效，然后摸一张牌。（X为你的体力值）",
	sphantong: "汉统",
	sphantong_gain: "汉统",
	sphantong_info: `当你的牌因弃牌阶段的游戏规则要求而进入弃牌堆后，你可以将这些牌置于你的武将牌上，称为「诏」。一名角色的回合开始时，你可以弃置一张「诏」并获得${get.poptip("hujia")}/${get.poptip("jijiang")}/${get.poptip("jiuyuan")}/${get.poptip("xueyi")}中的一个技能直至当前回合结束。`,
};

export const characterTitle = {
	sp_liuxie: "汉献帝",
};

export const rank = "c";

export const rarity = "junk";
