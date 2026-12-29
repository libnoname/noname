import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sb_huangquan: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["dcsbqiaodui", "dcsbtuicheng"],
	},
};

export const skill = {
	dcsbqiaodui: {
		audio: 2,
		trigger: {
			player: "useCardToPlayered",
			target: "useCardToTargeted",
		},
		usable: 1,
		filter(event, player) {
			if (!player.countCards("eh")) {
				return false;
			}
			return event.player !== event.target;
		},
		async cost(event, trigger, player) {
			const prompt2 = `你可将至多两张牌交给一名其他角色，并令${get.translation(trigger.card)}${trigger.player === player ? "额外结算一次" : "无效"}`;
			event.result = await player
				.chooseCardTarget({
					prompt: get.prompt(event.skill),
					prompt2: prompt2,
					filterCard: true,
					selectCard: [1, 2],
					position: "he",
					filterTarget: lib.filter.notMe,
					ai1(card) {
						if (get.event().val) {
							return 1 / Math.max(0.1, get.value(card));
						}
						return 0;
					},
					val: get.effect(trigger.target, trigger.card, trigger.player, player) > 0 === (trigger.player === player),
					ai2(target) {
						const player = get.player();
						let att = get.attitude(player, target);
						if (target.hasSkillTag("nogain")) {
							att /= 9;
						}
						return 4 + att;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				cards,
				targets: [target],
			} = event;
			await player.give(cards, target);
			if (trigger.player === player) {
				trigger.getParent().effectCount++;
				game.log(trigger.card, "额外结算一次");
			} else {
				trigger.getParent().all_excluded = true;
				game.log(trigger.card, "无效了");
			}
		},
	},
	dcsbtuicheng: {
		audio: 2,
		trigger: {
			global: ["gainAfter", "loseAsyncAfter"],
		},
		forced: true,
		filter(event, player, name, target) {
			return event.getl(player).cards2?.containsSome(...event.getg(target));
		},
		getIndex(event, player) {
			if (!event.getg || !event.getl || !event.getl(player)?.cards2?.length) {
				return [];
			}
			return game
				.filterPlayer(current => {
					if (current === player) {
						return false;
					}
					return event.getg(current)?.length;
				})
				.sortBySeat();
		},
		logTarget: (event, player, name, target) => target,
		async content(event, trigger, player) {
			const [target] = event.targets;
			const num = trigger.getg(target).filter(card => trigger.getl(player).cards2?.includes(card)).length;
			const result = await target
				.chooseToGive(
					player,
					`推诚：交给${get.translation(player)}${get.cnNumber(num)}张牌（不得是本回合其交给你过的牌），否则其摸等量牌`,
					num,
					card => {
						return !get.event().cardfilter.includes(card);
					},
					"he"
				)
				.set("give", true)
				.set(
					"cardfilter",
					target
						.getHistory("gain", evt => {
							return evt.getl?.(player)?.cards2?.length;
						})
						.map(evt => evt.getl?.(player)?.cards2)
						.flat()
				)
				.forResult();
			if (!result?.bool) {
				await player.draw(num);
			}
		},
	},
};

export const translate = {
	dc_sb_huangquan: "新杀谋黄权",
	dc_sb_huangquan_prefix: "新杀谋",
	dcsbqiaodui: "巧对",
	dcsbqiaodui_info: "每回合限一次，你使用牌指定其他角色为目标/成为其他角色使用牌的目标后，你可交给一名其他角色至多两张牌，令此牌额外结算一次/失效。",
	dcsbtuicheng: "推诚",
	dcsbtuicheng_info: "锁定技，你交给其他角色牌后，该角色须交给你等量张牌（无法选择你本回合交给其的牌），否则你摸等量张牌。",
	"#dcsbqiaodui1": "败军之将，免死为幸，不敢效陈、韩。",
	"#dcsbqiaodui2": "水月虽异，皆照忠臣肝胆。",
	"#dcsbtuicheng1": "不负人者，必不为人所负。",
	"#dcsbtuicheng2": "我以诚待人，不信天下人负我。",
	"#dc_sb_huangquan:die": "大江阻断，归乡路。",
};

export const characterTitle = {
	dc_sb_huangquan: "智答魏诏",
};

export const rank = "b";

export const rarity = "rare";
