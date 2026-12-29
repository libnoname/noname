import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_xiahoushi: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["sbqiaoshi", "sbyanyu"],
		names: "夏侯|null",
	},
};

export const skill = {
	//夏侯氏
	sbqiaoshi: {
		audio: 2,
		trigger: { player: "damageEnd" },
		usable: 1,
		filter(event, player) {
			return event.source && event.source !== player && event.source.isIn();
		},
		async cost(event, trigger, player) {
			const { source, num } = trigger;
			event.result = await source
				.chooseBool({ prompt: `樵拾：是否令${get.translation(player)}回复${num}点体力，然后你摸两张牌？` })
				.set("ai", () => {
					return _status.event.bool;
				})
				.set("bool", get.recoverEffect(player, source, source) + 2 * get.effect(source, { name: "draw" }, source) > 5)
				.forResult();
		},
		async content(event, trigger, player) {
			const { source, num } = trigger;
			source.line(player, "green");
			await player.recover({ num, source });
			await source.draw(2);
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (get.tag(card, "damage")) {
						if (get.attitude(target, player) <= 0 || target === player) {
							return;
						}
						if (target.storage.counttrigger?.sbqiaoshi) {
							return;
						}
						if (target.hp <= 1 && !player.canSave(target)) {
							return;
						}
						return [0, 0.5, 0, 0.5];
					}
				},
			},
		},
	},
	sbyanyu: {
		audio: 2,
		enable: "phaseUse",
		usable: 2,
		filterCard: { name: "sha" },
		selectCard: 1,
		group: "sbyanyu_draw",
		check: () => 1,
		async content(event, trigger, player) {
			await player.draw();
		},
		subSkill: {
			draw: {
				trigger: { player: "phaseUseEnd" },
				filter(event, player) {
					const phaseUse = _status.event.getParent("phaseUse");
					return (
						player.getHistory("useSkill", evt => {
							const evtPhaseUse = evt.event.getParent("phaseUse");
							return evt.skill === "sbyanyu" && Boolean(evtPhaseUse) && evtPhaseUse === phaseUse;
						}).length > 0
					);
				},
				direct: true,
				async content(event, trigger, player) {
					const phaseUse = _status.event.getParent("phaseUse");
					const num =
						3 *
						player.getHistory("useSkill", evt => {
							const evtPhaseUse = evt.event.getParent("phaseUse");
							return evt.skill === "sbyanyu" && Boolean(evtPhaseUse) && evtPhaseUse === phaseUse;
						}).length;
					const result = await player
						.chooseTarget({
							prompt: get.prompt("sbyanyu"),
							prompt2: `令一名其他角色摸${get.cnNumber(num)}张牌`,
							filterTarget: lib.filter.notMe,
							ai: target => get.effect(target, { name: "draw" }, player, player),
						})
						.forResult();
					if (!result.bool) {
						return;
					}
					const target = result.targets[0];
					player.logSkill("sbyanyu_draw", target);
					await target.draw(num);
				},
			},
		},
		ai: {
			order(obj, player) {
				const hasFriendlyTarget = game.hasPlayer(current => current !== player && get.attitude(player, current) > 0);
				const phaseUse = _status.event.getParent("phaseUse");
				const useCount = player.getHistory("useSkill", evt => {
					const evtPhaseUse = evt.event.getParent("phaseUse");
					return evt.skill === "sbyanyu" && Boolean(evtPhaseUse) && evtPhaseUse === phaseUse;
				}).length;
				return hasFriendlyTarget && useCount < 2 ? 9 : 2;
			},
			result: {
				player: 1,
			},
		},
	},
};

export const translate = {
	sb_xiahoushi_prefix: "谋",
	sb_xiahoushi: "谋夏侯氏",
	sbqiaoshi: "樵拾",
	sbqiaoshi_info: "每回合限一次。当你受到其他角色造成的伤害后，其可以令你回复等同于此次伤害值的体力，然后其摸两张牌。",
	sbyanyu: "燕语",
	sbyanyu_info: "①出牌阶段限两次。你可以弃置一张【杀】，然后摸一张牌。②出牌阶段结束时，你可以令一名其他角色摸3X张牌（X为你于此阶段发动〖燕语①〗的次数）。",
	"#sbqiaoshi1": "拾樵城郭边，似有苔花开。",
	"#sbqiaoshi2": "拾樵采薇，怡然自足。",
	"#sbyanyu1": "燕语呢喃唤君归！",
	"#sbyanyu2": "燕燕于飞，差池其羽。",
	"#sb_xiahoushi:die": "玄鸟不曾归，君亦不再来……",
};

export const characterTitle = {
	sb_xiahoushi: "燕语呢喃",
};

export const rank = "b";

export const rarity = "rare";
