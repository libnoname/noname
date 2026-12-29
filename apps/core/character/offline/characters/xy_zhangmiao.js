import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xy_zhangmiao: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["xy_mouni", "xy_zongfan"],
	},
};

export const skill = {
	//张邈
	xy_mouni: {
		audio: "mouni",
		trigger: {
			player: "phaseBegin",
		},
		filter(event, player) {
			return game.hasPlayer(current => current !== player && current.countCards("h"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return player !== target && target.countCards("h");
				})
				.set("ai", target => {
					const player = get.player();
					return (-get.attitude(player, target) * target.countCards("h")) / Math.max(1, target.getHp());
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const { cards } = await target.showHandcards(`${get.translation(player)}发动了【谋逆】`).forResult();
			const shas = cards.filter(card => get.name(card) === "sha");
			const list = [];
			while (shas.length) {
				const card = shas.find(card => player.canUse(card, target, false));
				if (!card) {
					break;
				}
				shas.remove(card);
				const next = player.useCard(card, target, false);
				list.push(next);
				await next;
				if (
					game.getGlobalHistory("everything", evt => {
						if (evt.name !== "dying" || evt.player !== target) {
							return false;
						}
						return evt.reason?.getParent(2) === next;
					}).length
				) {
					break;
				}
			}
			if (list.length && list.every(evt => !player.hasHistory("sourceDamage", evtx => evtx.getParent(2) === evt))) {
				const evt = event.getParent("phase", true);
				if (evt) {
					game.log(player, "结束了回合");
					evt.num = evt.phaseList.length;
					evt.goto(11);
				}
			}
		},
	},
	xy_zongfan: {
		audio: "zongfan",
		juexingji: true,
		skillAnimation: true,
		animationColor: "metal",
		derivation: "xy_zhangu",
		trigger: {
			player: "phaseEnd",
		},
		filter(event, player) {
			if (!player.hasHistory("useSkill", evt => evt.skill === "xy_mouni")) {
				return false;
			}
			return game.hasGlobalHistory("everything", evt => evt.name === "dying");
		},
		forced: true,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			let num = 0;
			if (player.countCards("he")) {
				const result = await player
					.chooseCardTarget({
						prompt: "纵反",
						prompt2: "将任意张牌交给一名其他角色，然后增加等量体力上限并恢复等量体力",
						forced: true,
						filterCard: true,
						selectCard: [1, Infinity],
						allowChooseAll: true,
						position: "he",
						filterTarget: lib.filter.notMe,
						ai1(card) {
							return 1;
						},
						ai2(target) {
							const player = get.player();
							return get.attitude(player, target);
						},
					})
					.forResult();
				if (result.bool) {
					await player.give(result.cards, result.targets[0]);
					num = result.cards.length;
				}
			}
			if (num > 0) {
				await player.gainMaxHp(num);
			}
			await player.removeSkills("xy_mouni");
			if (num > 0) {
				await player.recover(num);
			}
			await player.addSkills("xy_zhangu");
		},
		ai: {
			combo: "xy_mouni",
		},
	},
	xy_zhangu: {
		audio: "zhangu",
		trigger: {
			player: "phaseBegin",
		},
		filter(event, player) {
			if (player.maxHp <= 1) {
				return false;
			}
			return ["h", "e"].some(pos => !player.countCards(pos));
		},
		forced: true,
		async content(event, trigger, player) {
			await player.loseMaxHp();
			await player.draw(2);
		},
	},
};

export const translate = {
	xy_zhangmiao: "徐兖张邈",
	xy_zhangmiao_prefix: "徐兖",
	xy_mouni: "谋逆",
	xy_mouni_info: "回合开始时，你可以展示一名其他角色的所有手牌并对其使用其中的所有【杀】直到其进入濒死。若这些【杀】均未造成过伤害，你跳过本回合。",
	xy_zongfan: "纵反",
	xy_zongfan_info: `觉醒技，回合结束时，若本回合你发动过${get.poptip("xy_mouni")}且有角色进入过濒死，你将任意张牌交给一名其他角色，增加X点体力上限并失去${get.poptip("xy_mouni")}，然后回复X点体力并获得${get.poptip("xy_zhangu")}（X为你以此法给出的牌数）。`,
	xy_zhangu: "战孤",
	xy_zhangu_info: "锁定技，回合开始时，若你的体力上限大于1且你的装备区或手牌区没有牌，你减少1点体力上限并摸两张牌。",
};

export const characterTitle = {
	xy_zhangmiao: "据兖以观",
};

export const rank = "c";

export const rarity = "rare";
