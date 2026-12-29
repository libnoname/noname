import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	shen_luxun: {
		sex: "male",
		group: "shen",
		hp: 4,
		skills: ["nzry_junlve", "nzry_cuike", "nzry_dinghuo"],
		groupInGuozhan: "wu",
		clans: ["吴郡陆氏"],
	},
};

export const skill = {
	nzry_junlve: {
		audio: 2,
		intro: { content: "当前有#个标记" },
		trigger: {
			player: "damageEnd",
			source: "damageSource",
		},
		filter(event, player) {
			return event.num > 0;
		},
		forced: true,
		async content(event, trigger, player) {
			player.addMark(event.name, trigger.num);
		},
		ai: { combo: "nzry_cuike" },
	},
	nzry_cuike: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		async cost(event, trigger, player) {
			const str = player.countMark("nzry_junlve") % 2 == 1 ? "对一名角色造成1点伤害" : "横置一名角色并弃置其区域内的一张牌";
			event.result = await player
				.chooseTarget(get.prompt(event.skill), str)
				.set("ai", target => {
					const player = get.player();
					const num = player.countMark("nzry_junlve") % 2;
					if (num == 1) {
						return get.damageEffect(target, player, player);
					}
					return get.effect(target, { name: "guohe_copy" }, player, player) + (!target.isLinked() ? 2 : 0);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const { targets } = event;
			const [target] = targets;
			if (player.countMark("nzry_junlve") % 2 == 1) {
				await target.damage();
			} else {
				await target.link(true);
				await player.discardPlayerCard(target, 1, "hej", true);
			}
			if (player.countMark("nzry_junlve") <= 7) {
				return;
			}
			const targetsx = game.filterPlayer(target => target !== player);
			const result = await player
				.chooseBool(`是否弃置所有“军略”标记${targetsx.length ? `并对${get.translation(targetsx)}造成1点伤害` : ""}？`)
				.set("choice", targetsx.reduce((num, target) => num + get.damageEffect(target, player, player), 0) > 0)
				.forResult();
			if (result?.bool) {
				player.line(targetsx);
				player.clearMark("nzry_junlve");
				await game.doAsyncInOrder(targetsx, target => target.damage());
			}
		},
		ai: {
			notemp: true,
		},
	},
	nzry_dinghuo: {
		audio: 2,
		limited: true,
		skillAnimation: true,
		animationColor: "metal",
		enable: "phaseUse",
		filter(event, player) {
			return player.countMark("nzry_junlve") > 0 && game.hasPlayer(current => current.isLinked());
		},
		check(event, player) {
			const targets = game.filterPlayer(current => get.attitude(player, current) < 0 && current.isLinked());
			const num = targets.length;
			return player.countMark("nzry_junlve") >= num && (num == game.countPlayer(current => get.attitude(player, current) < 0) || (num <= 2 && targets.filter(current => current.countCards("e") > 0).length > 0));
		},
		filterTarget(card, player, target) {
			return target.isLinked();
		},
		selectTarget() {
			return [1, _status.event.player.countMark("nzry_junlve")];
		},
		multiline: true,
		multitarget: true,
		async content(event, trigger, player) {
			let { targets } = event;
			player.awakenSkill(event.name);
			player.clearMark("nzry_junlve");
			for (const target of targets.sortBySeat()) {
				await target.discard(target.getCards("e"));
			}
			targets = targets.filter(current => current.isIn());
			if (!targets.length) {
				return;
			}
			const result = await player
				.chooseTarget(true, "对一名目标角色造成1点火焰伤害", (card, player, target) => {
					return _status.event.targets.includes(target);
				})
				.set("targets", targets)
				.set("ai", target => {
					const player = get.player();
					return get.damageEffect(target, player, player, "fire");
				})
				.forResult();
			if (result?.bool) {
				await result.targets[0].damage("fire");
			}
		},
		ai: {
			order: 1,
			fireAttack: true,
			combo: "nzry_junlve",
			result: {
				target(player, target) {
					if (target.hasSkillTag("nofire")) {
						return 0;
					}
					if (lib.config.mode == "versus") {
						return -1;
					}
					if (player.hasUnknown()) {
						return 0;
					}
					return get.damageEffect(target, player) - target.countCards("e");
				},
			},
		},
	},
};

export const translate = {
	shen_luxun: "神陆逊",
	shen_luxun_prefix: "神",
	nzry_junlve: "军略",
	nzry_junlve_info: "锁定技，当你受到或造成伤害后，你获得X个“军略”标记(X为伤害点数)。",
	nzry_cuike: "摧克",
	nzry_cuike_info: "出牌阶段开始时，若“军略”标记的数量为奇数，你可以对一名角色造成1点伤害；若“军略”标记的数量为偶数，你可以横置一名角色并弃置其区域内的一张牌。然后，若“军略”标记的数量超过7个，你可以移去全部“军略”标记并对所有其他角色造成1点伤害。",
	nzry_dinghuo: "绽火",
	nzry_dinghuo_info: "限定技，出牌阶段，你可以移去全部“军略”标记，令至多等量的已横置角色弃置所有装备区内的牌。然后，你对其中一名角色造成1点火焰伤害。",
	"#nzry_junlve1": "文韬武略兼备，方可破敌如破竹。",
	"#nzry_junlve2": "军略绵腹，制敌千里。",
	"#nzry_cuike1": "摧敌心神，克敌计谋。",
	"#nzry_cuike2": "克险摧难，军略当先。",
	"#nzry_dinghuo1": "绽东吴业火，烧敌军数千！",
	"#nzry_dinghuo2": "业火映东水，吴志绽敌营！",
	"#shen_luxun:die": "东吴业火，终究熄灭……",
};

export const characterTitle = {
	shen_luxun: "红莲业火",
};

export const rank = "bp";

export const rarity = "epic";
