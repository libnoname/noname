import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ylyg_sunce: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["ylyg_jiang", "ylyg_hunzi", "ylyg_zhiba"],
		isZhugong: true,
	},
};

export const skill = {
	//雁翎孙策 by WeiqiaoCode
	ylyg_jiang: {
		trigger: { global: "useCardToPlayered" },
		frequent: true,
		locked: false,
		filter(event, player) {
			if (!(event.card?.name === "juedou" || (event.card?.name === "sha" && get.color(event.card) === "red"))) {
				return false;
			}
			if (!event.isFirstTarget) {
				return false;
			}
			return event.player?.isIn();
		},
		prompt2(event, player) {
			return event.player === player ? "你摸两张牌" : `你与${get.translation(event.player)}各摸一张牌`;
		},
		async content(event, trigger, player) {
			if (trigger.player === player) {
				await player.draw(2);
			} else {
				await game.asyncDraw([trigger.player, player]);
			}
		},
		mod: {
			cardname(card, player, name) {
				if (get.number(card, player) === 13) {
					return "sha";
				}
			},
		},
	},
	ylyg_hunzi: {
		juexingji: true,
		skillAnimation: true,
		animationColor: "wood",
		derivation: ["reyingzi", "yinghun"],
		trigger: { player: "changeHp" },
		forced: true,
		filter(event, player) {
			return player.hp === 1;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.gainMaxHp();
			await player.addSkills(["reyingzi", "yinghun"]);
		},
		ai: {
			maixie: true,
			threaten(player, target) {
				return target.hp === 1 ? 2 : 0.5;
			},
		},
	},
	ylyg_zhiba: {
		zhuSkill: true,
		trigger: { global: "phaseZhunbeiBegin" },
		direct: true,
		filter(event, player) {
			const current = event.player;
			return player.hasZhuSkill("ylyg_zhiba") && current.group === "wu" && current.countCards("h") > 0 && game.hasPlayer(target => target !== current && current.canCompare(target));
		},
		async content(event, trigger, player) {
			const current = trigger.player;
			const currentName = current === player ? "你" : get.translation(current);
			const choose = await player
				.chooseTarget({
					prompt: `制霸：你可以令${currentName}与另一名角色拼点`,
					filterTarget(card, player, target) {
						const current = get.event().current;
						return target !== current && current.canCompare(target);
					},
					ai(target) {
						const { current, att } = get.event();
						let eff = get.effect(target, { name: "juedou" }, current, get.player());
						if (att > 0) {
							eff -= 2;
						}
						return eff;
					},
				})
				.set("current", current)
				.set("att", get.attitude(player, current))
				.forResult();
			if (!choose.bool || !choose.targets?.length) {
				return;
			}
			const target = choose.targets[0];
			if (!current.isIn() || !target.isIn() || !current.canCompare(target)) {
				return;
			}
			player.logSkill(event.name, [current, target]);
			const result = await current.chooseToCompare(target).forResult();
			if (result.bool && current.isIn() && target.isIn()) {
				const duel = { name: "juedou", isCard: true };
				if (current.canUse(duel, target)) {
					await current.useCard(duel, target);
				}
			}
		},
	},
};

export const translate = {
	ylyg_sunce: "雁翎孙策",
	ylyg_sunce_prefix: "雁翎",
	ylyg_jiang: "激昂",
	ylyg_jiang_info: "一名角色使用【决斗】或红色【杀】指定目标后，你可以与其各摸一张牌。你的K点牌均视为【杀】。",
	ylyg_hunzi: "魂姿",
	ylyg_hunzi_info: `觉醒技，当你的体力值变为1时，你加1点体力上限并获得${get.poptip("reyingzi")}和${get.poptip("yinghun")}。`,
	ylyg_zhiba: "制霸",
	ylyg_zhiba_info: "主公技，吴势力角色的准备阶段，你可以令其与另一名角色拼点：若其赢，其视为对该角色使用一张【决斗】。",
};

export const characterTitle = {
	ylyg_sunce: "江东小霸王",
};

export const rank = "b";

export const rarity = "rare";
