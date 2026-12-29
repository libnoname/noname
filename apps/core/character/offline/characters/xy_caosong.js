import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xy_caosong: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["xy_lilu", "xy_yizheng"],
	},
};

export const skill = {
	//曹嵩
	xy_lilu: {
		audio: "cslilu",
		trigger: {
			player: "phaseDrawBegin1",
		},
		filter(event, player) {
			return !event.numFixed;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard(get.prompt2(event.skill), [0, Infinity], "allowChooseAll", "he")
				.set("ai", card => {
					const player = get.player();
					if (player.countCards("h") > Math.min(5, player.maxHp)) {
						return 0;
					}
					return 4 - get.value(card);
				})
				.set("chooseonly", true)
				.forResult();
		},
		async content(event, trigger, player) {
			trigger.changeToZero();
			if (event.cards?.length) {
				await player.modedDiscard(event.cards);
			}
			const num = Math.min(5, player.maxHp);
			if (player.countCards("h") < num) {
				await player.drawTo(num);
			}
			if (!player.countCards("h")) {
				return;
			}
			let str = "将至少一张手牌交给一名其他角色";
			let numx = 0;
			let evts = player.getAllHistory("custom", evt => evt.skill === event.name);
			if (evts?.length) {
				numx = evts[evts.length - 1].num ?? 0;
			}
			if (numx < player.countCards("h")) {
				str = `${str}，${numx > 0 ? `若给出的牌数大于${get.cnNumber(numx)}张，你` : "然后"}增加1点体力上限并回复1点体力`;
			}
			const result = await player
				.chooseCardTarget({
					prompt: str,
					filterCard: true,
					filterTarget: lib.filter.notMe,
					selectCard: [1, Infinity],
					forced: true,
					ai1(card) {
						const { player, goon } = get.event();
						if (ui.selected.cards.length < goon) {
							if (
								get.tag(card, "damage") &&
								game.hasPlayer(current => {
									current !== player && get.attitude(player, current) > 0 && !current.hasSkillTag("nogain") && !current.hasJudge("lebu") && current.hasValueTarget(card);
								})
							) {
								return 1;
							}
							return 1 / Math.max(0.1, get.value(card));
						}
						return 0;
					},
					ai2(target) {
						return Math.sqrt(5 - Math.min(4, target.countCards("h"))) * get.attitude(get.player(), target);
					},
					goon: (() => {
						if (!game.hasPlayer(current => current !== player && get.attitude(player, current) > 0 && !current.hasSkillTag("nogain") && !current.hasJudge("lebu"))) {
							return 1;
						}
						if (num < player.countCards("h")) {
							return num + 1;
						}
						return 1;
					})(),
					allowChooseAll: true,
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			const {
				cards,
				targets: [target],
			} = result;
			await player.give(cards, target);
			if (cards.length > numx) {
				await player.gainMaxHp();
				await player.recover();
			}
			player.getHistory("custom").push({
				skill: event.name,
				num: cards.length,
			});
		},
	},
	xy_yizheng: {
		audio: "csyizheng",
		trigger: { player: "phaseJieshuBegin" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), lib.filter.notMe)
				.set("ai", target => {
					if (target.isTurnedOver() || target.hasJudge("lebu")) {
						return 0;
					}
					return get.attitude(_status.event.player, target) * Math.max(0, target.countCards("h") - 2);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const name = `${event.name}_effect`;
			player.markAuto(name, target);
			player.addTip(name, `翊正 ${get.translation(player.getStorage(name))}`);
			player.addTempSkill(name, { player: "phaseBegin" });
		},
		subSkill: {
			effect: {
				audio: "xy_yizheng",
				onremove(player, skill) {
					player.removeTip(skill);
					delete player.storage[skill];
				},
				charlotte: true,
				trigger: {
					global: ["recoverBegin", "damageBegin1"],
				},
				forced: true,
				logTarget(event) {
					return event.name === "damage" ? event.source : event.player;
				},
				filter(event, player) {
					const target = lib.skill.xy_yizheng_effect.logTarget(event);
					return player.getStorage("xy_yizheng_effect").includes(target);
				},
				async content(event, trigger, player) {
					await player.loseMaxHp();
					trigger.num++;
				},
			},
		},
	},
};

export const translate = {
	xy_caosong: "徐兖曹嵩",
	xy_caosong_prefix: "徐兖",
	xy_lilu: "礼赂",
	xy_lilu_info: `摸牌阶段，你可以改为弃置任意张牌并摸至体力上限（至多摸至五张），然后将至少一张手牌交给一名其他角色，若你以此法交出的手牌数大于你上一次因此技能交出的手牌数，你增加1点体力上限，然后回复1点体力。`,
	xy_yizheng: "翊正",
	xy_yizheng_info: "回合结束时，你可以选择一名其他角色，直到你的下个回合开始，其造成伤害或回复体力时，你减少1点体力上限并令伤害值/回复值+1。",
};

export const characterTitle = {
	xy_caosong: "醉梦折冲",
};

export const rank = "am";

export const rarity = "epic";
