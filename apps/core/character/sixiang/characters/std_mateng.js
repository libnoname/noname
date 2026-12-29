import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_mateng: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["stdxiongyi", "mashu", "stdyouji"],
		isZhugong: true,
	},
};

export const skill = {
	//马腾
	stdxiongyi: {
		limited: true,
		audio: "xiongyi",
		enable: "phaseUse",
		filterTarget: true,
		selectTarget: [1, Infinity],
		multitarget: true,
		multiline: true,
		skillAnimation: true,
		animationColor: "thunder",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const targets = event.targets.sortBySeat();
			let keep = true;
			while (true) {
				let stop = false;
				for (const target of targets) {
					let next = target
						.chooseToUse(function (card) {
							const event = get.event();
							if (!lib.filter.cardEnabled(card, event.player, event)) {
								return false;
							}
							return get.name(card) == "sha";
						}, "雄异：是否使用一张不可被响应的【杀】？")
						.set("oncard", card => {
							_status.event.directHit.addArray(game.players);
						});
					if (!keep) {
						next.set("prompt2", "若你不使用，则结束此流程");
					}
					const result = await next.forResult();
					if (!result.bool && !keep) {
						stop = true;
						break;
					}
				}
				if (keep) {
					keep = false;
				}
				if (stop) {
					break;
				}
			}
		},
		ai: {
			order: 10,
			result: {
				target(player, target) {
					if (player.hasUnknown()) {
						return 0;
					}
					return target.countCards("hs");
				},
			},
		},
	},
	stdyouji: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return player.canMoveCard(
				null,
				true,
				game.filterPlayer(i => {
					return i.group == "qun";
				}),
				card => {
					return [3, 4, 6].includes(parseInt(get.subtype(card)?.slice("equip".length)));
				},
				"nojudge"
			);
		},
		direct: true,
		clearTime: true,
		zhuSkill: true,
		async content(event, trigger, player) {
			await player
				.moveCard({
					prompt: get.prompt2("stdyouji"),
					sourceTargets: game.filterPlayer(i => {
						return i.group == "qun";
					}),
					filter(card) {
						return [3, 4, 6].includes(parseInt(get.subtype(card)?.slice("equip".length) ?? "0"));
					},
				})
				.set("nojudge", true)
				.set("logSkill", "stdyouji");
		},
	},
};

export const translate = {
	std_mateng: "标马腾",
	std_mateng_prefix: "标",
	stdxiongyi: "雄异",
	stdxiongyi_info: "限定技，出牌阶段，你可以选择任意名角色，这些角色依次选择是否使用一张不可被响应的【杀】，然后这些角色重复此流程直至有角色不使用【杀】。",
	stdyouji: "游骑",
	stdyouji_info: "主公技，准备阶段，你可以移动一名群势力角色的一张坐骑牌。",
};

export const characterTitle = {
	std_mateng: "勇冠西州",
};

export const rank = "bp";

export const rarity = "rare";
